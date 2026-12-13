import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { ImportEvidenceStore } from '../core/memory/import-store.mjs';
import { reviewImportWindow } from '../core/memory/import-window-review.mjs';
import { createImportWindowExtractor, splitImportWindow } from '../core/memory/import-extractor.mjs';
import { reconcileImport } from '../core/memory/import-reconciler.mjs';
import { normalizeExtractedCard } from '../core/memory/curator-engine.mjs';
import { reviewImportDocuments } from '../core/memory/import-document-review.mjs';
import { MemFsRepo } from '../core/memory/fs-repo.mjs';
import { buildCompleteEntityViews } from '../core/memory/import-views.mjs';

function fixture(t) {
  const db = new DatabaseSync(':memory:'); t.after(() => db.close());
  const store = new ImportEvidenceStore(db);
  return { db, store, runId: 'run-a', config: {}, modelInfo: { contextWindow: 32768 }, normalize: normalizeExtractedCard };
}
function window(id, text) {
  return { windowId: id, inputHash: id, conversationId: 'conversation-a', sourceQuality: 'original', text,
    messages: [{ messageId: `message-${id}`, text, rangeStart: 0, rangeEnd: text.length, ownership: 'primary', role: 'user' }],
    primaryRanges: [{ messageId: `message-${id}`, start: 0, end: text.length }] };
}
const card = (entities = []) => ({ informationCore: { entities }, emotionalCore: {} });
function auditReply(input, reviews = []) { return { checkedWindowId: input.windowId, entityReviews: reviews, missing: {} }; }
const inputOf = (request) => JSON.parse(request.userPrompt);
function documentFixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'demo-app-review-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return new MemFsRepo({ memoryDir: root, agentName: 'memory' });
}

test('window review classifies an unnamed person and fictional setting before returning extraction', async (t) => {
  const f = fixture(t), seg = window('window-a', 'designer-a is a person. place-a is a fictional environment.'), order = [];
  const review = (item) => reviewImportWindow({ ...f, item, callJson: async (request) => {
    order.push('audit'); const input = inputOf(request);
    return auditReply(input, input.observationPage.filter((entry) => entry.kind === 'entities').map(({ observation }) => ({ observationId: observation.observationId,
      type: observation.mention === 'designer-a' ? 'person' : 'place', contextKind: observation.mention === 'designer-a' ? 'reported' : 'fictional',
      evidence: [{ quote: observation.mention === 'designer-a' ? 'designer-a is a person.' : 'place-a is a fictional environment.' }] })));
  } });
  const extract = createImportWindowExtractor({ ...f, reviewWindow: review, callModel: async () => {
    order.push('extract'); return card([{ name: '', mention: 'designer-a', type: 'topic' }, { name: 'place-a', type: 'topic' }]);
  } });
  const result = await extract(seg); const people = result.parts[0].reviewed.observed.entities;
  assert.deepEqual(order, ['extract', 'audit']); assert.equal(people[0].type, 'person'); assert.equal(people[0].name, '');
  assert.equal(people[0].classificationStatus, 'reviewed'); assert.equal(people[1].type, 'place'); assert.equal(people[1].contextKind, 'fictional');
  assert.equal(f.store.findReviewedEntities(f.runId, ['designer-a']).length, 1);
});

test('a failed review resumes without another extraction or losing the raw saved result', async (t) => {
  const f = fixture(t), seg = window('window-a', 'person-a is a colleague.'), counts = { extract: 0, audit: 0, saved: 0 }; let fail = true;
  const extract = createImportWindowExtractor({ ...f, onExtracted: async () => { counts.saved += 1; },
    callModel: async () => { counts.extract += 1; return card([{ name: 'person-a', type: 'person', quote: 'person-a' }]); },
    reviewWindow: (item) => reviewImportWindow({ ...f, item, callJson: async (request) => {
      counts.audit += 1; if (fail) throw new Error('synthetic review failure'); return auditReply(inputOf(request));
    } }) });
  await assert.rejects(extract(seg), /review failure/); assert.equal(counts.saved, 1);
  assert.equal(f.db.prepare("SELECT COUNT(*) AS n FROM import_tasks WHERE stage = 'extract' AND status = 'complete'").get().n, 1);
  fail = false; const result = await extract(seg); assert.equal(counts.extract, 1); assert.equal(result.parts[0].reviewed.review.audited, true);
});

