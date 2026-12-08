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
  let fetchRoute = null;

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
          fetchRoute = route;
          return async () => {
            fetchRoute = null;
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
    getFetchRoute: () => fetchRoute,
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
  assert.ok(pkg.engines?.dsh?.includes('0.2.0'));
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

test('DSH Client 产物 (lib/client.js): 5 大原生插槽注册（含对话界面）与零 AI 紫校验', async () => {
  const clientCode = fs.readFileSync(path.join(ROOT, 'lib/client.js'), 'utf8');
  assert.ok(!/#6d5efc|#7c3aed|#8b5cf6|109,\s*94,\s*252/i.test(clientCode), '客户端样式不得包含 AI 紫配色');

  let loadedMod = null;
  const appendedStyles = [];
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(entry) {
          loadedMod = entry;
        },
      },
    },
    document: {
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

  const fakeReact = {
    useState: (v) => [typeof v === 'function' ? v() : v, () => {}],
    useEffect: () => {},
    useMemo: (fn) => fn(),
    useRef: (v) => ({ current: v }),
  };
  const exports = loadedMod.factory((id) => {
    if (id === 'react') return fakeReact;
    if (id === 'react-dom') return { createPortal: (node) => node };
    if (id === 'react/jsx-runtime') return { jsx: () => null, jsxs: () => null, Fragment: Symbol('Fragment') };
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

  exports.apply(mockClientCtx);
  assert.equal(appendedStyles.length, 1);
  const slotNames = registeredSlots.map((s) => s.meta.name);
  assert.ok(slotNames.includes('main'));
  assert.ok(slotNames.includes('sidebar.panellist'));
  assert.ok(slotNames.includes('conversation.hero.options'));
  assert.ok(slotNames.includes('conversation.input.left'));
  assert.ok(slotNames.includes('conversation.session.header.utilities'));
  assert.ok(slotNames.includes('sidebar.session.action'));

  // 验证对话插槽注入 sessionId，且不再暴露多余的自动预取开关或无效打开记忆中心文案
  const heroSlot = registeredSlots.find((s) => s.meta.name === 'conversation.hero.options');
  assert.equal(heroSlot.meta.inject('sess-123').sessionId, 'sess-123');
  const composerSlot = registeredSlots.find((s) => s.meta.name === 'conversation.input.left');
  assert.equal(composerSlot.meta.inject('sess-123').sessionId, 'sess-123');
  assert.ok(!clientCode.includes('每轮自动联想预取'), '不应再向用户暴露奇怪的自动联想预取开关');
  assert.ok(!clientCode.includes('打开记忆中心管理记忆体'), '对话框中不应再包含多余的打开记忆中心按钮');
  assert.ok(clientCode.includes('.plm-modal-backdrop') && clientCode.includes('--plm-elevated'), 'Portal 弹窗必须继承 --plm-* 主题变量');
  assert.ok(clientCode.includes('.plm-diff-item') && clientCode.includes('flex-shrink: 0'), 'Diff 文件项必须声明 flex-shrink: 0 防止纵向挤压裁切');
  assert.ok(!clientCode.includes('MEMORY PROFILE') && !clientCode.includes('01 / PROFILES'), '不应保留生硬英文装饰标签');
});
