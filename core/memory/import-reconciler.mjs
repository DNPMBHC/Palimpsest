import { hashValue, locateEvidence } from './import-store.mjs';
import { estimateTextTokens, getWorkBudget } from './context-budget.mjs';
import { reviewImportWindow, WINDOW_REVIEW_PROMPT } from './import-window-review.mjs';
import { deduplicateIdentityMentions, planIdentityCandidates, identitySpace, identityTypesCompatible, repairIdentitySourceAnchors, hasIdentitySource } from './import-identity-plan.mjs';

export const IDENTITY_PROMPT = `你是人物与事物身份的证据对照 AI。原文是依据，历史档案只是候选。
输入 objects 为身份目录，sources 为共享原文，candidates 仅引用双方 id；通过 sourceIds 读取原文。优先返回逐个有直接证据的身份 groups，差异或不确定的具体候选放 decisions；没有明确返回的候选保持 uncertain。姓名相同、同一职业、相近描述不能独立证明同一身份；不同时间的职业变化也不能独立证明不同身份。
未具名人物必须保留。虚构、假设、助手建议与用户经历分开。关系两端必须完整。
返回 {"decisions":[{"left":"候选身份","right":"候选身份","verdict":"same|different|uncertain","name":"有原文依据的名称","evidence":[{"windowId":"来源窗口","messageId":"来源消息","quote":"逐字原文"}],"reason":"依据"}],"requests":[{"windowId":"来源窗口","start":0,"end":2000}]}。
允许 groups: [{members:[身份id], name:名称, evidence:逐字依据数组, reason:依据}]，表示逐个核实了组内全部成员同一身份；不允许只凭传递性建组。same 必须提供双方的用户原文依据；使用能唯一定位并体现身份线索的最短逐字引用，不重复抄写整页原文。没有足够证据就 uncertain。可请求限定原文范围，也可使用 requests: [{entityId: 候选身份, offset: nextSourceOffset}] 读取后续证据页。最多补充三轮。可用 requests: [{entityId:身份id,field:"notes|role|organization|aliases",offset:0}] 阅读完整字段。禁止用传递关系猜测身份。`;

export const AUDIT_PROMPT = WINDOW_REVIEW_PROMPT;

const EVENT_PROMPT = `你是事件证据对照 AI。输入 objects 为事件目录，sources 为共享原文，candidates 引用事件 id，通过 sourceIds 读取原文。判断两份观察是否指向同一次发生的事件。
同一人物多次做相似事情必须分开；后续补充需要明确回指证据。已知不同发生日期不能合并。
返回 {"decisions":[{"left":"事件身份","right":"事件身份","verdict":"same|different|uncertain","evidence":[{"windowId":"窗口身份","messageId":"消息身份","quote":"逐字原文"}],"reason":"依据"}]}。
same 需要双方用户原文；证据不足保留 uncertain。`;

const key = (s) => String(s || '').trim().toLocaleLowerCase();
const pairKey = (a, b) => [a, b].sort().join('|');
const unique = (items) => [...new Set(items.filter(Boolean))];
const userRef = (ref) => ['用户', 'user', 'self', '我', '本人', 'i', 'me'].includes(key(ref));
const entityRelation = (predicate) => /^(朋友|同事|同学|亲属|合作伙伴|成员|隶属|参与|friend|friends|colleague|member_of|affiliated_with|related_to)$/i.test(predicate);
const unresolvedStates = new Set(['unresolved', 'ambiguous', 'unverified']);
const recoverableOutputCodes = new Set(['WORK_MODEL_TRUNCATED', 'WORK_MODEL_INVALID_JSON']);
const strictJsonPrompt = (prompt) => `${prompt}\n\n格式恢复要求：上一条输出无法解析。现在只返回一个完整、合法的 JSON 对象，不要 Markdown 围栏、解释或前后缀；字段和数组必须完整。证据不足时返回 uncertain，绝不能猜测合并。`;
export const isConfirmedImportFact = (fact) => fact.sourceQuality !== 'legacy'
  && Boolean(fact.subjectId) && Boolean(fact.subject) && !unresolvedStates.has(fact.resolution)
  && (!entityRelation(fact.predicate) || Boolean(fact.objectId))
  && Boolean(fact.evidence?.some((ref) => ref.role === 'user'))
  && !['fictional', 'hypothetical', 'suggestion', 'denied', 'unknown'].includes(fact.contextKind);
const tokens = (value) => {
  const text = key(value), out = new Set(text.match(/[a-z0-9][a-z0-9_-]{1,}/g) || []);
  for (const run of text.match(/[\u4e00-\u9fff]{2,}/g) || []) for (let i = 0; i < run.length - 1; i += 1) out.add(run.slice(i, i + 2));
  for (const stop of ['用户', '人物', '朋友', '同事', '提及', '未具', '具名', '关系', 'person', 'user']) out.delete(stop);
  return out;
};
const names = (object) => unique([object.name, object.mention, ...(object.aliases || [])].map((a) => key(typeof a === 'string' ? a : a?.name)));
const realSpace = identitySpace;

export function buildIdentityCandidates(objects, newIds) {
  return planIdentityCandidates(objects, newIds).candidates;
}

