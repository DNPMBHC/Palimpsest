import { isWorkModelServiceError } from './work-model-errors.mjs';
import { hashValue } from './import-store.mjs';

const primaryCharacters = (window) => (window.messages || []).filter((message) => message.ownership !== 'context')
  .reduce((count, message) => count + message.text.length, 0);

export function splitImportWindow(window) {
  const primary = (window.messages || []).filter((message) => message.ownership !== 'context');
  const midpoint = primaryCharacters(window) / 2;
  if (midpoint < 1) return [];
  const left = [], right = []; let used = 0;
  for (const message of primary) {
    if (used >= midpoint) right.push(message);
    else if (used + message.text.length <= midpoint) left.push(message);
    else {
      let cut = Math.max(1, Math.floor(midpoint - used));
      if (/[\uD800-\uDBFF]/.test(message.text[cut - 1])) cut -= 1;
      if (cut) left.push({ ...message, rangeEnd: message.rangeStart + cut, text: message.text.slice(0, cut) });
      if (cut < message.text.length) right.push({ ...message, rangeStart: message.rangeStart + cut, text: message.text.slice(cut) });
    }
    used += message.text.length;
  }
  return [left, right].filter((messages) => messages.some((message) => message.text)).map((messages, index) => {
    const text = messages.map((message) => `[${message.messageId} ${message.rangeStart}:${message.rangeEnd} 主分析 | ${message.timestamp || '未知时间'} | ${message.role}]\n${message.text}`).join('\n\n---\n\n');
    const inputHash = hashValue(messages);
    return { ...window, messages, text, chars: text.length, inputHash, windowId: `window-${inputHash.slice(0, 24)}`, parentWindowId: window.windowId,
      primaryRanges: messages.map((message) => ({ messageId: message.messageId, start: message.rangeStart, end: message.rangeEnd })), splitIndex: index };
  });
}

/** One root has a finite retry budget; failed children propagate without retrying their parents. */
export function createImportWindowExtractor({ store, runId, config, callModel, normalize, checkpoint = async () => {},
  onProgress = () => {}, reviewWindow, onExtracted, signal, now = Date.now, maxRequests = 24, maxDepth = 4, maxDurationMs = 600000, callTimeoutMs = 300000 }) {
  return async (root) => {
    const startedAt = now();
    let waitingMs = 0;
    const wait = async () => { const start = now(); await checkpoint(); waitingMs += now() - start; };
    const elapsed = () => now() - startedAt - waitingMs;
    const completed = new Set();
    const detail = { rootWindowId: root.windowId, segmentIndex: root.segmentIndex, totalSegments: root.totalSegments,
      requests: 0, maxRequests, splitCount: 0, completedChars: 0, totalChars: primaryCharacters(root) };
    const emit = (window, splitPath, state, message = '', extra = {}) => onProgress({ stage: 'extracting',
      sourceDocuments: [{ ...window, splitPath }], documentState: state, extraction: { ...detail, splitPath, ...extra }, ...(message ? { message } : {}) });
    const check = () => {
      if (signal?.aborted) throw new Error('整理任务已取消');
      if (detail.requests >= maxRequests || elapsed() >= maxDurationMs) {
        const error = new Error('当前主窗口已达到自动重试上限，已保留完成的子窗口；请检查模型输出或切换模型后继续');
        error.code = 'IMPORT_EXTRACT_LIMIT'; throw error;
      }
    };
    const extract = async (window, depth = 0, splitPath = '') => {
      await wait();
      const taskId = store.taskId('extract', window, config);
      try {
        const result = await store.task(runId, 'extract', window, config, async () => {
          let lastError;
          for (let attempt = 0; attempt < 3; attempt += 1) {
            await wait(); check(); detail.requests += 1;
            emit(window, splitPath, 'reading', `正在分析主窗口 ${root.segmentIndex || 1}/${root.totalSegments || 1}${splitPath ? ` · 子窗口 ${splitPath}` : ''}（第 ${attempt + 1}/3 次请求）…`, { attempt: attempt + 1 });
            let splitReason = '';
            try {
              const card = await callModel(window, { callTimeoutMs: Math.max(1, Math.min(callTimeoutMs, maxDurationMs - elapsed())),
                onActivity: (activity) => onProgress({ stage: 'extracting', sourceDocuments: [{ ...window, splitPath }], documentState: 'reading', activity,
                  extraction: { ...detail, splitPath, attempt: attempt + 1 } }) });
              if (!normalize(card, window)) throw new Error('分段 JSON 结构无效');
              return { parts: [{ seg: window, card }] };
            } catch (error) {
              if (signal?.aborted) throw new Error('整理任务已取消');
              if (isWorkModelServiceError(error)) throw error;
              lastError = error;
              if (error.code === 'WORK_MODEL_TRUNCATED') splitReason = '模型输出截断';
              else if (error.code === 'WORK_MODEL_CONTEXT') splitReason = '模型上下文不足';
              else if (attempt === 2 && /JSON/.test(error.message || '')) splitReason = '模型未返回有效 JSON';
            }
            if (splitReason) {
              if (depth >= maxDepth || primaryCharacters(window) <= 1200) {
                const error = new Error(`${splitReason}，当前子窗口已足够小，停止自动拆分；已保留成果，请检查模型输出或切换模型后继续`);
                error.code = 'IMPORT_EXTRACT_LIMIT'; throw error;
              }
              const children = splitImportWindow(window);
              if (children.length !== 2 || children.some((child) => primaryCharacters(child) >= primaryCharacters(window))) throw lastError;
              detail.splitCount += 1;
              store.setTask(taskId, runId, 'extract', window, 'waiting');
              emit(window, splitPath, 'waiting', `${splitReason}，正在拆分当前主窗口并处理子窗口…`, { reason: splitReason });
              const parts = [];
              for (let i = 0; i < children.length; i += 1) {
                store.saveWindow(children[i]);
                parts.push(...(await extract(children[i], depth + 1, [splitPath, i + 1].filter(Boolean).join('.'))).parts);
              }
              return { parts };
            }
          }
          throw lastError;
        });
        for (const part of result.parts) {
          if (!completed.has(part.seg.windowId)) {
            completed.add(part.seg.windowId); detail.completedChars += primaryCharacters(part.seg);
          }
        }
        emit(window, splitPath, 'complete');
        return result;
      } catch (error) { emit(window, splitPath, 'failed'); throw error; }
    };
    const result = await extract(root);
    if (onExtracted) await onExtracted(result, root);
    if (!reviewWindow) return result;
    const parts = [];
    for (const part of result.parts) {
      await wait();
      const reviewed = await reviewWindow(part);
      parts.push({ ...part, reviewed });
    }
    return { ...result, parts };
  };
}
