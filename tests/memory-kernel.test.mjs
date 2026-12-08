import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { MemFsRepo, serializeFrontmatter } from '../core/memory/fs-repo.mjs';
import { HybridMemoryIndex } from '../core/memory/hybrid-index.mjs';
import { TemporalFactsStore } from '../core/memory/temporal-facts.mjs';
import { DreamEngine } from '../core/memory/dream-engine.mjs';

function makeTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'palimpsest-mem-test-'));
}

test('L1 MemFsRepo: 初始化、读写、图谱、Diff 与 Linter 自动修复', () => {
  const dir = makeTempDir();
  const repo = new MemFsRepo({ memoryDir: path.join(dir, 'memory'), agentName: 'PalimpsestTest' });
  repo.ensureInitialized();

  const files = repo.listFiles();
  assert.ok(files.some((f) => f.path === 'MEMORY.md' && f.tier === 'core'));
  assert.ok(files.some((f) => f.path === 'persona.md' && f.tier === 'core'));

  // 故意写一个缺 frontmatter 且目录缺 MEMORY.md 的文件，验证 Linter 检出与修复
  repo.writeFile('notes/design.md', '# 架构笔记\n\n这里记录了一个死链 [丢失](missing.md)。\n', {
    commitMessage: 'test: add notes/design.md',
  });

  const lintReport = repo.lint();
  assert.ok(lintReport.issues.some((i) => i.code === 'MISSING_FRONTMATTER' && i.path === 'notes/design.md'));
  assert.ok(lintReport.issues.some((i) => i.code === 'MISSING_DIR_INDEX' && i.path === 'notes/MEMORY.md'));
  assert.ok(lintReport.issues.some((i) => i.code === 'BROKEN_LINK'));

  const fixRes = repo.autoFixLint();
  assert.ok(fixRes.fixed.length >= 2);
  assert.ok(!fixRes.after.issues.some((i) => i.code === 'MISSING_FRONTMATTER'));
  assert.ok(!fixRes.after.issues.some((i) => i.code === 'MISSING_DIR_INDEX'));

  const history = repo.getHistory();
  assert.ok(history.commits.length >= 2);
  const diff = repo.getCommitDiff(history.commits[0].hash);
  assert.ok(diff.files.length >= 1);

  fs.rmSync(dir, { recursive: true, force: true });
});

