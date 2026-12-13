import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { parseUploadedExport, segmentSingleConversation, estimateSegmentBudget } from '../core/memory/chat-importer.mjs';
import { estimateTextTokens, getWorkBudget } from '../core/memory/context-budget.mjs';
import { callStatelessWorkModel, normalizeExtractedCard, extractJsonObject, extractMemoriesFromConversations } from '../core/memory/curator-engine.mjs';
import { TemporalFactsStore } from '../core/memory/temporal-facts.mjs';
import { ImportEvidenceStore, locateEvidence } from '../core/memory/import-store.mjs';
import { applyIdentityDecisions, buildIdentityCandidates, createIdentityComparisonContext, compareCandidates } from '../core/memory/import-reconciler.mjs';
import { MemFsRepo } from '../core/memory/fs-repo.mjs';
import { HybridMemoryIndex } from '../core/memory/hybrid-index.mjs';
import { ImportPublisher, recoverImportPublications, rollbackImportPublication } from '../core/memory/import-publisher.mjs';

function instance(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'memory-import-test-'));
  const stateDir = path.join(root, 'state'); fs.mkdirSync(stateDir);
  const repo = new MemFsRepo({ memoryDir: path.join(root, 'memory'), agentName: 'memory' });
  repo.ensureInitialized({ agentName: 'memory' });
  const index = new HybridMemoryIndex(path.join(stateDir, 'index.sqlite'));
  const facts = new TemporalFactsStore(index.db);
  t.after(() => { index.db.close(); fs.rmSync(root, { recursive: true, force: true }); });
  return { stateDir, repo, index, facts, meta: { id: 'synthetic', name: 'memory' } };
}
function host(extract, { audit, identity, event, model = { id: 'model-a', contextWindow: 131072, maxOutputTokens: 16384 } } = {}) {
  const counts = { extract: 0, audit: 0, identity: 0, classify: 0, events: 0 };
  const services = {
    agentDefaultModel: { currentSelection: () => ({ provider: 'provider-a', model: 'model-a' }) },
    llm: { listModels: async () => [model], listProviders: async () => [{ id: 'provider-a', models: [model] }],
      async *stream(options) {
        const prompt = options.messages[0].content[0].text;
        let result;
        if (options.system.includes('记忆提取工作 AI')) { counts.extract += 1; result = await extract(prompt, options); }
        else if (options.system.includes('全窗口记忆遗漏核对 AI')) {
          counts.audit += 1; const input = JSON.parse(prompt);
          result = audit ? await audit(input) : { checkedWindowId: input.windowId, missing: {}, rejectedObservationIds: [] };
        } else if (options.system.includes('身份的证据对照 AI')) {
          counts.identity += 1; result = identity ? await identity(unpackPairs(JSON.parse(prompt))) : { decisions: [] };
        } else if (options.system.includes('事件证据对照 AI')) { counts.events += 1; result = event ? await event(unpackPairs(JSON.parse(prompt))) : { decisions: [] }; }
        else if (options.system.includes('记忆分类归档与检索优化 AI')) {
          counts.classify += 1;
          const payload = JSON.parse(prompt.slice(prompt.indexOf('[')));
          result = { fileUpdates: payload.map((entry) => ({ path: entry.targetPath, content: `# ${entry.name}\n\n合成摘要` })) };
        } else result = { summary: '合成导入完成', fileUpdates: [] };
        yield { type: 'text', text: JSON.stringify(result) };
        yield { type: 'finish', reason: { kind: 'stop' } };
      } },
  };
  return { services, counts };
}
const empty = () => ({ informationCore: { events: [], entities: [], facts: [] }, emotionalCore: {} });
function unpackPairs(input) {
  if (Array.isArray(input)) return input;
  const byId = new Map((input.objects || []).map((object) => [object.id, { ...object, sources: (object.sourceIds || []).map((id) => input.sources.find((source) => source.id === id)).filter(Boolean) }]));
  return (input.candidates || []).map((pair) => ({ left: byId.get(pair.left), right: byId.get(pair.right) }));
}
function decisionFor(pair, verdict = 'same') {
  const refs = [pair.left, pair.right].map((object) => object.sources.find((source) => source.role === 'user'));
  return { left: pair.left.id, right: pair.right.id, verdict,
    evidence: refs.filter(Boolean).map((source) => ({ windowId: source.windowId, messageId: source.messageId, quote: source.text })), name: 'person-a', reason: 'synthetic explicit correction' };
}

test('large model windows retain full message text and exclusive source ranges', () => {
  const text = 'head-marker\n' + '段落正文。'.repeat(1800) + '\nmiddle-marker\n' + 'tail'.repeat(2000);
  const parsed = parseUploadedExport('synthetic.json', Buffer.from(JSON.stringify([{ id: 'conversation-a', messages: [{ id: 'native-message-a', role: 'user', content: text }] }])));
  assert.equal(parsed[0].messages[0].text, text);
  const segments = segmentSingleConversation(parsed[0], { targetChars: 2000, hardMaxChars: 3000, overlapMessages: 2 });
  const primary = segments.flatMap((s) => s.messages.filter((m) => m.ownership === 'primary')).sort((a, b) => a.rangeStart - b.rangeStart);
  assert.equal(primary.map((m) => m.text).join(''), text);
  assert.equal(primary[0].sourceId, 'native-message-a');
  for (let i = 1; i < primary.length; i += 1) assert.equal(primary[i - 1].rangeEnd, primary[i].rangeStart);
  assert.ok(segments.every((s) => s.chars <= 3000));
  const small = estimateSegmentBudget({ contextWindow: 32768 });
  const large = estimateSegmentBudget({ contextWindow: 131072 });
  assert.ok(large.targetChars > small.targetChars * 3);
});

