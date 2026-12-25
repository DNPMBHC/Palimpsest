import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { MemFsRepo } from '../core/memory/fs-repo.mjs';
import { planOrganization, applyOrganization } from '../core/memory/organize.mjs';

test('按主题合并时保留原文、校验来源并同步目录链接', async t => {
  const memoryDir = fs.mkdtempSync(path.join(os.tmpdir(), 'demo-app-'));
  t.after(() => fs.rmSync(memoryDir, { recursive: true, force: true }));
  const repo = new MemFsRepo({ memoryDir });
  repo.commitAll = () => {};
  const write = (p, body) => repo.writeFile('projects/' + p, body, { autoCommit: false });
  write('a.md', '春季');
  write('b.md', '夏季计划');
  write('c.md', '---\nsensitive: true\n---\n私密');
  write('MEMORY.md', '[夏](b.md)');
  const ask = async docs => {
    assert.equal(docs.length, 2);
    return { groups: [{ sources: [0,1], outputs: [{ target: 0, sections: [
      { title: '季节', summary: '春夏', keys: ['0.0','1.0'] },
    ] }] }] };
  };
  await assert.rejects(planOrganization(repo, async docs => {
    const response = await ask(docs);
    response.groups[0].outputs[0].sections[0].keys.pop();
    return response;
  }), /遗漏/);
  const plan = await planOrganization(repo, ask);
  const inst = { repo, index: { syncFromRepo: async () => {} } };
  write('a.md', '新内容');
  await assert.rejects(applyOrganization(inst, plan, () => {}), /变化/);
  write('a.md', '春季');
  await applyOrganization(inst, plan, changes => assert.equal(changes.length, 3));
  assert.match(repo.readFile('projects/a.md').raw, /春季\s+夏季计划/);
  assert.equal(repo.readFile('projects/MEMORY.md').raw, '[夏](a.md)');
  assert.throws(() => repo.readFile('projects/b.md'));
});

import { MemoryBodyManager } from '../core/memory/body-manager.mjs';

test('历史追问等待拆词补查，连续提问复用已读证据并在更新后重查', async () => {
  const log = { nextSeq: 0, turns: [] };
  const cooldown = { turnIndex: 0, chunks: new Map(), facts: new Map() };
  const queries = [];
  const inst = {
    meta: { id: 'demo', name: 'demo' }, transcripts: [], turnCount: 0,
    facts: { listOpenLoops: () => [], queryRelevantFacts: () => [] },
    index: {
      getCorePaths: () => ['persona.md'],
      async search(q, opts) {
        queries.push(q);
        assert.equal(opts.strictMode, true);
        assert.deepEqual(opts.excludePaths, ['persona.md']);
        return { debug: { elapsedMs: 1 }, results: q === '春游' ? [
          { path: 'projects/a.md', lineStart: 1, lineEnd: 2, tokens: 10, snippet: '计划三月出发' },
        ] : [] };
      },
    },
  };
  const manager = {
    config: {}, lockSession() {}, recordActivity() {}, lastRecallBySession: new Map(),
    getSessionState: () => ({ mode: 'body', bodyId: 'demo', sessionId: 's' }),
    getBodyInstance: async () => inst, _getOrCreateSessionTranscript: () => log,
    _getOrCreateCooldown: () => cooldown, _consumePendingDeltas: () => '',
  };
  const recall = q => MemoryBodyManager.prototype.onUserMessage.call(manager, 's', q);
  assert.match(await recall('还记得春游？'), /计划三月出发/);
  assert.match(await recall('还记得春游？'), /复用/);
  assert.equal(queries.filter(q => q === '春游').length, 1);
  inst.index.revision = 1;
  assert.match(await recall('还记得春游？'), /复用/);
  assert.equal(queries.filter(q => q === '春游').length, 2);
  assert.match(await recall('还记得秋游？'), /没有找到相关证据/);
  const count = queries.length;
  cooldown.toolPaths.add('projects/a.md');
  cooldown.readRevision = inst.index.revision;
  assert.match(await recall('继续讲'), /沿用上轮已读原文/);
  assert.equal(queries.length, count);
});

import { proposeQuoteRepair, applyPersonaAuditReport } from '../core/memory/curator-engine.mjs';

