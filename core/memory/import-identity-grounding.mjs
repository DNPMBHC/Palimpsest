import { hashValue, locateEvidence } from './import-store.mjs';
import { estimateTextTokens, getWorkBudget } from './context-budget.mjs';

const recoverableOutputCodes = new Set(['WORK_MODEL_TRUNCATED', 'WORK_MODEL_INVALID_JSON']);
const strictJsonPrompt = () => `${IDENTITY_GROUNDING_PROMPT}\n\n格式恢复要求：上一条输出无法解析。现在只返回一个完整、合法的 JSON 对象，不要 Markdown 围栏、解释或前后缀。无法确认的观察不要输出证据。`;

export const IDENTITY_GROUNDING_PROMPT = `你是身份原文定位 AI。只定位输入观察所对应的用户原文，不进行人物合并。
输入 observations 是窗口提取成果，messages 是用户原文。逐个检查人物、事物、未具名称谓与社会关系主体。
返回 {"anchors":[{"observationId":"输入观察id","evidence":[{"messageId":"原消息id","quote":"逐字用户原文"}]}]}。
来源定位必须体现该观察的具体对象，不能把整段无关原文当作所有人物的证据。没有依据的观察保持待补证，不能编造 quote。
使用能唯一定位且体现具体对象的最短逐字引用，不重复输出整页原文。只定位本页实际出现的依据；后续原文页会继续核对。不要根据同名、职业或上下文猜测同一身份。`;

export function planIdentityGrounding(objects, store, modelInfo) {
  const windows = new Map();
  for (const object of objects) for (const observation of object.observations || [object]) {
    if ((observation.evidence || []).some((ref) => ref.role === 'user')) continue;
    const window = store.getWindow(observation.windowId);
    const messages = (window?.messages || []).filter((message) => message.role === 'user' && message.ownership !== 'context');
    if (!messages.length) continue;
    if (!windows.has(window.windowId)) windows.set(window.windowId, { window, messages, observations: new Map() });
    windows.get(window.windowId).observations.set(observation.observationId, observation);
  }
  const outputBudget = Math.min(8192, Math.max(1024, Math.floor(Number(modelInfo?.contextWindow || modelInfo?.contextLength || modelInfo?.maxInputTokens || 32768) / 4)));
  const inputLimit = getWorkBudget(modelInfo, outputBudget).inputBudget - estimateTextTokens(IDENTITY_GROUNDING_PROMPT) - 1024;
  const batches = [];
  for (const { window, messages, observations } of windows.values()) {
    let group = [], used = 0; const groups = [];
    for (const observation of observations.values()) {
      const digest = { observationId: observation.observationId, type: observation.type, name: observation.name,
        mention: observation.mention, role: observation.role, organization: observation.organization, notes: String(observation.notes || '').slice(0, 240), notesExcerpt: true };
      const cost = estimateTextTokens(JSON.stringify(digest));
      if (group.length && used + cost > inputLimit * 0.3) { groups.push(group); group = []; used = 0; }
      group.push(digest); used += cost;
    }
    if (group.length) groups.push(group);
    for (const group of groups) {
      const chars = Math.max(256, Math.floor((inputLimit - estimateTextTokens(JSON.stringify(group)) - 512) / 1.5));
      let page = [], used = 0;
      for (const message of messages) for (let start = 0; start < message.text.length;) {
        const end = Math.min(message.text.length, start + chars);
        const piece = { messageId: message.messageId, rangeStart: message.rangeStart + start, text: message.text.slice(start, end) };
        const cost = estimateTextTokens(JSON.stringify(piece));
        if (page.length && used + cost > inputLimit - estimateTextTokens(JSON.stringify(group)) - 512) {
          batches.push({ window, input: { windowId: window.windowId, observations: group, messages: page } }); page = []; used = 0;
        }
        page.push(piece); used += cost;
        if (end === message.text.length) break;
        start = Math.max(start + 1, end - Math.min(120, Math.floor(chars / 4)));
      }
      if (page.length) batches.push({ window, input: { windowId: window.windowId, observations: group, messages: page } });
    }
  }
  return batches;
}

