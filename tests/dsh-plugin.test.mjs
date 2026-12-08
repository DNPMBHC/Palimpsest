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
    inject(services, cb) {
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
      register(def) {
        assert.ok(def.output && typeof def.output.render === 'function', `tool ${def.name} must declare output.render`);
        assert.ok(def.output.schema && def.output.schema.type === 'object', `tool ${def.name} must declare output.schema`);
        tools.set(def.name, def);
        return () => tools.delete(def.name);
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
    getRpcInterceptor: () => rpcInterceptor,
    getFetchRoute: () => fetchRoute,
    disposeAll: () => {
      for (const fn of cleanups) fn();
    },
  };
}

test('DSH Manifest 契约与零运行时依赖校验', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.name, 'palimpsest');
  assert.equal(pkg.license, 'GPL-3.0-only');
  assert.equal(pkg.dependencies, undefined, '插件不应声明任何外部运行时 dependencies');
  assert.ok(pkg.engines?.dsh?.includes('0.2.0'));
  assert.equal(pkg.dsh?.bundle?.patch, './cordis.patch.yml');
  assert.equal(pkg.dsh?.client?.platform, 'web');
  assert.ok(pkg.dsh?.client?.inject?.includes('@deepseek-ai/dsh-client-connection'));
  assert.equal(pkg.exports['.'], './lib/index.js');
  assert.equal(pkg.exports['./client'], './lib/client.js');
  assert.ok(fs.existsSync(path.join(ROOT, 'lib/index.js')));
  assert.ok(fs.existsSync(path.join(ROOT, 'lib/client.js')));
  assert.ok(fs.existsSync(path.join(ROOT, 'cordis.patch.yml')));
  assert.ok(fs.existsSync(path.join(ROOT, 'locale/zh.json')));
  assert.ok(fs.existsSync(path.join(ROOT, 'locale/en.json')));
});

