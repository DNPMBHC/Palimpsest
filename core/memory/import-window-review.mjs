import { hashValue, locateEvidence } from './import-store.mjs';
import { estimateTextTokens, getWorkBudget } from './context-budget.mjs';
import { auditImportPage } from './import-auditor.mjs';
import { groundIdentitySources } from './import-identity-grounding.mjs';
import { repairIdentitySourceAnchors } from './import-identity-plan.mjs';

export const WINDOW_REVIEW_VERSION = 1;
const key = (value) => String(value || '').trim().toLocaleLowerCase();
const names = (object) => [...new Set([object.name, object.mention, ...(object.aliases || [])].map((value) => key(typeof value === 'string' ? value : value?.name)).filter(Boolean))];
const userRef = (ref) => ['用户', 'user', 'self', '我', '本人', 'i', 'me'].includes(key(ref));
const entityRelation = (predicate) => /^(朋友|同事|同学|亲属|合作伙伴|成员|隶属|参与|friend|friends|colleague|member_of|affiliated_with|related_to)$/i.test(predicate);
const typeNames = new Map(Object.entries({ person: 'person', people: 'person', human: 'person', 人物: 'person', 人: 'person', organization: 'organization', organisation: 'organization', org: 'organization', 组织: 'organization', company: 'organization', 公司: 'organization', place: 'place', location: 'place', 环境: 'place', 地点: 'place', project: 'project', 项目: 'project', topic: 'topic', 主题: 'topic', object: 'object', thing: 'object', 事物: 'object', unknown: 'unknown' }));
const contextKinds = new Set(['reported', 'fictional', 'hypothetical', 'suggestion', 'denied', 'unknown']);
function applyEntityReviews(observations, reviews, window) {
  const updates = new Map(reviews.map((review) => [review.observationId, review]));
  return observations.map((observation) => {
    let update = updates.get(observation.observationId);
    const checks = reviews.filter((review) => review.observationId === observation.observationId && locateEvidence(review, window).some((ref) => ref.role === 'user'));
    if (checks.length > 1) {
      update = { ...update, evidence: checks.flatMap((review) => review.evidence || []),
        ...(new Set(checks.map((review) => review.type).filter(Boolean)).size > 1 ? { type: 'unknown' } : {}),
        ...(new Set(checks.map((review) => review.contextKind).filter(Boolean)).size > 1 ? { contextKind: 'unknown' } : {}) };
    }
    const evidence = update ? locateEvidence(update, window) : [];
    const labels = names(observation);
    const userEvidence = evidence.filter((ref) => ref.role === 'user' && (labels.length
      ? labels.some((label) => key(ref.quote).includes(label))
      : (observation.evidence || []).some((source) => source.messageId === ref.messageId && source.start < ref.end && ref.start < source.end)));
    const reviewed = userEvidence.length > 0;
    const out = { ...observation, type: typeNames.get(key(observation.type)) || 'unknown', classificationStatus: observation.classificationStatus || 'extracted' };
    if (reviewed) {
      if (typeNames.has(key(update.type))) out.type = typeNames.get(key(update.type));
      if (contextKinds.has(update.contextKind)) out.contextKind = update.contextKind;
      for (const field of ['name', 'mention', 'role', 'organization']) {
        const value = String(update[field] || '').trim();
        if (field === 'name' && update.name === '') out.name = '';
        if (value && userEvidence.some((ref) => ref.quote.includes(value))) out[field] = value;
      }
      out.aliases = [...new Set([...(out.aliases || []), ...(Array.isArray(update.aliases) ? update.aliases : []).filter((alias) => typeof alias === 'string' && userEvidence.some((ref) => ref.quote.includes(alias)))])];
      out.evidence = [...new Map([...(out.evidence || []), ...userEvidence].map((ref) => [hashValue(ref), ref])).values()];
      out.classificationStatus = 'reviewed';
    }
    out.resolution = out.name ? 'distinct' : 'unresolved';
    return out;
  });
}