function evidencePacket(object, store, { budget = 4000, offset = 0 } = {}) {
  const observations = object.observations || [object];
  const sources = [];
  for (const observation of observations) {
    const window = store.getWindow(observation.windowId);
    if (!window?.text) continue;
    const refs = observation.evidence || [];
    for (const message of window.messages || []) {
      if (message.ownership === 'context') continue;
      const ref = refs.find((e) => e.messageId === message.messageId);
      const terms = names(object);
      let at = ref ? Math.max(0, ref.start - message.rangeStart) : terms.map((t) => key(message.text).indexOf(t)).find((i) => i >= 0);
      if (at === undefined) at = 0;
      const textChars = Math.max(100, Math.floor((budget - 160) / 1.5));
      const start = Math.max(0, at - Math.min(450, Math.floor(textChars / 3))), end = Math.min(message.text.length, start + Math.min(1450, textChars));
      sources.push({ priority: ref ? 0 : at > 0 || terms.some((term) => key(message.text).includes(term)) ? 1 : 2, windowId: window.windowId, messageId: message.messageId, role: message.role, timestamp: message.timestamp,
        start: message.rangeStart + start, end: message.rangeStart + end, excerpt: start > 0 || end < message.text.length, text: message.text.slice(start, end) });
    }
  }
  const allSources = [...new Map(sources.map((s) => [`${s.windowId}:${s.messageId}:${s.start}:${s.end}`, s])).values()].sort((a, b) => a.priority - b.priority || Number(b.role === 'user') - Number(a.role === 'user'));
  const selected = []; let used = 0;
  for (const source of allSources.slice(offset)) {
    const cost = estimateTextTokens(JSON.stringify(source));
    if (selected.length && used + cost > budget) break;
    selected.push(source); used += cost;
  }
  const fieldChars = Math.max(80, Math.floor(budget / 4));
  return { id: object.entityId || object.eventId, name: object.name, mention: object.mention, type: object.type, organization: object.organization, contextSpace: object.contextSpace,
    aliases: (object.aliases || []).slice(0, 20), aliasCount: (object.aliases || []).length,
    role: String(object.role || '').slice(0, fieldChars), notes: String(object.notes || '').slice(0, fieldChars),
    detail: String(object.detail || '').slice(0, fieldChars), fieldsExcerpt: true, date: object.date, contextKind: object.contextKind,
    evidenceHash: hashValue(object.observations || object), sourceOffset: offset, nextSourceOffset: offset + selected.length,
    sourceCount: allSources.length, sources: selected };

}

export function validateDecision(decision, candidate, store, allowedWindows) {
  const leftId = candidate.left.entityId || candidate.left.eventId, rightId = candidate.right.entityId || candidate.right.eventId;
  if (pairKey(decision.left, decision.right) !== pairKey(leftId, rightId)) return null;
  let verdict = ['same', 'different', 'uncertain'].includes(decision.verdict) ? decision.verdict : 'uncertain';
  const evidence = [];
  for (const ref of Array.isArray(decision.evidence) ? decision.evidence : []) {
    if (!allowedWindows.has(ref.windowId)) continue;
    const window = store.getWindow(ref.windowId);
    if (window) evidence.push(...locateEvidence({ evidence: [ref] }, window));
  }
  const supported = (object) => evidence.some((ref) => ref.role === 'user' && (object.observations || [object]).some((observation) =>
    observation.windowId === ref.windowId && (observation.evidence || []).some((source) => source.role === 'user'
      && source.messageId === ref.messageId && source.start < ref.end && ref.start < source.end)));
  const leftSupported = supported(candidate.left), rightSupported = supported(candidate.right);
  if (verdict !== 'uncertain' && (!leftSupported || !rightSupported)) verdict = 'uncertain';
  const name = String(decision.name || '').trim();
  return { left: leftId, right: rightId, verdict, evidence, reason: String(decision.reason || ''),
    name: name && evidence.some((e) => e.quote.includes(name)) ? name : '',
    ...(Array.isArray(decision.directGroup) && decision.directGroup.includes(leftId) && decision.directGroup.includes(rightId) ? { directGroup: unique(decision.directGroup) } : {}) };
}

export function applyIdentityDecisions(objects, decisions) {
  const groups = new Map(objects.map((o) => [o.entityId, [o]]));
  const owner = new Map(objects.map((o) => [o.entityId, o.entityId]));
  const accepted = new Set(decisions.filter((d) => d.verdict === 'same').map((d) => pairKey(d.left, d.right)));
  const refused = new Set(decisions.filter((d) => d.verdict === 'different').map((d) => pairKey(d.left, d.right)));
  for (const decision of decisions.filter((d) => d.verdict === 'same').sort((a, b) => pairKey(a.left, a.right).localeCompare(pairKey(b.left, b.right)))) {
    const a = owner.get(decision.left), b = owner.get(decision.right);
    if (!a || !b || a === b) continue;
    const left = groups.get(a), right = groups.get(b);
    const compatible = left.every((l) => right.every((r) => !refused.has(pairKey(l.entityId, r.entityId)) && accepted.has(pairKey(l.entityId, r.entityId))));
    if (!compatible) { decision.verdict = 'uncertain'; decision.reason += '；群组尚缺完整对照或存在不同身份依据'; continue; }
    const combined = [...left, ...right].sort((l, r) => Number(Boolean(r.targetPath)) - Number(Boolean(l.targetPath)) || l.entityId.localeCompare(r.entityId));
    const id = combined[0].entityId;
    groups.delete(a); groups.delete(b); groups.set(id, combined);
    for (const object of combined) owner.set(object.entityId, id);
  }
  const entities = [], redirects = [];
  for (const [entityId, members] of groups) {
    const preferred = members.find((o) => o.name) || members[0];
    const observations = [...new Map(members.flatMap((o) => o.observations || [o]).map((o) => [o.observationId, o])).values()];
    const memberIds = unique(members.flatMap((o) => o.memberIds || [o.entityId]));
    const chosen = decisions.find((d) => d.verdict === 'same' && d.name && members.some((m) => m.entityId === d.left))?.name;
    entities.push({ ...members[0], entityId, type: members.some((o) => o.type === 'person') ? 'person' : members[0].type, name: chosen || preferred.name || '', mention: preferred.mention || preferred.role || '未具名对象',
      aliases: unique(members.flatMap(names)), role: unique(observations.map((o) => o.role)).join('；'),
      notes: unique(observations.map((o) => o.notes)).join('\n'), observations,
      memberIds,
      resolution: memberIds.length > 1 ? 'resolved' : preferred.name ? 'distinct' : 'unresolved' });
    for (const member of members) if (member.entityId !== entityId) redirects.push({ ...member, redirectTo: entityId });
  }
  return { entities, owner, redirects };
}