test('split extraction is reused in full when a later child review fails', async (t) => {
  const f = fixture(t), seg = window('window-a', 'person-a context '.repeat(200)); let fail = true, extractCalls = 0;
  const children = splitImportWindow(seg), completed = [];
  const extract = createImportWindowExtractor({ ...f, callModel: async (scope) => {
    extractCalls += 1; if (scope.windowId === seg.windowId) throw Object.assign(new Error('synthetic truncation'), { code: 'WORK_MODEL_TRUNCATED' });
    return card([]);
  }, reviewWindow: (item) => reviewImportWindow({ ...f, item, callJson: async (request) => {
    const input = inputOf(request); if (fail && input.windowId === children[1].windowId) throw new Error('synthetic review failure');
    completed.push(input.windowId); return auditReply(input);
  } }) });
  await assert.rejects(extract(seg), /review failure/); fail = false;
  const result = await extract(seg); assert.equal(extractCalls, 3); assert.equal(completed.filter((id) => id === children[0].windowId).length, 1);
  assert.equal(result.parts.length, 2);
});

test('later window reviews retrieve a bounded candidate directory without claiming a merge', async (t) => {
  const f = fixture(t); const item = (id) => ({ seg: window(id, 'designer-a is mentioned.'), card: card([{ name: '', mention: 'designer-a', type: 'person' }]) });
  const inputs = [];
  const callJson = async (request) => { const input = inputOf(request); inputs.push(input); return auditReply(input); };
  await reviewImportWindow({ ...f, item: item('window-a'), callJson });
  const second = await reviewImportWindow({ ...f, item: item('window-b'), callJson });
  assert.equal(inputs[1].identityDirectory.length, 1); assert.equal(inputs[1].directoryTotal, 1); assert.equal(inputs[1].directoryIsCandidateOnly, true);
  assert.notEqual(second.observed.entities[0].observationId, inputs[1].identityDirectory[0].id);
  assert.equal(f.store.findReviewedEntities('other-run', ['designer-a']).length, 0);
});

test('classification refuses unrelated quotations and ungrounded names', async (t) => {
  const f = fixture(t), seg = window('window-a', 'person-a is a person. person-b is an organization.');
  const result = await reviewImportWindow({ ...f, item: { seg, card: card([{ name: 'person-a', type: 'person', quote: 'person-a' }]) }, callJson: async (request) => {
    const input = inputOf(request), observation = input.observationPage[0].observation;
    return auditReply(input, [{ observationId: observation.observationId, name: 'person-b', type: 'organization', evidence: [{ quote: 'person-b is an organization.' }] }]);
  } });
  assert.equal(result.observed.entities[0].name, 'person-a'); assert.equal(result.observed.entities[0].type, 'person');
});

test('reconciliation reuses completed classification and performs no late source grounding', async (t) => {
  const f = fixture(t), item = { seg: window('window-a', 'designer-a is a person.'), card: card([{ name: '', mention: 'designer-a', type: 'topic' }]) }; let audits = 0;
  const callJson = async (request) => {
    if (request.systemPrompt.includes('全窗口')) { audits += 1; const input = inputOf(request); return auditReply(input, [{ observationId: input.observationPage.find((entry) => entry.kind === 'entities').observation.observationId,
      type: 'person', evidence: [{ quote: 'designer-a is a person.' }] }]); }
    assert.ok(!request.systemPrompt.includes('身份原文定位')); return { decisions: [] };
  };
  await reviewImportWindow({ ...f, item, callJson });
  const result = await reconcileImport({ ...f, items: [item], callJson });
  assert.equal(audits, 1); assert.equal(result.entities[0].type, 'person'); assert.equal(result.auditedWindows, 1);
});

test('final review repairs exact root-relative links and validates event anchors', async (t) => {
  const repo = documentFixture(t);
  repo.writeFile('reference/episodes/a.md', '# Events\n\n<a id="evt-a"></a>\n### event-a\n', { autoCommit: false });
  repo.writeFile('reference/topics/a.md', '# Topic\n\n[event](reference/episodes/a.md#evt-a)\n', { autoCommit: false });
  const result = await reviewImportDocuments({ repo });
  assert.equal(result.repairedLinks, 1); assert.ok(repo.readFile('reference/topics/a.md').raw.includes('../episodes/a.md#evt-a'));
  assert.equal((await reviewImportDocuments({ repo })).repairedLinks, 0);
});

