import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { ImportHistoryStore, readLedgerAnalyses, readLedgerWindows, readArchiveAnalysis, purgeImportRunCaches } from '../core/memory/import-history.mjs';
import * as hostModule from '../plugin/host/index.mjs';

const Runtime = Object.values(hostModule).find((value) => typeof value === 'function' && value.prototype?._createJobController);
const route = { provider: 'provider-a', model: 'model-a' };
function temporary(t) { const root = fs.mkdtempSync(path.join(os.tmpdir(), 'my-project-history-test-')); t.after(() => fs.rmSync(root, { recursive: true, force: true })); return root; }

test('recent history persists result metadata without serializing raw progress sources', (t) => {
  const root = temporary(t), store = new ImportHistoryStore(root), row = { id: 'job-a', status: 'done', stage: 'done', updatedAt: Date.now(), result: { summary: 'synthetic completion' } };
  Object.defineProperty(row, '_importState', { enumerable: false, value: { source: 'private synthetic source' } });
  store.save(row, true);
  const loaded = new ImportHistoryStore(root).get(row.id);
  assert.equal(loaded.result.summary, 'synthetic completion');
  assert.ok(!fs.readFileSync(store.file, 'utf8').includes('private synthetic source'));
});

test('deleted analysis tombstones suppress rediscovery while preserving source archive', (t) => {
  const root = temporary(t), store = new ImportHistoryStore(root);
  const row = { id: 'ledger-body-a-run-a', importRunId: 'run-a', bodyId: 'body-a', archiveDir: path.join(root, 'archive'), signature: 'source-a', status: 'done' };
  store.save(row, true);
  store.tombstone(row);
  const reopened = new ImportHistoryStore(root);
  assert.equal(reopened.isTombstoned({ id: 'another-ledger-id', importRunId: 'run-a', bodyId: 'body-a' }), true);
  assert.equal(reopened.isTombstoned({ id: 'same-run-other-body', importRunId: 'run-a', bodyId: 'body-b' }), false);
  assert.deepEqual(reopened.list(), []);
  const firstGeneration = reopened.analysisGeneration('source-a');
  assert.ok(firstGeneration);
  assert.equal(new ImportHistoryStore(root).analysisGeneration('source-a'), firstGeneration);
});

test('legacy deletion tombstones without source signatures still force a fresh archive generation', (t) => {
  const root = temporary(t), historyFile = path.join(root, 'import-history.json'), archiveDir = path.join(root, 'archive');
  fs.writeFileSync(historyFile, JSON.stringify({ version: 2, records: [], tombstones: [
    { id: 'old-job', importRunId: 'old-run', bodyId: 'body-a', archiveDir, reason: 'user-deleted' },
  ] }));
  const store = new ImportHistoryStore(root), generation = store.analysisGeneration('new-selection-signature', archiveDir);
  assert.ok(generation);
  assert.equal(new ImportHistoryStore(root).analysisGeneration('new-selection-signature', archiveDir), generation);
  assert.equal(new ImportHistoryStore(root).analysisGeneration('unrelated-signature', archiveDir), '');
});

test('archive history uses the latest manifest counts rather than accumulated older files', (t) => {
  const root = temporary(t), segments = path.join(root, 'segments'); fs.mkdirSync(segments);
  for (let i = 0; i < 5; i += 1) fs.writeFileSync(path.join(segments, `seg-${i}.json`), JSON.stringify({ card: {} }));
  fs.writeFileSync(path.join(root, 'manifest.json'), JSON.stringify({ runId: 'run-new', bodyId: 'body-a', totalSegments: 2, completedSegments: 1, status: 'cancelled' }));
  const archive = readArchiveAnalysis(root);
  assert.equal(archive.total, 2); assert.equal(archive.archivedSegments, 1); assert.equal(archive.importRunId, 'run-new');
});