test('output budget respects total context and detects truncated valid JSON', async () => {
  let captured;
  const model = { id: 'model-a', contextWindow: 8192, maxOutputTokens: 4096 };
  const work = host(() => empty(), { model });
  work.services.llm.stream = async function* (options) { captured = options; yield { type: 'text', text: '{}' }; yield { type: 'finish', reason: { kind: 'length' } }; };
  const prompt = '合成文本'.repeat(750);
  await assert.rejects(callStatelessWorkModel(work.services, { userPrompt: prompt, systemPrompt: 'test', maxTokens: 8192 }), { code: 'WORK_MODEL_TRUNCATED' });
  assert.ok(captured.maxTokens <= 4096);
  assert.ok(estimateTextTokens(prompt + '\ntest') + captured.maxTokens + getWorkBudget(model).safetyTokens < 8192);
});

test('a truncated audit automatically pages its evidence and a repeat reuses all complete stages', async (t) => {
  const inst = instance(t);
  const work = host(() => ({ informationCore: { profileNotes: ['synthetic interest'] }, emotionalCore: {} }), { audit: (input) => {
    if (!input.sourcePage) throw Object.assign(new Error('synthetic audit truncated'), { code: 'WORK_MODEL_TRUNCATED' });
    return { checkedWindowId: input.windowId, missing: { informationCore: { profileNotes: [`page-${input.sourcePage}`] } }, rejectedObservationIds: [] };
  } });
  const conversations = [{ id: 'conversation-a', messages: [{ role: 'user', text: 'synthetic context '.repeat(500) }] }];
  const args = { hostServices: work.services, bodyInstance: inst, conversations, checkpointDir: path.join(inst.stateDir, 'checkpoints') };
  const first = await extractMemoriesFromConversations(args);
  assert.ok(first.writtenFiles.length > 0); assert.equal(work.counts.extract, 1); assert.equal(work.counts.audit, 3);
  const before = { ...work.counts };
  const repeated = await extractMemoriesFromConversations(args);
  assert.ok(repeated.writtenFiles.length > 0); assert.equal(work.counts.extract, before.extract); assert.equal(work.counts.audit, before.audit);
});

test('unnamed entities and unresolved subjects survive normalization', () => {
  const card = normalizeExtractedCard({ informationCore: { entities: [{ type: 'person', name: '', mention: 'designer-a', entityId: 'local-a', aliases: ['alias-a'] }], facts: [{ predicate: 'city', object: 'place-a' }] } });
  assert.equal(card.entities.length, 1); assert.equal(card.entities[0].entityId, 'local-a');
  assert.deepEqual(card.entities[0].aliases, ['alias-a']); assert.equal(card.facts[0].subject, '');
  assert.equal(card.facts[0].valid_from, '');
});

test('multi-value relations, historical backfill and repeated provenance stay consistent', (t) => {
  const db = new DatabaseSync(':memory:'); t.after(() => db.close()); const facts = new TemporalFactsStore(db);
  facts.upsertFact({ subject: 'person-a', predicate: '朋友', object: 'person-b', validFrom: '2026-01-01', sourcePath: 'source-a.md' });
  facts.upsertFact({ subject: 'person-a', predicate: '朋友', object: 'person-c', validFrom: '2026-01-02', sourcePath: 'source-b.md' });
  assert.equal(facts.listFacts({ status: 'active' }).length, 2);
  const current = facts.upsertFact({ subject: 'person-a', predicate: 'city', object: 'place-new', validFrom: '2026-06-01', sourcePath: 'source-new.md' }).fact;
  facts.upsertFact({ subject: 'person-a', predicate: 'city', object: 'place-old', validFrom: '2024-01-01', sourcePath: 'source-old.md' });
  assert.equal(facts.getFact(current.id).status, 'active');
  const repeated = facts.upsertFact({ subject: 'person-a', predicate: 'city', object: 'place-new', validFrom: '2026-06-01', sourcePath: 'source-additional.md' });
  assert.equal(repeated.fact.id, current.id); assert.equal(facts.listEvidence(current.id).length, 2);
  const old = facts.listFacts({ query: 'place-old' })[0]; assert.equal(old.valid_to, '2026-06-01');
  facts.upsertFact({ subject: 'person-a', predicate: 'city', object: 'place-old', validFrom: '2024-01-01', sourcePath: 'source-old.md' });
  assert.equal(facts.listFacts({ query: 'city' }).length, 2);
  assert.equal(facts.listFacts({ subject: 'person-c', status: 'active' }).length, 1);
  assert.ok(facts.listFacts().every((f) => !f.valid_from || !f.valid_to || f.valid_from <= f.valid_to));
});

