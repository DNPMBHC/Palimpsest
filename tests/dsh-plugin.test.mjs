import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function makeTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'palimpsest-dsh-test-'));
}

function createMockHostContext() {
  const cleanups = [];
  const sections = [];
  const contexts = [];
  const tools = new Map();
  const toolOptions = new Map();
  const listeners = new Map();
  let rpcInterceptor = null;
  const fetchRoutes = new Map();

  const ctx = {
    logger: { warn() {}, info() {} },
    effect(fn) {
      const dispose = fn();
      if (typeof dispose === 'function') cleanups.push(dispose);
      return () => dispose?.();
    },
    on(event, handler) {
      if (!listeners.has(event)) listeners.set(event, []);
      listeners.get(event).push(handler);
      return () => {};
    },
    emit(event, ...args) {
      for (const h of listeners.get(event) || []) h(...args);
    },
    async waterfall(event, payload, fallback) {
      const hs = listeners.get(event) || [];
      let idx = 0;
      const run = async () => {
        if (idx >= hs.length) return fallback();
        const h = hs[idx++];
        return h(payload, run);
      };
      return run();
    },
    inject(_services, cb) {
      cb(ctx);
    },
    systemPrompt: {
      section(def) {
        sections.push(def);
        return () => {};
      },
      context(def) {
        contexts.push(def);
        return () => {};
      },
    },
    tools: {
      register(def, options = {}) {
        assert.ok(def.output && typeof def.output.render === 'function', `tool ${def.name} must declare output.render`);
        assert.ok(def.output.schema && def.output.schema.type === 'object', `tool ${def.name} must declare output.schema`);
        tools.set(def.name, def);
        toolOptions.set(def.name, options);
        return () => {
          tools.delete(def.name);
          toolOptions.delete(def.name);
        };
      },
    },
    connection: {
      rpc: {
        intercept(channel, matcher, handler) {
          rpcInterceptor = { channel, matcher, handler };
          return async () => {
            rpcInterceptor = null;
          };
        },
      },
      fetch: {
        register(route) {
          fetchRoutes.set(route.path, route);
          return async () => {
            fetchRoutes.delete(route.path);
          };
        },
      },
    },
  };

  return {
    ctx,
    sections,
    contexts,
    tools,
    toolOptions,
    getRpcInterceptor: () => rpcInterceptor,
    getFetchRoute: (p = '/api/palimpsest/rpc') => fetchRoutes.get(p) || null,
    getFetchRoutes: () => fetchRoutes,
    disposeAll: () => {
      for (const fn of cleanups) fn();
    },
  };
}

async function callFetchRpc(route, method, params = {}) {
  const res = await route.fetch(
    new Request('http://127.0.0.1/api/palimpsest/rpc', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method, params }),
    })
  );
  return res.json();
}

test('DSH Manifest 契约与零运行时依赖校验', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.name, 'palimpsest');
  assert.equal(pkg.license, 'GPL-3.0-only');
  assert.equal(pkg.dependencies, undefined, '插件不应声明任何外部运行时 dependencies');
  assert.equal(
    pkg.engines?.dsh,
    '>=0.2.0-0 <0.3.0 || >=0.3.0-0 <0.4.0 || >=0.4.0-0 <0.5.0',
    '一套代码必须同时覆盖 0.2.x / 0.3.x / 0.4.x 预发布与正式版本'
  );
  assert.equal(pkg.dsh?.bundle?.patch, './cordis.patch.yml');
  assert.equal(pkg.dsh?.client?.platform, 'web');
  assert.ok(pkg.dsh?.client?.inject?.includes('@deepseek-ai/dsh-client-ui-conversation'));
  assert.equal(pkg.exports['.'], './lib/index.js');
  assert.equal(pkg.exports['./client'], './lib/client.js');
  assert.ok(fs.existsSync(path.join(ROOT, 'lib/index.js')));
  assert.ok(fs.existsSync(path.join(ROOT, 'lib/client.js')));
});