test('ledger discovery is read-only and refuses partial source reconstruction', (t) => {
  const root = temporary(t), body = { id: 'body-a', name: 'memory-a' }, state = path.join(root, 'bodies-state', body.id); fs.mkdirSync(state, { recursive: true });
  const file = path.join(state, 'memory-index.sqlite'), db = new DatabaseSync(file);
  db.exec('CREATE TABLE import_runs(id TEXT, payload TEXT, status TEXT, updated_at TEXT); CREATE TABLE import_tasks(run_id TEXT, stage TEXT, status TEXT); CREATE TABLE import_windows(id TEXT, payload TEXT);');
  db.prepare('INSERT INTO import_runs VALUES(?,?,?,?)').run('run-a', JSON.stringify({ windows: ['window-a', 'window-b'], config: { route } }), 'running', '2026-01-01T00:00:00Z');
  db.prepare('INSERT INTO import_tasks VALUES(?,?,?)').run('run-a', 'range', 'complete');
  db.prepare('INSERT INTO import_windows VALUES(?,?)').run('window-a', JSON.stringify({ windowId: 'window-a', title: '记录 A' })); db.close();
  const before = fs.readFileSync(file);
  const [record] = readLedgerAnalyses(root, body);
  assert.equal(record.current, 1); assert.equal(record.total, 2); assert.equal(record.status, 'error');
  assert.deepEqual(readLedgerWindows(root, body.id, record.importRunId), []);
  assert.deepEqual(fs.readFileSync(file), before);
});

test('cache purge removes only plugin-owned run data and preserves windows shared by another run', (t) => {
  const root = temporary(t), state = path.join(root, 'bodies-state', 'body-a');
  const checkpoint = path.join(state, 'import-checkpoints', 'run-a');
  const archive = path.join(root, 'user-selected-archive', 'segments');
  fs.mkdirSync(checkpoint, { recursive: true }); fs.writeFileSync(path.join(checkpoint, 'cache.json'), '{}');
  fs.mkdirSync(archive, { recursive: true }); fs.writeFileSync(path.join(archive, 'seg-user.json'), '{}');
  const db = new DatabaseSync(path.join(state, 'memory-index.sqlite'));
  db.exec('CREATE TABLE import_runs(id TEXT, payload TEXT); CREATE TABLE import_tasks(id TEXT, run_id TEXT, stage TEXT, status TEXT); CREATE TABLE import_windows(id TEXT, payload TEXT);');
  db.prepare('INSERT INTO import_runs VALUES(?,?)').run('run-a', JSON.stringify({ windows: ['window-a', 'window-shared'] }));
  db.prepare('INSERT INTO import_runs VALUES(?,?)').run('run-b', JSON.stringify({ windows: ['window-shared'] }));
  db.prepare('INSERT INTO import_tasks VALUES(?,?,?,?)').run('task-a', 'run-a', 'range', 'complete');
  db.prepare('INSERT INTO import_windows VALUES(?,?)').run('window-a', '{}');
  db.prepare('INSERT INTO import_windows VALUES(?,?)').run('window-shared', '{}');
  db.close();

  const purged = purgeImportRunCaches(root, { bodyId: 'body-a', importRunId: 'run-a' });
  assert.deepEqual(purged, { checkpointDirectories: 1, ledgerTasks: 1, ledgerWindows: 1 });
  assert.equal(fs.existsSync(checkpoint), false);
  assert.equal(fs.existsSync(path.join(archive, 'seg-user.json')), true);
  const reopened = new DatabaseSync(path.join(state, 'memory-index.sqlite'), { readOnly: true });
  assert.equal(reopened.prepare('SELECT COUNT(*) AS n FROM import_windows WHERE id = ?').get('window-a').n, 0);
  assert.equal(reopened.prepare('SELECT COUNT(*) AS n FROM import_windows WHERE id = ?').get('window-shared').n, 1);
  assert.equal(reopened.prepare('SELECT COUNT(*) AS n FROM import_runs WHERE id = ?').get('run-a').n, 1);
  reopened.close();
});

