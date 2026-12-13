import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createImportJobPoller } from '../plugin/client/import-job-poller.mjs';
import { initializeImportJob, updateImportJobProgress, getImportJobPreview, findResumableImportJob, createImportPhaseGate } from '../core/memory/import-progress.mjs';
import { callStatelessWorkModel } from '../core/memory/curator-engine.mjs';
import * as hostModule from '../plugin/host/index.mjs';

const Runtime = Object.values(hostModule).find((value) => typeof value === 'function' && value.prototype?._createJobController);
const flush = () => new Promise((resolve) => setImmediate(resolve));
function deferred() { let resolve; const promise = new Promise((r) => { resolve = r; }); return { promise, resolve }; }
function scheduler() {
  let serial = 0;
  const timers = new Map();
  return { timers, schedule: (fn, delay) => { const id = ++serial; timers.set(id, { fn, delay }); return id; }, unschedule: (id) => timers.delete(id),
    tick() { const [id, timer] = timers.entries().next().value; timers.delete(id); timer.fn(); } };
}

test('polling survives four disconnects, never overlaps, and reconnects to the same job', async () => {
  const clock = scheduler(), updates = [], connections = [], ids = [];
  let calls = 0, active = 0, maxActive = 0;
  const hold = deferred();
  const poller = createImportJobPoller({ ...clock, jobId: 'job-a', onUpdate: (job) => updates.push(job), onConnectionChange: (state) => connections.push(state),
    request: async (id) => {
      ids.push(id); calls += 1; active += 1; maxActive = Math.max(maxActive, active);
      try {
        if (calls === 1) await hold.promise;
        if (calls <= 4) throw new Error('synthetic offline');
        return { id, status: calls === 5 ? 'running' : 'done' };
      } finally { active -= 1; }
    } });
  clock.tick(); poller.refresh(); poller.refresh();
  assert.equal(calls, 1);
  hold.resolve(); await flush();
  for (let i = 0; i < 5; i += 1) { assert.equal(clock.timers.size, 1); clock.tick(); await flush(); }
  assert.equal(maxActive, 1); assert.equal(new Set(ids).size, 1);
  assert.deepEqual(updates.map((job) => job.status), ['running', 'done']);
  assert.equal(connections.filter((state) => !state.connected).length, 4);
  assert.equal(clock.timers.size, 0); poller.refresh(); await flush(); assert.equal(calls, 6);
});

test('poller stops on a missing job and aborts an in-flight request on disposal', async () => {
  const clock = scheduler(); let missing = 0;
  const first = createImportJobPoller({ ...clock, jobId: 'missing', request: async () => { throw Object.assign(new Error('missing'), { code: 'IMPORT_JOB_NOT_FOUND' }); }, onUpdate() {}, onMissing() { missing += 1; } });
  clock.tick(); await flush(); assert.equal(missing, 1); assert.equal(clock.timers.size, 0); first.stop();
  let signal;
  const second = createImportJobPoller({ ...clock, jobId: 'job-b', request: async (_id, sig) => { signal = sig; await new Promise((resolve) => sig.addEventListener('abort', resolve, { once: true })); return { status: 'running' }; }, onUpdate() { assert.fail('disposed response'); } });
  clock.tick(); second.stop(); assert.equal(signal.aborted, true); await flush(); assert.equal(clock.timers.size, 0);
});

test('source preview retains every character across pages and keeps raw state out of progress responses', () => {
  const job = { id: 'job-a', status: 'running' }; initializeImportJob(job, 'signature-a');
  const text = 'head-marker ' + '正文与中间信息。'.repeat(900) + ' middle-marker ' + '<script>synthetic</script>' + ' tail-marker';
  const context = 'context-only';
  updateImportJobProgress(job, { stage: 'auditing', phaseCurrent: 1, phaseTotal: 3, sourceDocuments: [{ windowId: 'window-a', title: '记录 A', messages: [
    { messageId: 'm-a', role: 'user', timestamp: '2026-01-01T00:00:00Z', ownership: 'primary', rangeStart: 30, text },
    { messageId: 'm-b', role: 'assistant', ownership: 'context', text: context },
  ] }] });
  const parts = []; let offset = 0;
  do {
    const page = getImportJobPreview(job, { offset, limit: 1200 });
    assert.ok(page.end - page.offset <= 1200);
    parts.push(...page.sample.map((message) => message.text));
    if (page.nextOffset === null) { assert.equal(page.sample.at(-1).ownership, 'context'); break; }
    offset = page.nextOffset;
  } while (true);
  assert.equal(parts.join(''), text + context);
  assert.equal(getImportJobPreview(job, { limit: 1200 }).sample[0].rangeStart, 30);
  const response = JSON.stringify({ ...job });
  assert.ok(!response.includes('_importState') && !response.includes('middle-marker'));
  updateImportJobProgress(job, { stage: 'auditing', activity: { receivedChars: 2 } });
  assert.equal(job.phaseTotal, 3);
  updateImportJobProgress(job, { stage: 'merging', message: 'next phase' });
  assert.equal(job.phaseTotal, undefined);
});

