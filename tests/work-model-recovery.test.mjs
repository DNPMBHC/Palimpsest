import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { normalizeWorkModelError, createWorkModelCaller } from '../core/memory/work-model-errors.mjs';
import { callStatelessWorkModel, extractMemoriesFromConversations } from '../core/memory/curator-engine.mjs';
import * as runtimeModule from '../plugin/host/index.mjs';

const Runtime = Object.values(runtimeModule).find((value) => typeof value === 'function' && value.prototype?._continueAnalysis);
const route = { provider: 'provider-a', model: 'model-a' };
const noChannel = (status = 404) => ({ code: 'channel_not_found', status,
  message: 'No available channel for model model-a under group auto (retry) (request id: synthetic-request)' });
const unknownModel = () => ({ code: 'model_not_found', status: 404, message: 'Model not found' });

test('stream finish channel failures provide a stable code and recovery instructions', async () => {
  const services = { agentDefaultModel: { currentSelection: () => route }, llm: {
    async *stream() { yield { type: 'finish', reason: { kind: 'error', failure: noChannel(503) } }; },
  } };
  await assert.rejects(callStatelessWorkModel(services, { userPrompt: 'synthetic source' }), (error) => {
    assert.equal(error.code, 'WORK_MODEL_ROUTE'); assert.equal(error.retryable, true);
    assert.match(error.message, /暂时.*路由通道.*自动重试/); assert.doesNotMatch(error.message, /synthetic-request/); return true;
  });
});

test('thrown HTTP and context errors retain distinct recovery behavior', () => {
  for (const [failure, code, retryable] of [
    [{ status: 401, message: 'invalid api key' }, 'WORK_MODEL_AUTH', false],
    [{ status: 403, message: 'forbidden' }, 'WORK_MODEL_AUTH', false],
    [noChannel(503), 'WORK_MODEL_ROUTE', true],
    [noChannel(404), 'WORK_MODEL_ROUTE', true],
    [unknownModel(), 'WORK_MODEL_UNAVAILABLE', false],
    [{ status: 'error', response: { status: 503 }, message: 'temporary gateway failure' }, 'WORK_MODEL_SERVICE', true],
    [new Error('Stream ended without finish_reason'), 'WORK_MODEL_STREAM', true],
    [{ status: 429, message: 'too many requests' }, 'WORK_MODEL_RATE_LIMIT', true],
    [{ status: 500, message: 'server failure' }, 'WORK_MODEL_SERVICE', true],
    [{ code: 'ECONNRESET', message: 'socket reset' }, 'WORK_MODEL_NETWORK', true],
    [{ code: 'TRANSPORT', message: 'Connection error.' }, 'WORK_MODEL_NETWORK', true],
    [{ code: 'insufficient_quota', message: 'quota' }, 'WORK_MODEL_QUOTA', false],
  ]) {
    const result = normalizeWorkModelError(failure); assert.equal(result.code, code); assert.equal(result.retryable, retryable);
  }
  assert.equal(normalizeWorkModelError({ status: 400, message: 'maximum context length exceeded' }).code, 'WORK_MODEL_CONTEXT');
});

test('an explicitly missing model blocks later requests without retries or splitting', async () => {
  let calls = 0, waits = 0;
  const run = createWorkModelCaller(async () => { calls += 1; throw unknownModel(); }, { sleep: async () => { waits += 1; } });
  await assert.rejects(run({ userPrompt: 'source-a' }), { code: 'WORK_MODEL_UNAVAILABLE' });
  await assert.rejects(run({ userPrompt: 'source-b' }), { code: 'WORK_MODEL_UNAVAILABLE' });
  assert.equal(calls, 1); assert.equal(waits, 0);
});

test('temporary route outages retry the same request and can recover without changing models', async () => {
  let calls = 0; const delays = [];
  const run = createWorkModelCaller(async () => {
    calls += 1;
    if (calls < 3) throw noChannel(503);
    return 'completed';
  }, { sleep: async (delay) => { delays.push(delay); }, random: () => 0.5 });
  assert.equal(await run({ userPrompt: 'synthetic identity evidence' }), 'completed');
  assert.equal(calls, 3);
  assert.deepEqual(delays, [1000, 2000]);
});