const DIRECTORY_PROMPT = IDENTITY_PROMPT + `
此请求是全局补漏：focusIds 是尚待识别的提及，catalogIds 是可用身份目录。逐个阅读 focusIds 的原文，检查跨窗口补名、显式回指、别名、拼写变化与提取类型错误。
只返回有直接原文依据的新身份连接；没有可证明连接可以 decisions: []，保留原对象。目录仅用于检索，未附原文的身份必须先通过 requests: [{entityId:身份id,offset:0}] 调取原文才能合并。目录同名不代表同一身份。
已核实的 reviewedPairs 无需重复。可以请求目录对象的更多原文。不得依据职业、共享话题或传递关系猜身份。`;

const objectId = (object) => object.entityId || object.eventId;
function sharedInput(objects, packets, extra = {}) {
  const sources = new Map();
  const directory = objects.map((object) => {
    const packet = packets(object), sourceIds = [];
    for (const source of packet.sources) {
      const id = `source-${hashValue([source.windowId, source.messageId, source.start, source.end]).slice(0, 16)}`;
      sourceIds.push(id);
      if (!sources.has(id)) sources.set(id, { ...source, id });
    }
    const { sources: ignored, ...fields } = packet;
    return { ...fields, sourceIds };
  });
  return { objects: directory, sources: [...sources.values()], ...extra };
}
function decisionList(result) {
  const decisions = [...(Array.isArray(result.decisions) ? result.decisions : [])];
  for (const group of Array.isArray(result.groups) ? result.groups : []) {
    const members = unique(Array.isArray(group.members) ? group.members : []);
    if (decisions.some((decision) => decision.verdict === 'different' && members.includes(decision.left) && members.includes(decision.right))) continue;
    for (let i = 0; i < members.length; i += 1) for (let j = i + 1; j < members.length; j += 1) decisions.push({
      left: members[i], right: members[j], verdict: 'same', evidence: group.evidence,
      name: group.name, reason: group.reason || '组内逐个直接原文核实', directGroup: members,
    });
  }
  return decisions;
}

/** Evidence is shared within each request; accepted decisions survive repagination. */
export function createIdentityComparisonContext({ store, runId, callJson, config, modelInfo, onProgress = () => {}, checkpoint = async () => {} }) {
  const windowCache = new Map(), packetCache = new Map(), signatures = new Map(), sourceHashes = new Map();
  const cachedStore = { getWindow: (id) => {
    if (!windowCache.has(id)) windowCache.set(id, store.getWindow(id));
    return windowCache.get(id);
  } };
  const outputBudget = Math.min(8192, Math.max(1024, Math.floor(Number(modelInfo?.contextWindow || modelInfo?.contextLength || modelInfo?.maxInputTokens || 32768) / 4)));
  const inputLimit = getWorkBudget(modelInfo, outputBudget).inputBudget - estimateTextTokens(DIRECTORY_PROMPT) - 1024;
  if (inputLimit < 1200) throw new Error('身份核对可用上下文过小，请选择上下文更大的模型');
  const stats = { candidatePairs: 0, cachedPairs: 0, modelRequests: 0, directoryBatches: 0, completedBatches: 0, deferredPairs: 0, outputFallbacks: 0 };
  const signature = (object) => {
    const id = objectId(object);
    if (!signatures.has(id)) signatures.set(id, hashValue([object,
      unique((object.observations || [object]).map((o) => o.windowId)).map((id) => {
        if (!sourceHashes.has(id)) { const window = cachedStore.getWindow(id); sourceHashes.set(id, hashValue([window?.text, window?.messages, window?.primaryRanges, window?.namespace])); }
        return [id, sourceHashes.get(id)];
      }) ]));
    return signatures.get(id);
  };
  const cacheKey = (candidate, stage) => `${stage}-pair-${hashValue([2, config,
    [candidate.left, candidate.right].map((object) => [objectId(object), signature(object)]).sort((a, b) => a[0].localeCompare(b[0]))]).slice(0, 32)}`;
  const packet = (object, compact = false) => {
    const id = `${objectId(object)}:${compact}`;
    if (!packetCache.has(id)) packetCache.set(id, evidencePacket(object, cachedStore, { budget: compact ? 260 : Math.min(900, inputLimit / 5) }));
    return packetCache.get(id);
  };
  const catalogPacket = (object) => {
    const full = packet(object, true);
    const compact = { id: full.id, type: full.type, name: full.name || '',
      sources: [],
      moreEvidence: true };
    if (full.mention && full.mention !== full.name) compact.mention = full.mention;
    const aliases = full.aliases.filter((alias) => alias !== full.name && alias !== full.mention);
    if (aliases.length) compact.aliases = aliases;
    for (const field of ['role', 'organization', 'notes']) if (full[field]) compact[field] = String(full[field]).slice(0, 100);
    return compact;
  };
  const allowed = (objects) => new Set(objects.flatMap((o) => (o.observations || [o]).map((o) => o.windowId)));
  const readCached = (candidate, stage) => {
    const saved = store.pairResult(cacheKey(candidate, stage));
    return saved ? validateDecision(saved, candidate, store, allowed([candidate.left, candidate.right])) : null;
  };
  const save = (candidate, decision, stage) => {
    const accepted = store.saveDecision(runId, decision);
    store.savePairResult(cacheKey(candidate, stage), stage, accepted);
    return accepted;
  };
  const emit = (objects, stage, current, total, message, extra = {}) => {
    const sourceDocuments = [...allowed(objects)].slice(0, 8).map((id) => cachedStore.getWindow(id)).filter(Boolean);
    onProgress({ stage: 'reconciling', phase: stage, phaseCurrent: current, phaseTotal: total,
      sourceDocuments, replaceDocuments: true, documentState: 'reading', identity: { ...stats }, message, ...extra });
  };
  async function request(input, objects, prompt, stage, current, total) {
    await checkpoint();
    const message = `${stage === 'events' ? '事件核对' : stage === 'identity-directory' ? '全局身份补漏' : '身份证据核对'}：${current + 1}/${total} 批（共享 ${input.sources.length} 份原文）`;
    emit(objects, stage, current, total, message);
    const validWindows = allowed(objects);
    const invoke = async (payload) => {
      stats.modelRequests += 1;
      return callJson({ systemPrompt: prompt, userPrompt: JSON.stringify(payload), maxTokens: outputBudget,
        onActivity: (activity) => emit(objects, stage, current, total, message, { activity }) });
    };
    let result = await invoke(input);
    // Full source text remains retrievable; no irreversible prefix truncation.
    for (let round = 0; round < 3 && Array.isArray(result.requests) && result.requests.length; round += 1) {
      const additional = [];
      let remaining = inputLimit - estimateTextTokens(JSON.stringify(input)) - 128;
      for (const query of result.requests) {
        if (query.entityId) {
          const object = objects.find((o) => objectId(o) === query.entityId);
          if (!object || remaining < 256) continue;
          const extra = query.field && ['notes', 'role', 'organization', 'aliases', 'detail'].includes(query.field)
            ? { id: objectId(object), field: query.field, offset: Math.max(0, Number(query.offset) || 0),
                text: String(object[query.field] || '').slice(Math.max(0, Number(query.offset) || 0), Math.max(0, Number(query.offset) || 0) + Math.max(100, Math.floor(remaining / 3))) }
            : evidencePacket(object, cachedStore, { budget: remaining / 2, offset: Math.max(0, Number(query.offset) || 0) });
          const cost = estimateTextTokens(JSON.stringify(extra));
          if (cost <= remaining) { additional.push(extra); remaining -= cost; }
        } else if (validWindows.has(query.windowId)) {
          const window = cachedStore.getWindow(query.windowId);
          const start = Math.max(0, Number(query.start) || 0), end = Math.min(window?.text?.length || 0, Number(query.end) || start + 2000);
          if (end <= start) continue;
          const extra = { windowId: query.windowId, start, end, text: window.text.slice(start, end) };
          const cost = estimateTextTokens(JSON.stringify(extra));
          if (cost <= remaining) { additional.push(extra); remaining -= cost; }
        }
      }
      if (!additional.length) break;
      result = await invoke({ ...input, additional });
    }
    return result;
  }
  return { stats, signature, packet, catalogPacket, cacheKey, readCached, save, emit, request, allowed, inputLimit, checkpoint, store, runId, config };
}