test('preview retains at most 32 source windows and resumes compatible jobs only', () => {
  const job = { id: 'job-a', status: 'running' }; initializeImportJob(job, 'signature-a');
  for (let i = 0; i < 40; i += 1) updateImportJobProgress(job, { sourceDocuments: [{ windowId: `w-${i}`, text: 'synthetic' }] });
  assert.equal(job._importState.sources.size, 32); assert.ok(job.currentDocuments.length <= 8);
  assert.throws(() => getImportJobPreview(job, { documentId: 'w-0' }), { code: 'IMPORT_PREVIEW_UNAVAILABLE' });
  const controller = new AbortController(), jobs = new Map([[job.id, job]]), controls = new Map([[job.id, controller]]);
  assert.equal(findResumableImportJob(jobs, controls, 'signature-a'), job);
  assert.throws(() => findResumableImportJob(jobs, controls, 'changed', job.id), /原任务仍在处理/);
  job.status = 'error'; assert.equal(findResumableImportJob(jobs, controls, 'changed', job.id), null);
  job.status = 'done'; assert.equal(findResumableImportJob(jobs, controls, 'signature-a', job.id), job);
});

const route = { provider: 'provider-a', model: 'model-a' };
const services = (llm) => ({ llm, agentDefaultModel: { currentSelection: () => route } });
test('a stalled model stream times out even when iterator return never finishes', { timeout: 2000 }, async () => {
  let signal, returned = 0;
  const work = services({ listProviders: () => [{ id: route.provider, models: [{ id: route.model }] }], stream: (options) => {
    signal = options.signal;
    return { [Symbol.asyncIterator]: () => ({ next: () => new Promise(() => {}), return: () => { returned += 1; return new Promise(() => {}); } }) };
  } });
  await assert.rejects(callStatelessWorkModel(work, { userPrompt: 'synthetic', idleTimeoutMs: 20, callTimeoutMs: 100 }), { code: 'WORK_MODEL_TIMEOUT' });
  assert.equal(signal.aborted, true); assert.equal(returned, 1);
});

test('cancelling interrupts stalled preparation and pre-cancelled calls do not invoke the model', { timeout: 2000 }, async () => {
  const started = deferred(), controller = new AbortController(); let calls = 0;
  const work = services({ prepareCall: () => { calls += 1; started.resolve(); return new Promise(() => {}); } });
  const pending = callStatelessWorkModel(work, { signal: controller.signal, userPrompt: 'synthetic' });
  await started.promise; controller.abort(); await assert.rejects(pending, /已取消/);
  await assert.rejects(callStatelessWorkModel(work, { signal: controller.signal }), /已取消/); assert.equal(calls, 1);
});

test('empty stream heartbeats do not reset the content idle timeout', { timeout: 2000 }, async () => {
  let signal;
  const work = services({ listProviders: () => [{ id: route.provider, models: [{ id: route.model }] }], stream: (options) => {
    signal = options.signal;
    return { async *[Symbol.asyncIterator]() { while (!signal.aborted) { await new Promise((resolve) => setTimeout(resolve, 2)); yield { type: 'heartbeat' }; } } };
  } });
  await assert.rejects(callStatelessWorkModel(work, { userPrompt: 'synthetic', idleTimeoutMs: 25, callTimeoutMs: 200 }), { code: 'WORK_MODEL_TIMEOUT' });
  assert.equal(signal.aborted, true);
});