test('DSH Host 产物 (lib/index.js): 冻结前缀、7 个工具、双通道 RPC 与会话自动预取', async () => {
  const dir = makeTempDir();
  const prevState = process.env.PALIMPSEST_STATE_DIR;
  process.env.PALIMPSEST_STATE_DIR = dir;

  try {
    const hostMod = await import('../lib/index.js');
    assert.equal(hostMod.name, 'palimpsest');
    assert.equal(typeof hostMod.apply, 'function');

    const harness = createMockHostContext();
    hostMod.apply(harness.ctx, { memoryDir: path.join(dir, 'memory') });

    // 等待内部初始化通过任意工具完成
    assert.equal(harness.tools.size, 7, '应注册 7 个原生记忆工具');
    const writeTool = harness.tools.get('palimpsest_memory_write');
    const writeVal = await writeTool.execute({
      path: 'reference/project-alpha.md',
      content: '---\ndescription: Alpha 项目架构记录\n---\n\n# Project Alpha\n\n数据库选型：SQLite FTS5 trigram。\n',
      commit_message: 'test: add alpha',
    });
    const writeBlocks = writeTool.output.render({}, writeVal);
    assert.equal(writeBlocks[0].type, 'text');
    assert.ok(writeBlocks[0].text.includes('reference/project-alpha.md'));

    // 验证冻结前缀稳定性（两次读取字节完全一致）
    assert.equal(harness.sections.length, 1);
    const prefix1 = harness.sections[0].text();
    const prefix2 = harness.sections[0].text();
    assert.equal(prefix1, prefix2);
    assert.ok(prefix1.includes('Palimpsest'));

    // 验证只读工具标记了 allowParallel
    assert.equal(harness.tools.get('palimpsest_memory_search').allowParallel(), true);
    assert.equal(harness.tools.get('palimpsest_memory_read').allowParallel(), true);
    assert.equal(harness.tools.get('palimpsest_memory_lint').allowParallel(), true);

    // 验证记录双时态事实工具
    const factTool = harness.tools.get('palimpsest_record_fact');
    const factVal = await factTool.execute({
      subject: 'Alpha',
      predicate: '数据库',
      object: 'SQLite FTS5 trigram',
      source_path: 'reference/project-alpha.md',
    });
    assert.equal(factVal.action, 'created');

    // 验证 session/event 触发自动预取，并由 systemPrompt.context 读出
    harness.ctx.emit(
      'session/event',
      { id: 'sess-1' },
      { type: 'user/message', data: { content: [{ type: 'text', text: 'Alpha 项目的数据库选型是什么？' }] } }
    );
    await new Promise((r) => setTimeout(r, 80));
    const dynCtx = harness.contexts[0].text({ session: { id: 'sess-1' } });
    assert.ok(dynCtx.includes('SQLite FTS5 trigram'), '动态上下文应包含三路混合预取与双时态事实');

    // 验证 1) carrier-neutral RPC 拦截器通道（Electron Desktop & Web，符合 DSH ENDPOINT_SEGMENT_PATTERN）
    const rpc = harness.getRpcInterceptor();
    assert.ok(rpc && rpc.channel === '/api');
    assert.equal(rpc.matcher('palimpsest/invoke'), true);
    assert.equal(rpc.matcher('other/method'), false);
    const rpcRes = await rpc.handler('palimpsest/invoke', { method: 'status', params: {} });
    assert.equal(rpcRes.ok, true);
    assert.ok(rpcRes.value.filesCount >= 3);

    // 验证 2) HTTP Fetch 通道 (/api/palimpsest/rpc)
    const route = harness.getFetchRoute();
    assert.ok(route && route.path === '/api/palimpsest/rpc');
    const httpRes = await route.fetch(
      new Request('http://127.0.0.1/api/palimpsest/rpc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method: 'memory:search', params: { query: 'Alpha 数据库' } }),
      })
    );
    const httpJson = await httpRes.json();
    assert.equal(httpJson.ok, true);
    assert.ok(httpJson.result.results.length >= 1);

    // 验证梦境整理工具
    const dreamTool = harness.tools.get('palimpsest_trigger_dream');
    const dreamVal = await dreamTool.execute({ merge_policy: 'review' });
    assert.ok(dreamVal.id);

    harness.disposeAll();
  } finally {
    if (prevState === undefined) delete process.env.PALIMPSEST_STATE_DIR;
    else process.env.PALIMPSEST_STATE_DIR = prevState;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('DSH Client 产物 (lib/client.js): __ModuleLoader__ 加载、插槽注册与中性无紫配色校验', async () => {
  const clientCode = fs.readFileSync(path.join(ROOT, 'lib/client.js'), 'utf8');

  // 验证不含常见 AI 紫色硬编码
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
    useState: (v) => [v, () => {}],
    useEffect: () => {},
    useMemo: (fn) => fn(),
    useRef: (v) => ({ current: v }),
  };
  const exports = loadedMod.factory((id) => {
    if (id === 'react') return fakeReact;
    if (id === 'react/jsx-runtime') return { jsx: () => null, jsxs: () => null, Fragment: Symbol('Fragment') };
    throw new Error(`Unexpected external require: ${id}`);
  });

  assert.equal(exports.name, 'palimpsest-ui');
  assert.equal(typeof exports.apply, 'function');

  const registeredSlots = [];
  const registeredLocales = [];
  const rpcCalls = [];
  const mockClientCtx = {
    effect(fn) {
      fn();
      return () => {};
    },
    connection: {
      rpc: {
        async call(channel, endpoint, payload) {
          rpcCalls.push({ channel, endpoint, payload });
          return { ok: true, value: { filesCount: 0 } };
        },
      },
    },
    locale: {
      register(ns, dicts) {
        registeredLocales.push({ ns, dicts });
        return () => {};
      },
      bind(ns) {
        return (key) => (ns === 'palimpsest' && key === 'panel' ? '记忆中心' : key);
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
  assert.equal(registeredLocales.length, 1);
  assert.equal(registeredLocales[0].ns, 'palimpsest');
  assert.ok(registeredSlots.some((s) => s.meta.name === 'main' && s.meta.key === 'palimpsest-memory'));
  const navSlot = registeredSlots.find((s) => s.meta.name === 'sidebar.panellist' && s.meta.id === 'palimpsest-memory');
  assert.ok(navSlot);
  assert.equal(navSlot.meta.label(), '记忆中心');
});