test('DSH Host 产物 (lib/index.js): 多记忆体隔离、无记忆模式 0 注入/工具隐藏、并发写锁与单文件回滚', async () => {
  const dir = makeTempDir();
  const prevState = process.env.PALIMPSEST_STATE_DIR;
  process.env.PALIMPSEST_STATE_DIR = dir;

  try {
    const hostMod = await import(`../lib/index.js?v=${Date.now()}`);
    assert.equal(hostMod.name, 'palimpsest');
    assert.deepEqual(hostMod.inject, []);

    const harness = createMockHostContext();
    hostMod.apply(harness.ctx, { memoryDir: path.join(dir, 'memory') });
    const route = harness.getFetchRoute();
    assert.ok(route && route.path === '/api/palimpsest/rpc');
    assert.equal(harness.getRpcInterceptor(), null, '不得占用 /api 共享 RPC 拦截器');
    assert.equal(harness.tools.size, 8, '应注册 8 个原生记忆工具（含风格反馈记录工具）');

    // 1. 选项 B 验证：新会话默认绑定默认记忆体，工具激活、系统前缀冻结稳定
    const writeTool = harness.tools.get('palimpsest_memory_write');
    assert.equal(harness.toolOptions.get('palimpsest_memory_write').when({ agent: { sessionId: 'sess-default' } }), true);

    const w1 = await writeTool.execute(
      {
        path: 'reference/project-alpha.md',
        content: '---\ndescription: Alpha v1\n---\n\n# Project Alpha\n\n数据库选型：SQLite FTS5 trigram。\n',
        commit_message: 'test: add alpha v1',
      },
      { agent: { sessionId: 'sess-default' } }
    );
    assert.ok(w1.commitHash);
    const act = await callFetchRpc(route, 'memory:activity', {});
    assert.equal(act.ok, true);
    assert.equal(act.result.kind, 'write');
    assert.ok(act.result.paths.includes('reference/project-alpha.md'), 'memory:activity 应记录最近写入/调用的记忆路径');

    const prefix1 = harness.sections[0].text({ agent: { sessionId: 'sess-default' } });
    const prefix2 = harness.sections[0].text({ agent: { sessionId: 'sess-default' } });
    assert.equal(prefix1, prefix2);
    assert.ok(prefix1.includes('默认记忆助手'), '默认记忆 AI 名称应与插件名解耦');
    assert.ok(!prefix1.includes('Palimpsest 四层混合'), '系统提示词中不应混入插件架构名称');

    // 2. 会话切换到「无记忆工作模式」：0 字节前缀注入、0 动态预取、7 个工具全部隐藏
    const sw = await callFetchRpc(route, 'session:setState', { sessionId: 'sess-work', mode: 'stateless' });
    assert.equal(sw.ok, true);
    assert.equal(sw.result.mode, 'stateless');
    assert.equal(harness.sections[0].text({ agent: { sessionId: 'sess-work' } }), '');
    assert.equal(harness.contexts[0].text({ agent: { sessionId: 'sess-work' } }), '');
    for (const [toolName, opt] of harness.toolOptions.entries()) {
      assert.equal(opt.when({ agent: { sessionId: 'sess-work' } }), false, `无记忆模式下工具 ${toolName} 必须隐藏`);
    }

    // 3. 多记忆体创建 & 纯净框架初始化校验 & 跨会话严格隔离 & 并发写锁
    const blankBody = await callFetchRpc(route, 'bodies:create', { name: '白纸助手' });
    assert.equal(blankBody.ok, true);
    assert.equal(blankBody.result.filesCount, 3, '新建空白记忆 AI 应仅初始化 3 个目录框架文件（MEMORY.md / persona.md / human.md）');
    assert.equal(blankBody.result.factsStats.active, 0, '新建空白记忆 AI 不应从框架模板抽出假事实');
    assert.equal(blankBody.result.tagline, '', '未填写简介时不应残留旧默认副标题');

    const createdBody = await callFetchRpc(route, 'bodies:create', {
      name: '架构顾问',
      tagline: '专注系统设计与代码评审',
      personaPrompt: '你是严谨的架构顾问。',
    });
    assert.equal(createdBody.ok, true);
    const archBodyId = createdBody.result.bodyId;

    await callFetchRpc(route, 'session:setState', { sessionId: 'sess-arch', mode: 'body', bodyId: archBodyId });
    const archPrefix = harness.sections[0].text({ agent: { sessionId: 'sess-arch' } });
    assert.ok(archPrefix.includes('架构顾问'));

    // 并发连续写入同一记忆体，验证 withWriteLock 零 Git 锁冲突
    await Promise.all([
      writeTool.execute(
        { path: 'notes/a.md', content: '---\ndescription: A\n---\n\n# A\n\n内容 A\n' },
        { agent: { sessionId: 'sess-arch' } }
      ),
      writeTool.execute(
        { path: 'notes/b.md', content: '---\ndescription: B\n---\n\n# B\n\n内容 B\n' },
        { agent: { sessionId: 'sess-arch' } }
      ),
    ]);
    // 确认 default 记忆体未被 sess-arch 的写入污染
    const defaultFiles = await callFetchRpc(route, 'memory:list', { bodyId: 'default' });
    assert.equal(defaultFiles.result.some((f) => f.path === 'notes/a.md'), false);
    const archFiles = await callFetchRpc(route, 'memory:list', { bodyId: archBodyId });
    assert.equal(archFiles.result.some((f) => f.path === 'notes/a.md'), true);
    assert.equal(archFiles.result.some((f) => f.path === 'notes/b.md'), true);

    // 4. 自动预取与首条消息自动锁定验证：发过消息后不可更改为无记忆或其他记忆 AI
    harness.ctx.emit(
      'session/event',
      { id: 'sess-default' },
      { type: 'user/message', data: { content: [{ type: 'text', text: 'Alpha 的数据库选型是什么？' }] } }
    );
    await new Promise((r) => setTimeout(r, 80));
    const dynCtx = harness.contexts[0].text({ agent: { sessionId: 'sess-default' } });
    assert.ok(dynCtx.includes('SQLite FTS5 trigram'));
    const sessInfo = await callFetchRpc(route, 'session:getState', { sessionId: 'sess-default' });
    assert.equal(sessInfo.result.locked, true, '发过第一条消息后会话必须自动锁定');
    assert.ok(sessInfo.result.lastRecall && sessInfo.result.lastRecall.hitsCount >= 1);

    // 锁定后尝试改为无记忆或其他记忆 AI 必须被后端拒绝
    const lockedToStateless = await callFetchRpc(route, 'session:setState', { sessionId: 'sess-default', mode: 'stateless' });
    assert.equal(lockedToStateless.ok, false, '锁定后的会话不得更改为无记忆');
    const lockedToOther = await callFetchRpc(route, 'session:setState', { sessionId: 'sess-default', mode: 'body', bodyId: archBodyId });
    assert.equal(lockedToOther.ok, false, '锁定后的会话不得更换其他记忆 AI');

    // 5. 单文件历史版本回滚验证
    await writeTool.execute(
      {
        path: 'reference/project-alpha.md',
        content: '---\ndescription: Alpha v2\n---\n\n# Project Alpha\n\n被改坏的版本。\n',
        commit_message: 'test: alpha v2',
      },
      { agent: { sessionId: 'sess-default' } }
    );
    const rb = await callFetchRpc(route, 'memory:rollbackFile', {
      bodyId: 'default',
      path: 'reference/project-alpha.md',
      hash: w1.commitHash,
    });
    assert.equal(rb.ok, true);
    const readAfter = await callFetchRpc(route, 'memory:read', { bodyId: 'default', path: 'reference/project-alpha.md' });
    assert.ok(readAfter.result.raw.includes('SQLite FTS5 trigram'));

    // 6. 梦境整理默认自动合并验证
    const dreamTool = harness.tools.get('palimpsest_trigger_dream');
    const dreamVal = await dreamTool.execute({}, { agent: { sessionId: 'sess-default' } });
    assert.ok(dreamVal.id);
    assert.notEqual(dreamVal.status, 'pending_review', '默认应采用自动合并而非停留在待审');

    harness.disposeAll();
  } finally {
    if (prevState === undefined) delete process.env.PALIMPSEST_STATE_DIR;
    else process.env.PALIMPSEST_STATE_DIR = prevState;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('DSH 真实契约回归: agent.session.id 隔离、agent/pre-step 当轮实时预取、系统消息过滤与多记忆体冷启动', async () => {
  const dir = makeTempDir();
  const prevState = process.env.PALIMPSEST_STATE_DIR;
  process.env.PALIMPSEST_STATE_DIR = dir;

  try {
    const hostMod = await import(`../lib/index.js?v=real-${Date.now()}`);
    const harness = createMockHostContext();
    hostMod.apply(harness.ctx, { memoryDir: path.join(dir, 'memory') });
    const route = harness.getFetchRoute();

    // 创建第二个非默认记忆体，并写入专属记忆
    const created = await callFetchRpc(route, 'bodies:create', {
      name: '小书童',
      personaPrompt: '你是温和的读书伙伴。',
    });
    assert.equal(created.ok, true);
    const secondBodyId = created.result.bodyId;

    // 模拟真实 DSH ReactLoopAgent 结构：只有 agent.session.id，没有 agent.sessionId，且 scope 是对象
    const makeRealCtx = (sid) => {
      const agent = { id: 'lead', session: { id: sid } };
      return { agent, scope: agent };
    };

    // 1) 无记忆会话使用真实 agent.session.id：核心记忆为空、全部工具隐藏
    await callFetchRpc(route, 'session:setState', { sessionId: 'real-stateless', mode: 'stateless' });
    assert.equal(harness.sections[0].text(makeRealCtx('real-stateless')), '');
    for (const [toolName, opt] of harness.toolOptions.entries()) {
      assert.equal(opt.when(makeRealCtx('real-stateless')), false, `真实 agent.session.id 下无记忆模式必须隐藏 ${toolName}`);
    }

    // 2) 非默认记忆体使用真实 agent.session.id：核心记忆、工具路由严格隔离且提示词工具名正确
    await callFetchRpc(route, 'session:setState', { sessionId: 'real-book', mode: 'body', bodyId: secondBodyId });
    const bookPrefix = harness.sections[0].text(makeRealCtx('real-book'));
    assert.ok(bookPrefix.includes('小书童'), '应渲染非默认记忆体核心记忆');
    assert.ok(bookPrefix.includes('palimpsest_memory_search'), '核心记忆提示词应使用精确工具名');

    const writeTool = harness.tools.get('palimpsest_memory_write');
    await writeTool.execute(
      {
        path: 'reference/reading.md',
        content: '---\ndescription: 阅读笔记\n---\n\n# 阅读笔记\n\n用户最喜欢的书是《卡拉马佐夫兄弟》。\n',
      },
      makeRealCtx('real-book')
    );

    // 3) 系统消息（user-approval / time-context）不应误锁会话，也不应覆盖预取结果
    harness.ctx.emit(
      'session/event',
      { id: 'real-book' },
      {
        type: 'user/message',
        data: {
          id: 'sys-approval-1',
          source: { kind: 'user-approval' },
          content: [{ type: 'text', text: 'The user changed the approval policy.' }],
        },
      }
    );
    await new Promise((r) => setTimeout(r, 40));
    const beforeRealMsg = await callFetchRpc(route, 'session:getState', { sessionId: 'real-book' });
    assert.equal(beforeRealMsg.result.locked, false, 'approval 变更消息不得提前锁死会话');

    // 4) agent/pre-step 当轮实时预取（无慢一拍问题）
    const userMsg = {
      id: 'user-msg-1',
      role: 'user',
      source: { kind: 'user' },
      content: [{ type: 'text', text: '我最喜欢的书是什么？' }],
    };
    const preDecision = await harness.ctx.waterfall(
      'agent/pre-step',
      {
        ...makeRealCtx('real-book'),
        messages: [userMsg],
        signal: { aborted: false },
      },
      async () => ({ kind: 'enter', messages: [userMsg] })
    );
    assert.equal(preDecision.kind, 'enter');
    assert.equal(preDecision.messages.length, 2, 'agent/pre-step 应在当轮直接追加关联记忆上下文');
    assert.equal(preDecision.messages[1].source.kind, 'palimpsest-active-recall');
    assert.ok(preDecision.messages[1].content[0].text.includes('卡拉马佐夫兄弟'));

    // 随后的 time-context 消息不得覆盖上一条真实用户的 lastRecall
    harness.ctx.emit(
      'session/event',
      { id: 'real-book' },
      {
        type: 'user/message',
        data: {
          id: 'sys-time-1',
          source: { kind: 'time-context', form: 'snapshot' },
          content: [{ type: 'text', text: 'Time sampled while preparing turn 1, step 1: 2026-12-09' }],
        },
      }
    );
    await new Promise((r) => setTimeout(r, 40));
    const afterTimeMsg = await callFetchRpc(route, 'session:getState', { sessionId: 'real-book' });
    assert.equal(afterTimeMsg.result.locked, true);
    assert.equal(afterTimeMsg.result.lastRecall.query, '我最喜欢的书是什么？', 'time-context 不得覆盖真实用户预取结果');

    harness.disposeAll();

    // 5) 模拟重启 DSH 冷启动：历史会话绑定的非默认记忆体应立即可渲染核心记忆
    const harness2 = createMockHostContext();
    hostMod.apply(harness2.ctx, { memoryDir: path.join(dir, 'memory') });
    await callFetchRpc(harness2.getFetchRoute(), 'overview', {});
    const coldPrefix = harness2.sections[0].text(makeRealCtx('real-book'));
    assert.ok(coldPrefix.includes('小书童'), '重启 DSH 后历史会话的非默认记忆体核心记忆不得为空');
    harness2.disposeAll();
  } finally {
    if (prevState === undefined) delete process.env.PALIMPSEST_STATE_DIR;
    else process.env.PALIMPSEST_STATE_DIR = prevState;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('v2 架构全链路: 读端4道防线、双层强关联成对召回、潜意识微沉淀、Open Loops、Prefix冻结与人设硬保护', async () => {
  const dir = makeTempDir();
  const prevState = process.env.PALIMPSEST_STATE_DIR;
  process.env.PALIMPSEST_STATE_DIR = dir;

  try {
    const hostMod = await import(`../lib/index.js?v=v2-${Date.now()}`);
    const harness = createMockHostContext();

    // 严格模拟真实 DSH @deepseek-ai/dsh-llm 契约：
    // 1) listProviders() 仅返回 { id, name }（无 .models）
    // 2) async listModels(providerId) 异步返回模型列表
    // 3) prepareCall(config) 严格执行 callConfigEquals（包括 temperature / maxTokens），防止 INVALID_PREPARED_CALL
    let llmCallCount = 0;
    const rawStream = async function* ({ system }) {
      llmCallCount += 1;
      if (system.includes('潜意识记忆捕手')) {
        const payload = {
          has_signal: true,
          episodes: [
            {
              temp_id: '$e1',
              title: '与阿凯（大学同学）搬家后喝咖啡',
              summary: '阿凯帮忙搬家后，用户请他喝冰美式表示感谢。',
              quote: '搬家全靠阿凯搭把手，请他喝了杯冰美式。',
              salience: 'low',
              tone: '轻松互助',
              sensitive: false,
              entities: ['阿凯'],
            },
            {
              temp_id: '$e2',
              title: '与小A（恋人）雨天喝咖啡',
              summary: '下雨天用户特意绕路给小A买热燕麦拿铁暖手。',
              quote: '下雨有点冷，绕路给她买了杯热燕麦拿铁。',
              salience: 'high',
              tone: '温暖偏爱',
              sensitive: false,
              entities: ['小A'],
            },
            {
              temp_id: '$e3',
              title: '旧日职场创伤往事',
              summary: '去年年底遭遇团队裁员曾连续失眠。',
              quote: '去年裁员那阵子天天失眠。',
              salience: 'high',
              tone: '脆弱创伤',
              sensitive: true,
              entities: ['职场'],
            },
          ],
          summary_updates: [
            {
              path: 'reference/people/akai.md',
              mode: 'append',
              title: '阿凯（大学同学）',
              description: '大学同学阿凯，互助铁哥们关系',
              content: '阿凯是用户的大学室友兼铁哥们，两人轻松互助（参见：{{$e1}}）。',
            },
            {
              path: 'reference/people/xiao-a.md',
              mode: 'append',
              title: '小A（恋人）',
              description: '恋人小A的关系脉络与相处仪式',
              content: '用户对小A非常体贴，习惯借雨天买热燕麦拿铁表达偏爱（参见：{{$e2}}）。',
            },
            {
              path: 'persona.md',
              mode: 'append',
              content: '越权测试：绝不应该写入 persona.md',
            },
          ],
          facts: [
            {
              subject: '小A',
              predicate: '饮品偏好',
              object: '热燕麦拿铁',
              valid_from: '2026-12-09',
              source_temp_id: '$e2',
            },
          ],
          open_loops: [
            {
              action: 'open',
              topic: '下周二医院胃镜复查',
              context: '用户提到下周二要去医院复查胃镜，有些紧张。',
              tone: '担忧',
              check_after: '2026-12-16',
              source_temp_id: '$e2',
            },
          ],
          feedbacks: [],
        };
        yield { type: 'text-delta', text: JSON.stringify(payload) };
        return;
      }
      // DreamEngine 宿主 LLM 响应
      yield {
        type: 'text-delta',
        text: JSON.stringify({ done: true, summary: '深层梦境核验完成，记忆结构健康。', tool_calls: [] }),
      };
    };

    const mockLlm = {
      listProviders: () => [{ id: 'mock', name: 'Mock Provider' }],
      async listModels(providerId) {
        if (providerId !== 'mock') return [];
        return [
          { provider: 'mock', id: 'heavy-pro', name: 'Heavy Pro' },
          { provider: 'mock', id: 'deepseek-flash', name: 'DeepSeek Flash' },
        ];
      },
      async prepareCall(config) {
        const resolvedConfig = Object.freeze({ ...config });
        return {
          config: resolvedConfig,
          stream(options) {
            if (
              options.provider !== resolvedConfig.provider ||
              options.model !== resolvedConfig.model ||
              options.reasoningEffort !== resolvedConfig.reasoningEffort ||
              options.temperature !== resolvedConfig.temperature ||
              options.maxTokens !== resolvedConfig.maxTokens
            ) {
              throw new Error('INVALID_PREPARED_CALL: prepared LLM call config changed before adapter dispatch');
            }
            return rawStream(options);
          },
        };
      },
    };
    harness.ctx.llm = mockLlm;
    harness.ctx.agentDefaultModel = {
      currentSelection: () => ({ provider: 'mock', model: 'heavy-pro' }),
    };

    hostMod.apply(harness.ctx, { memoryDir: path.join(dir, 'memory') });
    const route = harness.getFetchRoute();
    await callFetchRpc(route, 'overview', {});

    // 校验异步 listModels 能正确发现所有模型
    const modelList = await callFetchRpc(route, 'curator:listModels', {});
    assert.equal(modelList.ok, true);
    assert.ok(modelList.result.options.some((m) => m.model === 'deepseek-flash'), '应通过 async listModels 发现 Flash 模型');
    const makeRealCtx = (sid) => {
      const agent = { id: 'lead', session: { id: sid } };
      return { agent, scope: agent };
    };

    // 1) 冻结 System Prefix
    const prefixBefore = harness.sections[0].text(makeRealCtx('sess-v2-a'));
    assert.ok(prefixBefore.includes('写记忆松绑'), '提示词应包含主模型写记忆松绑原则');
    assert.ok(prefixBefore.includes('Silent Grounding'), '提示词应包含情感分寸感准则');

    // 2) 模拟日常对话（未说“记住”）+ 助手回复 → 触发潜意识微沉淀
    const msg1 = {
      id: 'm-1',
      role: 'user',
      source: { kind: 'user' },
      content: [{ type: 'text', text: '今天搬家全靠阿凯搭把手请他喝了冰美式；下雨有点冷还绕路给小A买了热燕麦拿铁。对了下周二要去复查胃镜。' }],
    };
    await harness.ctx.waterfall(
      'agent/pre-step',
      { ...makeRealCtx('sess-v2-a'), messages: [msg1], signal: { aborted: false } },
      async () => ({ kind: 'enter', messages: [msg1] })
    );
    harness.ctx.emit(
      'session/event',
      { id: 'sess-v2-a' },
      {
        type: 'assistant/message',
        data: {
          message: {
            id: 'a-1',
            role: 'assistant',
            content: [{ type: 'text', text: '搬家辛苦啦！下周二复查别太紧张。' }],
          },
        },
      }
    );

    const scribeRes = await callFetchRpc(route, 'scribe:run', { sessionId: 'sess-v2-a' });
    assert.equal(scribeRes.ok, true);
    assert.equal(scribeRes.result.skipped, false);
    assert.equal(scribeRes.result.modelUsed, 'deepseek-flash', '潜意识微沉淀应通过 async listModels 自动优先选择 Flash 模型');
    assert.equal(scribeRes.result.episodesCount, 3);
    assert.ok(scribeRes.result.writtenPaths.includes('reference/people/akai.md'));
    assert.ok(scribeRes.result.writtenPaths.includes('reference/people/xiao-a.md'));
    assert.equal(scribeRes.result.writtenPaths.includes('persona.md'), false, 'persona.md 必须受到硬保护');

    // 校验 persona.md 未被污染
    const personaFile = await callFetchRpc(route, 'memory:read', { path: 'persona.md' });
    assert.ok(!personaFile.result.raw.includes('越权测试'), 'persona.md 不得被后台微沉淀改写');

    // 校验同会话 System Prefix 依然字节冻结不变，而新变更通过 <memory_delta> 下发
    const prefixAfter = harness.sections[0].text(makeRealCtx('sess-v2-a'));
    assert.equal(prefixBefore, prefixAfter, '同会话中途写入记忆后，System Prefix 必须保持字节级冻结');

    // 3) 寒暄门控：发“嗯嗯好的”时 0 检索噪声，但仍可带出待投递的 <memory_delta>
    const trivialMsg = {
      id: 'm-2',
      role: 'user',
      source: { kind: 'user' },
      content: [{ type: 'text', text: '嗯嗯好的' }],
    };
    const trivialDec = await harness.ctx.waterfall(
      'agent/pre-step',
      { ...makeRealCtx('sess-v2-a'), messages: [trivialMsg], signal: { aborted: false } },
      async () => ({ kind: 'enter', messages: [trivialMsg] })
    );
    assert.equal(trivialDec.messages.length, 2, '应仅投递待同步的 <memory_delta>');
    assert.ok(trivialDec.messages[1].content[0].text.includes('<memory_delta>'));
    assert.ok(!trivialDec.messages[1].content[0].text.includes('相关历史记忆'), '寒暄不得触发历史记忆检索');

    // 再发一次纯寒暄（delta 已消费完毕）→ 彻底 0 注入
    const trivialMsg2 = {
      id: 'm-3',
      role: 'user',
      source: { kind: 'user' },
      content: [{ type: 'text', text: '谢谢！' }],
    };
    const trivialDec2 = await harness.ctx.waterfall(
      'agent/pre-step',
      { ...makeRealCtx('sess-v2-a'), messages: [trivialMsg2], signal: { aborted: false } },
      async () => ({ kind: 'enter', messages: [trivialMsg2] })
    );
    assert.equal(trivialDec2.messages.length, 1, '纯寒暄且无 delta 时必须 0 注入');

    // 4) 新会话召回验证：Open Loops 自动浮现 + 强关联成对展开（问小A时自动带出关系总结与对应事实锚点）+ 核心文件不重复注入 + 4 轮冷却去重
    const newSessMsg1 = {
      id: 'n-1',
      role: 'user',
      source: { kind: 'user' },
      content: [{ type: 'text', text: '小A平时喜欢喝什么咖啡？' }],
    };
    const newDec1 = await harness.ctx.waterfall(
      'agent/pre-step',
      { ...makeRealCtx('sess-v2-b'), messages: [newSessMsg1], signal: { aborted: false } },
      async () => ({ kind: 'enter', messages: [newSessMsg1] })
    );
    const recalledText1 = newDec1.messages[1]?.content?.[0]?.text || '';
    assert.ok(recalledText1.includes('<open_loops>') && recalledText1.includes('胃镜复查'), '新会话首轮应附带活跃 Open Loops');
    assert.ok(recalledText1.includes('热燕麦拿铁'), '应召回小A的饮品事实与记忆');
    assert.ok(recalledText1.includes('reference/people/xiao-a.md'), '应命中 AI 总结层');
    assert.ok(recalledText1.includes('reference/episodes/'), '应通过强关联锚点成对带出客观事实层');
    assert.ok(!recalledText1.includes('persona.md') && !recalledText1.includes('human.md'), '自动预取必须隔离核心记忆文件');
    assert.ok(!recalledText1.includes('裁员'), '轻松咖啡话题绝不突兀召回敏感创伤记忆');

    // 同会话紧接着第 2 轮重复问同样问题 → 4 轮冷却去重生效，不重复刷屏相同内容
    const newSessMsg2 = {
      id: 'n-2',
      role: 'user',
      source: { kind: 'user' },
      content: [{ type: 'text', text: '小A平时喜欢喝什么咖啡？' }],
    };
    const newDec2 = await harness.ctx.waterfall(
      'agent/pre-step',
      { ...makeRealCtx('sess-v2-b'), messages: [newSessMsg2], signal: { aborted: false } },
      async () => ({ kind: 'enter', messages: [newSessMsg2] })
    );
    assert.equal(newDec2.messages.length, 1, '4 轮冷却期内不得重复刷屏已注入的相同记忆');

    // 5) Open Loops 手动闭环 RPC + DreamEngine 真实宿主 LLM 调用验证
    const loops = await callFetchRpc(route, 'openLoops:list', {});
    assert.equal(loops.result.length, 1);
    const closed = await callFetchRpc(route, 'openLoops:close', { id: loops.result[0].id });
    assert.equal(closed.result.status, 'closed');

    const dreamRes = await callFetchRpc(route, 'dream:run', {});
    assert.equal(dreamRes.ok, true);
    assert.ok(llmCallCount >= 2, '微沉淀与 DreamEngine 均应真实调用宿主 LLM');

    harness.disposeAll();
  } finally {
    if (prevState === undefined) delete process.env.PALIMPSEST_STATE_DIR;
    else process.env.PALIMPSEST_STATE_DIR = prevState;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('DSH Client 产物 (lib/client.js): meta.stylesheets、HOC 透传 children、新版渐进插槽与零 AI 紫校验', async () => {
  const clientCode = fs.readFileSync(path.join(ROOT, 'lib/client.js'), 'utf8');
  assert.ok(!/#6d5efc|#7c3aed|#8b5cf6|109,\s*94,\s*252/i.test(clientCode), '客户端样式不得包含 AI 紫配色');

  let loadedMod = null;
  const appendedStyles = [];
  let preinstalledStyle = false;
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(entry) {
          loadedMod = entry;
        },
      },
    },
    document: {
      querySelector(sel) {
        if (sel === 'style[data-plugin="palimpsest"]' && preinstalledStyle) return { tag: 'style' };
        return null;
      },
      createElement(tag) {
        return { tag, dataset: {}, textContent: '', remove() {} };
      },
      head: {
        appendChild(el) {
          appendedStyles.push(el);
        },
      },
    },
  };
  vm.runInNewContext(clientCode, sandbox);
  assert.ok(loadedMod && loadedMod.id === 'palimpsest');
  assert.equal(typeof loadedMod.meta, 'function', '新版 DSH Client 产物应声明 meta() 延迟元信息');
  const metaObj = loadedMod.meta();
  assert.ok(metaObj?.stylesheets?.['plugin/client/styles.css'], 'meta.stylesheets 应包含 plugin/client/styles.css');
  const metaCss = metaObj.stylesheets['plugin/client/styles.css'].text({ asset: (x) => x });
  assert.ok(metaCss.includes('.plm-root') && metaCss.includes('[data-plm-theme="dark"]'), 'meta.stylesheets 应返回完整且支持样式隔离暗色模式的 CSS');
  for (const selector of [
    '.plm-root[data-plm-theme="dark"] .plm-graph-wrap',
    '.plm-dsh-popover[data-plm-theme="dark"]',
    '.plm-modal-backdrop[data-plm-theme="dark"] .plm-imp',
    '.plm-modal-backdrop[data-plm-theme="dark"] .plm-org-modal',
    '.plm-root[data-plm-theme="dark"] .plm-md-link',
    '.plm-root[data-plm-theme="dark"] .plm-diff-bold',
  ]) {
    assert.ok(metaCss.includes(selector), `CSS 暗黑规则必须包含 ${selector} 以兼容 @scope 样式隔离`);
  }
  assert.ok(!/#6d5efc|#7c3aed|#8b5cf6|109,\s*94,\s*252/i.test(metaCss), '样式表中不得包含 AI 紫配色');

  const fakeReact = {
    useState: (v) => [typeof v === 'function' ? v() : v, () => {}],
    useEffect: () => {},
    useMemo: (fn) => fn(),
    useRef: (v) => ({ current: v }),
    useCallback: (fn) => fn,
    Fragment: Symbol('Fragment'),
  };
  const exports = loadedMod.factory((id) => {
    if (id === 'react') return fakeReact;
    if (id === 'react-dom') return { createPortal: (node) => node };
    if (id === 'react/jsx-runtime') {
      return {
        jsx: (type, props) => ({ type, props }),
        jsxs: (type, props) => ({ type, props }),
        Fragment: fakeReact.Fragment,
      };
    }
    throw new Error(`Unexpected external require: ${id}`);
  });

  assert.equal(exports.name, 'palimpsest-ui');
  assert.deepEqual([...exports.inject], ['slots', 'locale']);

  const registeredSlots = [];
  let selectedPanel = null;
  const mockClientCtx = {
    effect(fn) {
      fn();
      return () => {};
    },
    layout: {
      selectPanel(panelId) {
        selectedPanel = panelId;
      },
    },
    locale: {
      register() {
        return () => {};
      },
      bind() {
        return (key) => (key === 'panel' ? '记忆中心' : key);
      },
    },
    slots: {
      inject(_name, fn) {
        return fn();
      },
      register(meta, Comp) {
        registeredSlots.push({ meta, Comp });
        return () => {};
      },
    },
  };

  // 1) 未预先安装样式时（旧版 DSH / 预览模式），自动兜底注入带 data-plugin 标记的 <style>
  exports.apply(mockClientCtx);
  assert.equal(appendedStyles.length, 1);
  assert.equal(appendedStyles[0].dataset.plugin, 'palimpsest');

  // 2) 当新版 ui-renderer 已通过 meta.stylesheets 安装样式时，不再重复插入 <style>
  preinstalledStyle = true;
  const prevStyleCount = appendedStyles.length;
  exports.apply(mockClientCtx);
  assert.equal(appendedStyles.length, prevStyleCount, '新版 renderer 已安装样式时不得重复插入 style 标签');
  preinstalledStyle = false;

  // 2b) 模拟真实 DSH 0.2.2-rc.2+ 启动时序：apply() 运行时 <style> 尚未插入，但 ctx.modules 具备 subscribeModules + activeRecords
  const beforeModernBoot = appendedStyles.length;
  exports.apply({
    ...mockClientCtx,
    modules: {
      subscribeModules: () => () => {},
      activeRecords: () => [],
    },
  });
  assert.equal(appendedStyles.length, beforeModernBoot, 'DSH 0.2.2-rc.2+ 宿主托管样式时即使尚未挂载 DOM 也不得双重注入 <style>');

  // 2c) 验证 layout 服务晚于 palimpsest-ui 注入时，顶栏胶囊「记忆中心」按钮仍能动态调用 selectPanel
  let lateSelectedPanel = null;
  let lateLayoutCb = null;
  const lateSlots = [];
  exports.apply({
    ...mockClientCtx,
    layout: undefined,
    inject(deps, cb) {
      if (deps.includes('layout')) lateLayoutCb = cb;
    },
    slots: {
      inject: (_name, fn) => fn(),
      register: (meta, Comp) => {
        lateSlots.push({ meta, Comp });
        return () => {};
      },
    },
  });
  lateLayoutCb?.({
    layout: { selectPanel: (id) => { lateSelectedPanel = id; } },
    effect: (fn) => fn(),
  });
  const lateRecallSlot = lateSlots.find((s) => s.meta.name === 'conversation.session.header.utilities');
  lateRecallSlot.meta.inject('sess-late').onOpenCenter();
  assert.equal(lateSelectedPanel, 'palimpsest-memory', '晚注入 layout 服务后应能正常跳转到记忆中心');

  const slotNames = registeredSlots.map((s) => s.meta.name);
  assert.ok(slotNames.includes('main'));
  assert.ok(slotNames.includes('sidebar.panellist'));
  assert.ok(slotNames.includes('conversation.hero.options'));
  assert.ok(slotNames.includes('conversation.input.left'));
  assert.ok(slotNames.includes('conversation.session.header.utilities'));
  assert.ok(slotNames.includes('sidebar.session.action'));
  // 新版 DSH 0.3/0.4 渐进增强插槽（不含右侧会话面板分栏）
  assert.ok(slotNames.includes('sidebar.panellist.trailing'));
  assert.ok(slotNames.includes('sidebar.session.row.trailing'));
  assert.ok(slotNames.includes('conversation.chat.assistant-actions'));
  assert.ok(slotNames.includes('conversation.input.placeholder'));
  assert.equal(slotNames.includes('conversation.session.panel.section'), false, '保持顶栏轻巧展开胶囊，不在右侧会话面板新增冗余分栏');

  // 3) 验证 sidebar.session.action HOC 层必须透传原生 children（新建对话按钮）并适配 wide 展开/折叠态
  const sidebarActionSlot = registeredSlots.find((s) => s.meta.name === 'sidebar.session.action');
  const nativeNewChatBtn = { type: 'button', props: { id: 'native-new-session' } };
  const wideTree = sidebarActionSlot.Comp({ children: nativeNewChatBtn, wide: true });
  assert.equal(wideTree.type, fakeReact.Fragment, 'HOC 层应使用 Fragment 避免引入额外布局盒');
  assert.equal(wideTree.props.children[0], nativeNewChatBtn, '必须原样透传原生新建对话按钮 children');
  assert.ok(String(wideTree.props.children[1]?.props?.className || '').includes('is-wide'));
  const railTree = sidebarActionSlot.Comp({ children: nativeNewChatBtn, wide: false });
  assert.equal(railTree.props.children[0], nativeNewChatBtn, '折叠态也必须保留原生新建对话图标按钮');
  assert.ok(String(railTree.props.children[1]?.props?.className || '').includes('is-collapsed'));

  // 4) 验证 sidebar.panellist 图标响应宿主传入的 size
  const panelIconSlot = registeredSlots.find((s) => s.meta.name === 'sidebar.panellist');
  const iconEl = panelIconSlot.Comp({ size: 20, active: true });
  assert.equal(iconEl.props.width, 20);
  assert.equal(iconEl.props.height, 20);

  // 5) 验证对话插槽注入 sessionId 与 onOpenCenter
  const heroSlot = registeredSlots.find((s) => s.meta.name === 'conversation.hero.options');
  assert.equal(heroSlot.meta.inject('sess-123').sessionId, 'sess-123');
  const composerSlot = registeredSlots.find((s) => s.meta.name === 'conversation.input.left');
  assert.equal(composerSlot.meta.inject('sess-123').sessionId, 'sess-123');
  const recallSlot = registeredSlots.find((s) => s.meta.name === 'conversation.session.header.utilities');
  const recallInjected = recallSlot.meta.inject('sess-123');
  assert.equal(recallInjected.sessionId, 'sess-123');
  recallInjected.onOpenCenter();
  assert.equal(selectedPanel, 'palimpsest-memory');

  // 6) 验证旧版 DSH 仅支持核心 6 槽位时，新版可选插槽静默跳过且不影响主功能加载
  const legacySlotNames = new Set([
    'main',
    'sidebar.panellist',
    'conversation.hero.options',
    'conversation.input.left',
    'conversation.session.header.utilities',
    'sidebar.session.action',
  ]);
  const legacyRegistered = [];
  exports.apply({
    ...mockClientCtx,
    slots: {
      inject(slotName, fn) {
        if (!legacySlotNames.has(slotName)) return () => {};
        return fn();
      },
      register(meta, Comp) {
        if (!legacySlotNames.has(meta.name)) throw new Error(`slot "${meta.name}" is not declared`);
        legacyRegistered.push(meta.name);
        return () => {};
      },
    },
  });
  assert.equal(legacyRegistered.length, 6, '旧版宿主下核心 6 个插槽应全部正常加载且零报错');

  assert.ok(!clientCode.includes('每轮自动联想预取'), '不应再向用户暴露奇怪的自动联想预取开关');
  assert.ok(!clientCode.includes('打开记忆中心管理记忆体'), '对话框中不应再包含多余的打开记忆中心按钮');
  assert.ok(clientCode.includes('.plm-modal-backdrop') && clientCode.includes('--plm-elevated'), 'Portal 弹窗必须继承 --plm-* 主题变量');
  assert.ok(clientCode.includes('.plm-diff-item') && clientCode.includes('flex-shrink: 0'), 'Diff 文件项必须声明 flex-shrink: 0 防止纵向挤压裁切');
  assert.ok(!clientCode.includes('MEMORY PROFILE') && !clientCode.includes('01 / PROFILES'), '不应保留生硬英文装饰标签');
});

test('记忆链接与真召回回归: 根 MEMORY.md 全图谱连通、过滤目录索引噪声、200+事实不丢召回、anchor/大文件分页读取', async () => {
  const dir = makeTempDir();
  const prevState = process.env.PALIMPSEST_STATE_DIR;
  process.env.PALIMPSEST_STATE_DIR = dir;

  try {
    const hostMod = await import(`../lib/index.js?v=link-audit-${Date.now()}`);
    const harness = createMockHostContext();
    hostMod.apply(harness.ctx, { memoryDir: path.join(dir, 'memory') });
    const route = harness.getFetchRoute();
    await callFetchRpc(route, 'overview', {});

    // 写入情景账本、总时间轴（超大）、演进档案与 210 条双时态事实
    const episodeLines = [
      '---',
      'name: episodes-2026-06',
      'description: 2026-06 情景事实账本',
      '---',
      '# 2026-06 情景事实账本',
      '',
      '### [evt-20260604-aa11] 2026-06-04 · 极光项目上线',
      '<!-- meta: salience=high; tone=振奋; sensitive=false; entities=极光 -->',
      '- **客观经过**：用户在深圳完成了极光项目第一版发布并获得团队认可。',
      '',
    ];
    await callFetchRpc(route, 'memory:write', {
      path: 'reference/episodes/2026-06.md',
      content: episodeLines.join('\n'),
    });

    const timelineLines = [
      '---',
      'name: timeline-events',
      'description: 完整时间轴总览',
      '---',
      '# 完整时间轴',
      '',
      '## 2026-06',
      '- **2026-06-04** [极光项目上线](../reference/episodes/2026-06.md#evt-20260604-aa11) — 极光项目第一版发布',
      ...Array.from({ length: 700 }, (_, i) => `- **2026-06-05** 记录条目 ${i + 1}：补充时间轴细节用于测试超大文件分页保护与防表头噪声。`),
    ];
    await callFetchRpc(route, 'memory:write', {
      path: 'timeline/events.md',
      content: timelineLines.join('\n'),
    });
    await callFetchRpc(route, 'memory:write', {
      path: 'archive/evolution/communication-eras.md',
      content: '---\nname: communication-eras\ndescription: 早期沟通风格与相处演进\n---\n# 沟通演进\n早期偏克制书面，后期更直接轻松。\n',
    });

    // 运行自动 Lint 修复，验证根 MEMORY.md 挂载子目录链接且全图谱 0 不可达节点、0 大账本误报
    const lintRes = await callFetchRpc(route, 'memory:autoFixLint', {});
    assert.equal(lintRes.ok, true);
    assert.equal(lintRes.result.after.score, 100, '超大时间轴/情景账本不应触发 OVERSIZE 误报');
    const graphRes = await callFetchRpc(route, 'memory:graph', {});
    const adj = new Map();
    for (const e of graphRes.result.edges) {
      if (!adj.has(e.source)) adj.set(e.source, []);
      adj.get(e.source).push(e.target);
    }
    const visited = new Set(['MEMORY.md']);
    const queue = ['MEMORY.md'];
    while (queue.length) {
      const cur = queue.shift();
      for (const nxt of adj.get(cur) || []) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }
    const unreachable = graphRes.result.nodes.map((n) => n.id).filter((id) => !visited.has(id));
    assert.deepEqual(unreachable, [], '图谱中所有记忆文件都应从根 MEMORY.md 可达');

    // 写入 210 条双时态事实，验证最早的第 1 条事实（超过旧 200 上限）依然能被自动召回
    await callFetchRpc(route, 'facts:upsert', {
      subject: '用户',
      predicate: '珍藏古籍',
      object: '六祖坛经手抄本',
      validFrom: '2025-01-01',
      sourcePath: 'reference/episodes/2026-06.md#evt-20260604-aa11',
    });
    for (let i = 0; i < 209; i += 1) {
      await callFetchRpc(route, 'facts:upsert', {
        subject: `条目${i}`,
        predicate: '编号',
        object: `占位值${i}`,
        validFrom: '2026-06-05',
      });
    }

    // 触发真实对话预取：验证 210 条外的最早事实被召回，且绝不塞入 MEMORY.md 目录索引或 timeline/events.md#L1 表头
    const makeRealCtx = (sid) => ({ agent: { id: 'lead', session: { id: sid } } });
    const msg = {
      id: 'm-link-audit-1',
      role: 'user',
      source: { kind: 'user' },
      content: [{ type: 'text', text: '极光项目上线和六祖坛经手抄本' }],
    };
    const decision = await harness.ctx.waterfall(
      'agent/pre-step',
      { ...makeRealCtx('sess-link-audit'), messages: [msg], signal: { aborted: false } },
      async () => ({ kind: 'enter', messages: [msg] })
    );
    const recallText = decision.messages[1]?.content?.[0]?.text || '';
    assert.ok(recallText.includes('六祖坛经手抄本'), '超过 200 条的老双时态事实必须依然可被自动召回');
    assert.ok(recallText.includes('极光项目上线'), '情景事件必须被精准召回');
    assert.ok(!recallText.includes('reference/episodes/MEMORY.md'), '目录索引 MEMORY.md 不应挤占动态召回位');

    // 验证 palimpsest_memory_read 支持 anchor 精准跳转与超大文件防爆分页保护
    const searchTool = [...harness.tools.entries()].find(([name]) => name.endsWith('_memory_search'))[1];
    const request = { query: msg.content[0].text, top_k: 1 };
    const first = await searchTool.execute(request, makeRealCtx('sess-link-audit'));
    assert.equal(first.count, 1);
    assert.equal(first.nextOffset, 1);
    const second = await searchTool.execute({ ...request, offset: first.nextOffset }, makeRealCtx('sess-link-audit'));
    assert.equal(second.cached, true);
    assert.notEqual(second.results[0].id, first.results[0].id);
    const readTool = harness.tools.get('palimpsest_memory_read');
    const byAnchor = await readTool.execute(
      { path: 'reference/episodes/2026-06.md', anchor: 'evt-20260604-aa11' },
      makeRealCtx('sess-link-audit')
    );
    assert.ok(byAnchor.content.includes('极光项目第一版发布'), '按 anchor 应直达对应情景事件块');
    const bigRead = await readTool.execute(
      { path: 'timeline/events.md' },
      makeRealCtx('sess-link-audit')
    );
    assert.equal(bigRead.truncated, true, '未指定行区间的超大时间轴应自动分页保护避免撑爆上下文');
    assert.ok(bigRead.content.includes('已安全截取 L1-L120'));

    harness.disposeAll();
  } finally {
    if (prevState === undefined) delete process.env.PALIMPSEST_STATE_DIR;
    else process.env.PALIMPSEST_STATE_DIR = prevState;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('DSH 0.3.x / 0.4.0-alpha.1 新契约回归: tools.include 隔离、isConcurrencySafe/host/presentCall、Workspace v3、browse 目录与 auxiliaryModel', async () => {
  const dir = makeTempDir();
  const prevState = process.env.PALIMPSEST_STATE_DIR;
  process.env.PALIMPSEST_STATE_DIR = dir;

  try {
    const hostMod = await import(`../lib/index.js?v=dsh04-${Date.now()}`);
    const { listDshWorkspaces, writeConversationToDshSession } = await import('../core/memory/chat-importer.mjs');
    const { pickFastModelRoute } = await import('../core/memory/micro-scribe.mjs');

    // 1) 模拟 DSH 0.3.x / 0.4.x 的新版 ToolsService（支持 include()，无 { when }）
    const cleanups = [];
    const includedSources = [];
    const fetchRoutes = new Map();
    const wsDirA = fs.realpathSync(fs.mkdtempSync(path.join(dir, 'ws-a-')));
    const wsDirExtra = fs.realpathSync(fs.mkdtempSync(path.join(dir, 'ws-extra-')));
    const attachedLog = [];
    const envRecords = new Map([
      ['env-1', { id: 'env-1', resources: [{ kind: 'dir', path: wsDirA }] }],
      ['env-2', { id: 'env-2', resources: [{ kind: 'dir', path: wsDirA }, { kind: 'dir', path: wsDirExtra }] }],
    ]);
    // 严格模拟 Workspace v3：工作区对象不再包含 .path 属性，且两个工作区共享同一主目录
    const wsEntities = [
      {
        id: 'ws-1',
        title: '主目录工作区 A',
        defaultEnvironmentId: 'env-1',
        async attachSession(sid) {
          attachedLog.push({ wsId: 'ws-1', sid });
        },
      },
      {
        id: 'ws-2',
        title: '多目录工作区 B',
        defaultEnvironmentId: 'env-2',
        async attachSession(sid) {
          attachedLog.push({ wsId: 'ws-2', sid });
        },
      },
    ];
    const mockWorkspaceRegistryV3 = {
      environments: {
        get: (id) => envRecords.get(id),
        mainDirectory: (id) => {
          const rec = envRecords.get(id);
          if (!rec) throw new Error(`unknown env ${id}`);
          return rec.resources[0].path;
        },
      },
      list: () => wsEntities,
      get: (id) => wsEntities.find((w) => w.id === id),
      resolveByPath: async (p) => wsEntities.find((w) => envRecords.get(w.defaultEnvironmentId)?.resources[0]?.path === p),
      archivedSessionIds: [],
    };

    const createdDirs = [];
    const mockBrowsePicker = {
      capability: () => ({
        kind: 'browse',
        async list(p) {
          const target = p || wsDirA;
          return {
            path: target,
            home: wsDirA,
            crumbs: [{ name: path.basename(target), path: target, hidden: false }],
            entries: [{ name: 'sub-folder', path: path.join(target, 'sub-folder'), hidden: false }],
            truncated: false,
          };
        },
        async createDirectory(parent, name) {
          const created = path.join(parent, name);
          createdDirs.push(created);
          return created;
        },
      }),
    };

    const mockAuxModel = {
      previewAutomatic(catalog) {
        if (catalog.get('deepseek-account')?.some((m) => m.id === 'deepseek-flash')) {
          return { provider: 'deepseek-account', model: 'deepseek-flash' };
        }
        return 'primary';
      },
    };

    const mockLlm = {
      listProviders: () => [
        { id: 'deepseek-official', name: 'DeepSeek API' },
        { id: 'deepseek-account', name: 'DeepSeek Account' },
      ],
      async listModels(pid) {
        if (pid === 'deepseek-official') return [{ id: 'deepseek-flash', name: 'Flash API' }];
        if (pid === 'deepseek-account') return [{ id: 'deepseek-flash', name: 'Flash Account' }];
        return [];
      },
    };

    const mockCtx = {
      logger: { warn() {}, info() {} },
      llm: mockLlm,
      auxiliaryModel: mockAuxModel,
      workspaceRegistry: mockWorkspaceRegistryV3,
      directoryPicker: mockBrowsePicker,
      effect(fn) {
        const dispose = fn();
        if (typeof dispose === 'function') cleanups.push(dispose);
        return () => dispose?.();
      },
      on() {
        return () => {};
      },
      inject(services, cb) {
        if (services.every((s) => mockCtx[s] !== undefined)) cb(mockCtx);
      },
      systemPrompt: {
        section: () => () => {},
        context: () => () => {},
      },
      tools: {
        include(source) {
          includedSources.push(source);
          return () => {
            const idx = includedSources.indexOf(source);
            if (idx >= 0) includedSources.splice(idx, 1);
          };
        },
        register() {
          throw new Error('当宿主支持 tools.include() 时不应走旧版 register(def, { when })');
        },
      },
      connection: {
        fetch: {
          register(route) {
            fetchRoutes.set(route.path, route);
            return async () => fetchRoutes.delete(route.path);
          },
        },
      },
    };

    hostMod.apply(mockCtx, { memoryDir: path.join(dir, 'memory') });
    const route = fetchRoutes.get('/api/palimpsest/rpc');
    assert.ok(route);
    assert.equal(includedSources.length, 1, '应通过 ctx.tools.include() 注册动态工具源');

    const source = includedSources[0];
    const unscopedTools = source.getAll();
    assert.equal(unscopedTools.length, 8, '无作用域视图必须返回全部 8 个记忆工具');
    for (const def of unscopedTools) {
      assert.equal(def.host, 'independent', `工具 ${def.name} 必须声明 host: "independent" 以兼容 SSH 远端执行主机`);
      assert.equal(typeof def.presentCall, 'function', `工具 ${def.name} 应提供 presentCall`);
      assert.equal(typeof def.presentResult, 'function', `工具 ${def.name} 应提供 presentResult`);
    }
    for (const readOnlyName of ['palimpsest_memory_search', 'palimpsest_memory_read', 'palimpsest_memory_lint']) {
      const def = source.get(readOnlyName);
      assert.equal(def.isConcurrencySafe?.({}), true, `只读工具 ${readOnlyName} 必须声明 isConcurrencySafe`);
    }

    // 验证 Diff 卡片（包含 Web UI 所需的 output.presentationMeta.diffs 数组）与搜索卡片呈现
    const writeDef = source.get('palimpsest_memory_write');
    const writeCallView = writeDef.presentCall({ path: 'notes/demo.md', content: '# Demo\nhello' });
    assert.equal(writeCallView.card, 'diff');
    assert.equal(writeCallView.diffs[0].path, 'notes/demo.md');
    const writeMeta = writeDef.output.presentationMeta(
      { path: 'notes/demo.md', content: '# Demo\nhello' },
      { path: 'notes/demo.md', bodyName: '默认记忆助手', previousContent: '# Old\n' }
    );
    assert.deepEqual(writeMeta.diffs, [{ path: 'notes/demo.md', oldText: '# Old\n', newText: '# Demo\nhello' }]);
    const writeNewMeta = writeDef.output.presentationMeta(
      { path: 'notes/new.md', content: '# New\n' },
      { path: 'notes/new.md', bodyName: '默认记忆助手', previousContent: null }
    );
    assert.deepEqual(writeNewMeta.diffs, [{ path: 'notes/new.md', oldText: null, newText: '# New\n' }]);
    const editDef = source.get('palimpsest_memory_edit');
    const editMeta = editDef.output.presentationMeta(
      { path: 'notes/demo.md', old_string: 'hello', new_string: 'world' },
      { path: 'notes/demo.md' }
    );
    assert.deepEqual(editMeta.diffs, [{ path: 'notes/demo.md', oldText: 'hello', newText: 'world' }]);
    const searchDef = source.get('palimpsest_memory_search');
    const searchResultView = searchDef.presentResult(
      { query: '数据库选型' },
      { isError: false, content: [], meta: { query: '数据库选型', count: 3 } }
    );
    assert.ok(searchResultView.title.includes('命中 3 条'));

    // 无记忆模式作用域彻底隐藏全部工具；精简 Agent 句柄（仅含 id + ctx）也正确隔离；非会话 preset 作用域保留全部工具
    await callFetchRpc(route, 'session:setState', { sessionId: 'sess-stateless-v4', mode: 'stateless' });
    const statelessAgent = { id: 'lead', session: { id: 'sess-stateless-v4' } };
    const minimalStatelessAgent = { id: 'sess-stateless-v4', ctx: {} };
    const memoryAgent = { id: 'lead', session: { id: 'sess-memory-v4' } };
    const presetScope = { kind: 'preset', id: 'standard' };
    assert.deepEqual(source.getAll(statelessAgent), [], '无记忆会话经 tools.include() 必须返回空工具列表');
    assert.deepEqual(source.getAll(minimalStatelessAgent), [], '仅含 id+ctx 的精简 Agent 句柄在无记忆模式下也必须隐藏工具');
    assert.equal(source.get('palimpsest_memory_search', statelessAgent), undefined);
    assert.equal(source.getAll(memoryAgent).length, 8, '记忆会话应可见全部 8 个工具');
    assert.equal(source.getAll(presetScope).length, 8, '非会话 preset 作用域不应被误隐藏');

    // 2) 验证 Workspace v3 多目录列表与按 workspaceId 精确挂载
    const listedWs = listDshWorkspaces({ workspaceRegistry: mockWorkspaceRegistryV3 });
    assert.equal(listedWs.length, 2, 'Workspace v3 无 .path 属性时仍应正确解析全部工作区');
    assert.equal(listedWs[1].id, 'ws-2');
    assert.equal(listedWs[1].path, wsDirA);
    assert.equal(listedWs[1].directoryCount, 2, '多目录工作区应正确报告目录数量');

    const mockPersistence = {
      async create() {
        return {
          async append() {},
          async flush() {},
          async close() {},
        };
      },
    };
    const written = await writeConversationToDshSession(
      { sessionPersistence: mockPersistence, workspaceRegistry: mockWorkspaceRegistryV3 },
      {
        id: 'conv-v3-ws2',
        title: 'Workspace v3 测试对话',
        createdAt: '2026-12-23T10:00:00.000Z',
        messages: [
          { role: 'user', text: '测试挂载到第二个同主目录工作区' },
          { role: 'assistant', text: '收到' },
        ],
      },
      wsDirA,
      { workspaceId: 'ws-2' }
    );
    assert.equal(written.workspaceId, 'ws-2');
    assert.equal(attachedLog.at(-1)?.wsId, 'ws-2', '多个工作区共享主目录时应按 workspaceId 精确挂载');

    // 3) 验证 directoryPicker browse 模式与内置目录浏览 RPC
    const wsRpc = await callFetchRpc(route, 'import:listWorkspaces', {});
    assert.equal(wsRpc.ok, true);
    assert.equal(wsRpc.result.directoryPickerMode, 'browse');
    assert.equal(wsRpc.result.canPickDirectory, true);
    const dirList = await callFetchRpc(route, 'directory:list', {});
    assert.equal(dirList.ok, true);
    assert.equal(dirList.result.entries[0].name, 'sub-folder');
    const dirCreate = await callFetchRpc(route, 'directory:create', { path: wsDirA, name: 'imports-new' });
    assert.equal(dirCreate.ok, true);
    assert.equal(createdDirs[0], path.join(wsDirA, 'imports-new'));
    for (const badName of ['.', '..', 'a/b', 'a\\b']) {
      const badCreate = await callFetchRpc(route, 'directory:create', { path: wsDirA, name: badName });
      assert.equal(badCreate.ok, false, `directory:create 必须拒绝非法目录名 ${badName}`);
    }
    const pickErr = await callFetchRpc(route, 'import:pickDirectory', {});
    assert.equal(pickErr.ok, false, 'browse 模式下不应误调本机弹窗');

    // 4) 验证 auxiliaryModel.previewAutomatic 优先推荐账号 Flash
    const pickedRoute = await pickFastModelRoute({ llm: mockLlm, auxiliaryModel: mockAuxModel });
    assert.deepEqual(pickedRoute, { provider: 'deepseek-account', model: 'deepseek-flash' });

    // 5) 验证 sessions:bindings 与 badge:summary 轻量聚合 RPC
    await callFetchRpc(route, 'session:setState', { sessionId: 'sess-bound-dot', mode: 'body', bodyId: 'default' });
    await callFetchRpc(route, 'curator:addFeedback', { bodyId: 'default', issue: '测试语气偏正式', sessionId: 'sess-bound-dot' });
    const bindingsRpc = await callFetchRpc(route, 'sessions:bindings', {});
    assert.equal(bindingsRpc.ok, true);
    assert.equal(bindingsRpc.result.bindings['sess-bound-dot']?.mode, 'body');
    assert.equal(bindingsRpc.result.bindings['sess-stateless-v4']?.mode, 'stateless');
    const badgeRpc = await callFetchRpc(route, 'badge:summary', {});
    assert.equal(badgeRpc.ok, true);
    assert.equal(badgeRpc.result.pendingFeedbackCount, 1);

    for (const fn of cleanups) fn();
  } finally {
    if (prevState === undefined) delete process.env.PALIMPSEST_STATE_DIR;
    else process.env.PALIMPSEST_STATE_DIR = prevState;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('DSH Client 严格 Cordis inject 回归: 未声明在 inject 中的服务（modules / layout）不得裸读', () => {
  const code = fs.readFileSync(path.join(ROOT, 'lib/client.js'), 'utf8');
  let loaded = null;
  const noop = () => {};
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(mod) {
          loaded = mod;
        },
      },
    },
    document: {
      head: { appendChild: noop },
      querySelector: () => null,
      createElement: () => ({ dataset: {}, textContent: '', remove: noop }),
    },
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox, { filename: 'lib/client.js' });
  assert.ok(loaded, 'lib/client.js 应调用 window.__ModuleLoader__.load');
  const mod = loaded.factory((id) => {
    if (id === 'react') return { createElement: noop, useState: () => [null, noop], useEffect: noop, useLayoutEffect: noop, useMemo: (f) => f(), useCallback: (f) => f, useRef: () => ({ current: null }), Fragment: 'F', forwardRef: (f) => f, memo: (f) => f, createContext: () => ({}) };
    if (id === 'react/jsx-runtime') return { jsx: noop, jsxs: noop, Fragment: 'F' };
    if (id === 'react-dom') return { createPortal: noop };
    throw new Error(`unexpected require: ${id}`);
  });
  const allowed = new Set(mod.inject || []);
  const registered = [];
  const rawServices = {
    slots: {
      inject: (_name, fn) => fn(),
      register: (meta) => { registered.push(meta.name); return noop; },
    },
    locale: { register: () => noop, bind: () => (k) => k },
    modules: { subscribeModules: noop, activeRecords: () => [] },
    layout: { selectPanel: noop },
  };
  const strictCtx = new Proxy(
    {
      effect: (fn) => fn() || noop,
      inject: (deps, cb) => cb(rawServices),
      get: (name) => rawServices[name],
    },
    {
      get(target, prop) {
        if (typeof prop === 'string' && prop in target) return target[prop];
        if (typeof prop === 'string' && (prop === 'modules' || prop === 'layout' || (prop in rawServices && !allowed.has(prop)))) {
          throw new Error(`cannot get property "${prop}" without inject`);
        }
        return allowed.has(prop) ? rawServices[prop] : undefined;
      },
    }
  );
  assert.doesNotThrow(() => mod.apply(strictCtx), '客户端插件不得裸读未 inject 的 ctx.modules 或 ctx.layout');
  assert.ok(registered.includes('main'));
  assert.ok(registered.includes('sidebar.panellist'));
});