test('reasoning without a response is distinguished from a truncated JSON response', async () => {
  const work = services({ listProviders: () => [{ id: route.provider, models: [{ id: route.model }] }], async *stream() {
    yield { type: 'reasoning-delta', text: 'synthetic reasoning' }; yield { type: 'finish', reason: { kind: 'length' } };
  } });
  await assert.rejects(callStatelessWorkModel(work, { userPrompt: 'synthetic' }), { code: 'WORK_MODEL_REASONING_ONLY' });
});

test('final-stage pause is confirmed only after all model calls finish', async () => {
  let paused = false, confirmations = 0; const wake = deferred();
  const controller = { isPaused: () => paused, onFullyPaused: () => { confirmations += 1; }, waitUntilResumed: () => wake.promise };
  const gate = createImportPhaseGate(controller, new AbortController().signal), a = deferred(), b = deferred();
  const first = gate.run(() => a.promise), second = gate.run(() => b.promise); await flush(); paused = true;
  a.resolve(); await first; assert.equal(confirmations, 0);
  b.resolve(); await second; assert.equal(confirmations, 1);
  let resumed = false; const blocked = gate.checkpoint().then(() => { resumed = true; }); await flush(); assert.equal(resumed, false);
  paused = false; wake.resolve(); await blocked; assert.equal(resumed, true);
});

test('import watchdog marks stalled work and aborts it after the automatic timeout', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'my-project-watchdog-test-'));
  const runtime = new Runtime({ stateDir: root });
  t.after(() => { runtime.close(); fs.rmSync(root, { recursive: true, force: true }); });
  const startedAt = Date.now();
  const job = { id: 'job-watchdog', status: 'running', stage: 'extracting', createdAt: startedAt };
  const controller = runtime._createJobController(job);
  runtime.importJobControllers.set(job.id, controller);
  controller.checkWatchdog(startedAt + 4 * 60 * 1000);
  assert.equal(job.stalled, true);
  assert.equal(job.status, 'running');
  controller.checkWatchdog(startedAt + 10 * 60 * 1000);
  assert.equal(job.status, 'error');
  assert.equal(job.errorCode, 'IMPORT_JOB_STALLED');
  assert.equal(controller.signal.aborted, true);
  assert.equal(runtime.importJobControllers.has(job.id), false);
  controller.dispose();
});

test('forced cancellation ends after its grace period and ignores later completion', async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'my-project-cancel-test-'));
  const runtime = new Runtime({ stateDir: root });
  t.after(() => { runtime.close(); fs.rmSync(root, { recursive: true, force: true }); });
  runtime.cancelGraceMs = 5;
  const job = { id: 'job-stuck', status: 'running', stage: 'publishing', createdAt: Date.now(), archivedSegments: 2 };
  const controller = runtime._createJobController(job);
  runtime.importJobs.set(job.id, job);
  runtime.importJobControllers.set(job.id, controller);
  let finishLate;
  controller.completion = new Promise((resolve) => { finishLate = resolve; });
  const cancelled = await runtime._cancelImportJob(job.id);
  assert.equal(cancelled.status, 'cancelled');
  assert.equal(runtime.importJobControllers.has(job.id), false);
  finishLate();
  await flush();
  assert.equal(job.status, 'cancelled');
});