test('same-name candidates remain distinct and transitive merges require group evidence', () => {
  const objects = ['a', 'b', 'c'].map((id) => ({ entityId: id, name: 'shared-label', type: 'person', conversationId: id }));
  assert.equal(buildIdentityCandidates(objects, new Set(['a'])).length, 2);
  const applied = applyIdentityDecisions(objects, [{ left: 'a', right: 'b', verdict: 'same' }, { left: 'b', right: 'c', verdict: 'same' }, { left: 'a', right: 'c', verdict: 'different' }]);
  assert.equal(applied.entities.length, 2);
  assert.notEqual(applied.owner.get('a'), applied.owner.get('c'));
});

test('source quotes must identify one primary occurrence', () => {
  const [window] = segmentSingleConversation({ id: 'a', messages: [{ role: 'user', text: 'unique-marker repeated repeated' }] });
  assert.equal(locateEvidence({ quote: 'unique-marker' }, window).length, 1);
  assert.equal(locateEvidence({ quote: 'repeated' }, window).length, 0);
  assert.equal(locateEvidence({ quote: 'invented' }, window).length, 0);
});

test('later naming combines earlier evidence and both relation endpoints; repeated imports are idempotent', async (t) => {
  const inst = instance(t);
  const first = 'designer-a is my friend at organization-a; planning meeting.';
  const second = 'The earlier designer-a is person-a; this is the same planning meeting.';
  const conversations = [{ id: 'conversation-a', messages: [
    { id: 'message-a', role: 'user', timestamp: '2026-08-01T10:00:00Z', text: first + '\n' + 'context '.repeat(220) },
    { id: 'message-b', role: 'user', timestamp: '2026-08-02T10:00:00Z', text: second },
  ] }];
  const work = host((prompt) => {
    const named = prompt.includes('The earlier designer-a'); const quote = named ? second : first;
    return { informationCore: { entities: [{ type: 'person', entityId: 'local-person', name: named ? 'person-a' : '', mention: 'designer-a', aliases: named ? ['designer-a'] : [], role: 'designer organization-a', notes: named ? 'new detail' : 'early detail', quote }],
      facts: [{ subject: 'user', predicate: '朋友', object: named ? 'person-a' : 'designer-a', objectId: 'local-person', valid_from: '2026-08-01', quote }],
      events: [{ date: '2026-08-01', title: 'planning meeting', detail: named ? 'later outcome' : 'initial plan', entities: ['local-person'], quote }] }, emotionalCore: {} };
  }, { identity: (pairs) => ({ decisions: pairs.map((p) => decisionFor(p)) }), event: (pairs) => ({ decisions: pairs.map((p) => decisionFor(p)) }) });
  const result = await extractMemoriesFromConversations({ hostServices: work.services, bodyInstance: inst, conversations });
  assert.equal(result.classifiedFilesWritten, 1); assert.equal(result.auditedWindows, 2);
  assert.equal(result.eventsExtracted, 1); assert.equal(result.episodesWritten, 1);
  const objects = new ImportEvidenceStore(inst.index.db).listObjects().filter((o) => o.type === 'person' && !o.redirectTo);
  assert.equal(objects.length, 1); assert.equal(objects[0].name, 'person-a');
  const raw = inst.repo.readFile(objects[0].targetPath).raw;
  assert.ok(raw.includes('early detail') && raw.includes('new detail'));
  assert.ok(raw.includes('initial plan') && raw.includes('later outcome'));
  assert.ok(raw.includes('user — 朋友 — person-a'));
  const count = inst.facts.listFacts().length;
  const repeated = await extractMemoriesFromConversations({ hostServices: work.services, bodyInstance: inst, conversations });
  assert.equal(repeated.episodesWritten, 0); assert.equal(inst.facts.listFacts().length, count);
  assert.equal(work.counts.extract, 2, 'valid extraction tasks are reused');
});

test('all 23 people receive files and long old content retains its tail', async (t) => {
  const inst = instance(t);
  const people = Array.from({ length: 23 }, (_, i) => `person-${String(i).padStart(2, '0')}`);
  const work = host(() => ({ informationCore: { entities: people.map((name) => ({ name, type: 'person', quote: name })) }, emotionalCore: {} }));
  const conversations = [{ id: 'all-people', messages: [{ role: 'user', text: people.join('\n') }] }];
  const result = await extractMemoriesFromConversations({ hostServices: work.services, bodyInstance: inst, conversations });
  assert.equal(result.classifiedFilesWritten, 23);
  const store = new ImportEvidenceStore(inst.index.db), person = store.listObjects().find((o) => o.name === 'person-00');
  const original = inst.repo.readFile(person.targetPath).raw;
  inst.repo.writeFile(person.targetPath, original + '\n' + 'historical detail '.repeat(4000) + '\nimportant-tail-marker\n');
  const second = await extractMemoriesFromConversations({ hostServices: work.services, bodyInstance: inst, conversations });
  assert.equal(second.classifiedFilesWritten, 23);
  assert.ok(inst.repo.readFile(person.targetPath).raw.includes('important-tail-marker'));
});