test('nested 404 channel failures recover through the real stream call on the same route', async () => {
  let calls = 0;
  const requests = [];
  const delays = [];
  const services = { agentDefaultModel: { currentSelection: () => route }, llm: {
    async *stream(options) {
      calls += 1;
      requests.push({ provider: options.provider, model: options.model, prompt: options.messages[0].content[0].text });
      if (calls < 3) {
        yield { type: 'finish', reason: { kind: 'error', failure: {
          code: 'channel_not_found', status: 'error',
          response: { status: 404, data: { message: 'No available channel for model model-a under group auto' } },
        } } };
        return;
      }
      yield { type: 'text', text: 'synthetic recovered result' };
      yield { type: 'finish', reason: { kind: 'stop' } };
    },
  } };
  const run = createWorkModelCaller((options) => callStatelessWorkModel(services, options), {
    sleep: async (delay) => { delays.push(delay); }, random: () => 0.5,
  });
  const result = await run({ modelOverride: route, userPrompt: 'synthetic source evidence' });
  assert.equal(result.text, 'synthetic recovered result');
  assert.equal(calls, 3);
  assert.deepEqual(delays, [1000, 2000]);
  assert.deepEqual(requests, Array.from({ length: 3 }, () => ({
    provider: route.provider, model: route.model, prompt: 'synthetic source evidence',
  })));
});

test('transport connection errors retry the same request and recover', async () => {
  let calls = 0;
  const run = createWorkModelCaller(async () => {
    calls += 1;
    if (calls === 1) throw { code: 'TRANSPORT', message: 'Connection error.' };
    return 'completed';
  }, { sleep: async () => {} });
  assert.equal(await run({ userPrompt: 'synthetic transport evidence' }), 'completed');
  assert.equal(calls, 2);
});

test('stream termination without finish_reason retries and never accepts partial output', async () => {
  let calls = 0;
  const services = { agentDefaultModel: { currentSelection: () => route }, llm: {
    async *stream(options) {
      calls += 1;
      if (calls === 1) {
        yield { type: 'text-delta', text: '{"partial":' };
        throw new Error('Stream ended without finish_reason');
      }
      yield { type: 'text', text: '{"recovered":true}' };
      yield { type: 'finish', reason: { kind: 'stop' } };
    },
  } };
  const run = createWorkModelCaller((options) => callStatelessWorkModel(services, options), {
    sleep: async () => {},
  });
  const result = await run({ modelOverride: route, userPrompt: 'synthetic stream evidence' });
  assert.equal(result.text, '{"recovered":true}');
  assert.equal(calls, 2);
});

test('clean stream completion without a finish event remains compatible with host adapters', async () => {
  const services = { agentDefaultModel: { currentSelection: () => route }, llm: {
    async *stream() { yield { type: 'text', text: '{"complete":true}' }; },
  } };
  const result = await callStatelessWorkModel(services, { modelOverride: route, userPrompt: 'synthetic complete stream evidence' });
  assert.equal(result.text, '{"complete":true}');
});

test('an exhausted unavailable route opens a per-import circuit before duplicate batches', async () => {
  let calls = 0;
  const run = createWorkModelCaller(async () => { calls += 1; throw noChannel(404); }, {
    maxAttempts: 3, sleep: async () => {},
  });
  await assert.rejects(run(), { code: 'WORK_MODEL_ROUTE', retryExhausted: true });
  await assert.rejects(run(), { code: 'WORK_MODEL_ROUTE', retryExhausted: true });
  assert.equal(calls, 3);
});

test('transport failure after partial streamed text retries the request instead of parsing partial JSON', async () => {
  let calls = 0;
  const services = { agentDefaultModel: { currentSelection: () => route }, llm: {
    async *stream() {
      calls += 1;
      if (calls === 1) {
        yield { type: 'text-delta', text: '{"partial":' };
        throw Object.assign(new Error('Connection error.'), { code: 'TRANSPORT' });
      }
      yield { type: 'text', text: '{"recovered":true}' };
      yield { type: 'finish', reason: { kind: 'stop' } };
    },
  } };
  const run = createWorkModelCaller((options) => callStatelessWorkModel(services, options), { sleep: async () => {} });
  const result = await run({ modelOverride: route, userPrompt: 'synthetic partial stream evidence' });
  assert.equal(result.text, '{"recovered":true}');
  assert.equal(calls, 2);
});

test('retry exhaustion tells the user automatic retries have ended', async () => {
  const run = createWorkModelCaller(async () => { throw noChannel(404); }, {
    maxAttempts: 2, sleep: async () => {},
  });
  await assert.rejects(run(), (error) => {
    assert.equal(error.code, 'WORK_MODEL_ROUTE');
    assert.equal(error.retryExhausted, true);
    assert.match(error.message, /自动重试已结束/);
    assert.match(error.message, /继续处理/);
    return true;
  });
});

