import { isWorkModelServiceError } from './work-model-errors.mjs';
import { estimateTextTokens } from './context-budget.mjs';
import { splitImportWindow } from './import-extractor.mjs';

const rangesOverlap = (left, right) => left.messageId === right.messageId && left.start < right.end && right.start < left.end;
function recordsForScope(records, scope, root) {
  return records.filter(({ observation }) => {
    const refs = observation.evidence || [];
    const located = refs.filter((ref) => root.primaryRanges?.some((range) => rangesOverlap(ref, range)));
    return !located.length || located.some((ref) => scope.primaryRanges.some((range) => rangesOverlap(ref, range)));
  });
}

function combineAudits(results, window, normalize) {
  const missing = { informationCore: { events: [], entities: [], facts: [], profileNotes: [], openLoops: [] },
    emotionalCore: { moments: [], resonance: [], frictionHints: [] }, styleAndEra: [] };
  const checks = new Map();
  for (const result of results) {
    const normalized = normalize(result.missing || {}, window);
    for (const kind of Object.keys(missing.informationCore)) missing.informationCore[kind].push(...normalized[kind]);
    for (const kind of Object.keys(missing.emotionalCore)) missing.emotionalCore[kind].push(...normalized[kind]);
    missing.styleAndEra.push(...normalized.styleEras);
    const rejected = new Set(result.rejectedObservationIds || []);
    for (const id of result.checkedObservationIds || []) {
      if (!checks.has(id)) checks.set(id, []);
      checks.get(id).push(rejected.has(id));
    }
  }
  return { checkedWindowId: window.windowId, missing, entityReviews: results.flatMap((result) => Array.isArray(result.entityReviews) ? result.entityReviews : []), checkedObservationIds: [...checks.keys()],
    rejectedObservationIds: [...checks].filter(([, values]) => values.every(Boolean)).map(([id]) => id) };
}

/** Reuse complete audit pages and split only the evidence page that exceeded the model limits. */
export async function auditImportPage({ input, window, store, runId, config, normalize, callJson, prompt, outputBudget, inputLimit,
  checkpoint = async () => {}, onProgress = () => {}, maxDepth = 6, maxRequests = 24, maxDurationMs = 600000, now = Date.now }) {
  const detail = { requests: 0, maxRequests, completedPages: 0, splitCount: 0 };
  const startedAt = now(); let waitingMs = 0;
  const wait = async () => { const start = now(); await checkpoint(); waitingMs += now() - start; };
  const elapsed = () => now() - startedAt - waitingMs;
  const emit = (scope, splitPath, extra = {}) => onProgress({ sourceDocuments: [{ ...scope, splitPath }],
    audit: { ...detail, splitPath }, ...extra });
  const run = async (page, scope, depth = 0, splitPath = '') => {
    await wait();
    const taskId = store.taskId('audit', page, config);
    const result = await store.task(runId, 'audit', page, config, async () => {
      let error;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        await wait();
        if (detail.requests >= maxRequests || elapsed() >= maxDurationMs) { error = Object.assign(new Error('核对页达到自动重试上限，已保留成果，请检查模型输出或切换模型后继续'), { code: 'IMPORT_AUDIT_LIMIT' }); break; }
        if (estimateTextTokens(JSON.stringify(page)) > inputLimit) error = Object.assign(new Error('核对页上下文不足'), { code: 'WORK_MODEL_CONTEXT' });
        else {
          detail.requests += 1; emit(scope, splitPath, { documentState: 'reading' });
          try {
            const result = await callJson({ systemPrompt: prompt, userPrompt: JSON.stringify(page), maxTokens: Math.max(16384, outputBudget),
              callTimeoutMs: Math.max(1, Math.min(300000, maxDurationMs - elapsed())), onActivity: (activity) => emit(scope, splitPath, { documentState: 'reading', activity }) });
            if (result.checkedWindowId !== window.windowId) throw new Error('遗漏核对未覆盖指定窗口，保留成果等待重试');
            return { ...result, checkedObservationIds: (page.observationPage || []).map(({ observation }) => observation.observationId) };
          } catch (caught) { if (isWorkModelServiceError(caught)) throw caught; error = caught; }
        }
        if (['WORK_MODEL_TRUNCATED', 'WORK_MODEL_CONTEXT'].includes(error.code)) {
          if (depth >= maxDepth) break;
          const children = (scope.messages || []).filter((message) => message.ownership !== 'context').reduce((sum, message) => sum + message.text.length, 0) > 1200 ? splitImportWindow(scope) : [];
          let pages;
          if (children.length === 2) {
            pages = children.map((child) => {
              const records = recordsForScope(page.observationPage || [], child, window);
              const ids = new Set(records.map(({ observation }) => observation.observationId));
              return { scope: child, input: { ...page, text: child.text, primaryRanges: child.primaryRanges,
                coverage: (page.coverage || []).filter((record) => ids.has(record.id)), observationPage: records } };
            });
          } else if (page.observationPage?.length > 1) {
            const midpoint = Math.ceil(page.observationPage.length / 2);
            pages = [page.observationPage.slice(0, midpoint), page.observationPage.slice(midpoint)].map((records) => {
              const ids = new Set(records.map(({ observation }) => observation.observationId));
              return { scope, input: { ...page, observationPage: records, coverage: (page.coverage || []).filter((record) => ids.has(record.id)) } };
            });
          }
          if (!pages) break;
          detail.splitCount += 1;
          store.setTask(taskId, runId, 'audit', page, 'waiting');
          emit(scope, splitPath, { documentState: 'waiting', audit: { ...detail, splitPath, reason: error.code === 'WORK_MODEL_TRUNCATED' ? '核对输出截断，正在细分证据页' : '核对上下文不足，正在细分证据页' } });
          const results = [];
          for (let i = 0; i < pages.length; i += 1) {
            const path = [splitPath, i + 1].filter(Boolean).join('.');
            results.push(await run({ ...pages[i].input, sourcePage: path }, pages[i].scope, depth + 1, path));
          }
          return combineAudits(results, window, normalize);
        }
        if (error.code === 'IMPORT_AUDIT_LIMIT') break;
      }
      if (['WORK_MODEL_TRUNCATED', 'WORK_MODEL_CONTEXT'].includes(error?.code)) {
        const bounded = new Error('核对页已达到自动分页上限，已保留完成的窗口与核对页，请检查模型输出或切换模型后继续');
        bounded.code = 'IMPORT_AUDIT_LIMIT'; throw bounded;
      }
      throw error;
    });
    if (result.checkedWindowId !== window.windowId) throw new Error('遗漏核对未覆盖指定窗口，保留成果等待重试');
    detail.completedPages += 1; emit(scope, splitPath, { documentState: 'complete' });
    return { ...result, checkedObservationIds: result.checkedObservationIds || (page.observationPage || []).map(({ observation }) => observation.observationId) };
  };
  return run(input, window);
}