export async function compareCandidates(candidates, options) {
  const context = options.context || createIdentityComparisonContext(options);
  const { stage = 'identity', prompt = IDENTITY_PROMPT } = options;
  const decisions = [], pending = [];
  context.stats.candidatePairs += candidates.length;
  for (const candidate of candidates) {
    const saved = context.readCached(candidate, stage);
    if (saved) { decisions.push(context.save(candidate, saved, stage)); context.stats.cachedPairs += 1; }
    else if (stage === 'identity' && (!hasIdentitySource(candidate.left) || !hasIdentitySource(candidate.right))) {
      context.stats.deferredPairs += 1;
      decisions.push({ left: objectId(candidate.left), right: objectId(candidate.right), verdict: 'uncertain', evidence: [], reason: '缺少可定位的用户原文，保留对象待补证' });
    } else pending.push(candidate);
  }
  const allObjects = new Map(candidates.flatMap((candidate) => [candidate.left, candidate.right]).map((object) => [objectId(object), object]));
  const seen = new Set(decisions.map((decision) => pairKey(decision.left, decision.right)));
  for (const decision of [...decisions]) for (const leftId of decision.directGroup || []) for (const rightId of decision.directGroup || []) {
    if (leftId === rightId || seen.has(pairKey(leftId, rightId))) continue;
    const left = allObjects.get(leftId), right = allObjects.get(rightId);
    if (!left || !right) continue;
    const candidate = { left, right }, saved = context.readCached(candidate, stage);
    if (saved) { decisions.push(context.save(candidate, saved, stage)); seen.add(pairKey(leftId, rightId)); }
  }
  const makeInput = (batch) => {
    const objects = [...new Map(batch.flatMap((candidate) => [candidate.left, candidate.right]).map((o) => [objectId(o), o])).values()];
    return { objects, input: sharedInput(objects, context.packet, { candidates: batch.map((c) => ({ left: objectId(c.left), right: objectId(c.right), reasons: c.reasons })) }) };
  };
  const batches = []; let batch = [];
  for (const candidate of pending) {
    const next = [...batch, candidate];
    // Reserve input for additional evidence and output for explicit decisions.
    if (batch.length && (next.length > 128 || estimateTextTokens(JSON.stringify(makeInput(next).input)) > context.inputLimit * 0.75)) { batches.push(batch); batch = []; }
    batch.push(candidate);
  }
  if (batch.length) batches.push(batch);
  async function process(batch, index) {
    await context.checkpoint();
    const { objects, input } = makeInput(batch);
    if (estimateTextTokens(JSON.stringify(input)) > context.inputLimit) throw new Error('单组身份原文超过可用上下文，请增大模型上下文');
    let result;
    try {
      result = await context.store.task(context.runId, stage, { version: 2, input }, context.config,
        async () => {
          try { return await context.request(input, objects, prompt, stage, index, batches.length); }
          catch (error) {
            if (recoverableOutputCodes.has(error.code) && batch.length > 1) return { split: true };
            throw error;
          }
        });
    } catch (error) {
      if (!recoverableOutputCodes.has(error.code)) throw error;
      if (batch.length > 1) {
        const middle = Math.ceil(batch.length / 2);
        await process(batch.slice(0, middle), index); await process(batch.slice(middle), index); return;
      }
      try {
        result = await context.store.task(context.runId, stage, { version: 2, input }, context.config,
          () => context.request(input, objects, strictJsonPrompt(prompt), stage, index, batches.length));
      } catch (retryError) {
        if (!recoverableOutputCodes.has(retryError.code)) throw retryError;
        context.stats.outputFallbacks += 1;
        result = { decisions: [], outputRecoveryFailed: true };
      }
    }
    if (result?.split && batch.length > 1) {
      const middle = Math.ceil(batch.length / 2);
      await process(batch.slice(0, middle), index); await process(batch.slice(middle), index); return;
    }
    const returned = new Map(decisionList(result).map((decision) => [pairKey(decision.left, decision.right), decision]));
    const pairIds = new Set(batch.map((candidate) => pairKey(objectId(candidate.left), objectId(candidate.right))));
    const byId = new Map(objects.map((object) => [objectId(object), object]));
    // A model-attested group is direct evidence for every member, not graph transitivity.
    for (const raw of returned.values()) if (raw.directGroup && !pairIds.has(pairKey(raw.left, raw.right))) {
      const left = byId.get(raw.left), right = byId.get(raw.right);
      if (!left || !right || left === right) continue;
      const candidate = { left, right }, decision = validateDecision(raw, candidate, context.store, context.allowed(objects));
      if (decision) decisions.push(context.save(candidate, decision, stage));
    }
    for (const candidate of batch) {
      const l = objectId(candidate.left), r = objectId(candidate.right);
      const raw = returned.get(pairKey(l, r));
      const decision = raw ? validateDecision(raw, candidate, context.store, context.allowed(objects))
        : { left: l, right: r, verdict: 'uncertain', evidence: [], reason: result.outputRecoveryFailed ? '模型连续未返回有效 JSON，保留对象待补证' : '未返回完整身份决定，保留待补证' };
      if (decision) decisions.push(result.outputRecoveryFailed && !raw ? decision : context.save(candidate, decision, stage));
    }
    context.stats.completedBatches += 1;
    context.emit(objects, stage, index + 1, batches.length, `身份核对已完成 ${index + 1}/${batches.length} 批`, { documentState: 'complete' });
  }
  for (const [index, batch] of batches.entries()) await process(batch, index);
  await context.checkpoint();
  return decisions;
}

