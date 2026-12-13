import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { writeConversationToDshSession } from '../core/memory/chat-importer.mjs';
import * as hostModule from '../plugin/host/index.mjs';

const Runtime = Object.values(hostModule).find((value) => typeof value === 'function' && value.prototype?._createJobController);
const conversation = (id = 'conversation-a', text = 'synthetic source text') => ({ id, source: 'archive', title: '记录 A', createdAt: '2026-01-01T00:00:00Z',
  messages: [{ role: 'user', text, timestamp: '2026-01-01T00:00:00Z' }, { role: 'assistant', text: 'synthetic reply' }] });
function fixture(t, sessions = new Map()) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'my-project-session-test-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const counts = { created: 0, appended: 0 };
  const services = {
    sessionPersistence: { async create(header) {
      counts.created += 1; assert.ok(!sessions.has(header.id), 'existing sessions must never be overwritten');
      const record = { header, events: [] }; sessions.set(header.id, record);
      return { append: async (events) => { counts.appended += 1; record.events.push(...events); }, flush: async () => {}, close: async () => {} };
    } },
    sessionQuery: { listSessions: async () => [...sessions.values()].map(({ header }) => ({ header })), readSession: async (id) => sessions.get(id) || null },
    workspaceRegistry: { list: () => [{ path: root, attachSession: async () => {} }], create: async (workspacePath) => ({ path: workspacePath, attachSession: async () => {} }) },
  };
  return { root, services, sessions, counts, options: { stateFile: path.join(root, 'session-imports.json') } };
}

test('sequential and simultaneous retries reuse one complete host session', async (t) => {
  const f = fixture(t);
  const results = await Promise.all(Array.from({ length: 4 }, () => writeConversationToDshSession(f.services, conversation(), f.root, f.options)));
  const again = await writeConversationToDshSession(f.services, conversation(), f.root, f.options);
  assert.equal(new Set(results.map((row) => row.sessionId)).size, 1);
  assert.equal(results.filter((row) => row.reused).length, 3); assert.equal(again.reused, true);
  assert.equal(f.counts.created, 1); assert.equal(f.counts.appended, 1);
  assert.equal(fs.statSync(f.options.stateFile).mode & 0o777, 0o600);
  assert.ok(!fs.readFileSync(f.options.stateFile, 'utf8').includes('synthetic source text'));
});

test('a persisted receipt survives a new runtime and preserves later conversation edits', async (t) => {
  const f = fixture(t);
  const first = await writeConversationToDshSession(f.services, conversation(), f.root, f.options);
  f.sessions.get(first.sessionId).events.push({ type: 'user/message', data: { content: [{ type: 'text', text: 'later user message' }] } });
  const next = fixture(t, f.sessions);
  const restored = await writeConversationToDshSession(next.services, { ...conversation(), title: 'renamed record' }, f.root, f.options);
  assert.equal(restored.sessionId, first.sessionId); assert.equal(restored.reused, true);
  assert.equal(next.counts.created, 0); assert.equal(next.counts.appended, 0);
});

test('same-name sources and changed source content are kept distinct', async (t) => {
  const f = fixture(t);
  const a = await writeConversationToDshSession(f.services, conversation(), f.root, f.options);
  const b = await writeConversationToDshSession(f.services, conversation('conversation-b'), f.root, f.options);
  const changed = await writeConversationToDshSession(f.services, conversation('conversation-a', 'changed source'), f.root, f.options);
  assert.equal(new Set([a.sessionId, b.sessionId, changed.sessionId]).size, 3);
  assert.equal(f.counts.created, 3);
});

test('old duplicate imports are discovered and reused without removing any existing copy', async (t) => {
  const original = fixture(t);
  const saved = await writeConversationToDshSession(original.services, conversation(), original.root);
  const record = original.sessions.get(saved.sessionId); original.sessions.clear();
  for (let i = 0; i < 3; i += 1) original.sessions.set(`session-old-${i}`, { header: { ...record.header, id: `session-old-${i}` }, events: record.events });
  const next = fixture(t, original.sessions);
  const found = await writeConversationToDshSession(next.services, conversation(), original.root, next.options);
  assert.equal(found.sessionId, 'session-old-0'); assert.equal(found.reused, true);
  assert.equal(next.counts.created, 0); assert.equal(original.sessions.size, 3);
});

test('an unreadable receipt or history stops writes instead of generating another copy', async (t) => {
  const f = fixture(t);
  fs.writeFileSync(f.options.stateFile, '{');
  await assert.rejects(writeConversationToDshSession(f.services, conversation(), f.root, f.options), /索引无法读取/);
  fs.rmSync(f.options.stateFile);
  f.services.sessionQuery.listSessions = async () => { throw new Error('synthetic offline'); };
  await assert.rejects(writeConversationToDshSession(f.services, conversation(), f.root, f.options), /核对历史会话列表/);
  assert.equal(f.counts.created, 0);
});

test('duplicate selected IDs and a repeated import produce one sidebar conversation', async (t) => {
  const f = fixture(t), runtime = new Runtime({ stateDir: path.join(f.root, 'state'), ...f.services });
  await runtime.init(); t.after(() => runtime.close());
  const parsed = await runtime.handleRpc('import:parseUpload', { filename: 'synthetic.json', base64: Buffer.from(JSON.stringify([
    { id: 'conversation-a', title: '记录 A', messages: [{ role: 'user', content: 'synthetic user message' }] },
  ])).toString('base64') });
  const params = { batchId: parsed.batchId, conversationIds: ['conversation-a', 'conversation-a'], extractToMemory: false,
    saveToDshSessions: true, bindImportedToBody: false, workspaceCwd: f.root, wait: true };
  const first = await runtime.handleRpc('import:startExtract', params);
  const next = await runtime.handleRpc('import:startExtract', params);
  assert.equal(first.status, 'done'); assert.equal(next.status, 'done');
  assert.equal(first.result.conversationsCount, 1); assert.equal(first.result.importedDshCount, 1);
  assert.equal(next.result.importedDshCount, 0); assert.equal(next.result.reusedDshCount, 1);
  assert.equal(f.counts.created, 1); assert.equal(f.sessions.size, 1);
});

test('a saved session is not reported as imported until workspace attachment succeeds', async (t) => {
  const f = fixture(t);
  const attach = f.services.workspaceRegistry.list()[0].attachSession;
  f.services.workspaceRegistry.list = () => [{ path: f.root, attachSession: async () => { throw new Error('synthetic attach failure'); } }];
  await assert.rejects(writeConversationToDshSession(f.services, conversation(), f.root, f.options), /已保存，但未能挂载到目标工作区/);
  assert.equal(f.sessions.size, 1, 'the durable session is retained for a safe retry');
  f.services.workspaceRegistry.list = () => [{ path: f.root, attachSession: attach }];
  const retried = await writeConversationToDshSession(f.services, conversation(), f.root, f.options);
  assert.equal(retried.reused, true);
  assert.equal(retried.attached, true);
  assert.equal(f.counts.created, 1);
});

test('historical imports keep their message dates but receive a current sidebar recency marker', async (t) => {
  const f = fixture(t);
  const beforeImport = Date.now();
  const result = await writeConversationToDshSession(f.services, conversation(), f.root, f.options);
  const events = f.sessions.get(result.sessionId).events;
  const userEvent = events.find((event) => event.type === 'user/message');
  const titleEvent = events.find((event) => event.type === 'session/title');
  assert.equal(userEvent.time, new Date('2026-01-01T00:00:00Z').getTime());
  assert.ok(titleEvent.time >= beforeImport, 'the import/update event should sort as newly imported');
});