test('transient errors have bounded exponential backoff and do not globally poison later requests', async () => {
  let calls = 0; const delays = [], progress = [];
  const run = createWorkModelCaller(async () => {
    calls += 1; if (calls < 5) throw { status: 429, message: 'rate limit' }; return 'completed';
  }, { sleep: async (delay) => { delays.push(delay); }, random: () => 0.5, onRetry: (value) => progress.push(value) });
  assert.equal(await run(), 'completed'); assert.equal(calls, 5); assert.deepEqual(delays, [1000, 2000, 4000, 8000]);
  assert.deepEqual(progress.map((value) => value.attempt), [2, 3, 4, 5]);
  let failures = 0;
  const blocked = createWorkModelCaller(async () => { failures += 1; throw { status: 503, message: 'service unavailable' }; }, { sleep: async () => {} });
  await assert.rejects(blocked(), { code: 'WORK_MODEL_SERVICE', retryExhausted: true });
  await assert.rejects(blocked(), { code: 'WORK_MODEL_SERVICE' }); assert.equal(failures, 10);
  const next = createWorkModelCaller(async () => 'restored'); assert.equal(await next(), 'restored');
});

test('parallel retry exhaustion does not reject a healthy window through the shared recovery promise', async () => {
  const calls = new Map();
  const run = createWorkModelCaller(async ({ userPrompt }) => {
    calls.set(userPrompt, (calls.get(userPrompt) || 0) + 1);
    if (userPrompt === 'bad') throw { status: 503, message: 'service unavailable' };
    return 'healthy';
  }, { sleep: async () => {} });
  const results = await Promise.allSettled([run({ userPrompt: 'bad' }), run({ userPrompt: 'healthy' })]);
  assert.equal(results[0].status, 'rejected');
  assert.equal(results[1].status, 'fulfilled');
  assert.equal(results[1].value, 'healthy');
  assert.equal(calls.get('healthy'), 1);
});

test('a malformed response during one request recovery does not poison another window', async () => {
  const calls = new Map();
  const run = createWorkModelCaller(async ({ userPrompt }) => {
    const count = (calls.get(userPrompt) || 0) + 1; calls.set(userPrompt, count);
    if (userPrompt === 'bad' && count === 1) throw { status: 503, message: 'service unavailable' };
    if (userPrompt === 'bad') throw new Error('synthetic malformed response');
    return 'healthy';
  }, { sleep: async () => {} });
  const results = await Promise.allSettled([run({ userPrompt: 'bad' }), run({ userPrompt: 'healthy' })]);
  assert.equal(results[0].status, 'rejected');
  assert.match(results[0].reason.message, /malformed response/);
  assert.equal(results[1].status, 'fulfilled');
  assert.equal(results[1].value, 'healthy');
  assert.equal(calls.get('healthy'), 1);
});

test('parallel requests share one recovery probe and keep their own prompts', async () => {
  const counts = new Map(); let waits = 0;
  const run = createWorkModelCaller(async ({ userPrompt }) => {
    const count = (counts.get(userPrompt) || 0) + 1; counts.set(userPrompt, count);
    if (count === 1) throw { status: 503, message: 'service unavailable' };
    return userPrompt;
  }, { sleep: async () => { waits += 1; await new Promise((resolve) => setImmediate(resolve)); } });
  assert.deepEqual(await Promise.all([run({ userPrompt: 'source-a' }), run({ userPrompt: 'source-b' })]), ['source-a', 'source-b']);
  assert.equal(waits, 1); assert.deepEqual([...counts.values()], [2, 2]);
});

test('Retry-After is respected when it fits the call deadline and skipped when it does not', async () => {
  let calls = 0; const waits = [];
  const run = createWorkModelCaller(async () => {
    if (++calls === 1) throw { status: 429, message: 'rate limit', headers: { 'retry-after': '5' } }; return 'done';
  }, { sleep: async (delay) => { waits.push(delay); }, random: () => 0.5 });
  assert.equal(await run(), 'done'); assert.deepEqual(waits, [5000]);
  let longCalls = 0;
  const long = createWorkModelCaller(async () => {
    longCalls += 1; throw { status: 429, message: 'rate limit', retryAfter: 60 };
  }, { sleep: async () => assert.fail('retry delay exceeds the call deadline') });
  await assert.rejects(long({ callTimeoutMs: 30000 }), { code: 'WORK_MODEL_RATE_LIMIT' }); assert.equal(longCalls, 1);
});