function recoverFactEndpoints(observed, rejectedObservations, window, store) {
    const rejectedRefs = new Set(rejectedObservations.filter((r) => r.kind === 'entities').flatMap(({ observation }) => [observation.entityId, observation.mentionId, ...names(observation)].filter(Boolean).map(key)));
    // A quoted endpoint can survive even when the extraction omitted its entity record.
    // Explicitly rejected entities remain unresolved until a later review repairs them.
    const knownRefs = new Set(observed.entities.flatMap((o) => [o.entityId, o.mentionId, ...names(o)].filter(Boolean).map(key)));
    for (const fact of observed.facts) for (const side of ['subject', 'object']) {
      if (side === 'object' && !entityRelation(fact.predicate)) continue;
      const ref = fact[`${side}Id`] || fact[side];
      if (!ref || userRef(ref) || knownRefs.has(key(ref)) || rejectedRefs.has(key(ref)) || rejectedRefs.has(key(fact[side]))) continue;
      const label = String(fact[side] || '').trim();
      if (!label || /^(他|她|它|他们|她们|你|he|she|they|you|someone)$/i.test(label)) continue;
      const evidence = (fact.evidence || []).filter((e) => e.role === 'user').flatMap((ref) => {
        if (ref.quote.includes(label)) return [ref];
        const message = (window.messages || []).find((m) => m.messageId === ref.messageId && m.ownership !== 'context'
          && m.rangeStart <= ref.start && m.rangeEnd >= ref.end && m.text.includes(label));
        return message ? locateEvidence({ evidence: [{ messageId: message.messageId, quote: message.text }] }, window) : [];
      });
      if (!evidence.length) continue;
      const localId = `endpoint-${fact.observationId}-${side}`;
      const entity = store.saveObservation('entities', { entityId: localId, mentionId: ref, name: label, mention: label,
        type: /^(朋友|同事|同学|亲属|合作伙伴|friend|friends|colleague|related_to)$/i.test(fact.predicate) ? 'person' : /^(成员|隶属|member_of|affiliated_with)$/i.test(fact.predicate) && side === 'object' ? 'organization' : 'unknown',
        contextKind: fact.contextKind, contextSpace: fact.contextSpace, classificationStatus: 'endpoint', notes: '从原文明确提及的断言端点保留，身份待跨窗口对照', evidence }, window);
      observed.entities.push(entity);
      for (const name of [ref, localId, label]) knownRefs.add(key(name));
    }
}

export const WINDOW_REVIEW_PROMPT = `你是全窗口记忆遗漏核对 AI。重新读取主分析原文与独立观察，检查人物、称谓、后文补名、纠正、环境、事件和社会关系的遗漏。
仅语境区不能重复提取。用户转述、虚构、否定、假设和助手建议必须标注 contextKind，不能变成用户真实经历。
返回 {"checkedWindowId":"输入窗口身份","missing":{"informationCore":{"events":[],"entities":[],"facts":[],"profileNotes":[]},"emotionalCore":{},"styleAndEra":[]},"rejectedObservationIds":[],"notes":[]}。
新增人物允许 name 为空，保留 mention、role、aliases、entityId、contextKind。新增事件和事实提供 messageId、逐字 quote，事实明确 subjectId/objectId 或保留未解析主体。
完整核对每个主范围，不能因低频而略过。初审同时分类全部人物与事物；entityReviews 返回 observationId、type、contextKind、name、mention、aliases、role、organization、evidence。type 使用 person|organization|place|project|topic|object|unknown；语境使用 reported|fictional|hypothetical|suggestion|denied|unknown。不得凭职业、同名或身份目录确定人物合并。identityDirectory 仅是已审来源的候选索引；本窗口分类依据必须来自当前主原文。无法确认的分类保留 unknown，未具名人物保留称谓。若没有遗漏，也必须返回 checkedWindowId。`;