/** One source page covers many objects; a cached split plan never reruns its parent. */
export async function groundIdentitySources(objects, { store, runId, config, modelInfo, callJson, onProgress = () => {}, checkpoint = async () => {} }) {
  const batches = planIdentityGrounding(objects, store, modelInfo), anchors = new Map(), requests = new Map();
  const outputBudget = Math.min(8192, Math.max(1024, Math.floor(Number(modelInfo?.contextWindow || modelInfo?.contextLength || modelInfo?.maxInputTokens || 32768) / 4)));
  const stats = { sourceWindows: new Set(batches.map((batch) => batch.window.windowId)).size, sourcePages: batches.length, requests: 0, repairedObservations: 0, outputFallbacks: 0 };
  async function process(window, input, index, depth = 0) {
    await checkpoint();
    const emit = (extra = {}) => onProgress({ stage: 'reconciling', phase: 'identity-grounding', phaseCurrent: index, phaseTotal: batches.length,
      sourceDocuments: [window], replaceDocuments: true, documentState: 'reading', identity: { grounding: { ...stats } },
      message: `身份原文定位：${index + 1}/${batches.length} 页（${input.observations.length} 个观察共享原文）`, ...extra });
    let result;
    try {
      result = await store.task(runId, 'identity-grounding', { version: 1, input }, config, async () => {
        const count = requests.get(window.windowId) || 0;
        if (count >= 24) throw new Error('单窗口身份定位已达到请求预算，已完成的证据页已保存');
        requests.set(window.windowId, count + 1); stats.requests += 1; emit();
        try {
          return await callJson({ systemPrompt: IDENTITY_GROUNDING_PROMPT, userPrompt: JSON.stringify(input), maxTokens: outputBudget,
            onActivity: (activity) => emit({ activity }) });
        } catch (error) {
          if (recoverableOutputCodes.has(error.code) && input.observations.length > 1 && depth < 8) return { split: true };
          throw error;
        }
      });
    } catch (error) {
      if (!recoverableOutputCodes.has(error.code)) throw error;
      if (input.observations.length > 1 && depth < 8) {
        const middle = Math.ceil(input.observations.length / 2);
        await process(window, { ...input, observations: input.observations.slice(0, middle) }, index, depth + 1);
        await process(window, { ...input, observations: input.observations.slice(middle) }, index, depth + 1); return;
      }
      try {
        result = await store.task(runId, 'identity-grounding', { version: 1, input }, config, async () => {
          const count = requests.get(window.windowId) || 0;
          if (count >= 24) throw new Error('单窗口身份定位已达到请求预算，已完成的证据页已保存');
          requests.set(window.windowId, count + 1); stats.requests += 1; emit();
          return callJson({ systemPrompt: strictJsonPrompt(), userPrompt: JSON.stringify(input), maxTokens: outputBudget,
            onActivity: (activity) => emit({ activity }) });
        });
      } catch (retryError) {
        if (!recoverableOutputCodes.has(retryError.code)) throw retryError;
        stats.outputFallbacks += 1;
        onProgress({ stage: 'reconciling', phase: 'identity-grounding', phaseCurrent: index + 1, phaseTotal: batches.length,
          sourceDocuments: [window], replaceDocuments: true, documentState: 'complete', identity: { grounding: { ...stats } },
          message: '身份原文定位输出格式连续异常，本页保留待补证并继续' });
        return;
      }
    }
    if (result?.split && input.observations.length > 1) {
      const middle = Math.ceil(input.observations.length / 2);
      await process(window, { ...input, observations: input.observations.slice(0, middle) }, index, depth + 1);
      await process(window, { ...input, observations: input.observations.slice(middle) }, index, depth + 1); return;
    }
    const allowed = new Set(input.observations.map((observation) => observation.observationId));
    for (const anchor of Array.isArray(result.anchors) ? result.anchors : []) {
      if (!allowed.has(anchor.observationId)) continue;
      const evidence = locateEvidence(anchor, window).filter((ref) => ref.role === 'user' && input.messages.some((message) =>
        message.messageId === ref.messageId && message.rangeStart <= ref.start && message.rangeStart + message.text.length >= ref.end));
      if (!evidence.length) continue;
      anchors.set(anchor.observationId, [...new Map([...(anchors.get(anchor.observationId) || []), ...evidence].map((ref) => [hashValue(ref), ref])).values()]);
    }
    onProgress({ stage: 'reconciling', phase: 'identity-grounding', phaseCurrent: index + 1, phaseTotal: batches.length,
      sourceDocuments: [window], replaceDocuments: true, identity: { grounding: { ...stats, repairedObservations: anchors.size } }, message: `身份原文定位已完成 ${index + 1}/${batches.length} 页`, documentState: 'complete' });
  }
  for (const [index, batch] of batches.entries()) await process(batch.window, batch.input, index);
  stats.repairedObservations = anchors.size;
  const entities = objects.map((object) => {
    const observations = (object.observations || [object]).map((observation) => anchors.has(observation.observationId)
      ? { ...observation, evidence: [...(observation.evidence || []), ...anchors.get(observation.observationId)], provenanceStatus: 'source-grounded' } : observation);
    return { ...object, observations, identityEvidenceStatus: observations.some((observation) => observation.evidence?.some((ref) => ref.role === 'user')) ? 'anchored' : 'pending-source' };
  });
  return { entities, stats };
}