test('a failed range blocks publication and resumes successful ranges', async (t) => {
  const inst = instance(t); let failing = true; let firstCalls = 0;
  const work = host((prompt) => {
    if (prompt.includes('second-window-marker') && failing) throw new Error('429 synthetic failure');
    if (prompt.includes('first-window-marker')) firstCalls += 1;
    return { informationCore: { profileNotes: ['synthetic note'] }, emotionalCore: {} };
  });
  const conversations = [{ id: 'failure-a', messages: [
    { role: 'user', timestamp: '2026-08-01T10:00:00Z', text: 'first-window-marker ' + 'context '.repeat(220) },
    { role: 'user', timestamp: '2026-08-02T10:00:00Z', text: 'second-window-marker' },
  ] }];
  await assert.rejects(extractMemoriesFromConversations({ hostServices: work.services, bodyInstance: inst, conversations }), { code: 'WORK_MODEL_RATE_LIMIT' });
  assert.equal(inst.repo.listFiles().filter((f) => f.path.startsWith('reference/sources/')).length, 0);
  failing = false;
  await extractMemoriesFromConversations({ hostServices: work.services, bodyInstance: inst, conversations });
  assert.equal(firstCalls, 1); assert.ok(inst.repo.listFiles().some((f) => f.path.startsWith('reference/sources/')));
});

test('publication recovery keeps a complete read version and preserves unrelated staging', async (t) => {
  const inst = instance(t);
  inst.repo.writeFile('reference/topics/local.md', '# local\noriginal\n');
  inst.repo.writeFile('reference/topics/local.md', '# local\nunrelated-staged-marker\n', { autoCommit: false });
  inst.repo.runGit(['add', '--', 'reference/topics/local.md']);
  const before = inst.repo.readFile('human.md').raw;
  const store = new ImportEvidenceStore(inst.index.db);
  const publisher = new ImportPublisher(inst, store, 'run-synthetic');
  publisher.repo.writeFile('human.md', before + '\nnew-version-marker\n', { autoCommit: false });
  publisher.factOps.push({ subject: 'person-a', predicate: '朋友', object: 'person-b' });
  const upsert = inst.facts.upsertFact.bind(inst.facts);
  inst.facts.upsertFact = () => { throw new Error('synthetic database interruption'); };
  await assert.rejects(inst.repo.withWriteLock(() => publisher.publish()), /database interruption/);
  assert.equal(inst.repo.readFile('human.md').raw, before);
  assert.equal(inst.facts.listFacts().length, 0);
  inst.facts.upsertFact = upsert;
  await inst.repo.withWriteLock(() => recoverImportPublications(inst));
  assert.ok(inst.repo.readFile('human.md').raw.includes('new-version-marker'));
  assert.equal(inst.facts.listFacts().length, 1);
  assert.ok(inst.repo.runGit(['diff', '--cached', '--', 'reference/topics/local.md']).includes('unrelated-staged-marker'));
});

test('index interruption uses active-version search until recovery completes', async (t) => {
  const inst = instance(t), store = new ImportEvidenceStore(inst.index.db);
  const publisher = new ImportPublisher(inst, store, 'run-index');
  publisher.repo.writeFile('reference/topics/new.md', '# new\nactive-version-marker appears here\n', { autoCommit: false });
  const sync = inst.index.syncFromRepo.bind(inst.index);
  inst.index.syncFromRepo = async () => { throw new Error('synthetic index interruption'); };
  await assert.rejects(inst.repo.withWriteLock(() => publisher.publish()), /index interruption/);
  const fallback = await inst.index.search('active-version-marker');
  assert.equal(fallback.debug.vectorMode, 'active-version-fallback'); assert.ok(fallback.results.some((r) => r.path.endsWith('new.md')));
  inst.index.syncFromRepo = sync;
  await inst.repo.withWriteLock(() => recoverImportPublications(inst));
  assert.equal(inst.index._importSyncPending, null);
});


test('full audit recovers an omitted environment and keeps unidentified subjects pending', async (t) => {
  const inst = instance(t);
  const work = host(() => ({ informationCore: { facts: [{ predicate: 'city', object: 'place-a' }] }, emotionalCore: {} }), {
    audit: (input) => ({ checkedWindowId: input.windowId, missing: { informationCore: { entities: [{ type: 'environment', name: 'environment-a', notes: 'quiet room', quote: 'environment-a is a quiet room.' }] } }, rejectedObservationIds: [] })
  });
  const result = await extractMemoriesFromConversations({ hostServices: work.services, bodyInstance: inst, conversations: [{ id: 'audit-a', messages: [{ role: 'user', text: 'environment-a is a quiet room.' }] }] });
  assert.equal(result.classifiedFilesWritten, 1); assert.equal(result.factsWritten, 0); assert.ok(result.unresolvedCount >= 1);
  assert.equal(inst.facts.listFacts().length, 0);
});