/** Independent from extraction: completed source extraction survives any review failure. */
export async function reviewImportWindow({ item, normalize, store, runId, callJson, config, modelInfo, onProgress = () => {}, checkpoint = async () => {} }) {
  const input = { version: WINDOW_REVIEW_VERSION, windowId: item.seg.windowId, sourceHash: hashValue(item.seg), cardHash: hashValue(item.card) };
  await checkpoint();
  const cached = store.taskResult(store.taskId('window-review', input, config));
  if (cached) {
    store.saveReviewedEntities(runId, cached.window.windowId, cached.observed.entities);
    return cached;
  }
  const prepared = await store.task(runId, 'window-review', input, config, async () => {
    const normForDirectory = normalize(item.card, item.seg);
    if (!normForDirectory) throw new Error('分段观察结构无效');
    const directory = await store.task(runId, 'window-review-directory', input, config, async () => {
      const entries = store.findReviewedEntities(runId, normForDirectory.entities.flatMap(names), item.seg.windowId);
      const budget = Math.max(256, getWorkBudget(modelInfo, 8192).inputBudget * 0.1);
      const selected = []; let used = 0;
      for (const entry of entries) {
        const digest = { id: entry.observationId, type: entry.type, name: entry.name, mention: entry.mention, aliases: entry.aliases, contextKind: entry.contextKind, sourceWindowId: entry.windowId, evidenceStatus: entry.provenanceStatus };
        const cost = estimateTextTokens(JSON.stringify(digest));
        if (used + cost > budget) break;
        selected.push(digest); used += cost;
      }
      return { entries: selected, total: entries.length };
    });
    const window = item.seg;
    store.saveWindow(window);
    let norm = normalize(item.card, window);
    if (!norm) throw new Error('分段观察结构无效');
    const observed = {};
    let rejectedObservations = [];
    for (const [kind, values] of Object.entries(norm)) observed[kind] = values.map((v) => store.saveObservation(kind, typeof v === 'string' ? { text: v } : v, window));
    recoverFactEndpoints(observed, [], window, store);
    if (window.text && window.sourceQuality !== 'legacy') {
      onProgress({ stage: 'auditing', phase: 'window-review', sourceDocuments: [window], documentState: 'reading', message: '正在初审窗口人物分类与原文成果' });
      const outputBudget = Math.min(8192, Math.floor(Number(modelInfo?.contextWindow || modelInfo?.maxInputTokens || 32768) * 0.16));
      const inputLimit = getWorkBudget(modelInfo, outputBudget).inputBudget - estimateTextTokens(WINDOW_REVIEW_PROMPT) - 512;
      const digest = Object.entries(observed).flatMap(([kind, values]) => values.map((o) => ({ id: o.observationId, kind, label: o.name || o.mention || o.title || o.subject || o.topic || o.text || '' })));
      const baseInput = { windowId: window.windowId, primaryRanges: window.primaryRanges, text: window.text, coverage: digest, classificationRequired: true, identityDirectory: directory.entries, directoryTotal: directory.total, directoryIsCandidateOnly: true };
      const remaining = Math.max(256, inputLimit - estimateTextTokens(JSON.stringify(baseInput)));
      const records = Object.entries(observed).flatMap(([kind, values]) => values.map((observation) => ({ kind, observation })));
      const pages = []; let page = [], used = 0;
      for (const record of records) {
        const cost = estimateTextTokens(JSON.stringify(record));
        if (page.length && used + cost > remaining) { pages.push(page); page = []; used = 0; }
        page.push(record); used += cost;
      }
      if (page.length || !pages.length) pages.push(page);
      const entityReviews = [];
      const audit = { missing: { informationCore: { events: [], entities: [], facts: [], profileNotes: [], openLoops: [] }, emotionalCore: { moments: [], resonance: [], frictionHints: [] }, styleAndEra: [] }, rejectedObservationIds: [] };
      for (let index = 0; index < pages.length; index += 1) {
        await checkpoint();
        const input = { ...baseInput, observationPage: pages[index], page: index + 1, totalPages: pages.length };
        const emit = (extra = {}) => onProgress({ stage: 'auditing', phase: 'window-review',
          sourceDocuments: [window], documentState: 'reading', message: `窗口初审：证据页 ${index + 1}/${pages.length}`, ...extra });
        emit();
        await new Promise((resolve) => setImmediate(resolve));
        const result = await auditImportPage({ input, window, store, runId, config, normalize, callJson, prompt: WINDOW_REVIEW_PROMPT,
          outputBudget, inputLimit, checkpoint, onProgress: (extra) => emit(extra) });
        if (result.checkedWindowId !== window.windowId) throw new Error('遗漏核对未覆盖指定窗口，保留成果等待重试');
        audit.rejectedObservationIds.push(...(result.rejectedObservationIds || []));
        entityReviews.push(...(Array.isArray(result.entityReviews) ? result.entityReviews : []));
        const missing = normalize(result.missing || {}, window);
        for (const kind of ['events', 'entities', 'facts', 'profileNotes', 'openLoops']) audit.missing.informationCore[kind].push(...missing[kind]);
        for (const kind of ['moments', 'resonance', 'frictionHints']) audit.missing.emotionalCore[kind].push(...missing[kind]);
        audit.missing.styleAndEra.push(...missing.styleEras);
      }
      const rejected = new Set(audit.rejectedObservationIds || []);
      rejectedObservations = Object.entries(observed).flatMap(([kind, values]) => values.filter((o) => rejected.has(o.observationId)).map((observation) => ({ kind, observation })));
      for (const kind of Object.keys(observed)) observed[kind] = observed[kind].filter((o) => !rejected.has(o.observationId));
      const extra = normalize(audit.missing || {}, window);
      if (extra) for (const [kind, values] of Object.entries(extra)) for (const v of values) {
        const observation = store.saveObservation(kind, typeof v === 'string' ? { text: v } : v, window);
        if (!observed[kind].some((o) => o.observationId === observation.observationId)) observed[kind].push(observation);
      }
      observed.entities = applyEntityReviews(observed.entities, entityReviews, window);
    }
    recoverFactEndpoints(observed, rejectedObservations, window, store);
    // Endpoint recovery and source grounding finish before this window enters reconciliation.
    const classified = applyEntityReviews(observed.entities, [], window);
    const objects = classified.map((observation) => ({ ...observation, entityId: `entity-${observation.observationId.slice(4)}`, observations: [observation] }));
    const repaired = repairIdentitySourceAnchors(objects, store);
    const grounded = await groundIdentitySources(repaired.entities, { store, runId, config, modelInfo, callJson, checkpoint,
      onProgress: (progress) => onProgress({ ...progress, stage: 'auditing', phase: 'window-review', message: `窗口初审 · ${progress.message}` }) });
    observed.entities = grounded.entities.flatMap((object) => object.observations).map((observation) => ({ ...observation, type: typeNames.get(key(observation.type)) || 'unknown' }));
    return { window, observed, rejectedObservations, review: { version: WINDOW_REVIEW_VERSION, audited: Boolean(window.text && window.sourceQuality !== 'legacy'),
      classifiedEntities: observed.entities.length, repairedAnchors: repaired.repaired, grounding: grounded.stats, sharedCandidates: directory.total } };
  });
  store.saveReviewedEntities(runId, prepared.window.windowId, prepared.observed.entities);
  onProgress({ stage: 'auditing', phase: 'window-review', sourceDocuments: [prepared.window], documentState: 'complete', windowReview: prepared.review,
    message: `窗口初审已完成：分类 ${prepared.review.classifiedEntities} 个对象，已登记可复用的来源与称谓` });
  return prepared;
}