async function runtimeFixture(t, { holdAudit = null, failAudit = false } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'my-project-resume-test-'));
  const counts = { extract: 0, audit: 0 }; const auditStarted = deferred();
  const runtime = new Runtime({ stateDir: path.join(root, 'state'), llm: {
    listProviders: () => [{ id: route.provider, models: [{ id: route.model, contextWindow: 131072 }] }],
    async *stream(options) {
      const prompt = options.messages[0].content[0].text; let result;
      if (options.system.includes('记忆提取工作 AI')) {
        counts.extract += 1; result = { informationCore: { profileNotes: ['synthetic interest'], entities: [{ entityId: 'local-a', type: 'person', name: 'person-a', quote: 'person-a designs project-a.' }] }, emotionalCore: {} };
      } else if (options.system.includes('全窗口记忆遗漏核对 AI')) {
        counts.audit += 1; const input = JSON.parse(prompt); auditStarted.resolve();
        if (holdAudit) await holdAudit.promise;
        if (failAudit && counts.audit <= 2) throw new Error('synthetic audit disconnect');
        result = { checkedWindowId: input.windowId, missing: {}, rejectedObservationIds: [] };
      } else if (options.system.includes('记忆分类归档与检索优化 AI')) {
        result = { fileUpdates: JSON.parse(prompt.slice(prompt.indexOf('['))).map((entry) => ({ path: entry.targetPath, content: '# person-a\n\nsynthetic profile' })) };
      } else if (options.system.includes('证据对照 AI')) result = { decisions: [] };
      else result = { summary: 'synthetic completion', fileUpdates: [{ path: 'human.md', content: '# user\n\nsynthetic interest' }] };
      yield { type: 'text', text: JSON.stringify(result) }; yield { type: 'finish', reason: { kind: 'stop' } };
    },
  }, agentDefaultModel: { currentSelection: () => route } });
  await runtime.init();
  t.after(() => { runtime.close(); fs.rmSync(root, { recursive: true, force: true }); });
  const text = 'person-a designs project-a. ' + 'synthetic context '.repeat(500) + ' middle-marker';
  const parse = async (content) => runtime.handleRpc('import:parseUpload', { filename: 'synthetic.json', base64: Buffer.from(JSON.stringify([{ id: 'conversation-a', title: '记录 A', messages: [{ id: 'message-a', role: 'user', content }] }])).toString('base64') });
  const batch = await parse(text);
  const params = { batchId: batch.batchId, conversationIds: ['conversation-a'], extractToMemory: true, saveToDshSessions: false, archiveDir: path.join(root, 'archive') };
  return { runtime, params, counts, auditStarted, text, parse };
}