test('L2 HybridMemoryIndex: 中文 FTS5 trigram + HippoRAG 2 PPR 一跳图谱扩散召回', async () => {
  const dir = makeTempDir();
  const repo = new MemFsRepo({ memoryDir: path.join(dir, 'memory') });
  repo.ensureInitialized();

  // 文件 A 提到「书衍引擎」并链接到文件 B（B 中只写「量子排版核心算法」，完全不含「书衍」字样）
  repo.writeFile(
    'projects/book-evolve.md',
    serializeFrontmatter(
      { name: 'book-evolve', description: '书衍项目主档案' },
      '# 书衍引擎\n\n书衍是一个长篇智能创作系统，底层排版规范详见 [排版秘籍](../reference/layout-secret.md)。\n'
    )
  );
  repo.writeFile(
    'reference/layout-secret.md',
    serializeFrontmatter(
      { name: 'layout-secret', description: '排版秘籍与核心约束' },
      '# 排版秘籍\n\n采用三栏黄金比例与自适应行距，严禁孤行寡字。\n'
    )
  );

  const index = new HybridMemoryIndex(path.join(dir, 'memory-index.sqlite'));
  const syncRes = await index.syncFromRepo(repo);
  assert.ok(syncRes.chunkCount >= 5);
  assert.ok(syncRes.edgeCount >= 1);

  // 搜索「书衍引擎」：应直接命中 book-evolve.md，并通过 HippoRAG 2 PPR 一跳扩散把 layout-secret.md 也召回！
  const res = await index.search('书衍引擎', { topK: 6 });
  assert.ok(res.results.length >= 2);
  assert.equal(res.results[0].path, 'projects/book-evolve.md');

  const associated = res.results.find((r) => r.path === 'reference/layout-secret.md');
  assert.ok(associated, 'HippoRAG 2 PPR 应通过引用边自动召回关联文件 reference/layout-secret.md');
  assert.ok(associated.pprScore > 0);
  assert.ok(associated.pprPath && associated.pprPath.includes('book-evolve.md'));

  // 同时验证 2 字中文短词召回（克服 SQLite trigram 3 字下限）
  const shortRes = await index.search('书衍', { topK: 4 });
  assert.ok(shortRes.results.some((r) => r.path === 'projects/book-evolve.md'));

  index.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

test('L3 TemporalFactsStore: 双时态事实冲突演化与 superseded 链追踪', () => {
  const dir = makeTempDir();
  const index = new HybridMemoryIndex(path.join(dir, 'memory-index.sqlite'));
  const facts = new TemporalFactsStore(index.db, { backupPath: path.join(dir, 'facts-backup.json') });

  const r1 = facts.upsertFact({
    subject: 'Palimpsest',
    predicate: '默认梦境策略',
    object: '自动合并模式',
    validFrom: '2026-11-01',
    sourcePath: 'projects/palimpsest.md',
    sourceQuote: '早期版本默认自动合并',
  });
  assert.equal(r1.action, 'created');
  assert.equal(r1.fact.status, 'active');

  const r2 = facts.upsertFact({
    subject: 'Palimpsest',
    predicate: '默认梦境策略',
    object: '人工 PR Diff 审核合并',
    validFrom: '2026-12-08',
    sourcePath: 'projects/palimpsest.md',
    sourceQuote: '用户批准改为默认 PR 审核模式',
  });
  assert.equal(r2.action, 'superseded');
  assert.equal(r2.fact.status, 'active');
  assert.equal(r2.superseded.status, 'superseded');
  assert.equal(r2.superseded.superseded_by, r2.fact.id);
  assert.equal(r2.superseded.valid_to, '2026-12-08');

  const lineage = facts.getLineage(r2.fact.id);
  assert.equal(lineage.length, 2);
  assert.equal(lineage[0].status, 'superseded');
  assert.equal(lineage[1].status, 'active');

  index.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

test('L4 DreamEngine: 本地 Git Worktree 隔离反思 -> Pending PR Diff -> 批准合并 & 驳回清理', async () => {
  const dir = makeTempDir();
  const repo = new MemFsRepo({ memoryDir: path.join(dir, 'memory') });
  repo.ensureInitialized();
  const index = new HybridMemoryIndex(path.join(dir, 'memory-index.sqlite'));
  await index.syncFromRepo(repo);
  const facts = new TemporalFactsStore(index.db);
  const dream = new DreamEngine({
    repo,
    index,
    temporalFacts: facts,
    statePath: path.join(dir, 'dream-runs.json'),
  });

  // Mock 梦境模型：第一步调用写文件与记录时序事实，第二步输出总结
  let turn = 0;
  const mockModel = async () => {
    turn += 1;
    if (turn === 1) {
      return {
        content: '',
        toolCalls: [
          {
            id: 'tc_1',
            type: 'function',
            function: {
              name: 'dream_memory_write',
              arguments: JSON.stringify({
                path: 'projects/palimpsest.md',
                content: serializeFrontmatter(
                  { name: 'palimpsest', description: 'Palimpsest 四层混合记忆框架' },
                  '# Palimpsest\n\n采用 FTS5 trigram + HippoRAG 2 PPR + 双时态事实 + 本地梦境引擎。\n'
                ),
              }),
            },
          },
          {
            id: 'tc_2',
            type: 'function',
            function: {
              name: 'record_temporal_fact',
              arguments: JSON.stringify({
                subject: '用户',
                predicate: '正在构建的项目',
                object: 'Palimpsest 开源本地记忆智能体',
                valid_from: '2026-12-08',
                source_path: 'projects/palimpsest.md',
                source_quote: '使用方案A，名字使用Palimpsest',
              }),
            },
          },
        ],
      };
    }
    return { content: '已沉淀 Palimpsest 项目档案并记录关键时序事实。', toolCalls: [] };
  };

  // 1) review 模式运行梦境：主工作区此时不应被提前污染！
  const run = await dream.runDream({
    trigger: 'manual',
    mergePolicy: 'review',
    recentTranscripts: [{ role: 'user', content: '我们开始构建 Palimpsest 开源项目吧' }],
    callDreamModel: mockModel,
  });

  assert.equal(run.status, 'pending_review');
  assert.equal(run.files.length, 1);
  assert.equal(run.files[0].path, 'projects/palimpsest.md');
  assert.equal(run.factChanges.length, 1);
  assert.ok(!fs.existsSync(path.join(dir, 'memory', 'projects/palimpsest.md')), '审批前主仓库不得被污染');

  // 2) 用户审批合并后：主仓库出现新文件、SQLite 索引自动同步、时序事实生效
  const approved = await dream.approveDream(run.id);
  assert.equal(approved.run.status, 'merged');
  assert.ok(fs.existsSync(path.join(dir, 'memory', 'projects/palimpsest.md')));
  const searchAfter = await index.search('HippoRAG', { topK: 3 });
  assert.ok(searchAfter.results.some((r) => r.path === 'projects/palimpsest.md'));
  assert.equal(facts.listFacts({ status: 'active' }).length, 1);

  // 3) 测试驳回（reject）分支不会污染主仓库
  turn = 0;
  const run2 = await dream.runDream({
    trigger: 'manual',
    mergePolicy: 'review',
    callDreamModel: async () => {
      turn += 1;
      if (turn === 1) {
        return {
          content: '',
          toolCalls: [
            {
              id: 'tc_r1',
              type: 'function',
              function: {
                name: 'dream_memory_write',
                arguments: JSON.stringify({ path: 'reference/temp-idea.md', content: '# 临时想法\n' }),
              },
            },
          ],
        };
      }
      return { content: '临时测试写入', toolCalls: [] };
    },
  });
  assert.equal(run2.status, 'pending_review');
  dream.rejectDream(run2.id);
  assert.equal(dream.getRun(run2.id).status, 'rejected');
  assert.ok(!fs.existsSync(path.join(dir, 'memory', 'reference/temp-idea.md')));

  index.close();
  fs.rmSync(dir, { recursive: true, force: true });
});