test('analysis deletion batches records and force-cancels an active job', async (t) => {
  const root = temporary(t), runtime = new Runtime({ stateDir: path.join(root, 'state') });
  await runtime.init(); t.after(() => runtime.close());
  runtime.cancelGraceMs = 5;
  const rows = [
    { id: 'analysis-a', importRunId: 'run-a', bodyId: 'body-a', status: 'done' },
    { id: 'analysis-b', importRunId: 'run-b', bodyId: 'body-a', status: 'running', createdAt: Date.now() },
  ];
  for (const row of rows) runtime.importHistory.save(row, true);
  const active = { ...rows[1], stage: 'extracting', createdAt: Date.now() };
  const controller = runtime._createJobController(active);
  runtime.importJobs.set(active.id, active);
  runtime.importJobControllers.set(active.id, controller);
  let finishLate;
  controller.completion = new Promise((resolve) => { finishLate = resolve; });

  await assert.rejects(runtime.handleRpc('import:deleteAnalysis', { analysisIds: ['analysis-a', 'analysis-b'] }), { code: 'IMPORT_ANALYSIS_ACTIVE' });
  const result = await runtime.handleRpc('import:deleteAnalysis', { analysisIds: ['analysis-a', 'analysis-b'], force: true });
  finishLate();
  assert.equal(result.count, 2);
  assert.equal(runtime.importHistory.isTombstoned(rows[0]), true);
  assert.equal(runtime.importHistory.isTombstoned(rows[1]), true);
  assert.equal(active.status, 'cancelled');
});