/** Unnamed people and reference-bearing records see the whole compatible directory. */
export function planIdentityDirectoryRequests(objects, newIds, prior, context) {
  const reference = (object) => /之前|前面|那位|上次|叫做|名叫|名字|其实就是|同一个|earlier|previous|named|called|same person|alias|refers to/i.test((object.observations || [object]).flatMap((o) => (o.evidence || []).map((ref) => ref.quote)).join(' '));
  const needsDirectory = (object) => !object.name || object.type === 'person' || context.directoryIds?.has(object.entityId) || reference(object);
  const sameIds = new Set(prior.filter((decision) => decision.verdict === 'same').flatMap((decision) => [decision.left, decision.right]));
  const reviewed = new Set(prior.map((decision) => pairKey(decision.left, decision.right)));
  const buckets = new Map(), decisions = [];
  for (const object of objects.filter((o) => newIds.has(o.entityId) && !sameIds.has(o.entityId) && needsDirectory(o) && hasIdentitySource(o))) {
    const key = `${identitySpace(object)}|${object.type || 'unknown'}`;
    if (!buckets.has(key)) buckets.set(key, { focus: [], catalog: [] });
    buckets.get(key).focus.push(object);
  }
  for (const bucket of buckets.values()) bucket.catalog = objects.filter((o) => hasIdentitySource(o) && identitySpace(o) === identitySpace(bucket.focus[0])
    && identityTypesCompatible(o, bucket.focus[0], true));
  const batches = [];
  for (const { focus, catalog } of buckets.values()) {
    const focusPages = []; let group = [], used = 0;
    for (const object of focus) {
      const cost = estimateTextTokens(JSON.stringify(sharedInput([object], context.packet)));
      if (group.length && (group.length >= 16 || used + cost > context.inputLimit * 0.3)) { focusPages.push(group); group = []; used = 0; }
      group.push(object); used += cost;
    }
    if (group.length) focusPages.push(group);
    for (const focusGroup of focusPages) {
      const focusIds = new Set(focusGroup.map(objectId));
      const eligible = catalog.filter((o) => !focusIds.has(o.entityId) && focusGroup.some((f) => f.entityId !== o.entityId && !reviewed.has(pairKey(f.entityId, o.entityId))));
      let page = [], used = 0;
      const push = () => {
        if (!page.length && !focusGroup.some((a) => focusGroup.some((b) => a !== b && !reviewed.has(pairKey(a.entityId, b.entityId))))) return;
        const all = [...new Map([...focusGroup, ...page].map((o) => [o.entityId, o])).values()];
        const included = new Set(all.map((o) => o.entityId));
        const input = sharedInput(all, (o) => focusIds.has(o.entityId) ? context.packet(o) : context.catalogPacket(o), {
          focusIds: [...focusIds], catalogIds: unique([...page, ...focusGroup].map(objectId)),
          reviewedPairs: prior.filter((d) => included.has(d.left) && included.has(d.right) && (focusIds.has(d.left) || focusIds.has(d.right))).map((d) => ({ left: d.left, right: d.right, verdict: d.verdict })),
        });
        batches.push({ objects: all, input, focusIds });
      };
      for (const object of eligible) {
        const cost = estimateTextTokens(JSON.stringify(sharedInput([object], (o) => context.catalogPacket(o))));
        if (page.length && used + cost > context.inputLimit * 0.4) { push(); page = []; used = 0; }
        page.push(object); used += cost;
      }
      push();
    }
  }
  return batches;
}