test('same-name people have separate stable fact subjects', async (t) => {
  const inst = instance(t);
  const work = host((prompt) => {
    const first = prompt.includes('first-person-marker');
    return { informationCore: { entities: [{ entityId: 'local-a', name: 'shared-label', type: 'person', role: first ? 'role-a' : 'role-b', quote: first ? 'first-person-marker shared-label' : 'second-person-marker shared-label' }],
      facts: [{ subjectId: 'local-a', subject: 'shared-label', predicate: 'city', object: first ? 'place-a' : 'place-b', valid_from: '2026-01-01', quote: first ? 'first-person-marker shared-label' : 'second-person-marker shared-label' }] }, emotionalCore: {} };
  }, { identity: (pairs) => ({ decisions: pairs.map((p) => decisionFor(p, 'different')) }) });
  await extractMemoriesFromConversations({ hostServices: work.services, bodyInstance: inst, conversations: [
    { id: 'person-window-a', messages: [{ role: 'user', text: 'first-person-marker shared-label' }] },
    { id: 'person-window-b', messages: [{ role: 'user', text: 'second-person-marker shared-label' }] },
  ] });
  const facts = inst.facts.listFacts({ status: 'active' });
  assert.equal(facts.length, 2); assert.notEqual(facts[0].subject_entity_id, facts[1].subject_entity_id);
});

test('all 120 events and 11 facts reach entity evidence beyond the previous prefixes', async (t) => {
  const inst = instance(t);
  const source = 'person-a discusses 120 events.\n' + Array.from({ length: 11 }, (_, i) => `person-a property-${i} value-${i}`).join('\n');
  const work = host(() => ({ informationCore: { entities: [{ type: 'person', name: 'person-a', entityId: 'local-a', quote: 'person-a discusses 120 events.' }],
    events: Array.from({ length: 120 }, (_, i) => ({ date: '2026-01-01', title: `event-${i}`, detail: `detail-${i}`, entityIds: ['local-a'] })),
    facts: Array.from({ length: 11 }, (_, i) => ({ subject: 'person-a', subjectId: 'local-a', predicate: `property-${i}`, object: `value-${i}`, quote: `person-a property-${i} value-${i}` })) }, emotionalCore: {} }));
  const result = await extractMemoriesFromConversations({ hostServices: work.services, bodyInstance: inst, conversations: [{ id: 'dense-a', messages: [{ role: 'user', text: source }] }] });
  assert.equal(result.eventsExtracted, 120); assert.equal(result.factsWritten, 11);
  const person = new ImportEvidenceStore(inst.index.db).listObjects().find((o) => o.name === 'person-a');
  const raw = inst.repo.readFile(person.targetPath).raw;
  assert.ok(raw.includes('detail-119')); assert.ok(raw.includes('value-10'));
});

test('middle-content edits invalidate complete input caches', async (t) => {
  const inst = instance(t), work = host(() => ({ informationCore: { profileNotes: ['synthetic note'] }, emotionalCore: {} }));
  const make = (middle) => [{ id: 'cache-a', messages: [{ id: 'native-a', role: 'user', text: 'head '.repeat(100) + middle + ' tail'.repeat(100) }] }];
  await extractMemoriesFromConversations({ hostServices: work.services, bodyInstance: inst, conversations: make('version-a') });
  await extractMemoriesFromConversations({ hostServices: work.services, bodyInstance: inst, conversations: make('version-b') });
  assert.equal(work.counts.extract, 2);
});

test('truncated extraction splits a single source message without losing its middle', async (t) => {
  const inst = instance(t);
  const work = host(() => ({ informationCore: { profileNotes: ['synthetic note'] }, emotionalCore: {} }));
  const normal = work.services.llm.stream;
  work.services.llm.stream = async function* (options) {
    const prompt = options.messages[0].content[0].text;
    if (options.system.includes('记忆提取工作 AI') && prompt.length > 3000) {
      yield { type: 'text', text: JSON.stringify(empty()) }; yield { type: 'finish', reason: { kind: 'max-tokens' } }; return;
    }
    yield* normal(options);
  };
  const text = 'head '.repeat(600) + 'middle-marker' + ' tail'.repeat(600);
  const result = await extractMemoriesFromConversations({ hostServices: work.services, bodyInstance: inst, conversations: [{ id: 'split-a', messages: [{ id: 'native-a', role: 'user', text }] }] });
  assert.ok(result.auditedWindows > 1);
  const tasks = inst.index.db.prepare("SELECT payload FROM import_tasks WHERE stage = 'extract' AND status = 'complete'").all().map((r) => JSON.parse(r.payload));
  const root = tasks.find((r) => r.parts.length > 1 && r.parts.flatMap((p) => p.seg.messages).reduce((n, m) => n + m.text.length, 0) === text.length);
  assert.ok(root);
  const ranges = root.parts.flatMap((p) => p.seg.messages).sort((a, b) => a.rangeStart - b.rangeStart);
  assert.equal(ranges.map((m) => m.text).join(''), text);
});