test('cancelling during retry backoff returns promptly and sends no new request', { timeout: 2000 }, async () => {
  const controller = new AbortController(); let calls = 0;
  let announced; const ready = new Promise((resolve) => { announced = resolve; });
  const run = createWorkModelCaller(async () => { calls += 1; throw { status: 503, message: 'service unavailable' }; }, {
    signal: controller.signal, onRetry: () => announced(),
  });
  const pending = run(); await ready; controller.abort();
  await assert.rejects(pending, { code: 'WORK_MODEL_CANCELLED' }); assert.equal(calls, 1);
});

async function fixture(t, { failureStage = 'audit', explicitRoute = null, includeEntity = false } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'demo-app-model-recovery-'));
  const state = { failing: true, extractCalls: 0, auditModels: [], entityModels: [], allCalls: 0 };
  const runtime = new Runtime({ stateDir: path.join(root, 'state'), agentDefaultModel: { currentSelection: () => route }, llm: {
    listProviders: () => [{ id: route.provider, models: [route.model, explicitRoute?.model].filter(Boolean).map((id) => ({ id, contextWindow: 131072 })) }],
    async *stream(options) {
      state.allCalls += 1; const prompt = options.messages[0].content[0].text;
      const extracting = options.system.includes('记忆提取工作 AI');
      const auditing = options.system.includes('全窗口记忆遗漏核对 AI');
      if (extracting) state.extractCalls += 1;
      if (auditing) state.auditModels.push(options.model);
      if (prompt.includes('当前证据页生成摘要')) state.entityModels.push(options.model);
      if (state.failing && (failureStage === 'extract' && extracting || failureStage === 'audit' && auditing || failureStage === 'merge' && !extracting && !auditing)) {
        yield { type: 'finish', reason: { kind: 'error', failure: unknownModel() } }; return;
      }
      let result;
      if (extracting) result = { informationCore: { profileNotes: ['synthetic long term interest'],
        entities: includeEntity ? [{ type: 'person', name: 'person-a', quote: 'person-a' }] : [] }, emotionalCore: {} };
      else if (auditing) result = { checkedWindowId: JSON.parse(prompt).windowId, missing: {}, rejectedObservationIds: [] };
      else result = { summary: 'completed', fileUpdates: [{ path: 'human.md', content: '# user\n\nsynthetic long term interest' }] };
      yield { type: 'text', text: JSON.stringify(result) }; yield { type: 'finish', reason: { kind: 'stop' } };
    },
  } });
  await runtime.init(); t.after(() => { runtime.close(); fs.rmSync(root, { recursive: true, force: true }); });
  const text = (includeEntity ? 'person-a ' : '') + 'synthetic interests and original evidence. '.repeat(80);
  const parsed = await runtime.handleRpc('import:parseUpload', { filename: 'synthetic.json', base64: Buffer.from(JSON.stringify([
    { id: 'conversation-a', title: 'synthetic record', messages: [{ id: 'message-a', role: 'user', content: text }] },
  ])).toString('base64') });
  const params = { batchId: parsed.batchId, conversationIds: ['conversation-a'], extractToMemory: true, saveToDshSessions: false,
    archiveDir: path.join(root, 'archive'), modelOverride: explicitRoute, wait: true };
  return { runtime, state, params };
}

test('entity summaries use the selected import model when the host default differs', async (t) => {
  const explicitRoute = { provider: route.provider, model: 'model-b' };
  const { runtime, state, params } = await fixture(t, { explicitRoute, includeEntity: true });
  state.failing = false;
  const result = await runtime.handleRpc('import:startExtract', params);
  assert.equal(result.status, 'done');
  assert.deepEqual(state.entityModels, ['model-b']);
});

test('restoring service resumes a saved extraction through the final publication', { timeout: 10000 }, async (t) => {
  const { runtime, state, params } = await fixture(t);
  const first = await runtime.handleRpc('import:startExtract', params);
  assert.equal(first.status, 'error'); assert.equal(first.errorCode, 'WORK_MODEL_UNAVAILABLE');
  assert.equal(first.archivedSegments, 1); assert.equal(state.extractCalls, 1);
  state.failing = false;
  const next = await runtime.handleRpc('import:startExtract', { ...params, resumeJobId: first.id });
  assert.equal(next.status, 'done'); assert.equal(state.extractCalls, 1); assert.equal(next.result.resumedSegments, 1);
});

test('explicit default selection replaces an old override and reuses original extraction with a fresh review', { timeout: 10000 }, async (t) => {
  const old = { provider: route.provider, model: 'model-b' };
  const { runtime, state, params } = await fixture(t, { explicitRoute: old });
  const first = await runtime.handleRpc('import:startExtract', params); assert.equal(first.status, 'error');
  state.failing = false;
  const next = await runtime.handleRpc('import:continueAnalysis', { analysisId: first.id, modelOverride: null, wait: true });
  assert.equal(next.status, 'done'); assert.equal(next.modelOverride, null); assert.equal(state.extractCalls, 1);
  assert.equal(state.auditModels[0], old.model); assert.equal(state.auditModels.at(-1), route.model);
  assert.equal(next.result.resumedSegments, 1);
});

