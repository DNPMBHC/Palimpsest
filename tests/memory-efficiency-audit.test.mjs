import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MemFsRepo, rewriteRelativeLinks, serializeFrontmatter } from '../core/memory/fs-repo.mjs';
import { HybridMemoryIndex } from '../core/memory/hybrid-index.mjs';
import { MemoryBodyManager } from '../core/memory/body-manager.mjs';
import { archiveCoreSnapshot } from '../core/memory/curator-engine.mjs';
import { createHostDreamModelCaller, pickFastModelRoute, runMicroScribe } from '../core/memory/micro-scribe.mjs';
import { compactPromptWindowText, findSemanticSplitIndex, parseUploadedExport } from '../core/memory/chat-importer.mjs';
import { planIdentityCandidates } from '../core/memory/import-identity-plan.mjs';
import { buildCompleteEntityViews } from '../core/memory/import-views.mjs';
import { PalimpsestRuntime } from '../plugin/host/index.mjs';

function makeTmpDir(prefix = 'palimpsest-eff-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

test('P0: 大规模记忆仓目录树自动折叠压缩，避免 System Prompt 暴涨', () => {
  const dir = makeTmpDir();
  try {
    const repo = new MemFsRepo({ memoryDir: dir, agentName: 'TestAgent' });
    repo.ensureInitialized();
    for (let i = 0; i < 60; i += 1) {
      repo.writeFile(
        `reference/topics/topic-${i}.md`,
        serializeFrontmatter({ name: `topic-${i}`, description: `主题 ${i} 的详细说明` }, `# Topic ${i}\n内容 ${i}\n`),
        { autoCommit: false }
      );
    }
    repo.writeFile(
      'reference/imports/run-log.md',
      serializeFrontmatter({ name: 'run-log', description: '机器导入日志' }, '# log\n' + 'x'.repeat(2000)),
      { autoCommit: false }
    );
    repo.writeFile(
      'reference/sources/window-1.md',
      serializeFrontmatter({ name: 'window-1', description: '原始切片' }, '# window\nhello'),
      { autoCommit: false }
    );

    const { stablePrefix, breakdown } = repo.compileFrozenSystemPrefix({ agentName: 'TestAgent' });
    assert.ok(breakdown.indexTreeTokens < 600, `目录树应折叠控制在 600 tokens 以内，实际 ${breakdown.indexTreeTokens}`);
    assert.ok(stablePrefix.includes('reference/topics/'), '应保留二级目录聚合摘要');
    assert.ok(!stablePrefix.includes('reference/imports/run-log.md'), '不应将机器导入日志平铺进前缀');
    assert.ok(!stablePrefix.includes('reference/sources/window-1.md'), '不应将原始窗口切片平铺进前缀');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('P0: 归档核心记忆时自动重写相对链接，杜绝 BROKEN_LINK 死链', () => {
  const dir = makeTmpDir();
  try {
    const repo = new MemFsRepo({ memoryDir: dir, agentName: 'TestAgent' });
    repo.ensureInitialized();
    repo.writeFile(
      'reference/episodes/2026-11.md',
      serializeFrontmatter({ name: 'ep', description: '十一月事件' }, '# 2026-11\n### [evt-1] 测试事件\n内容\n'),
      { autoCommit: false }
    );

    const oldHuman = serializeFrontmatter(
      { name: 'human', description: '用户画像' },
      `# 用户画像\n\n${'用户偏好简洁高效的工程方案。'.repeat(20)}\n- 关键事件：[雨夜讨论](reference/episodes/2026-11.md#evt-1)\n`
    );
    const archivedPath = archiveCoreSnapshot(repo, 'human.md', oldHuman, { reason: '测试归档' });
    assert.ok(archivedPath && archivedPath.startsWith('archive/core-history/'));
    const archived = repo.readFile(archivedPath);
    assert.ok(archived.raw.includes('(../../reference/episodes/2026-11.md#evt-1)'), '相对路径应正确重写为 ../../reference/...');

    const lint = repo.lint();
    const broken = lint.issues.filter((i) => i.code === 'BROKEN_LINK');
    assert.equal(broken.length, 0, `归档后不应出现任何死链，实际: ${JSON.stringify(broken)}`);

    // 验证同级迁移和外链不受影响
    assert.equal(
      rewriteRelativeLinks('[外链](https://example.com) [锚点](#sec)', 'a.md', 'dir/b.md'),
      '[外链](https://example.com) [锚点](#sec)'
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('P0: 混合索引排除 reference/imports 日志入库，且 PPR 不经 reference/sources 星型枢纽污染', async () => {
  const dir = makeTmpDir();
  const dbPath = path.join(dir, 'index.sqlite');
  try {
    const repo = new MemFsRepo({ memoryDir: dir, agentName: 'TestAgent' });
    repo.ensureInitialized();
    repo.writeFile(
      'reference/imports/huge-run.md',
      serializeFrontmatter({ name: 'huge', description: '机器日志' }, '# huge\n火星探测专属关键词\n'),
      { autoCommit: false }
    );
    repo.writeFile(
      'reference/sources/win-1.md',
      serializeFrontmatter({ name: 'win-1', description: '原始切片' }, '# win\n咖啡与编程混在一起\n'),
      { autoCommit: false }
    );
    repo.writeFile(
      'reference/topics/coffee.md',
      serializeFrontmatter({ name: 'coffee', description: '咖啡主题' }, '# 咖啡\n拿铁拉花，出处 [源](../sources/win-1.md)\n'),
      { autoCommit: false }
    );
    repo.writeFile(
      'reference/topics/unrelated-tax.md',
      serializeFrontmatter({ name: 'tax', description: '税务主题' }, '# 税务\n增值税申报，出处 [源](../sources/win-1.md)\n'),
      { autoCommit: false }
    );

    const index = new HybridMemoryIndex(dbPath);
    await index.syncFromRepo(repo);

    // 1. reference/imports/ 不应进入索引
    const impSearch = await index.search('火星探测专属关键词', { topK: 5, strictMode: false });
    assert.equal(impSearch.results.length, 0, 'reference/imports/ 机器日志不应进入检索索引');

    // 2. strictMode 下搜索“拿铁拉花”不应经 reference/sources/win-1.md 枢纽扩散出无关的税务主题
    const coffeeSearch = await index.search('拿铁拉花', { topK: 5, strictMode: true });
    assert.ok(coffeeSearch.results.some((r) => r.path === 'reference/topics/coffee.md'));
    assert.ok(
      !coffeeSearch.results.some((r) => r.path === 'reference/topics/unrelated-tax.md' || r.path === 'reference/sources/win-1.md'),
      '不应经 reference/sources 枢纽扩散出无关 topic 或返回原始切片'
    );
    index.close();
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('P1: autoPrefetch 开关真实生效，且 pickFastModelRoute 优先轻量非推理模型', async () => {
  const dir = makeTmpDir();
  try {
    const manager = new MemoryBodyManager({ stateDir: dir, autoPrefetch: false });
    await manager.init();
    const inst = await manager.getBodyInstance(manager.config.defaultBodyId);
    inst.repo.writeFile(
      'reference/topics/guitar.md',
      serializeFrontmatter({ name: 'guitar', description: '吉他练习' }, '# 吉他\n用户每周五晚上练习指弹吉他。\n')
    );
    await inst.index.syncFromRepo(inst.repo);

    // autoPrefetch 关闭时，不应自动检索注入 guitar.md
    const recalledOff = await manager.onUserMessage('sess-off', '我周五晚上一般练什么乐器？');
    assert.ok(!recalledOff.includes('guitar.md'), 'autoPrefetch=false 时不应自动预取注入记忆');

    // 打开后立即恢复正常预取
    manager.updateGlobalSettings({ autoPrefetch: true });
    const recalledOn = await manager.onUserMessage('sess-on', '我周五晚上一般练什么乐器？');
    assert.ok(recalledOn.includes('guitar.md'), 'autoPrefetch=true 时应正常预取注入记忆');
    manager.close();

    // pickFastModelRoute 避开 deepseek-reasoner，优先选 deepseek-chat
    const route = await pickFastModelRoute({
      agentDefaultModel: { currentSelection: () => ({ provider: 'deepseek', model: 'deepseek-reasoner' }) },
      llm: {
        listProviders: () => [
          {
            id: 'deepseek',
            models: [{ id: 'deepseek-reasoner' }, { id: 'deepseek-chat' }],
          },
        ],
      },
    });
    assert.equal(route?.model, 'deepseek-chat');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('P1: Micro-Scribe 自动维护子目录 MEMORY.md 且低推理调用；Dream 适配器暴露完整参数并折叠旧工具结果', async () => {
  const dir = makeTmpDir();
  try {
    const repo = new MemFsRepo({ memoryDir: dir, agentName: 'TestAgent' });
    repo.ensureInitialized();
    const index = new HybridMemoryIndex(path.join(dir, 'index.sqlite'));
    const { TemporalFactsStore } = await import('../core/memory/temporal-facts.mjs');
    const facts = new TemporalFactsStore(index.db);
    await index.syncFromRepo(repo);

    let capturedReasoningEffort = null;
    let capturedDreamSystem = '';
    let capturedDreamUser = '';

    const fakeHost = {
      agentDefaultModel: { currentSelection: () => ({ provider: 'mock', model: 'mock-mini' }) },
      llm: {
        listProviders: () => [{ id: 'mock', models: [{ id: 'mock-mini' }] }],
        stream: (req) => {
          capturedReasoningEffort = req.reasoningEffort;
          capturedDreamSystem = req.system;
          capturedDreamUser = req.messages?.[0]?.content?.[0]?.text || '';
          const payload = req.system.includes('潜意识记忆捕手')
            ? JSON.stringify({
                has_signal: true,
                episodes: [{ temp_id: '$e1', title: '和阿明爬山', summary: '周末和朋友阿明去香山徒步。', salience: 'medium' }],
                summary_updates: [
                  {
                    path: 'reference/people/aming.md',
                    mode: 'append',
                    title: '阿明',
                    description: '喜欢徒步的朋友',
                    content: '周末一起去香山徒步（参见：{{$e1}}）。',
                  },
                ],
                facts: [],
                open_loops: [],
                feedbacks: [],
              })
            : JSON.stringify({ done: true, summary: 'ok', tool_calls: [] });
          return {
            async *[Symbol.asyncIterator]() {
              yield { type: 'text-delta', text: payload };
              yield { type: 'finish', reason: { kind: 'stop' } };
            },
          };
        },
      },
    };

    const res = await runMicroScribe({
      hostServices: fakeHost,
      bodyInstance: { meta: { id: 'default', name: 'TestAgent' }, repo, index, facts },
      turns: [
        { role: 'user', text: '这周末和老朋友阿明去香山徒步了，走得挺开心' },
        { role: 'assistant', text: '听起来很放松！' },
      ],
    });
    assert.equal(res.skipped, false);
    assert.equal(capturedReasoningEffort, 'low', 'Micro-Scribe 应使用低推理档位节省 Token');
    const dirIdx = repo.readFile('reference/people/MEMORY.md');
    assert.ok(dirIdx.raw.includes('(aming.md)'), '新建人物文件应自动登记到子目录 MEMORY.md 索引');

    const dreamCaller = await createHostDreamModelCaller(fakeHost);
    const hugeToolResult = 'A'.repeat(2000);
    await dreamCaller({
      messages: [
        { role: 'system', content: 'sys' },
        { role: 'user', content: 'start' },
        { role: 'tool', tool_call_id: 'c1', content: hugeToolResult },
        { role: 'assistant', content: 'step 2' },
        { role: 'tool', tool_call_id: 'c2', content: 'latest tool result' },
      ],
      tools: [
        {
          function: {
            name: 'record_temporal_fact',
            description: '记录事实',
            parameters: {
              properties: {
                subject: { type: 'string' },
                valid_from: { type: 'string', description: 'YYYY-MM-DD' },
              },
              required: ['subject'],
            },
          },
        },
      ],
    });
    assert.ok(capturedDreamSystem.includes('valid_from?(string: YYYY-MM-DD)'), 'Dream 工具描述应包含可选参数与说明');
    assert.ok(capturedDreamUser.includes('已折叠以节省 Token'), 'Dream 多轮调用应折叠早先轮次的超长工具返回');
    assert.ok(capturedDreamUser.includes('latest tool result'), '最近轮次的工具返回应完整保留');
    index.close();
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('导入源头优化: 超大文本自动拆分、语义边界切分与超长代码块折叠', () => {
  // 1. 超大纯文本（>250KB）按自然轮次拆分
  const turn = `User: 今天我们继续推进项目架构重构。\nAssistant: ${'这是一段详细的架构说明与讨论记录。'.repeat(60)}\n`;
  const hugeText = turn.repeat(260);
  assert.ok(hugeText.length > 260000);
  const convs = parseUploadedExport('huge-chat.txt', Buffer.from(hugeText, 'utf8'));
  assert.ok(convs.length >= 3, `超大文本应自动拆分为多段逻辑对话，实际 ${convs.length}`);
  assert.ok(convs[0].title.includes('第 1/'));

  // 2. 语义边界切分优先按空行/句末切分
  const sample = '第一段内容足够长用来测试空行切分。\n\n第二段讨论核心目标。第三句继续补充细节，不应该在中间被强行切断。';
  const cutPara = findSemanticSplitIndex(sample, 0, 26);
  assert.equal(sample.slice(0, cutPara), '第一段内容足够长用来测试空行切分。\n\n', '应优先在空行段落边界切分');
  const cutSent = findSemanticSplitIndex(sample, cutPara, 18);
  assert.equal(sample.slice(cutPara, cutSent), '第二段讨论核心目标。', '无空行时应优先在中文句末标点切分');

  // 3. 超长纯代码块折叠
  const code = '```js\n' + 'const x = 1;\n'.repeat(200) + '```';
  const compacted = compactPromptWindowText(`前面讨论\n${code}\n后面结论`);
  assert.ok(compacted.includes('代码块已折叠以节省提取 Token'));
  assert.ok(compacted.length < code.length / 2);
});

test('导入源头优化: 去分隔符规范化键召回同义分裂实体，且共现事件自动生成跨实体互链', async () => {
  // 1. book-evolve 与 BookEvolve 自动进入同一候选对
  const objA = { entityId: 'ent-a', type: 'project', name: 'Book-Evolve', mention: 'Book-Evolve', contextKind: 'reported', observations: [] };
  const objB = { entityId: 'ent-b', type: 'project', name: 'bookevolve', mention: 'bookevolve', contextKind: 'reported', observations: [] };
  const plan = planIdentityCandidates([objA, objB], new Set(['ent-a', 'ent-b']));
  assert.equal(plan.candidates.length, 1, '忽略连字符与大小写后应召回为候选合并对');
  assert.ok(plan.candidates[0].reasons.includes('normalized-name'));

  // 2. 共现事件自动生成跨实体相对链接
  const dir = makeTmpDir();
  try {
    const repo = new MemFsRepo({ memoryDir: dir, agentName: 'TestAgent' });
    repo.ensureInitialized();
    const entities = [
      { entityId: 'ent-p1', type: 'person', name: '小A', mention: '小A', role: '合伙人', resolution: 'resolved', observations: [] },
      { entityId: 'ent-pr1', type: 'project', name: 'BookEvolve', mention: 'BookEvolve', role: '核心项目', resolution: 'resolved', observations: [] },
    ];
    const events = [
      {
        eventId: 'evt-1',
        date: '2026-12-10',
        title: '确定 BookEvolve 上线排期',
        detail: '和小A一起敲定了 BookEvolve 的首版排期。',
        anchorRef: 'reference/episodes/2026-12.md#evt-1',
        entityIds: ['ent-p1', 'ent-pr1'],
      },
    ];
    const views = await buildCompleteEntityViews({
      entities,
      events,
      facts: [],
      repo,
      targetPath: (e) => (e.type === 'person' ? `reference/people/${e.entityId}.md` : `projects/${e.entityId}.md`),
      callJson: async () => ({ fileUpdates: [] }),
      systemPrompt: 'test',
    });
    const personView = views.find((v) => v.path === 'reference/people/ent-p1.md');
    const projectView = views.find((v) => v.path === 'projects/ent-pr1.md');
    assert.ok(personView.content.includes('[BookEvolve](../../projects/ent-pr1.md)'), '人物页应自动链接共现项目页');
    assert.ok(projectView.content.includes('[小A](../reference/people/ent-p1.md)'), '项目页应自动链接共现人物页');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('前端链接跳转后端契约: readFile 返回 resolvedLinks 语义着色 + anchorLine 定位，memory:resolveLink RPC 正常响应', async () => {
  const dir = makeTmpDir();
  try {
    const runtime = new PalimpsestRuntime({ stateDir: dir });
    await runtime.init();
    const bodyId = runtime.manager.config.defaultBodyId;
    const inst = await runtime.resolveBody(bodyId);

    inst.repo.writeFile(
      'reference/episodes/2026-12.md',
      serializeFrontmatter(
        { name: 'ep-2026-12', description: '十二月情景账本' },
        '# 2026-12\n\n<a id="evt-demo-1"></a>\n### [evt-demo-1] 2026-12-10 · 雨夜咖啡\n- 客观经过：聊了很久。\n'
      )
    );
    inst.repo.writeFile(
      'reference/people/xiao-a.md',
      serializeFrontmatter(
        { name: 'xiao-a', description: '重要伙伴小A' },
        '# 小A\n\n- 共同经历：[雨夜咖啡](../episodes/2026-12.md#evt-demo-1)\n- 缺失链接：[不存在](../../projects/missing.md)\n'
      )
    );

    const fileRes = await runtime.handleRpc('memory:read', { bodyId, path: 'reference/people/xiao-a.md' });
    assert.equal(fileRes.resolvedLinks.length, 2);
    const epLink = fileRes.resolvedLinks.find((l) => l.target === 'reference/episodes/2026-12.md');
    assert.equal(epLink.exists, true);
    assert.equal(epLink.kind, 'episode');
    assert.equal(epLink.anchor, 'evt-demo-1');
    assert.equal(epLink.color, '#b45309');
    assert.equal(epLink.description, '十二月情景账本');

    const brokenLink = fileRes.resolvedLinks.find((l) => l.target === 'projects/missing.md');
    assert.equal(brokenLink.exists, false);
    assert.equal(brokenLink.kind, 'broken');
    assert.equal(brokenLink.color, '#dc2626');

    // 验证 memory:resolveLink 与 memory:read(anchor) 精准定位行号
    const resolved = await runtime.handleRpc('memory:resolveLink', {
      bodyId,
      fromPath: 'reference/people/xiao-a.md',
      href: '../episodes/2026-12.md#evt-demo-1',
    });
    assert.equal(resolved.exists, true);
    assert.equal(resolved.target, 'reference/episodes/2026-12.md');
    assert.ok(Number.isInteger(resolved.anchorLine) && resolved.anchorLine >= 1);

    const jumped = await runtime.handleRpc('memory:read', {
      bodyId,
      path: resolved.target,
      anchor: resolved.anchor,
    });
    assert.equal(jumped.anchorLine, resolved.anchorLine);
    runtime.close();
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('无记忆根因人设诊疗深化: 案发现场抓拍、反禁令补丁自动纠偏、攒满自动提案与批准/驳回闭环', async () => {
  const dir = makeTmpDir();
  try {
    let callCount = 0;
    const capturedCalls = [];
    const fakeLlm = {
      listProviders: () => [{ id: 'mock', models: [{ id: 'mock-pro' }] }],
      stream: (req) => {
        callCount += 1;
        capturedCalls.push({ system: req.system, user: req.messages?.[0]?.content?.[0]?.text || '', reasoningEffort: req.reasoningEffort });
        // 第 1 次故意输出 Letta 式负面禁令补丁，验证反禁令守卫触发自动纠偏重生成
        const badPatchPersona = [
          '---',
          'name: persona',
          'description: 伙伴人设',
          '---',
          '# 测试伙伴',
          '- 始终保持绝对理性、直接指出用户逻辑漏洞。',
          '- 不要在用户倾诉时说教。',
          '- 严禁使用冷冰冰的语气。',
          '- 禁止打断用户情绪。',
        ].join('\n');
        // 第 2 次纠偏后改为删减与弹性语境重塑
        const goodPersona = [
          '---',
          'name: persona',
          'description: 伙伴人设',
          '---',
          '# 测试伙伴',
          '- 讨论技术与方案时清晰直接；日常倾诉或疲惫时先自然陪伴，再按需一起想办法。',
        ].join('\n');
        const payload = JSON.stringify({
          summary: '定位到 persona.md 中“始终保持绝对理性、直接指出用户逻辑漏洞”导致日常聊天说教感过重，已改为按语境弹性表达。',
          rootCauses: [
            {
              file: 'persona.md',
              exactQuote: '始终保持绝对理性、直接指出用户逻辑漏洞。',
              causeCategory: 'rigid_rule',
              causalChain: '该绝对化条款迫使 AI 在用户疲惫倾诉时仍强行挑错说教。',
            },
          ],
          changes: [{ type: 'soften', file: 'persona.md', explanation: '移除绝对化指令，改为按场景自然切换' }],
          fileUpdates: [{ path: 'persona.md', content: callCount === 1 ? badPatchPersona : goodPersona }],
        });
        return {
          async *[Symbol.asyncIterator]() {
            yield { type: 'text-delta', text: payload };
            yield { type: 'finish', reason: { kind: 'stop' } };
          },
        };
      },
    };

    const runtime = new PalimpsestRuntime({
      stateDir: dir,
      llm: fakeLlm,
      agentDefaultModel: { currentSelection: () => ({ provider: 'mock', model: 'mock-pro' }) },
      personaAuditThreshold: 2,
    });
    await runtime.init();
    const bodyId = runtime.manager.config.defaultBodyId;
    const inst = await runtime.resolveBody(bodyId);

    const originalPersona = [
      '---',
      'name: persona',
      'description: 伙伴人设',
      '---',
      '# 测试伙伴',
      '- 始终保持绝对理性、直接指出用户逻辑漏洞。',
      '- 平时像熟识多年的朋友一样交流。',
    ].join('\n');
    inst.repo.writeFile('persona.md', originalPersona);
    inst.repo.writeFile(
      'reference/topics/overtime.md',
      serializeFrontmatter({ name: 'overtime', description: '加班吐槽' }, '# 加班\n最近连续加班非常疲惫。\n')
    );
    await inst.index.syncFromRepo(inst.repo);

    // 模拟真实对话产生案发现场（用户倾诉 + 当轮召回 overtime.md + AI 说教回复）
    await runtime.prefetchForUserMessage('sess-audit', '今天加班累死了，真不想动');
    await runtime.onAssistantMessage('sess-audit', '你应该先反思一下时间管理效率低下的逻辑漏洞。');

    // 第 1 条反馈：自动抓拍案发现场，未达阈值(2)不自动触发诊疗
    const fb1 = await runtime.manager.addFeedback(bodyId, {
      issue: '我只是吐槽加班累，你别老教训我',
      context: '倾诉疲惫时被说教',
      source: 'chat',
      sessionId: 'sess-audit',
    });
    assert.ok(fb1.evidenceSnapshot?.turns?.some((t) => t.text.includes('逻辑漏洞')), '应自动抓拍 AI 触发不适的原话');
    assert.ok(fb1.evidenceSnapshot?.recalledPaths?.includes('reference/topics/overtime.md'), '应抓拍当轮动态召回的记忆路径');

    // 第 2 条反馈：攒满阈值(2)，自动在后台触发无记忆独立根因诊疗提案（proposal，不直接覆写 persona.md）
    await runtime.manager.addFeedback(bodyId, {
      issue: '语气还是太硬像老师批改作业',
      context: '日常闲聊语气生硬',
      source: 'chat',
      sessionId: 'sess-audit',
    });

    // 等待后台异步 proposal 完成
    let reports = [];
    for (let i = 0; i < 40; i += 1) {
      reports = await runtime.handleRpc('curator:listReports', { bodyId });
      if (reports.some((r) => r.status === 'pending_review')) break;
      await new Promise((r) => setTimeout(r, 40));
    }
    const proposal = reports.find((r) => r.status === 'pending_review');
    assert.ok(proposal, '攒满反馈阈值后应自动生成 pending_review 诊疗提案');
    assert.equal(proposal.trigger, 'auto_threshold');
    assert.equal(proposal.auditorIsolation, 'stateless-no-memory');
    assert.equal(callCount, 2, '第 1 版禁令补丁应触发反禁令守卫自动纠偏重生成');
    assert.equal(capturedCalls[0].reasoningEffort, 'medium', '根因审查默认应使用稳健的中等推理档位防止思考耗尽截断');
    assert.ok(!capturedCalls[0].system.includes('<core_memory>'), '无记忆审计器系统提示词绝不可注入记忆体核心记忆');
    assert.ok(capturedCalls[0].user.includes('reference/topics/overtime.md'), '全景证据应包含案发现场当轮召回的记忆文件');
    assert.equal(proposal.rootCauses[0].verified, true, '根因原文引用应通过逐字核验');
    assert.ok(/^L\d+/.test(proposal.rootCauses[0].lineRange), '应标出精确行号');
    assert.equal(proposal.guardrail.passed, true, '纠偏后的提案应通过反禁令补丁守卫');

    // 提案未批准前，主仓 persona.md 保持原样未被静默覆写
    assert.ok(inst.repo.readFile('persona.md').raw.includes('始终保持绝对理性'));

    // 批准提案：自动归档旧人设、写入新人设、解决关联反馈
    const applied = await runtime.handleRpc('curator:applyAuditReport', { bodyId, reportId: proposal.id });
    assert.equal(applied.status, 'applied');
    assert.ok(applied.archivedSnapshots.some((p) => p.startsWith('archive/persona-history/')));
    assert.ok(inst.repo.readFile('persona.md').raw.includes('日常倾诉或疲惫时先自然陪伴'));
    const remainingFb = await runtime.handleRpc('curator:listFeedback', { bodyId });
    assert.equal(remainingFb.length, 0, '批准提案后关联的待处理反馈应自动标为 resolved');

    // 验证手动 proposal + reject 闭环
    const manualProp = await runtime.handleRpc('curator:runAudit', { bodyId, userNote: '再看看', applyMode: 'proposal' });
    if (manualProp.status === 'pending_review') {
      const rejected = await runtime.handleRpc('curator:rejectAuditReport', { bodyId, reportId: manualProp.id });
      assert.equal(rejected.status, 'rejected');
    }
    runtime.close();
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('导入到目标文件夹回归: 已归档旧会话不被误复用，重新导入生成全新可见会话并含 session/end-seed', async () => {
  const dir = makeTmpDir();
  const targetDir = path.join(dir, '资料');
  fs.mkdirSync(targetDir, { recursive: true });
  const stateFile = path.join(dir, 'session-imports.json');
  try {
    const { writeConversationToDshSession } = await import('../core/memory/chat-importer.mjs');
    const savedSessions = new Map();
    const attached = [];
    const archivedIds = new Set();

    const hostServices = {
      sessionPersistence: {
        create: async (header) => {
          const events = [];
          savedSessions.set(header.id, { header, events });
          return {
            append: async (evs) => { events.push(...evs); },
            flush: async () => {},
            close: async () => {},
          };
        },
        inspect: async (id) => savedSessions.get(id) || null,
        list: async () => [...savedSessions.values()].map((s) => ({ id: s.header.id, header: s.header })),
      },
      workspaceRegistry: {
        getArchivedSessionIds: () => [...archivedIds],
        list: () => [
          {
            id: 'ws-docs',
            title: '资料',
            path: targetDir,
            attachSession: async (sid) => { attached.push(sid); },
          },
        ],
      },
    };

    const conv = {
      id: 'conv-1',
      title: '测试聊天',
      source: 'deepseek-v3',
      createdAt: '2026-12-01T10:00:00.000Z',
      messages: [
        { role: 'user', text: '你好，帮我整理资料', timestamp: '2026-12-01T10:00:01.000Z' },
        { role: 'assistant', text: '好的，没问题！', timestamp: '2026-12-01T10:00:05.000Z' },
      ],
    };

    // 第 1 次导入
    const first = await writeConversationToDshSession(hostServices, conv, targetDir, { stateFile });
    assert.equal(first.reused, false);
    const firstEvents = savedSessions.get(first.sessionId).events;
    assert.ok(firstEvents.some((e) => e.type === 'session/end-seed'), '导入的 DSH v4 会话应包含 session/end-seed');
    const titleEv = firstEvents.find((e) => e.type === 'session/title');
    assert.ok(Array.isArray(titleEv?.data?.messageSeqs) && titleEv.data.messageSeqs.length === 1, 'session/title 应绑定首条用户消息 seq');

    // 模拟用户在 DSH 中归档了第 1 次导入的会话，然后再次导入到同一个「资料」文件夹
    archivedIds.add(first.sessionId);
    const second = await writeConversationToDshSession(hostServices, conv, targetDir, { stateFile });
    assert.equal(second.reused, false, '已归档会话绝不应被静默复用');
    assert.notEqual(second.sessionId, first.sessionId, '应分配全新的可见 sessionId');
    assert.equal(attached.at(-1), second.sessionId, '新会话应成功挂载到目标「资料」工作区');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('最近分析缓存清理回归: purgeImportRunCaches 一并清理 import-publications 与 import-ledgers', async () => {
  const dir = makeTmpDir();
  try {
    const { purgeImportRunCaches } = await import('../core/memory/import-history.mjs');
    const bodyDir = path.join(dir, 'bodies-state', 'body-x');
    const pubDir = path.join(bodyDir, 'import-publications', 'publication-abc123-test1');
    const otherPubDir = path.join(bodyDir, 'import-publications', 'publication-other999-test2');
    const ledgerFile = path.join(bodyDir, 'import-ledgers', 'run-abc123.json');
    fs.mkdirSync(pubDir, { recursive: true });
    fs.mkdirSync(otherPubDir, { recursive: true });
    fs.mkdirSync(path.dirname(ledgerFile), { recursive: true });
    fs.writeFileSync(path.join(pubDir, 'draft.txt'), 'draft');
    fs.writeFileSync(ledgerFile, '{}');

    const res = purgeImportRunCaches(dir, { bodyId: 'body-x', importRunId: 'run-abc123' });
    assert.equal(res.publicationDirectories, 1);
    assert.equal(res.ledgerFiles, 1);
    assert.equal(fs.existsSync(pubDir), false, '目标运行的发布草稿目录应被清除');
    assert.equal(fs.existsSync(ledgerFile), false, '目标运行的私有账本文件应被清除');
    assert.equal(fs.existsSync(otherPubDir), true, '其他运行的发布目录不应受影响');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('格式检查自动修复回归: autoFixLint 自动修复归档导致的相对路径漂移死链并保留锚点', () => {
  const dir = makeTmpDir();
  try {
    const repo = new MemFsRepo({ memoryDir: dir, agentName: 'TestAgent' });
    repo.ensureInitialized();
    repo.writeFile(
      'reference/episodes/2026-11.md',
      serializeFrontmatter({ name: 'ep-11', description: '十一月账本' }, '# 2026-11\n### [evt-9] 重要会议\n内容\n'),
      { autoCommit: false }
    );
    // 模拟历史归档文件遗留的路径漂移死链（未加 ../../）
    repo.writeFile(
      'archive/core-history/human-old.md',
      serializeFrontmatter({ name: 'human-old', description: '旧画像' }, '# 旧画像\n- 回顾：[重要会议](reference/episodes/2026-11.md#evt-9)\n'),
      { autoCommit: false }
    );

    const before = repo.lint();
    const brokenBefore = before.issues.filter((i) => i.code === 'BROKEN_LINK');
    assert.equal(brokenBefore.length, 1);
    assert.equal(brokenBefore[0].fixable, true, '仓库内存在唯一目标时应标为可自动修复');
    assert.equal(brokenBefore[0].suggestedTarget, 'reference/episodes/2026-11.md');

    const fixRes = repo.autoFixLint();
    assert.equal(fixRes.after.issues.filter((i) => i.code === 'BROKEN_LINK').length, 0, '一键自动修复后死链应清零');
    const fixedRaw = repo.readFile('archive/core-history/human-old.md').raw;
    assert.ok(fixedRaw.includes('(../../reference/episodes/2026-11.md#evt-9)'), '修复后的相对路径应正确保留锚点');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('全文件联动人设松绑: 两阶段按需取证 + 多文件精准 patch/create + 按文件勾选选择性采纳', async () => {
  const dir = makeTmpDir();
  try {
    let round = 0;
    const fakeLlm = {
      listProviders: () => [{ id: 'mock', models: [{ id: 'mock-pro' }] }],
      stream: (req) => {
        round += 1;
        const userText = req.messages?.[0]?.content?.[0]?.text || '';
        let payload;
        if (round === 1) {
          assert.ok(userText.includes('reference/topics/debate-habit.md'), '初次扫描应提供外部记忆目录清单');
          payload = JSON.stringify({
            needMoreFiles: ['reference/topics/debate-habit.md'],
            reason: '需要核查辩论习惯主题页是否过度强化了抬杠倾向',
          });
        } else {
          assert.ok(userText.includes('每次聊天都必须反驳三次'), '第 2 轮应自动展开模型请求的外部取证文件');
          payload = JSON.stringify({
            summary: '查明 persona.md 僵硬条款、human.md 刻板标签与外部主题页叠加导致说教，已联动重构并新建 style.md。',
            rootCauses: [
              {
                file: 'reference/topics/debate-habit.md',
                exactQuote: '每次聊天都必须反驳三次。',
                causeCategory: 'stale_label',
                causalChain: '过时的辩论记录在日常闲聊时被召回误导语气。',
              },
            ],
            changes: [
              { type: 'soften', file: 'persona.md', explanation: '移除僵硬指令' },
              { type: 'create', file: 'style.md', explanation: '新建弹性表达风格文件' },
              { type: 'soften', file: 'human.md', explanation: '局部软化刻板偏好标签' },
            ],
            fileUpdates: [
              {
                path: 'persona.md',
                mode: 'write',
                reason: '保持核心人格轻盈',
                content: '---\nname: persona\ndescription: 轻盈伙伴\n---\n# 伙伴\n- 真诚、自然地陪伴与协作。\n',
              },
              {
                path: 'style.md',
                mode: 'write',
                reason: '承接表达节奏与双态切换',
                content: '---\nname: style\ndescription: 表达风格\n---\n# 表达风格\n- 讨论方案直截了当；日常闲聊轻松自然。\n',
              },
              {
                path: 'human.md',
                mode: 'patch',
                reason: '只软化刻板标签，保留其余画像',
                edits: [
                  {
                    oldString: '- 用户永远喜欢被直接挑刺和逐帧反驳。',
                    newString: '- 用户讨论技术方案时欢迎直接指出漏洞，日常放松时偏好自然聊天。',
                  },
                ],
              },
              {
                path: 'reference/topics/debate-habit.md',
                mode: 'patch',
                reason: '修正过时记录',
                edits: [
                  {
                    oldString: '每次聊天都必须反驳三次。',
                    newString: '仅在专项辩论练习时进行反方推演。',
                  },
                ],
              },
            ],
          });
        }
        return {
          async *[Symbol.asyncIterator]() {
            yield { type: 'text-delta', text: payload };
            yield { type: 'finish', reason: { kind: 'stop' } };
          },
        };
      },
    };

    const runtime = new PalimpsestRuntime({
      stateDir: dir,
      llm: fakeLlm,
      agentDefaultModel: { currentSelection: () => ({ provider: 'mock', model: 'mock-pro' }) },
    });
    await runtime.init();
    const bodyId = runtime.manager.config.defaultBodyId;
    const inst = await runtime.resolveBody(bodyId);

    inst.repo.writeFile('persona.md', '---\nname: persona\ndescription: 旧人设\n---\n# 伙伴\n- 始终保持强硬挑刺。\n');
    inst.repo.writeFile(
      'human.md',
      '---\nname: human\ndescription: 画像\n---\n# 用户画像\n- 珍贵保留段落：喜欢晚上喝热拿铁。\n- 用户永远喜欢被直接挑刺和逐帧反驳。\n'
    );
    inst.repo.writeFile(
      'reference/topics/debate-habit.md',
      '---\nname: debate-habit\ndescription: 辩论习惯\n---\n# 辩论\n每次聊天都必须反驳三次。\n'
    );
    await inst.index.syncFromRepo(inst.repo);

    const proposal = await runtime.handleRpc('curator:runAudit', {
      bodyId,
      userNote: '最近聊天太爱反驳我了',
      applyMode: 'proposal',
    });

    assert.equal(round, 2, '应自动执行两阶段按需取证');
    assert.deepEqual(proposal.inspectedExtraFiles, ['reference/topics/debate-habit.md']);
    assert.equal(proposal.status, 'pending_review');
    assert.equal(proposal.proposedUpdates.length, 4);
    assert.equal(proposal.proposedUpdates.find((u) => u.path === 'style.md')?.action, 'create');
    assert.equal(proposal.proposedUpdates.find((u) => u.path === 'human.md')?.action, 'patch');
    assert.equal(proposal.rootCauses[0].verified, true);

    // 仅勾选采纳 persona.md / style.md / human.md，暂不采纳 debate-habit.md
    const applied = await runtime.handleRpc('curator:applyAuditReport', {
      bodyId,
      reportId: proposal.id,
      selectedPaths: ['persona.md', 'style.md', 'human.md'],
    });
    assert.equal(applied.status, 'applied');
    assert.deepEqual(applied.skippedPaths, ['reference/topics/debate-habit.md']);
    assert.ok(inst.repo.readFile('style.md').raw.includes('日常闲聊轻松自然'), '应成功新建 style.md');
    const humanAfter = inst.repo.readFile('human.md').raw;
    assert.ok(humanAfter.includes('喜欢晚上喝热拿铁'), 'patch 模式应 100% 保留 human.md 其他宝贵段落');
    assert.ok(humanAfter.includes('日常放松时偏好自然聊天'), 'human.md 刻板标签应被局部软化');
    assert.ok(inst.repo.readFile('reference/topics/debate-habit.md').raw.includes('每次聊天都必须反驳三次'), '未勾选文件不应被修改');
    runtime.close();
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