test('current publication rollback restores files and facts while retaining replay sources', async (t) => {
  const inst = instance(t), store = new ImportEvidenceStore(inst.index.db);
  const before = inst.repo.readFile('human.md').raw;
  const publisher = new ImportPublisher(inst, store, 'run-rollback');
  publisher.repo.writeFile('human.md', before + '\nrollback-marker\n', { autoCommit: false });
  publisher.factOps.push({ subject: 'person-a', predicate: '朋友', object: 'person-b' });
  await inst.repo.withWriteLock(() => publisher.publish());
  assert.equal(inst.facts.listFacts().length, 1);
  const result = await inst.repo.withWriteLock(() => rollbackImportPublication(inst, publisher.publicationId));
  assert.equal(result.rolledBack, true); assert.equal(inst.repo.readFile('human.md').raw, before); assert.equal(inst.facts.listFacts().length, 0);
});

test('rollback refuses to overwrite facts added after publication', async (t) => {
  const inst = instance(t), store = new ImportEvidenceStore(inst.index.db), publisher = new ImportPublisher(inst, store, 'run-guard');
  publisher.repo.writeFile('human.md', inst.repo.readFile('human.md').raw + '\nnew-marker\n', { autoCommit: false });
  await inst.repo.withWriteLock(() => publisher.publish());
  inst.facts.upsertFact({ subject: 'person-a', predicate: '朋友', object: 'person-c' });
  await assert.rejects(inst.repo.withWriteLock(() => rollbackImportPublication(inst, publisher.publicationId)), /结构化记忆已改变/);
  assert.equal(inst.facts.listFacts().length, 1);
});


test('later batches enrich a historical occurrence and keep one active relationship', async (t) => {
  const inst = instance(t);
  const work = host((prompt) => {
    const later = prompt.includes('later-batch-marker');
    return { informationCore: { entities: [{ type: 'person', entityId: 'local-person', name: later ? 'person-a' : '', mention: 'designer-a', aliases: ['designer-a'], role: 'designer organization-a', quote: later ? 'later-batch-marker designer-a is person-a' : 'first-batch-marker designer-a' }],
      facts: [{ subject: 'user', predicate: '朋友', objectId: 'local-person', object: later ? 'person-a' : 'designer-a', valid_from: '2026-01-01', quote: later ? 'later-batch-marker designer-a is person-a' : 'first-batch-marker designer-a' }],
      events: [{ date: '2026-01-01', title: 'planning meeting', detail: later ? 'same meeting: additional outcome' : 'initial meeting plan', entityIds: ['local-person'], quote: later ? 'later-batch-marker designer-a is person-a' : 'first-batch-marker designer-a' }] }, emotionalCore: {} };
  }, { identity: (pairs) => ({ decisions: pairs.map((p) => decisionFor(p)) }), event: (pairs) => ({ decisions: pairs.map((p) => decisionFor(p)) }) });
  await extractMemoriesFromConversations({ hostServices: work.services, bodyInstance: inst, conversations: [{ id: 'batch-a', messages: [{ role: 'user', text: 'first-batch-marker designer-a' }] }] });
  const first = new ImportEvidenceStore(inst.index.db).listObjects().find((o) => o.type === 'event');
  const result = await extractMemoriesFromConversations({ hostServices: work.services, bodyInstance: inst, conversations: [{ id: 'batch-b', messages: [{ role: 'user', text: 'later-batch-marker designer-a is person-a' }] }] });
  assert.equal(result.episodesWritten, 0); assert.equal(result.episodesUpdated, 1);
  const raw = inst.repo.readFile(first.episodeFile).raw;
  assert.ok(raw.includes('initial meeting plan') && raw.includes('additional outcome'));
  assert.equal(raw.split(`### [${first.anchor}]`).length, 2);
  const friends = inst.facts.listFacts({ status: 'active', query: '朋友' });
  assert.equal(friends.length, 1); assert.equal(friends[0].object, 'person-a');
});

test('index recovery does not authorize erasing later independent facts', async (t) => {
  const inst = instance(t), store = new ImportEvidenceStore(inst.index.db), publisher = new ImportPublisher(inst, store, 'run-index-guard');
  publisher.repo.writeFile('human.md', inst.repo.readFile('human.md').raw + '\nindex-guard-marker\n', { autoCommit: false });
  const sync = inst.index.syncFromRepo.bind(inst.index);
  inst.index.syncFromRepo = async () => { throw new Error('synthetic index failure'); };
  await assert.rejects(inst.repo.withWriteLock(() => publisher.publish()), /index failure/);
  inst.facts.upsertFact({ subject: 'person-a', predicate: '朋友', object: 'person-z' });
  inst.index.syncFromRepo = sync;
  await inst.repo.withWriteLock(() => recoverImportPublications(inst));
  await assert.rejects(inst.repo.withWriteLock(() => rollbackImportPublication(inst, publisher.publicationId)), /结构化记忆已改变/);
  assert.equal(inst.facts.listFacts().length, 1);
});

test('rollback interruption resumes toward the prior version', async (t) => {
  const inst = instance(t), store = new ImportEvidenceStore(inst.index.db), publisher = new ImportPublisher(inst, store, 'run-rollback-resume');
  const before = inst.repo.readFile('human.md').raw;
  publisher.repo.writeFile('human.md', before + '\nrollback-resume-marker\n', { autoCommit: false });
  await inst.repo.withWriteLock(() => publisher.publish());
  const sync = inst.index.syncFromRepo.bind(inst.index);
  inst.index.syncFromRepo = async () => { throw new Error('synthetic rollback interruption'); };
  await assert.rejects(inst.repo.withWriteLock(() => rollbackImportPublication(inst, publisher.publicationId)), /rollback interruption/);
  inst.index.syncFromRepo = sync;
  await inst.repo.withWriteLock(() => recoverImportPublications(inst));
  assert.equal(inst.repo.readFile('human.md').raw, before);
  assert.equal(inst.index._importSyncPending, null);
});


