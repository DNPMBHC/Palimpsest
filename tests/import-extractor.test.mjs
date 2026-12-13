import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { ImportEvidenceStore } from '../core/memory/import-store.mjs';
import { segmentSingleConversation } from '../core/memory/chat-importer.mjs';
import { splitImportWindow, createImportWindowExtractor } from '../core/memory/import-extractor.mjs';
import { initializeImportJob, updateImportJobProgress } from '../core/memory/import-progress.mjs';

function fixture(t, length = 6000) {
  const db = new DatabaseSync(':memory:'); t.after(() => db.close());
  const store = new ImportEvidenceStore(db);
  const [root] = segmentSingleConversation({ id: 'conversation-a', title: '记录 A', messages: [{ role: 'user', text: 'x'.repeat(length) }] }, { targetChars: 20000, hardMaxChars: 22000 });
  const runId = store.registerRun([root], {}), job = { id: 'job-a', status: 'running' }; initializeImportJob(job);
  const progress = [];
  return { db, root, store, runId, job, options: { store, runId, config: {}, normalize: (card) => card,
    onProgress: (event) => { progress.push(event); updateImportJobProgress(job, event); } }, progress };
}
const truncated = () => Object.assign(new Error('synthetic truncated output'), { code: 'WORK_MODEL_TRUNCATED' });

test('splitting retains exact primary text, ranges, and Unicode characters', () => {
  const text = 'A🙂BC🙂D';
  const [root] = segmentSingleConversation({ id: 'a', messages: [{ role: 'user', text }] });
  const children = splitImportWindow(root);
  assert.equal(children.length, 2);
  assert.equal(children.flatMap((child) => child.messages).map((message) => message.text).join(''), text);
  assert.equal(children[0].messages.at(-1).rangeEnd, children[1].messages[0].rangeStart);
  assert.ok(children.every((child) => !/[\uD800-\uDBFF]$/.test(child.messages.at(-1).text)));
});

test('a failed child does not restart its parent, and continuation reuses the successful half', async (t) => {
  const f = fixture(t); let fail = true; const calls = [];
  const extract = createImportWindowExtractor({ ...f.options, callModel: async (window) => {
    calls.push(window.windowId);
    if (window.windowId === f.root.windowId) throw truncated();
    if (window.splitIndex === 1 && fail) throw new Error('synthetic unavailable');
    return { valid: true };
  } });
  await assert.rejects(extract(f.root), /synthetic unavailable/);
  assert.equal(calls.length, 5); assert.equal(calls.filter((id) => id === f.root.windowId).length, 1);
  const leftId = splitImportWindow(f.root)[0].windowId;
  assert.equal(calls.filter((id) => id === leftId).length, 1);
  fail = false; const before = calls.length; const result = await extract(f.root);
  assert.equal(calls.length - before, 2); assert.equal(calls.filter((id) => id === leftId).length, 1);
  assert.equal(result.parts.flatMap((part) => part.seg.messages).map((message) => message.text).join(''), f.root.messages[0].text);
  assert.equal(f.job.extraction.completedChars, f.job.extraction.totalChars);
  assert.ok(f.job.previewDocuments.every((document) => document.state === 'complete'));
  assert.ok(f.progress.some((event) => event.documentState === 'waiting'));
  assert.ok(f.progress.some((event) => event.extraction?.splitPath === '2'));
});

test('repeated malformed outputs obey the per-root request budget', async (t) => {
  const f = fixture(t); let calls = 0;
  const extract = createImportWindowExtractor({ ...f.options, maxRequests: 4, callModel: async () => { calls += 1; throw new Error('synthetic JSON invalid'); } });
  await assert.rejects(extract(f.root), { code: 'IMPORT_EXTRACT_LIMIT' });
  assert.equal(calls, 4);
  assert.equal(f.db.prepare("SELECT COUNT(*) AS n FROM import_tasks WHERE status IN ('running','waiting')").get().n, 0);
});

test('truncation stops at the depth limit instead of generating an unbounded tree', async (t) => {
  const f = fixture(t, 10000); let calls = 0;
  const extract = createImportWindowExtractor({ ...f.options, maxDepth: 2, callModel: async () => { calls += 1; throw truncated(); } });
  await assert.rejects(extract(f.root), { code: 'IMPORT_EXTRACT_LIMIT' }); assert.equal(calls, 3);
});

test('user pauses do not consume the model time budget', async (t) => {
  const f = fixture(t); let time = 0, timeout;
  const extract = createImportWindowExtractor({ ...f.options, now: () => time, maxDurationMs: 10,
    checkpoint: async () => { time += 1000; }, callModel: async (_window, controls) => { timeout = controls.callTimeoutMs; time += 5; return { valid: true }; } });
  const result = await extract(f.root);
  assert.equal(timeout, 10); assert.equal(result.parts.length, 1);
});