test('单句修复需预览确认，回读核验后仅刷新匹配的会话', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'demo-app-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const repo = new MemFsRepo({ memoryDir: path.join(dir, 'demo') });
  repo.commitAll = () => {};
  const reportsFile = path.join(dir, 'reports.json');
  const quote = '每次都要反驳';
  repo.writeFile('persona.md', '---\nname: demo\n---\n' + quote + '\n其他内容\n', { autoCommit: false });
  fs.writeFileSync(reportsFile, JSON.stringify([{ id: 'a', status: 'no_changes', inspectedFiles: ['persona.md'],
    rootCauses: [{ file: 'persona.md', verified: true, exactQuote: quote }] }]));
  const bodyInstance = { repo, meta: { id: 'a' }, index: { syncFromRepo: async () => {} } };
  const proposal = proposeQuoteRepair({ bodyInstance, reportsFile, reportId: 'a', causeIndex: 0, replacement: '先听对方说完' });
  assert.ok(repo.readFile('persona.md').raw.includes(quote));
  const manager = Object.assign(Object.create(MemoryBodyManager.prototype), {
    frozenPrefixBySession: new Map([['s', { bodyId: 'a' }], ['b', { bodyId: 'b' }]]),
    pendingDeltasBySession: new Map(), lastRecallBySession: new Map([['s', { bodyId: 'a' }]]),
    recallCooldownBySession: new Map([['s', {}]]),
  });
  const applied = await applyPersonaAuditReport({ bodyInstance, reportsFile, reportId: proposal.id,
    onDelta: delta => manager.refreshAfterRepair('a', delta) });
  assert.deepEqual(applied.verifiedWrites, ['persona.md']);
  assert.match(repo.readFile('persona.md').raw, /先听对方说完\n其他内容/);
  assert.deepEqual([...manager.frozenPrefixBySession.keys()], ['b']);
  assert.equal(manager.lastRecallBySession.size, 0);
});

import { undoRepair, repairBatch } from '../core/memory/persona-repair.mjs';

test('反馈触发跨文件自动修复，补查后写入，可撤销且不覆盖新编辑', async t => {
  const stateDir = fs.mkdtempSync(path.join(os.tmpdir(), 'demo-app-'));
  let calls = 0;
  const rules = [['persona.md', '每次都必须提出批评', '先了解诉求'], ['style.md', '每次都逐条反驳', '按需讨论不同意见']];
  const hostServicesProvider = () => ({
    agentDefaultModel: { currentSelection: () => ({ provider: 'mock', model: 'test' }) },
    llm: {
      listProviders: () => [{ id: 'mock', models: [{ id: 'test' }] }],
      async *stream() {
        calls++;
        yield { type: 'text-delta', text: JSON.stringify({
          summary: '修复僵化表达',
          rootCauses: rules.map(([file, exactQuote]) => ({ file, exactQuote, causeCategory: 'rigid_rule' })),
          fileUpdates: calls === 1 ? [] : rules.map(([path, oldString, newString]) =>
            ({ path, mode: 'patch', edits: [{ oldString, newString }] })),
        }) };
        yield { type: 'finish', reason: { kind: 'stop' } };
      },
    },
  });
  const manager = new MemoryBodyManager({ stateDir, personaAuditThreshold: 1, hostServicesProvider });
  t.after(() => { manager.close(); fs.rmSync(stateDir, { recursive: true, force: true }); });
  await manager.init();
  const id = manager.config.defaultBodyId;
  const inst = await manager.getBodyInstance(id);
  for (const [file, old] of rules) inst.repo.writeFile(file, '# 规则\n' + old + '\n保留这行\n');
  await inst.index.syncFromRepo(inst.repo);
  await manager.addFeedback(id, { issue: '日常闲聊总是反驳', evidenceSnapshot: {recalled: rules.map(([path,snippet]) => ({path,snippet}))} });
  for (let i = 0; i < 200 && manager.autoPersonaAuditInFlight.has(id); i++)
    await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(calls, 2);
  const file = manager._auditReportsFile(inst);
  const [report] = JSON.parse(fs.readFileSync(file));
  assert.equal(report.status, 'applied');
  assert.equal(report.repairs.length, 2);
  assert.equal((await manager.listFeedback(id)).length, 0);
  for (const [p,,next] of rules) assert.equal(inst.repo.readFile(p).raw, '# 规则\n' + next + '\n保留这行\n');
  const after = inst.repo.readFile('style.md').raw;
  inst.repo.writeFile('style.md', '新编辑');
  await assert.rejects(undoRepair(inst, file, report.id), /变化/);
  inst.repo.writeFile('style.md', after);
  await undoRepair(inst, file, report.id);
  for (const [p, old] of rules) assert.equal(inst.repo.readFile(p).raw, '# 规则\n' + old + '\n保留这行\n');
});

test('索引失败恢复修复前的原文', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'demo-app-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const repo = new MemFsRepo({ memoryDir: path.join(dir, 'demo') });
  repo.writeFile('persona.md', '原文', { autoCommit: false });
  let count = 0;
  const inst = { repo, meta: { id: 'demo' }, index: { async syncFromRepo() { if (!count++) throw new Error('模拟失败'); } } };
  await assert.rejects(repairBatch(inst, path.join(dir, 'reports.json'), [{ path: 'persona.md', before: '原文', after: '新版' }]), /模拟失败/);
  assert.equal(repo.readFile('persona.md').raw, '原文');
  assert.equal(count, 2);
});