export async function compareIdentityDirectory(objects, newIds, prior, context) {
  const batches = planIdentityDirectoryRequests(objects, newIds, prior, context);
  const reviewed = new Set(prior.map((decision) => pairKey(decision.left, decision.right)));
  const decisions = [];
  context.stats.directoryBatches = batches.length;
  async function process(batch, index) {
    await context.checkpoint();
    const { objects, input, focusIds } = batch;
    if (estimateTextTokens(JSON.stringify(input)) > context.inputLimit) throw new Error('身份目录超过可用上下文，请增大模型上下文');
    const catalogIds = input.catalogIds.filter((id) => !focusIds.has(id));
    const canSplit = focusIds.size > 1 || catalogIds.length > 1;
    const splitBatch = async () => {
      if (focusIds.size > 1) {
        const ids = [...focusIds], middle = Math.ceil(ids.length / 2);
        for (const half of [ids.slice(0, middle), ids.slice(middle)]) await process({ ...batch, focusIds: new Set(half), input: { ...input, focusIds: half } }, index);
      } else {
        const middle = Math.ceil(catalogIds.length / 2);
        for (const half of [catalogIds.slice(0, middle), catalogIds.slice(middle)]) {
          const keep = new Set([...focusIds, ...half]), selected = objects.filter((o) => keep.has(o.entityId));
          const packed = sharedInput(selected, (o) => focusIds.has(o.entityId) ? context.packet(o) : context.catalogPacket(o), { focusIds: [...focusIds], catalogIds: [...keep], reviewedPairs: input.reviewedPairs });
          await process({ objects: selected, input: packed, focusIds }, index);
        }
      }
    };
    let result;
    try {
      result = await context.store.task(context.runId, 'identity-directory', { version: 2, input }, context.config,
        async () => {
          try { return await context.request(input, objects, DIRECTORY_PROMPT, 'identity-directory', index, batches.length); }
          catch (error) {
            if (recoverableOutputCodes.has(error.code) && canSplit) return { split: true };
            throw error;
          }
        });
    } catch (error) {
      if (!recoverableOutputCodes.has(error.code)) throw error;
      if (canSplit) {
        await splitBatch();
        return;
      }
      try {
        result = await context.store.task(context.runId, 'identity-directory', { version: 2, input }, context.config,
          () => context.request(input, objects, strictJsonPrompt(DIRECTORY_PROMPT), 'identity-directory', index, batches.length));
      } catch (retryError) {
        if (!recoverableOutputCodes.has(retryError.code)) throw retryError;
        context.stats.outputFallbacks += 1;
        context.stats.completedBatches += 1;
        context.emit(objects, 'identity-directory', index + 1, batches.length, '身份目录输出格式连续异常，本批保守跳过并继续', { documentState: 'complete' });
        return;
      }
    }
    if (result?.split && canSplit) {
      await splitBatch();
      return;
    }
    const byId = new Map(objects.map((o) => [o.entityId, o]));
    for (const raw of decisionList(result)) {
      if (!focusIds.has(raw.left) && !focusIds.has(raw.right) && !raw.directGroup?.some((id) => focusIds.has(id))) continue;
      const left = byId.get(raw.left), right = byId.get(raw.right);
      if (!left || !right || left === right || reviewed.has(pairKey(left.entityId, right.entityId))) continue;
      const candidate = { left, right }, decision = validateDecision(raw, candidate, context.store, context.allowed(objects));
      if (decision) { decisions.push(context.save(candidate, decision, 'identity')); reviewed.add(pairKey(left.entityId, right.entityId)); }
    }
    context.stats.completedBatches += 1;
    context.emit(objects, 'identity-directory', index + 1, batches.length, `全局身份补漏已完成 ${index + 1}/${batches.length} 批`, { documentState: 'complete' });
  }
  for (const [index, batch] of batches.entries()) await process(batch, index);
  return decisions;
}

export function buildEventCandidates(events, newIds) {
  const participants = new Map(), topicTokens = new Map(), pairs = new Map();
  for (const event of events) {
    topicTokens.set(event.eventId, tokens(event.title));
    for (const id of event.entityIds || []) {
      if (!participants.has(id)) participants.set(id, []);
      participants.get(id).push(event);
    }
  }
  for (const left of events.filter((event) => newIds.has(event.eventId))) {
    const neighbors = new Set((left.entityIds || []).flatMap((id) => participants.get(id) || []));
    for (const right of neighbors) {
      if (left === right || left.windowId === right.windowId || realSpace(left) !== realSpace(right)
        || (left.date && right.date && left.date !== right.date)) continue;
      const commonTopic = [...topicTokens.get(left.eventId)].some((token) => topicTokens.get(right.eventId).has(token));
      const backReference = /same (?:event|meeting|occasion)|之前那次|前面那次|同一次|那次会议/i.test(`${left.detail} ${right.detail}`);
      if (commonTopic || backReference) pairs.set(pairKey(left.eventId, right.eventId), { left, right });
    }
  }
  return [...pairs.values()].sort((a, b) => pairKey(a.left.eventId, a.right.eventId).localeCompare(pairKey(b.left.eventId, b.right.eventId)));
}

