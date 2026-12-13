const RETRYABLE_CODES = new Set(['WORK_MODEL_RATE_LIMIT', 'WORK_MODEL_NETWORK', 'WORK_MODEL_SERVICE', 'WORK_MODEL_TIMEOUT', 'WORK_MODEL_ROUTE', 'WORK_MODEL_STREAM']);

const safeDetail = (value) => String(value || '')
  .replace(/\(request id:[^)]*\)/gi, '')
  .replace(/https?:\/\/[^\s"'<>]+/g, '<endpoint>')
  .replace(/\/(?:Users|Volumes|private|Applications|home)\/[^\s"'<>]+/g, '<local-path>')
  .replace(/\b(?:Bearer\s+|sk-)[\w.-]+/gi, '<credential>')
  .replace(/\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b/g, '<email>')
  .trim().slice(0, 240);

function failureNodes(failure) {
  const queue = [failure], seen = new Set(), nodes = [];
  while (queue.length && nodes.length < 24) {
    const value = queue.shift();
    if (!value || typeof value !== 'object' || seen.has(value)) continue;
    seen.add(value); nodes.push(value);
    for (const key of ['error', 'data', 'response', 'body', 'cause']) {
      const nested = value[key];
      if (nested && typeof nested === 'object') queue.push(nested);
    }
  }
  return nodes;
}

export function isWorkModelServiceError(error) {
  return error?.modelServiceError === true || RETRYABLE_CODES.has(error?.code)
    || ['WORK_MODEL_UNAVAILABLE', 'WORK_MODEL_AUTH', 'WORK_MODEL_QUOTA', 'WORK_MODEL_REQUEST', 'WORK_MODEL_STREAM'].includes(error?.code);
}

/** Keep provider failures separate from malformed output and context limits. */
export function normalizeWorkModelError(failure) {
  const original = failure instanceof Error ? failure : new Error(String(failure?.message || '模型调用失败'));
  if (String(original.code || '').startsWith('WORK_MODEL_')) {
    if (isWorkModelServiceError(original)) {
      original.modelServiceError = true;
      original.retryable = RETRYABLE_CODES.has(original.code);
    }
    return original;
  }
  const nodes = failureNodes(failure);
  const messages = nodes.map((value) => value.message || value.detail || value.statusText).filter((value) => typeof value === 'string');
  const message = [...new Set([original.message, ...messages].filter(Boolean))].join(' | ');
  const providerCode = nodes.map((value) => value.code || value.type || value.status_code).find((value) => typeof value === 'string' || typeof value === 'number') || '';
  const source = `${providerCode} ${message}`;
  if (original.name === 'AbortError' || /整理任务已取消/.test(message)) return original;
  const status = nodes.map((value) => value.status ?? value.statusCode ?? value.status_code ?? value.httpStatus)
    .map((value) => Number(value))
    .find((value) => Number.isInteger(value) && value >= 100 && value <= 599)
    || Number(source.match(/\b(400|401|403|404|408|429|5\d\d)\b/)?.[1]) || 0;
  const noAvailableChannel = /no available channel|channel[_ -]not[_ -]found|无可用渠道|没有可用通道/i.test(source);
  const explicitModelMissing = /model[_ -]not[_ -]found|unknown model|model.*does not exist|模型.*不存在|不支持所选模型/i.test(source);
  let code, hint;
  if (status === 401 || status === 403 || /invalid[_ -]api[_ -]key|authentication[_ -]error|unauthorized/i.test(source)) {
    code = 'WORK_MODEL_AUTH'; hint = '模型服务认证或权限失败。已保留分析进度，请检查模型服务设置后继续';
  } else if (/insufficient[_ -]quota|quota[_ -]exceeded|insufficient.*balance|余额不足|额度不足/i.test(source)) {
    code = 'WORK_MODEL_QUOTA'; hint = '模型服务额度不足。已保留分析进度，请补充额度或选择可用模型后继续';
  } else if (noAvailableChannel && !explicitModelMissing) {
    // Gateways commonly report a temporarily empty routing pool as HTTP 404.
    // Treat the explicit channel error as retryable regardless of HTTP status;
    // a clear model-not-found response remains a configuration error below.
    code = 'WORK_MODEL_ROUTE';
    hint = '模型服务暂时没有可用路由通道，已标记为可自动重试；分析进度已保留';
  } else if (/stream ended without finish[_ ]reason|stream ended with no finish[_ ]reason|stream closed before.*finish[_ ]reason|流式响应.*未收到.*finish[_ ]reason/i.test(source)) {
    code = 'WORK_MODEL_STREAM';
    hint = '模型响应流结束时没有提供 finish_reason 完成标记，结果未确认；请检查模型 API 地址、SSE/finish_reason 格式和中转站读取超时，已完成进度已保留';
  } else if (/maximum context length|context[_ -]length[_ -]exceeded|context window.*exceed|too many input tokens/i.test(source)) {
    const error = new Error('任务证据超出工作模型上下文预算，需要进一步分页', { cause: original });
    error.code = 'WORK_MODEL_CONTEXT'; return error;
  } else if (status === 404 || /model[_ -]not[_ -]found|unknown model|model.*does not exist/i.test(source)) {
    code = 'WORK_MODEL_UNAVAILABLE'; hint = '模型服务不支持所选模型。已保留分析进度，请选择可用模型后继续';
  } else if (status === 429 || /rate[_ -]?limit|too many requests/i.test(source)) {
    code = 'WORK_MODEL_RATE_LIMIT'; hint = '模型服务请求过于频繁，已保留分析进度，稍后可继续';
  } else if (status === 408 || /ETIMEDOUT|connection.*timed out/i.test(source)) {
    code = 'WORK_MODEL_TIMEOUT'; hint = '模型响应超时，已保留完成的分析成果，可继续重试';
  } else if (/\bTRANSPORT\b|ECONNRESET|ECONNREFUSED|ENOTFOUND|EAI_AGAIN|fetch failed|network error|connection error|connection failed|socket hang up/i.test(source)) {
    code = 'WORK_MODEL_NETWORK'; hint = '模型服务连接暂时中断，已保留分析进度，稍后可继续';
  } else if (status >= 500 || /service[_ -]unavailable|server[_ -]error|overloaded/i.test(source)) {
    code = 'WORK_MODEL_SERVICE'; hint = '模型服务暂时不可用，已保留分析进度，稍后可继续';
  } else if (status === 400) {
    code = 'WORK_MODEL_REQUEST'; hint = '模型服务拒绝了请求参数，已保留分析进度，请检查模型设置后继续';
  } else {
    return original;
  }
  const detail = safeDetail(message);
  const error = new Error(`${hint}${detail && code !== 'WORK_MODEL_UNAVAILABLE' ? `（${detail}）` : ''}`, { cause: original });
  error.code = code; error.status = status; error.modelServiceError = true;
  error.retryable = RETRYABLE_CODES.has(code);
  const headers = nodes.map((value) => value.headers).find(Boolean);
  const retryAfter = nodes.map((value) => value.retryAfter).find((value) => value !== undefined && value !== null && value !== '')
    ?? headers?.get?.('retry-after') ?? headers?.['retry-after'];
  if (retryAfter !== undefined && retryAfter !== null && retryAfter !== '') {
    const seconds = Number(retryAfter);
    error.retryAfterMs = Number.isFinite(seconds) ? Math.max(0, seconds * 1000) : Math.max(0, Date.parse(retryAfter) - Date.now());
  }
  return error;
}

function cancelled() {
  const error = new Error('整理任务已取消'); error.code = 'WORK_MODEL_CANCELLED'; return error;
}

function waitForRetry(delay, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) { reject(cancelled()); return; }
    const finish = (fn, value) => { clearTimeout(timer); signal?.removeEventListener('abort', abort); fn(value); };
    const abort = () => finish(reject, cancelled());
    const timer = setTimeout(() => finish(resolve), delay);
    signal?.addEventListener('abort', abort, { once: true });
  });
}

/** One recovery probe per import; other requests wait and retain their own inputs. */
export function createWorkModelCaller(call, { signal, onRetry = () => {}, maxAttempts = 5,
  baseDelayMs = 1000, maxDelayMs = 30000, sleep = waitForRetry, now = Date.now, random = Math.random } = {}) {
  let recovery = null, blockedError = null;
  const check = () => { if (signal?.aborted) throw cancelled(); if (blockedError) throw blockedError; };
  // A request-specific transient failure must not poison unrelated windows.
  // Once the shared model route itself has exhausted its recovery budget,
  // stop issuing duplicate requests to that unavailable route for this import.
  const block = (error, stoppedBecause = '') => {
    if (!error.retryable) {
      blockedError ||= error;
      return error;
    }
    error.retryExhausted = true;
    if (error.code === 'WORK_MODEL_ROUTE') blockedError ||= error;
    if (stoppedBecause && !/自动重试(?:已结束|已停止)/.test(error.message)) {
      error.message = `${error.message}；${stoppedBecause}，已完成成果保留，可点击“继续处理”`;
    }
    return error;
  };
  return async (options = {}) => {
    const startedAt = now(), timeout = Number(options.callTimeoutMs) || 1200000;
    const invoke = () => {
      check();
      const remaining = timeout - (now() - startedAt);
      if (remaining <= 0) throw normalizeWorkModelError(Object.assign(new Error('模型响应超时，已保留完成的分析成果，可继续重试'), { code: 'WORK_MODEL_TIMEOUT' }));
      return call({ ...options, callTimeoutMs: remaining });
    };
    const waitForSharedRecovery = async () => {
      const pending = recovery;
      if (!pending) return;
      try {
        await pending;
      } catch {
        // A failed probe belongs to its originating request. Waiting windows
        // must still try their own input; route-wide non-retryable failures
        // are propagated by check() through blockedError.
        if (signal?.aborted) throw cancelled();
        if (recovery === pending) recovery = null;
      }
    };
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      check();
      await waitForSharedRecovery();
      try { return await invoke(); }
      catch (caught) {
        const error = normalizeWorkModelError(caught);
        if (signal?.aborted) throw cancelled();
        if (!isWorkModelServiceError(error)) throw error;
        if (!error.retryable) throw block(error);
        if (attempt === maxAttempts) throw block(error, '自动重试已结束');
        if (recovery) { await waitForSharedRecovery(); continue; }
        const pending = (async () => {
          let last = error;
          for (let nextAttempt = attempt + 1; nextAttempt <= maxAttempts; nextAttempt += 1) {
            check();
            const backoff = Math.min(maxDelayMs, baseDelayMs * 2 ** (nextAttempt - 2));
            const jitteredBackoff = Math.round(backoff * (0.75 + Math.max(0, Math.min(1, random())) * 0.5));
            const delay = Math.max(jitteredBackoff, Number(last.retryAfterMs) || 0);
            if (now() - startedAt + delay >= timeout) throw block(last, '本次调用时间预算不足，自动重试已停止');
            onRetry({ attempt: nextAttempt, maxAttempts, delayMs: delay, code: last.code });
            await sleep(delay, signal);
            try { return await invoke(); }
            catch (caught) {
              if (signal?.aborted) throw cancelled();
              last = normalizeWorkModelError(caught);
              if (!isWorkModelServiceError(last)) throw last;
              if (!last.retryable) throw block(last);
            }
          }
          throw block(last, '自动重试已结束');
        })();
        recovery = pending;
        try { return await pending; }
        finally { if (recovery === pending) recovery = null; }
      }
    }
  };
}