test('omitting model selection keeps the recorded route when recovering', { timeout: 10000 }, async (t) => {
  const old = { provider: route.provider, model: 'model-b' };
  const { runtime, state, params } = await fixture(t, { explicitRoute: old });
  const first = await runtime.handleRpc('import:startExtract', params); state.failing = false;
  const next = await runtime.handleRpc('import:continueAnalysis', { analysisId: first.id, wait: true });
  assert.equal(next.status, 'done'); assert.deepEqual(next.modelOverride, old);
  assert.equal(state.extractCalls, 1); assert.ok(state.auditModels.every((model) => model === old.model));
});

test('a permanent model selection failure stops the parallel pool before it drains or splits all windows', { timeout: 10000 }, async (t) => {
  const { runtime, state } = await fixture(t, { failureStage: 'extract' });
  const inst = await runtime.resolveBody();
  const windows = Array.from({ length: 20 }, (_, index) => {
    const text = 'synthetic source evidence '.repeat(80), messageId = `message-${index}`;
    return { windowId: `window-${index}`, inputHash: `input-${index}`, conversationId: 'conversation-a', title: 'synthetic source', text,
      messages: [{ messageId, role: 'user', text, rangeStart: 0, rangeEnd: text.length, ownership: 'primary' }],
      primaryRanges: [{ messageId, start: 0, end: text.length }] };
  });
  await assert.rejects(extractMemoriesFromConversations({ hostServices: runtime.hostServices, bodyInstance: inst, preloadedWindows: windows }), { code: 'WORK_MODEL_UNAVAILABLE' });
  assert.ok(state.extractCalls <= 4); assert.ok(state.extractCalls > 0);
  assert.equal(inst.index.db.prepare('SELECT count(*) AS n FROM import_active_version').get().n, 0);
  assert.ok(inst.index.db.prepare("SELECT count(*) AS n FROM import_tasks WHERE stage='range' AND status='queued'").get().n > 0);
});

test('service failure during synthesis preserves the published memory and resumes without extraction', { timeout: 10000 }, async (t) => {
  const { runtime, state, params } = await fixture(t, { failureStage: 'merge' });
  const inst = await runtime.resolveBody(), before = inst.repo.readFile('human.md').raw;
  const first = await runtime.handleRpc('import:startExtract', params);
  assert.equal(first.status, 'error'); assert.equal(first.errorCode, 'WORK_MODEL_UNAVAILABLE');
  assert.equal(inst.repo.readFile('human.md').raw, before);
  assert.equal(inst.index.db.prepare('SELECT count(*) AS n FROM import_active_version').get().n, 0);
  state.failing = false;
  const next = await runtime.handleRpc('import:startExtract', { ...params, resumeJobId: first.id });
  assert.equal(next.status, 'done'); assert.equal(state.extractCalls, 1);
});


test('changed source hashes are never reused when switching models', { timeout: 10000 }, async (t) => {
  const old = { provider: route.provider, model: 'model-b' };
  const { runtime, state, params } = await fixture(t, { explicitRoute: old });
  const first = await runtime.handleRpc('import:startExtract', params);
  const directory = path.join(params.archiveDir, 'segments');
  const files = fs.readdirSync(directory).filter((file) => file.endsWith('.json'));
  assert.equal(files.length, 1);
  const file = path.join(directory, files[0]), cached = JSON.parse(fs.readFileSync(file, 'utf8'));
  cached.seg.inputHash = 'different-source'; fs.writeFileSync(file, JSON.stringify(cached));
  state.failing = false;
  const next = await runtime.handleRpc('import:continueAnalysis', { analysisId: first.id, modelOverride: null, wait: true });
  assert.equal(next.status, 'done'); assert.equal(state.extractCalls, 2); assert.equal(next.result.resumedSegments, 0);
});

test('retry backoff fits within the original call deadline', async () => {
  let clock = 0, calls = 0;
  const run = createWorkModelCaller(async () => { calls += 1; clock += 1200; throw { status: 503, message: 'service unavailable' }; }, {
    now: () => clock, sleep: async () => assert.fail('retry wait exceeds the remaining call budget'),
  });
  await assert.rejects(run({ callTimeoutMs: 1500 }), { code: 'WORK_MODEL_SERVICE' }); assert.equal(calls, 1);
});