test('audit rejection keeps dependent facts pending and records each rejected observation', async (t) => {
  const inst = instance(t);
  const text = 'person-a lives in place-a.';
  const work = host(() => ({ informationCore: {
    entities: [{ entityId: 'local-a', name: 'person-a', type: 'person', quote: text }],
    facts: [{ subjectId: 'local-a', subject: 'person-a', predicate: 'city', object: 'place-a', quote: text }],
  }, emotionalCore: {} }), {
    audit: (input) => ({ checkedWindowId: input.windowId, missing: {},
      rejectedObservationIds: input.coverage.filter((o) => o.kind === 'entities').map((o) => o.id) }),
  });
  const result = await extractMemoriesFromConversations({ hostServices: work.services, bodyInstance: inst,
    conversations: [{ id: 'rejected-a', messages: [{ role: 'user', text }] }] });
  assert.equal(result.factsWritten, 0);
  assert.ok(result.unresolvedCount >= 1);
  assert.equal(inst.facts.listFacts().length, 0);
  const dispositions = inst.index.db.prepare("SELECT payload FROM import_tasks WHERE stage = 'coverage'").all()
    .flatMap((r) => JSON.parse(r.payload).dispositions || []);
  assert.ok(dispositions.some((d) => d.disposition === 'audit-rejected'));
  assert.ok(dispositions.some((d) => d.disposition === 'uncertain'));
});

test('facts without valid user evidence remain in the ledger without entering confirmed facts', async (t) => {
  const inst = instance(t);
  const text = 'person-a discusses a project.';
  const work = host(() => ({ informationCore: {
    entities: [{ entityId: 'local-a', name: 'person-a', type: 'person', quote: text }],
    facts: [{ subjectId: 'local-a', subject: 'person-a', predicate: 'city', object: 'place-a', quote: 'invented source' }],
  }, emotionalCore: {} }));
  const result = await extractMemoriesFromConversations({ hostServices: work.services, bodyInstance: inst,
    conversations: [{ id: 'unverified-a', messages: [{ role: 'user', text }] }] });
  assert.equal(result.factsWritten, 0);
  assert.ok(result.unresolvedCount >= 1);
  const ledger = inst.repo.readFile(`reference/imports/${result.importRunId}.md`).raw;
  assert.ok(ledger.includes('unverified') && ledger.includes('place-a'));
});

test('quoted named endpoints receive stable identities when extraction omitted entities', async (t) => {
  const inst = instance(t), text = 'person-a is friends with person-b.';
  const work = host(() => ({ informationCore: { entities: [], facts: [{
    subject: 'person-a', predicate: '朋友', object: 'person-b', quote: text,
  }] }, emotionalCore: {} }));
  const result = await extractMemoriesFromConversations({ hostServices: work.services, bodyInstance: inst,
    conversations: [{ id: 'endpoints-a', messages: [{ role: 'user', text }] }] });
  assert.equal(result.factsWritten, 1);
  const fact = inst.facts.listFacts()[0];
  assert.ok(fact.subject_entity_id && fact.object_entity_id);
  const objects = new ImportEvidenceStore(inst.index.db).listObjects();
  assert.ok(objects.some((o) => o.entityId === fact.subject_entity_id));
  assert.ok(objects.some((o) => o.entityId === fact.object_entity_id));
});

test('a single malformed window does not abort the remaining batch', async (t) => {
  const inst = instance(t), started = [];
  const work = host(async (prompt) => {
    const index = Number(prompt.match(/dispatch-marker-(\d)/)?.[1]);
    started.push(index);
    if (index === 0) throw new Error('synthetic worker failure');
    await new Promise((resolve) => setTimeout(resolve, 800));
    return { informationCore: { profileNotes: ['synthetic note'] }, emotionalCore: {} };
  });
  const conversations = Array.from({ length: 6 }, (_, i) => ({ id: `dispatch-${i}`,
    createdAt: `2026-01-0${i + 1}T00:00:00Z`, messages: [{ role: 'user', text: `dispatch-marker-${i} ` + 'context '.repeat(30) }] }));
  await assert.rejects(extractMemoriesFromConversations({ hostServices: work.services, bodyInstance: inst, conversations }), /synthetic worker failure/);
  assert.deepEqual([...new Set(started)].sort(), [0, 1, 2, 3, 4, 5]);
  assert.equal(inst.index.db.prepare("SELECT COUNT(*) AS count FROM import_tasks WHERE status = 'running'").get().count, 0);
  assert.equal(inst.index.db.prepare('SELECT status FROM import_runs').get().status, 'incomplete');
  assert.equal(inst.index.db.prepare('SELECT COUNT(*) AS count FROM import_active_version').get().count, 0);
});