test('invalid anchors fall back to their evidence document and missing wiki links keep their label', async (t) => {
  const repo = documentFixture(t); repo.writeFile('target.md', '# Target\n', { autoCommit: false });
  repo.writeFile('new.md', '# New\n[bad-anchor](target.md#absent)\n[[absent.md|bad-file]]\n', { autoCommit: false });
  const result = await reviewImportDocuments({ repo });
  const raw = repo.readFile('new.md').raw;
  assert.equal(result.repairedLinks, 2);
  assert.ok(raw.includes('[bad-anchor](target.md)'));
  assert.ok(raw.includes('bad-file'));
  assert.ok(!raw.includes('[[absent.md|bad-file]]'));
  assert.equal((await reviewImportDocuments({ repo })).repairedLinks, 0);
});

test('raw source quotations and fenced examples are not treated as document links', async (t) => {
  const repo = documentFixture(t);
  repo.writeFile('reference/sources/a.md', '# Raw\n[quoted](absent.md)\n', { autoCommit: false });
  repo.writeFile('document.md', '# Document\n\n```md\n[example](absent.md)\n```\n`[inline](absent.md)`\n', { autoCommit: false });
  assert.equal((await reviewImportDocuments({ repo })).checkedLinks, 0);
});

test('generated profile citations keep readable labels and repair known episode paths while ledger citations remain strict', async (t) => {
  const repo = documentFixture(t), file = 'reference/topics/demo.md';
  repo.writeFile('reference/episodes/2020-01.md', '# Events\n\n<a id="evt-a"></a>\n', { autoCommit: false });
  const text = [
    '---', 'entity_id: entity-a', '---', '<!-- evidence:entity-a:start -->',
    '[../reference/episodes/2020-01.md#evt-a](../reference/episodes/2020-01.md#evt-a)',
    '[More details](./missing.md)', '### 完整证据账本', '[Event](../episodes/2020-01.md#evt-a)', '<!-- evidence:entity-a:end -->',
  ].join('\n');
  repo.writeFile(file, text, { autoCommit: false });
  assert.equal((await reviewImportDocuments({ repo })).repairedLinks, 2);
  const repaired = repo.readFile(file).raw;
  assert.ok(repaired.includes('[../reference/episodes/2020-01.md#evt-a](../episodes/2020-01.md#evt-a)'));
  assert.ok(repaired.includes('\nMore details\n'));
  assert.equal((await reviewImportDocuments({ repo })).repairedLinks, 0);
  repo.writeFile(file, repaired.replace('[Event](../episodes/2020-01.md#evt-a)', '[Event](../episodes/2020-01.md#missing)'), { autoCommit: false });
  await assert.rejects(reviewImportDocuments({ repo }), (error) => error.issues.some((issue) => issue.code === 'BROKEN_ANCHOR'));
});

test('identity redirects repair incoming document links without inferring people from labels', async (t) => {
  const repo = documentFixture(t);
  repo.writeFile('reference/people/new.md', '---\nentity_id: entity-a\n---\n# person-a\n', { autoCommit: false });
  repo.writeFile('topic.md', '# Topic\n[person](reference/people/old.md)\n', { autoCommit: false });
  const result = await reviewImportDocuments({ repo, objects: [{ entityId: 'entity-a', type: 'person', targetPath: 'reference/people/new.md' },
    { entityId: 'entity-old', redirectTo: 'entity-a', targetPath: 'reference/people/old.md' }] });
  assert.equal(result.repairedLinks, 1); assert.ok(repo.readFile('topic.md').raw.includes('reference/people/new.md'));
});

test('final review detects lost evidence and mismatched relationship endpoints', async (t) => {
  const repo = documentFixture(t);
  repo.writeFile('reference/people/a.md', '---\nentity_id: entity-a\n---\n# person-a\n', { autoCommit: false });
  const objects = [{ entityId: 'entity-a', name: 'person-a', type: 'person', targetPath: 'reference/people/a.md', observations: [{ observationId: 'obs-a', windowId: 'window-a', sourceQuality: 'original' }] }];
  await assert.rejects(reviewImportDocuments({ repo, objects, facts: [{ subjectId: 'entity-a', subject: 'wrong-label', predicate: 'city', object: 'place-a', resolution: 'reported' }] }),
    (error) => ['MISSING_OBSERVATION', 'MISSING_SOURCE_DOCUMENT', 'RELATION_ENDPOINT_MISMATCH'].every((code) => error.issues.some((issue) => issue.code === code)));
});