async function waitForStatus(runtime, id, status) {
  for (let i = 0; i < 120; i += 1) {
    const job = await runtime.handleRpc('import:getJob', { jobId: id });
    if (job.status === status) return job;
    if (['error', 'done', 'cancelled'].includes(job.status)) assert.fail(`unexpected terminal state: ${job.status} ${job.error || ''}`);
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
  assert.fail(`status ${status} was not reached`);
}

test('reconnect and resume retain one task through the final audit and return completed results', { timeout: 10000 }, async (t) => {
  const hold = deferred(); const { runtime, params, counts, auditStarted, text } = await runtimeFixture(t, { holdAudit: hold });
  const job = await runtime.handleRpc('import:startExtract', params); await auditStarted.promise;
  const reattached = await runtime.handleRpc('import:startExtract', { ...params, resumeJobId: job.id });
  assert.equal(reattached.id, job.id); assert.equal(counts.extract, 1);
  await runtime.handleRpc('import:pauseJob', { jobId: job.id });
  assert.equal(job.status, 'running'); hold.resolve(); const paused = await waitForStatus(runtime, job.id, 'paused');
  assert.equal(paused.archivedSegments, 1);
  const firstPage = await runtime.handleRpc('import:previewJobDocument', { jobId: job.id });
  assert.equal(firstPage.title, '记录 A'); assert.ok(firstPage.nextOffset > 0);
  const nextPage = await runtime.handleRpc('import:previewJobDocument', { jobId: job.id, offset: firstPage.nextOffset });
  assert.equal([...firstPage.sample, ...nextPage.sample].map((message) => message.text).join(''), text);
  const completed = await runtime.handleRpc('import:startExtract', { ...params, resumeJobId: job.id, wait: true });
  assert.equal(completed.id, job.id); assert.equal(completed.status, 'done');
  const same = await runtime.handleRpc('import:startExtract', { ...params, resumeJobId: job.id, wait: true });
  assert.equal(same.id, job.id); assert.equal(counts.extract, 1);
});

test('retrying after all extraction windows are cached completes later phases and changed source content starts fresh', { timeout: 10000 }, async (t) => {
  const { runtime, params, counts, text, parse } = await runtimeFixture(t, { failAudit: true });
  const first = await runtime.handleRpc('import:startExtract', { ...params, wait: true });
  assert.equal(first.status, 'error'); assert.equal(first.archivedSegments, 1);
  const retry = await runtime.handleRpc('import:startExtract', { ...params, resumeJobId: first.id, wait: true });
  assert.equal(retry.status, 'done'); assert.equal(counts.extract, 1); assert.equal(retry.result.resumedSegments, 1);
  assert.ok(retry.result.auditedWindows > 0 && retry.result.writtenFiles.length > 0);
  const changed = await parse(text.replace('middle-marker', 'changed-middle-marker'));
  const next = await runtime.handleRpc('import:startExtract', { ...params, batchId: changed.batchId, resumeJobId: retry.id, wait: true });
  assert.equal(next.status, 'done'); assert.notEqual(next.id, retry.id); assert.equal(counts.extract, 2);
});


test('cancelling a stalled next chunk returns immediately without waiting for another chunk', { timeout: 2000 }, async () => {
  const nextStarted = deferred(), controller = new AbortController(); let returned = 0;
  const work = services({ listProviders: () => [{ id: route.provider, models: [{ id: route.model }] }], stream: () => ({ [Symbol.asyncIterator]: () => ({
    next: () => { nextStarted.resolve(); return new Promise(() => {}); }, return: () => { returned += 1; return new Promise(() => {}); },
  }) }) });
  const pending = callStatelessWorkModel(work, { signal: controller.signal, userPrompt: 'synthetic' });
  await nextStarted.promise; controller.abort(); await assert.rejects(pending, /已取消/); assert.equal(returned, 1);
});

test('total call deadline stops an endless active stream without exposing thinking text in activity', { timeout: 2000 }, async () => {
  const activity = []; let signal;
  const work = services({ listProviders: () => [{ id: route.provider, models: [{ id: route.model }] }], async *stream(options) {
    signal = options.signal;
    while (!signal.aborted) { await new Promise((resolve) => setTimeout(resolve, 3)); yield { type: 'reasoning-delta', text: 'private-synthetic-thinking' }; }
  } });
  await assert.rejects(callStatelessWorkModel(work, { userPrompt: 'synthetic', idleTimeoutMs: 100, callTimeoutMs: 25, onActivity: (value) => activity.push(value) }), { code: 'WORK_MODEL_TIMEOUT' });
  assert.equal(signal.aborted, true); assert.ok(!JSON.stringify(activity).includes('private-synthetic-thinking'));
});

test('archive-only jobs pause in the final audit, reattach, and notice changed archived content', { timeout: 10000 }, async (t) => {
  const { runtime, params, counts } = await runtimeFixture(t);
  const first = await runtime.handleRpc('import:startExtract', { ...params, wait: true }); assert.equal(first.status, 'done');
  const hold = deferred(), started = deferred(), original = runtime.hostServices.llm.stream;
  runtime.hostServices.llm.stream = async function* (options) {
    if (options.system.includes('全窗口记忆遗漏核对 AI')) { started.resolve(); await hold.promise; }
    yield* original(options);
  };
  const archiveParams = { archiveDir: params.archiveDir, modelOverride: { ...route, model: 'alternate-model' } };
  const job = await runtime.handleRpc('import:commitArchive', archiveParams); await started.promise;
  const duplicate = await runtime.handleRpc('import:commitArchive', archiveParams); assert.equal(duplicate.id, job.id);
  await runtime.handleRpc('import:pauseJob', { jobId: job.id }); hold.resolve(); await waitForStatus(runtime, job.id, 'paused');
  const resumed = await runtime.handleRpc('import:commitArchive', { ...archiveParams, resumeJobId: job.id, wait: true });
  assert.equal(resumed.status, 'done'); assert.equal(resumed.id, job.id); assert.equal(counts.extract, 1);
  const completed = await runtime.handleRpc('import:commitArchive', { ...archiveParams, resumeJobId: job.id }); assert.equal(completed.id, job.id);
  const segmentDir = path.join(params.archiveDir, 'segments'), file = path.join(segmentDir, fs.readdirSync(segmentDir).find((name) => name.endsWith('.json')));
  const segment = JSON.parse(fs.readFileSync(file, 'utf8')); segment.card.informationCore.profileNotes.push('additional synthetic note'); fs.writeFileSync(file, JSON.stringify(segment));
  const changed = await runtime.handleRpc('import:commitArchive', { ...archiveParams, resumeJobId: job.id, wait: true });
  assert.equal(changed.status, 'done'); assert.notEqual(changed.id, job.id); assert.equal(counts.extract, 1);
});