test('audit failures finish the run as incomplete and preserve successful extraction', async (t) => {
  const inst = instance(t), work = host(() => ({ informationCore: { profileNotes: ['synthetic note'] }, emotionalCore: {} }), {
    audit: () => { throw new Error('synthetic audit failure'); },
  });
  await assert.rejects(extractMemoriesFromConversations({ hostServices: work.services, bodyInstance: inst,
    conversations: [{ id: 'audit-failed-a', messages: [{ role: 'user', text: 'context '.repeat(20) }] }] }), /audit failure/);
  assert.equal(inst.index.db.prepare('SELECT status FROM import_runs').get().status, 'incomplete');
  assert.ok(inst.index.db.prepare("SELECT COUNT(*) AS count FROM import_tasks WHERE stage = 'extract' AND status = 'complete'").get().count > 0);
  assert.equal(inst.index.db.prepare('SELECT COUNT(*) AS count FROM import_active_version').get().count, 0);
});

test('revoked identity decisions cannot be reinstated by changing model prose', (t) => {
  const db = new DatabaseSync(':memory:'); t.after(() => db.close());
  const store = new ImportEvidenceStore(db);
  const value = { left: 'entity-a', right: 'entity-b', verdict: 'same',
    evidence: [{ windowId: 'window-a', messageId: 'message-a', start: 0, end: 8, quote: 'person-a' }], reason: 'first wording' };
  const saved = store.saveDecision('run-a', value);
  store.revokeDecision(saved.id);
  const repeated = store.saveDecision('run-b', { ...value, left: value.right, right: value.left, reason: 'different wording' });
  assert.equal(repeated.verdict, 'uncertain');
  assert.equal(store.db.prepare('SELECT status FROM import_decisions WHERE id = ?').get(saved.id).status, 'revoked');
});


test('same-conversation unnamed mentions cannot cross factual and fictional spaces', () => {
  const objects = [
    { entityId: 'entity-a', type: 'person', name: 'person-a', conversationId: 'conversation-a', contextKind: 'reported' },
    { entityId: 'entity-b', type: 'person', name: '', mention: 'designer-a', conversationId: 'conversation-a', contextKind: 'fictional' },
  ];
  assert.equal(buildIdentityCandidates(objects, new Set(['entity-a'])).length, 0);
});

test('malformed identity JSON is split or retried conservatively instead of aborting import', async (t) => {
  assert.throws(() => extractJsonObject('not json'), { code: 'WORK_MODEL_INVALID_JSON' });
  const db = new DatabaseSync(':memory:'); t.after(() => db.close());
  const store = new ImportEvidenceStore(db);
  const makeObject = (id, windowId, messageId, quote) => {
    store.saveWindow({ windowId, conversationId: windowId, text: quote,
      messages: [{ messageId, role: 'user', text: quote, rangeStart: 0, rangeEnd: quote.length, ownership: 'primary' }] });
    return { entityId: id, type: 'person', name: 'shared-label', observations: [{ windowId, evidence: [{
      windowId, messageId, start: 0, end: quote.length, quote, role: 'user',
    }] }] };
  };
  const left = makeObject('entity-a', 'window-a', 'message-a', 'person-a');
  const middle = makeObject('entity-b', 'window-b', 'message-b', 'person-b');
  const right = makeObject('entity-c', 'window-c', 'message-c', 'person-c');
  const candidates = [{ left, right: middle }, { left, right }];
  const requestSizes = [];
  const context = createIdentityComparisonContext({ store, runId: 'run-a', config: {},
    modelInfo: { contextWindow: 32768 }, callJson: async ({ userPrompt }) => {
      const input = JSON.parse(userPrompt); requestSizes.push(input.candidates.length);
      if (input.candidates.length > 1) throw Object.assign(new Error('synthetic malformed JSON'), { code: 'WORK_MODEL_INVALID_JSON' });
      return { decisions: input.candidates.map(({ left: leftId, right: rightId }) => ({ left: leftId, right: rightId, verdict: 'uncertain', evidence: [] })) };
    } });
  const decisions = await compareCandidates(candidates, { context });
  assert.deepEqual(requestSizes, [2, 1, 1]);
  assert.equal(decisions.length, 2);
  assert.ok(decisions.every((decision) => decision.verdict === 'uncertain'));

  let attempts = 0;
  const retryContext = createIdentityComparisonContext({ store, runId: 'run-b', config: {},
    modelInfo: { contextWindow: 32768 }, callJson: async ({ systemPrompt }) => {
      attempts += 1;
      if (attempts === 2) assert.match(systemPrompt, /格式恢复要求/);
      throw Object.assign(new Error('synthetic malformed JSON'), { code: 'WORK_MODEL_INVALID_JSON' });
    } });
  const unresolved = await compareCandidates([{ left: middle, right }], { context: retryContext });
  assert.equal(attempts, 2, 'a single pair receives one strict-format retry');
  assert.equal(unresolved.length, 1);
  assert.equal(unresolved[0].verdict, 'uncertain');
  assert.match(unresolved[0].reason, /有效 JSON/);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM import_pair_results').get().count, 2,
    'the malformed fallback is not cached as a permanent pair decision');
});