test('entity views link both relationship endpoints after every document path is assigned', async (t) => {
  const repo = documentFixture(t), entities = [{ entityId: 'entity-a', name: 'person-a', type: 'person' }, { entityId: 'entity-b', name: 'person-b', type: 'person' }];
  const views = await buildCompleteEntityViews({ entities, events: [], facts: [{ subjectId: 'entity-a', subject: 'person-a', predicate: '朋友', objectId: 'entity-b', object: 'person-b', resolution: 'reported' }],
    repo, targetPath: (entity) => `reference/people/${entity.entityId}.md`, modelInfo: { contextWindow: 32768 }, systemPrompt: 'summarize', callJson: async () => ({ fileUpdates: [] }) });
  assert.ok(views[0].content.includes('[person-b](entity-b.md)')); assert.ok(views[1].content.includes('[person-a](entity-a.md)'));
});

test('a preserved entity-view draft reuses completed summaries without repeating model calls', async (t) => {
  const previous = documentFixture(t), resumed = documentFixture(t);
  const entity = { entityId: 'entity-a', name: 'person-a', type: 'person', observations: [
    { observationId: 'obs-a', name: 'person-a', notes: 'synthetic evidence', sourceQuality: 'legacy' },
  ] };
  const options = { entities: [entity], events: [], facts: [], targetPath: () => 'reference/people/a.md',
    systemPrompt: 'summarize', modelInfo: { contextWindow: 32768 } };
  const first = await buildCompleteEntityViews({ ...options, repo: previous,
    callJson: async () => ({ fileUpdates: [{ path: 'reference/people/a.md', content: '---\nentity_id: entity-a\n---\n\n## Summary\n\nSaved summary.' }] }) });
  previous.writeFile(first[0].path, first[0].content, { autoCommit: false });
  let calls = 0;
  const resumedViews = await buildCompleteEntityViews({ ...options, entities: [{ ...entity, observations: [...entity.observations] }],
    repo: resumed, reuseRepo: previous, callJson: async () => { calls += 1; throw new Error('cached summaries should bypass the model'); } });
  assert.equal(calls, 0);
  assert.ok(resumedViews[0].content.includes('Saved summary.'));
  assert.ok(resumedViews[0].content.includes('obs-a'));
});

test('a final-review retry reuses summaries already present in its active draft', async (t) => {
  const repo = documentFixture(t);
  const entity = { entityId: 'entity-a', name: 'person-a', type: 'person', observations: [
    { observationId: 'obs-a', name: 'person-a', notes: 'synthetic evidence', sourceQuality: 'legacy' },
  ] };
  const options = { entities: [entity], events: [], facts: [], targetPath: () => 'reference/people/a.md',
    systemPrompt: 'summarize', modelInfo: { contextWindow: 32768 } };
  const first = await buildCompleteEntityViews({ ...options, repo,
    callJson: async () => ({ fileUpdates: [{ path: 'reference/people/a.md', content: '---\nentity_id: entity-a\n---\n\n## Summary\n\nSaved summary.' }] }) });
  repo.writeFile(first[0].path, first[0].content, { autoCommit: false });
  let calls = 0;
  const resumedViews = await buildCompleteEntityViews({ ...options, entities: [{ ...entity, observations: [...entity.observations] }], repo,
    callJson: async () => { calls += 1; throw new Error('active draft should bypass the model'); } });
  assert.equal(calls, 0);
  assert.ok(resumedViews[0].content.includes('Saved summary.'));
  assert.ok(resumedViews[0].content.includes('obs-a'));
});


test('initial audit sees recovered relationship endpoints and their original context', async (t) => {
  const f = fixture(t), seg = window('window-a', 'In a fictional story, person-a is a friend of person-b.'); let checked = 0;
  const result = await reviewImportWindow({ ...f, item: { seg, card: { informationCore: { facts: [{ subject: 'person-a', predicate: '朋友', object: 'person-b', quote: seg.text, contextKind: 'fictional' }] }, emotionalCore: {} } },
    callJson: async (request) => {
      const input = inputOf(request), endpoints = input.observationPage.filter((entry) => entry.kind === 'entities');
      assert.equal(endpoints.length, 2); assert.ok(endpoints.every(({ observation }) => observation.contextKind === 'fictional')); checked += 1;
      return auditReply(input, endpoints.map(({ observation }) => ({ observationId: observation.observationId, type: 'person', contextKind: 'fictional', evidence: [{ quote: seg.text }] })));
    } });
  assert.equal(checked, 1); assert.ok(result.observed.entities.every((entity) => entity.classificationStatus === 'reviewed'));
});
