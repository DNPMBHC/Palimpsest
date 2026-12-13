import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { ImportEvidenceStore } from '../core/memory/import-store.mjs';
import { segmentSingleConversation } from '../core/memory/chat-importer.mjs';
import { normalizeExtractedCard } from '../core/memory/curator-engine.mjs';
import { auditImportPage } from '../core/memory/import-auditor.mjs';

function fixture(t) {
  const db = new DatabaseSync(':memory:'); t.after(() => db.close());
  const store = new ImportEvidenceStore(db);
  const [window] = segmentSingleConversation({ id: 'conversation-a', title: '记录 A', messages: [{ role: 'user', text: 'left-marker ' + 'x'.repeat(6000) + ' right-marker' }] }, { targetChars: 20000, hardMaxChars: 22000 });
  const runId = store.registerRun([window], {});
  const input = { windowId: window.windowId, text: window.text, primaryRanges: window.primaryRanges, coverage: [], observationPage: [], page: 1, totalPages: 1 };
  return { store, window, input, options: { input, window, store, runId, config: {}, normalize: normalizeExtractedCard,
    prompt: 'synthetic audit prompt', outputBudget: 5242, inputLimit: 20000 } };
}
const truncated = () => Object.assign(new Error('synthetic output truncated'), { code: 'WORK_MODEL_TRUNCATED' });
const resultFor = (input) => ({ checkedWindowId: input.windowId, missing: {}, rejectedObservationIds: [] });

test('audit truncation splits one source page and resumes its complete half without extracting again', async (t) => {
  const f = fixture(t), calls = []; let fail = true;
  const callJson = async (options) => {
    const input = JSON.parse(options.userPrompt); calls.push(input.sourcePage || 'root');
    assert.ok(options.maxTokens >= 8192);
    if (!input.sourcePage) throw truncated();
    if (input.sourcePage === '2' && fail) throw new Error('synthetic audit interruption');
    return { ...resultFor(input), missing: { informationCore: { profileNotes: [`note-${input.sourcePage}`] } } };
  };
  await assert.rejects(auditImportPage({ ...f.options, callJson }), /synthetic audit interruption/);
  assert.deepEqual(calls, ['root', '1', '2', '2']);
  fail = false; const before = calls.length;
  const result = await auditImportPage({ ...f.options, callJson });
  assert.deepEqual(calls.slice(before), ['root', '2']);
  assert.equal(result.checkedWindowId, f.window.windowId);
  assert.deepEqual(result.missing.informationCore.profileNotes, ['note-1', 'note-2']);
  const saved = await auditImportPage({ ...f.options, callJson });
  assert.deepEqual(saved, result); assert.equal(calls.length, before + 2);
});

test('partial source pages cannot reject an observation supported by another page', async (t) => {
  const f = fixture(t), messageId = f.window.messages[0].messageId;
  const records = [
    { kind: 'entities', observation: { observationId: 'left-a', evidence: [{ messageId, start: 0, end: 5 }] } },
    { kind: 'profileNotes', observation: { observationId: 'shared-a', evidence: [] } },
  ];
  const result = await auditImportPage({ ...f.options, input: { ...f.input, observationPage: records }, callJson: async (options) => {
    const input = JSON.parse(options.userPrompt);
    if (!input.sourcePage) throw truncated();
    return { ...resultFor(input), rejectedObservationIds: input.sourcePage === '1' ? ['left-a', 'shared-a'] : [] };
  } });
  assert.deepEqual(result.rejectedObservationIds, ['left-a']);
  assert.deepEqual(new Set(result.checkedObservationIds), new Set(['left-a', 'shared-a']));
});

test('audit splitting obeys a finite request budget and keeps the original source available', async (t) => {
  const f = fixture(t); let calls = 0;
  await assert.rejects(auditImportPage({ ...f.options, maxRequests: 2, callJson: async () => { calls += 1; throw truncated(); } }), { code: 'IMPORT_AUDIT_LIMIT' });
  assert.equal(calls, 2); assert.equal(f.store.getWindow(f.window.windowId).text, f.window.text);
});