test('closing and reopening finds the exact previous analysis and resumes only its unfinished original windows', { timeout: 10000 }, async (t) => {
  const root = temporary(t), stateDir = path.join(root, 'state'), archiveDir = path.join(root, 'archive');
  const counts = { saved: 0, pending: 0 }; let failPending = true;
  const services = { agentDefaultModel: { currentSelection: () => route }, llm: {
    listProviders: () => [{ id: route.provider, models: [{ id: route.model, contextWindow: 131072 }] }],
    async *stream(options) {
      const prompt = options.messages[0].content[0].text; let result;
      if (options.system.includes('记忆提取工作 AI')) {
        const pending = prompt.includes('pending-marker'); counts[pending ? 'pending' : 'saved'] += 1;
        if (pending && failPending) throw new Error('synthetic interruption');
        result = { informationCore: { profileNotes: [pending ? 'pending interest' : 'saved interest'] }, emotionalCore: {} };
      } else if (options.system.includes('全窗口记忆遗漏核对 AI')) result = { checkedWindowId: JSON.parse(prompt).windowId, missing: {}, rejectedObservationIds: [] };
      else result = { summary: 'synthetic completed', fileUpdates: [{ path: 'human.md', content: '# user\n\nsynthetic interests' }] };
      yield { type: 'text', text: JSON.stringify(result) }; yield { type: 'finish', reason: { kind: 'stop' } };
    },
  } };
  const runtime = new Runtime({ stateDir, ...services }); await runtime.init();
  const sourcePayload = JSON.stringify([
    { id: 'saved-a', title: '记录 A', messages: [{ id: 'm-a', role: 'user', content: 'saved-marker ' + 'context '.repeat(30) }] },
    { id: 'pending-a', title: '记录 B', messages: [{ id: 'm-b', role: 'user', content: 'pending-marker ' + 'context '.repeat(30) }] },
  ]);
  const parsed = await runtime.handleRpc('import:parseUpload', { filename: 'synthetic.json', base64: Buffer.from(sourcePayload).toString('base64') });
  const job = await runtime.handleRpc('import:startExtract', { batchId: parsed.batchId, conversationIds: ['saved-a', 'pending-a'], archiveDir, wait: true });
  assert.equal(job.status, 'error'); assert.equal(job.archivedSegments, 1); assert.equal(counts.saved, 1);
  fs.writeFileSync(path.join(archiveDir, 'segments', 'seg-unrelated.json'), JSON.stringify({ seg: { conversationId: 'unrelated', windowId: 'unrelated-window', text: 'unrelated-marker' }, card: { informationCore: { profileNotes: ['unrelated interest'] } } }));
  runtime.close(); failPending = false;
  const reopened = new Runtime({ stateDir, ...services }); await reopened.init(); t.after(() => reopened.close());
  const recent = await reopened.handleRpc('import:listAnalyses');
  const record = recent.analyses.find((entry) => entry.importRunId === job.importRunId);
  assert.ok(record); assert.equal(record.archivedSegments, 1); assert.equal(record.sourceWindowIds.length, 2);
  const restored = await reopened.handleRpc('import:openAnalysis', { analysisId: record.id });
  assert.equal(restored.status, 'error'); assert.equal(restored.currentDocuments.length, 2);
  const preview = await reopened.handleRpc('import:previewJobDocument', { jobId: restored.id });
  assert.ok(preview.sample.some((message) => /saved-marker|pending-marker/.test(message.text)));
  const instance = await reopened.resolveBody(record.bodyId);
  const missingId = record.sourceWindowIds[1];
  const missing = instance.index.db.prepare('SELECT * FROM import_windows WHERE id = ?').get(missingId);
  instance.index.db.prepare('DELETE FROM import_windows WHERE id = ?').run(missingId);
  await assert.rejects(reopened.handleRpc('import:continueAnalysis', { analysisId: record.id, wait: true }), /部分原文无法读取/);
  instance.index.db.prepare('INSERT INTO import_windows VALUES (?,?,?)').run(missing.id, missing.input_hash, missing.payload);
  const [completed, reattached] = await Promise.all([
    reopened.handleRpc('import:continueAnalysis', { analysisId: record.id, wait: true }),
    reopened.handleRpc('import:continueAnalysis', { analysisId: record.id, wait: true }),
  ]);
  assert.equal(reattached.id, completed.id);
  assert.equal(completed.status, 'done'); assert.equal(completed.result.conversationsCount, 2); assert.equal(completed.result.segmentsCount, 2);
  assert.equal(counts.saved, 1); assert.ok(completed.result.resumedSegments >= 1);
  assert.ok(fs.existsSync(path.join(archiveDir, 'segments', 'seg-unrelated.json')));
  const results = await reopened.handleRpc('import:listAnalyses');
  assert.equal(results.analyses[0].status, 'done');
  assert.equal(results.analyses.filter((entry) => entry.importRunId === completed.importRunId).length, 1);
  reopened.close();
  const third = new Runtime({ stateDir, ...services }); await third.init(); t.after(() => third.close());
  const last = await third.handleRpc('import:openAnalysis', { analysisId: completed.id });
  assert.equal(last.status, 'done'); assert.equal(last.result.conversationsCount, 2);
  const archiveBeforeDelete = fs.readdirSync(path.join(archiveDir, 'segments')).length;
  const deleted = await third.handleRpc('import:deleteAnalysis', { analysisId: completed.id });
  assert.equal(deleted.deleted, true);
  assert.ok(deleted.preservedSources);
  assert.equal((await third.handleRpc('import:listAnalyses')).analyses.some((entry) => entry.importRunId === completed.importRunId), false);
  assert.equal(fs.readdirSync(path.join(archiveDir, 'segments')).length, archiveBeforeDelete);
  const reimport = await third.handleRpc('import:parseUpload', { filename: 'synthetic.json', base64: Buffer.from(sourcePayload).toString('base64') });
  const fresh = await third.handleRpc('import:startExtract', { bodyId: completed.bodyId, batchId: reimport.batchId,
    conversationIds: ['saved-a', 'pending-a'], archiveDir, wait: true });
  assert.equal(fresh.status, 'done');
  assert.notEqual(fresh.importRunId, completed.importRunId);
  assert.equal(counts.saved, 2, 'deleting an analysis must invalidate its old extraction cache');
});