export async function reconcileImport({ items, legacyEntities = [], normalize, store, runId, callJson, config, modelInfo, onProgress = () => {}, checkpoint = async () => {} }) {
  items = [...items].sort((a, b) => String(a.seg.startTime || '').localeCompare(String(b.seg.startTime || '')) || String(a.seg.conversationId).localeCompare(String(b.seg.conversationId)) || String(a.seg.windowId).localeCompare(String(b.seg.windowId)));
  const prepared = [];
  let auditedWindows = 0, legacyWindows = 0;
  for (const item of items) {
    await checkpoint();
    await new Promise((resolve) => setImmediate(resolve));
    const result = await reviewImportWindow({ item, normalize, store, runId, callJson, config, modelInfo, onProgress, checkpoint });
    prepared.push(result);
    if (result.review.audited) auditedWindows += 1; else legacyWindows += 1;
  }
  const current = [], events = [], facts = [], others = {};
  for (const { window, observed, rejectedObservations } of prepared) {
    const rejectedRefs = new Set(rejectedObservations.filter((r) => r.kind === 'entities').flatMap(({ observation }) => [observation.entityId, observation.mentionId, ...names(observation)].filter(Boolean).map(key)));
    const local = new Map();
    const addRef = (ref, id) => {
      if (!ref) return;
      const k = key(ref); if (!local.has(k)) local.set(k, new Set()); local.get(k).add(id);
    };
    for (const o of observed.entities) {
      const entityId = `entity-${o.observationId.slice(4)}`;
      const entity = { ...o, entityId, memberIds: [entityId], observations: [o], aliases: names(o) };
      current.push(entity);
      for (const ref of [o.entityId, o.mentionId, ...names(o)]) addRef(ref, entityId);
    }
    const resolve = (ref) => {
      if (userRef(ref)) return 'entity-user';
      const ids = local.get(key(ref)); return ids?.size === 1 ? [...ids][0] : '';
    };
    for (const o of observed.events) events.push({ ...o, eventId: `event-${o.observationId.slice(4)}`, observations: [o],
      entityIds: unique([...(o.entityIds || []), ...(o.entities || []), ...(o.participants || [])].map((r) => resolve(typeof r === 'string' ? r : r.entityId || r.id || r.name || r.mention))) });
    for (const o of observed.facts) facts.push({ ...o, rejectedEndpoint: [o.subjectId, o.subject, o.objectId, o.object].some((ref) => ref && rejectedRefs.has(key(ref))), subjectCandidates: [...(local.get(key(o.subjectId || o.subject)) || [])], objectCandidates: [...(local.get(key(o.objectId || o.object)) || [])], subjectId: resolve(o.subjectId || o.subject), objectId: resolve(o.objectId || o.object), resolution: o.subject || o.subjectId ? 'reported' : 'unresolved' });
    for (const [kind, values] of Object.entries(observed)) if (!['entities', 'events', 'facts'].includes(kind)) {
      others[kind] ||= []; others[kind].push(...values);
    }
    store.setTask(`coverage-${runId}-${window.windowId}`, runId, 'coverage', window.primaryRanges || window.windowId, 'complete', {
      sourceQuality: window.sourceQuality, dispositions: Object.values(observed).flat().map((o) => ({ observationId: o.observationId, disposition: o.name === '' || o.resolution === 'unresolved' ? 'uncertain' : 'retained' })) });
  }
  const oldObjects = [...store.listObjects().filter((o) => !o.redirectTo && o.type !== 'event'), ...legacyEntities];
  const all = new Map(oldObjects.map((o) => [o.entityId, o]));
  const knownOwners = new Map();
  for (const object of oldObjects) for (const id of object.memberIds || [object.entityId]) knownOwners.set(id, object.entityId);
  for (const object of current) if (!all.has(object.entityId) && !knownOwners.has(object.entityId)) all.set(object.entityId, object);
  const newIds = new Set(current.filter((o) => !knownOwners.has(o.entityId)).map((o) => o.entityId));
  const anchors = repairIdentitySourceAnchors([...all.values()], store);
  const grounded = { entities: anchors.entities, stats: prepared.reduce((stats, item) => {
    for (const [key, value] of Object.entries(item.review.grounding)) stats[key] = (stats[key] || 0) + value;
    return stats;
  }, {}) };
  const mentions = deduplicateIdentityMentions(grounded.entities);
  const freshMentions = new Set([...newIds].map((id) => mentions.owner.get(id) || id));
  const plan = planIdentityCandidates(mentions.entities, freshMentions);
  const context = createIdentityComparisonContext({ store, runId, callJson, config, modelInfo, onProgress, checkpoint });
  context.directoryIds = plan.directoryIds;
  Object.assign(context.stats, { grounding: grounded.stats, originalObservations: current.length, repairedAnchors: anchors.repaired, pendingSources: mentions.entities.filter((object) => !hasIdentitySource(object)).length, uniqueMentions: mentions.entities.length, denseBlocks: plan.stats.denseBlocks });
  onProgress({ stage: 'reconciling', phase: 'identity', identity: { ...context.stats, candidatePairs: plan.candidates.length },
    message: `身份规划：${current.length} 条观察 → ${mentions.entities.length} 个提及，${plan.candidates.length} 对证据候选；其余对象进入全局目录补漏` });
  const decisions = await compareCandidates(plan.candidates, { context });
  decisions.push(...await compareIdentityDirectory(mentions.entities, freshMentions, decisions, context));
  const applied = applyIdentityDecisions(mentions.entities, decisions);
  for (const [memberId, ownerId] of mentions.owner) applied.owner.set(memberId, applied.owner.get(ownerId) || ownerId);
  for (const [memberId, ownerId] of knownOwners) applied.owner.set(memberId, applied.owner.get(ownerId) || ownerId);
  applied.redirects.push(...mentions.redirects.map((object) => ({ ...object, redirectTo: applied.owner.get(object.entityId) })));
  const entityIds = new Set(current.map((o) => applied.owner.get(o.entityId)));
  const entities = applied.entities.filter((o) => entityIds.has(o.entityId));
  const byId = new Map(applied.entities.map((o) => [o.entityId, o]));
  for (const event of events) event.entityIds = unique(event.entityIds.map((id) => applied.owner.get(id) || id));
  for (const fact of facts) {
    const subjects = unique((fact.subjectCandidates || []).map((id) => applied.owner.get(id) || id));
    const objects = unique((fact.objectCandidates || []).map((id) => applied.owner.get(id) || id));
    if (!fact.subjectId && subjects.length === 1) fact.subjectId = subjects[0];
    if (!fact.objectId && objects.length === 1) fact.objectId = objects[0];
    fact.subjectId = applied.owner.get(fact.subjectId) || fact.subjectId;
    fact.objectId = applied.owner.get(fact.objectId) || fact.objectId;
    if (!fact.subjectId || fact.rejectedEndpoint || (entityRelation(fact.predicate) && !fact.objectId)) fact.resolution = 'unresolved';
    if (!fact.subjectId && subjects.length > 1) fact.resolution = 'ambiguous';
    if (fact.subjectId && !fact.rejectedEndpoint && (!entityRelation(fact.predicate) || fact.objectId)) fact.resolution = 'reported';
    if (fact.resolution === 'reported' && !fact.evidence?.some((e) => e.role === 'user')) fact.resolution = 'unverified';
    if (fact.subjectId && byId.has(fact.subjectId)) fact.subject = byId.get(fact.subjectId).name || byId.get(fact.subjectId).mention;
    if (fact.objectId && byId.has(fact.objectId)) fact.object = byId.get(fact.objectId).name || byId.get(fact.objectId).mention;
    const endpoints = [byId.get(fact.subjectId), byId.get(fact.objectId)].filter(Boolean);
    if (fact.resolution === 'reported' && endpoints.some((object) => !hasIdentitySource(object))) fact.resolution = 'unverified';
    const nonActual = endpoints.find((object) => ['fictional', 'hypothetical', 'suggestion', 'denied', 'unknown'].includes(object.contextKind));
    if (nonActual && !['fictional', 'hypothetical', 'suggestion', 'denied', 'unknown'].includes(fact.contextKind)) fact.contextKind = nonActual.contextKind;

  }
  // Existing occurrences participate in the same evidence comparison as new windows.
  const oldEvents = store.listObjects().filter((o) => o.type === 'event' && !o.redirectTo);
  const oldEventIds = new Set(oldEvents.map((e) => e.eventId));
  const newEventIds = new Set(events.map((e) => e.eventId));
  const eventMap = new Map(oldEvents.map((e) => [e.eventId, { ...e, entityIds: unique((e.entityIds || []).map((id) => applied.owner.get(id) || id)) }]));
  const eventKnownOwners = new Map();
  for (const event of oldEvents) for (const id of event.memberIds || [event.eventId]) eventKnownOwners.set(id, event.eventId);
  const eventComparisonIds = new Set(events.filter((e) => !eventKnownOwners.has(e.eventId)).map((e) => e.eventId));
  for (const event of events) if (!eventMap.has(event.eventId) && !eventKnownOwners.has(event.eventId)) eventMap.set(event.eventId, event);
  const orderedEvents = [...eventMap.values()].sort((a, b) => a.eventId.localeCompare(b.eventId));
  const eventCandidates = buildEventCandidates(orderedEvents, eventComparisonIds);
  const eventDecisions = await compareCandidates(eventCandidates, { store, runId, callJson, config, modelInfo, stage: 'events', prompt: EVENT_PROMPT, onProgress, checkpoint });
  const eventApplied = applyIdentityDecisions(orderedEvents.map((e) => ({ ...e, entityId: e.eventId, name: e.title,
    targetPath: oldEventIds.has(e.eventId) ? e.episodeFile : '', memberIds: e.memberIds || [e.eventId] })), eventDecisions);
  const finalEvents = [];
  const eventRedirects = [];
  for (const group of eventApplied.entities) {
    if (!group.memberIds.some((id) => newEventIds.has(id))) continue;
    const members = group.memberIds.map((id) => eventMap.get(id)).filter(Boolean);
    const preferred = members.find((e) => oldEventIds.has(e.eventId)) || members[0];
    const observations = [...new Map(members.flatMap((e) => e.observations || [e]).map((o) => [o.observationId, o])).values()];
    const entityIds = unique(members.flatMap((e) => e.entityIds));
    finalEvents.push({ ...preferred, eventId: group.entityId, memberIds: group.memberIds, observations,
      detail: unique(observations.map((o) => o.detail)).join('\n'),
      evidence: observations.flatMap((o) => o.evidence || []), entityIds,
      entities: entityIds.map((id) => byId.get(id)?.name || byId.get(id)?.mention || '').filter(Boolean),
      sensitive: members.some((e) => e.sensitive) });
    for (const member of members) if (member.eventId !== group.entityId) eventRedirects.push({ ...member, entityId: member.eventId, type: 'event', redirectTo: group.entityId });
  }
  for (const { window, observed, rejectedObservations } of prepared) {
    const factByObservation = new Map(facts.map((f) => [f.observationId, f]));
    store.setTask(`coverage-${runId}-${window.windowId}`, runId, 'coverage', window.primaryRanges || window.windowId, 'complete', {
      sourceQuality: window.sourceQuality,
      dispositions: [
        ...Object.values(observed).flat().map((o) => ({ observationId: o.observationId,
          disposition: factByObservation.has(o.observationId) ? isConfirmedImportFact(factByObservation.get(o.observationId)) ? 'confirmed' : 'uncertain' : o.name === '' ? 'uncertain' : 'retained' })),
        ...rejectedObservations.map(({ observation }) => ({ observationId: observation.observationId, disposition: 'audit-rejected' })),
      ],
    });
  }
  const result = { identityStats: { ...context.stats }, rejectedObservations: prepared.flatMap((p) => p.rejectedObservations), entities, events: finalEvents.sort((a, b) => String(a.date).localeCompare(String(b.date)) || a.eventId.localeCompare(b.eventId)), facts,
    ...Object.fromEntries(Object.entries(others).map(([kind, values]) => [kind, values.map((o) => o.text || o)])),
    decisions: [...decisions, ...eventDecisions], redirects: [...applied.redirects, ...eventRedirects], auditedWindows, legacyWindows,
    unresolvedCount: entities.filter((e) => !e.name || !hasIdentitySource(e)).length + facts.filter((f) => !isConfirmedImportFact(f)).length + decisions.filter((d) => d.verdict === 'uncertain').length };
  return result;
}
