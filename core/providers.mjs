/**
 * 通用三协议 LLM 引擎（第一性原理：无任何厂商预设，三大主流协议覆盖全部云端与本地模型）
 * 1. openai     — OpenAI Chat Completions 兼容协议（覆盖 OpenAI / DeepSeek / Ollama / LM Studio / vLLM / 任意中转）
 * 2. anthropic  — Anthropic Messages API（/v1/messages，原生支持 thinking / tool_use / cache_control 断点）
 * 3. gemini     — Google Gemini 原生协议（/v1beta/models/{model}:streamGenerateContent）
 *
 * 内置：有界指数退避重试、缓存命中率统计（cacheReadTokens / cacheWriteTokens）、TTFT 与 decode tok/s 遥测
 */

const RETRYABLE_STATUS = new Set([408, 429, 500, 502, 503, 504]);

function normalizeBaseUrl(url = '') {
  return String(url || '').trim().replace(/\/+$/, '');
}

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    if (signal) {
      signal.addEventListener(
        'abort',
        () => {
          clearTimeout(t);
          reject(new Error('操作已中止'));
        },
        { once: true }
      );
    }
  });
}

function diagnoseHttpError(status, bodyText, url) {
  const snippet = String(bodyText || '').slice(0, 220);
  if (status === 401 || status === 403) {
    return `鉴权失败（HTTP ${status}）：请检查 API Key 是否有效。${snippet ? ` 详情：${snippet}` : ''}`;
  }
  if (status === 404) {
    return `接口不存在（HTTP 404）：请检查 API 地址（${url}）与模型名称是否正确。`;
  }
  if (status === 429) {
    return `触发限流（HTTP 429）：服务端繁忙或超出速率限制。${snippet ? ` 详情：${snippet}` : ''}`;
  }
  return `模型服务返回错误（HTTP ${status}）：${snippet || '未知错误'}`;
}

function normalizeUsage(raw = {}, protocol = 'openai') {
  if (protocol === 'anthropic') {
    const uncached = Number(raw.input_tokens || 0);
    const cacheRead = Number(raw.cache_read_input_tokens || 0);
    const cacheWrite = Number(raw.cache_creation_input_tokens || 0);
    const output = Number(raw.output_tokens || 0);
    const billedInput = uncached + cacheRead + cacheWrite;
    return {
      inputTokens: billedInput,
      uncachedInputTokens: uncached,
      cacheReadTokens: cacheRead,
      cacheWriteTokens: cacheWrite,
      outputTokens: output,
      totalTokens: billedInput + output,
    };
  }
  if (protocol === 'gemini') {
    const totalIn = Number(raw.promptTokenCount || 0);
    const cacheRead = Number(raw.cachedContentTokenCount || 0);
    const output = Number(raw.candidatesTokenCount || 0);
    return {
      inputTokens: totalIn,
      uncachedInputTokens: Math.max(0, totalIn - cacheRead),
      cacheReadTokens: cacheRead,
      cacheWriteTokens: 0,
      outputTokens: output,
      totalTokens: Number(raw.totalTokenCount || totalIn + output),
    };
  }
  // OpenAI / DeepSeek / 兼容端点
  const totalIn = Number(raw.prompt_tokens || 0);
  const cacheRead = Number(
    raw.prompt_cache_hit_tokens ?? raw.prompt_tokens_details?.cached_tokens ?? 0
  );
  const output = Number(raw.completion_tokens || 0);
  return {
    inputTokens: totalIn,
    uncachedInputTokens: Math.max(0, totalIn - cacheRead),
    cacheReadTokens: cacheRead,
    cacheWriteTokens: 0,
    outputTokens: output,
    totalTokens: Number(raw.total_tokens || totalIn + output),
  };
}

export class ProviderManager {
  constructor(store) {
    this.store = store;
  }

  /**
   * 解析当前角色（chat / dream / embedding）对应的端点配置
   * 梦境模式未开启独立覆盖时，默认直接复用主对话模型
   */
  resolveRoute(role = 'chat') {
    const cfg = this.store.getConfig({ maskSecrets: false });
    let ep = cfg.api;

    if (role === 'dream' && cfg.advanced?.dreamOverride?.enabled) {
      ep = cfg.advanced.dreamOverride;
    } else if (role === 'embedding') {
      if (!cfg.advanced?.embedding?.enabled) return null;
      ep = cfg.advanced.embedding;
    }

    if (!ep) return null;
    const protocol = ['openai', 'anthropic', 'gemini'].includes(ep.protocol) ? ep.protocol : 'openai';
    const baseUrl = normalizeBaseUrl(ep.baseUrl || '');
    const apiKey = this.store.interpolateSecrets(ep.apiKey || '');
    const model = String(ep.model || '').trim();

    if (!baseUrl || !model) return null;
    return { protocol, baseUrl, apiKey, model };
  }

  /**
   * 通用三协议连通性与延迟测速 + 可用模型拉取
   */
  async testConnection(input = {}) {
    const cfg = this.store.getConfig({ maskSecrets: false });
    const fallbackEp = input.role === 'dream' ? cfg.advanced?.dreamOverride : input.role === 'embedding' ? cfg.advanced?.embedding : cfg.api;

    const protocol = ['openai', 'anthropic', 'gemini'].includes(input.protocol || fallbackEp?.protocol)
      ? input.protocol || fallbackEp?.protocol
      : 'openai';
    const baseUrl = normalizeBaseUrl(input.baseUrl || fallbackEp?.baseUrl || '');
    const rawKey = typeof input.apiKey === 'string' && input.apiKey.trim() ? input.apiKey.trim() : fallbackEp?.apiKey || '';
    const apiKey = this.store.interpolateSecrets(rawKey);
    const model = String(input.model || fallbackEp?.model || '').trim();

    if (!baseUrl) {
      return { ok: false, latencyMs: 0, models: [], error: '请填写 API 地址（Base URL）' };
    }

    const t0 = Date.now();
    let models = [];

    try {
      if (protocol === 'openai') {
        const headers = { 'Content-Type': 'application/json' };
        if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

        try {
          const mRes = await fetch(`${baseUrl}/models`, { headers, signal: AbortSignal.timeout(8000) });
          if (mRes.ok) {
            const mJson = await mRes.json();
            models = (mJson.data || []).map((m) => m.id).filter(Boolean).slice(0, 80);
          }
        } catch {
          // ignore /models failure on gateways that omit it
        }

        const testModel = model || models[0];
        if (!testModel) {
          return {
            ok: models.length > 0,
            latencyMs: Date.now() - t0,
            models,
            error: models.length > 0 ? null : '请填写模型名称后再测试连接',
          };
        }

        const res = await fetch(`${baseUrl}/chat/completions`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            model: testModel,
            messages: [{ role: 'user', content: 'ping' }],
            max_tokens: 4,
            stream: false,
          }),
          signal: AbortSignal.timeout(15000),
        });
        const latencyMs = Date.now() - t0;
        if (!res.ok) {
          return { ok: false, latencyMs, models, error: diagnoseHttpError(res.status, await res.text().catch(() => ''), baseUrl) };
        }
        return { ok: true, latencyMs, models, testedModel: testModel };
      }

      if (protocol === 'anthropic') {
        const headers = {
          'Content-Type': 'application/json',
          'anthropic-version': '2023-06-01',
        };
        if (apiKey) headers['x-api-key'] = apiKey;

        const apiRoot = baseUrl.endsWith('/v1') ? baseUrl : `${baseUrl}/v1`;
        try {
          const mRes = await fetch(`${apiRoot}/models`, { headers, signal: AbortSignal.timeout(8000) });
          if (mRes.ok) {
            const mJson = await mRes.json();
            models = (mJson.data || []).map((m) => m.id).filter(Boolean).slice(0, 80);
          }
        } catch {
          // ignore
        }

        const testModel = model || models[0];
        if (!testModel) {
          return { ok: false, latencyMs: Date.now() - t0, models, error: '请填写 Anthropic 模型名称（如 claude-sonnet-4-5）' };
        }

        const res = await fetch(`${apiRoot}/messages`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            model: testModel,
            max_tokens: 8,
            messages: [{ role: 'user', content: 'ping' }],
          }),
          signal: AbortSignal.timeout(15000),
        });
        const latencyMs = Date.now() - t0;
        if (!res.ok) {
          return { ok: false, latencyMs, models, error: diagnoseHttpError(res.status, await res.text().catch(() => ''), apiRoot) };
        }
        return { ok: true, latencyMs, models, testedModel: testModel };
      }

      if (protocol === 'gemini') {
        const apiRoot = baseUrl.includes('/v1') ? baseUrl : `${baseUrl}/v1beta`;
        const qs = apiKey ? `?key=${encodeURIComponent(apiKey)}` : '';
        try {
          const mRes = await fetch(`${apiRoot}/models${qs}`, { signal: AbortSignal.timeout(8000) });
          if (mRes.ok) {
            const mJson = await mRes.json();
            models = (mJson.models || [])
              .map((m) => String(m.name || '').replace(/^models\//, ''))
              .filter(Boolean)
              .slice(0, 80);
          }
        } catch {
          // ignore
        }

        const testModel = model || models[0];
        if (!testModel) {
          return { ok: false, latencyMs: Date.now() - t0, models, error: '请填写 Gemini 模型名称（如 gemini-2.5-flash）' };
        }

        const res = await fetch(`${apiRoot}/models/${encodeURIComponent(testModel)}:generateContent${qs}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: 'ping' }] }],
            generationConfig: { maxOutputTokens: 8 },
          }),
          signal: AbortSignal.timeout(15000),
        });
        const latencyMs = Date.now() - t0;
        if (!res.ok) {
          return { ok: false, latencyMs, models, error: diagnoseHttpError(res.status, await res.text().catch(() => ''), apiRoot) };
        }
        return { ok: true, latencyMs, models, testedModel: testModel };
      }

      return { ok: false, latencyMs: 0, models: [], error: `不支持的协议: ${protocol}` };
    } catch (err) {
      const latencyMs = Date.now() - t0;
      const msg =
        err.name === 'TimeoutError'
          ? '连接超时（15s）：请检查网络或代理设置'
          : err.cause?.code === 'ECONNREFUSED'
            ? `连接被拒绝（${baseUrl}）：目标服务未启动或地址不可达`
            : `网络请求失败：${err.message}`;
      return { ok: false, latencyMs, models, error: msg };
    }
  }

  /**
   * 统一流式调用入口（自动分派至 OpenAI / Anthropic / Gemini + 有界指数退避重试 + 性能遥测）
   */
  async chatCompletionStream({
    role = 'chat',
    messages,
    tools = [],
    temperature = 0.7,
    signal,
    onDelta = () => {},
    onRetry = () => {},
    maxRetries = 3,
  }) {
    const resolved = this.resolveRoute(role);
    if (!resolved) {
      throw new Error('尚未配置模型接口，请先在「设置」中选择协议并填写 API 地址与模型名称。');
    }

    const { protocol, baseUrl, apiKey, model } = resolved;
    let lastError = null;

    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      if (signal?.aborted) throw new Error('操作已中止');
      const startTime = Date.now();
      try {
        let result;
        if (protocol === 'anthropic') {
          result = await this._streamAnthropic({ baseUrl, apiKey, model, messages, tools, temperature, signal, onDelta, startTime });
        } else if (protocol === 'gemini') {
          result = await this._streamGemini({ baseUrl, apiKey, model, messages, tools, temperature, signal, onDelta, startTime });
        } else {
          result = await this._streamOpenAi({ baseUrl, apiKey, model, messages, tools, temperature, signal, onDelta, startTime });
        }
        return result;
      } catch (err) {
        if (signal?.aborted || err.name === 'AbortError' || err.message === '操作已中止') {
          throw new Error('操作已中止');
        }
        lastError = err;
        const retryable = !err.status || RETRYABLE_STATUS.has(err.status);
        if (retryable && attempt < maxRetries) {
          const delayMs = 1000 * 2 ** attempt;
          onRetry({ attempt: attempt + 1, maxRetries, delayMs, reason: err.message });
          await sleep(delayMs, signal);
          continue;
        }
        throw err;
      }
    }
    throw lastError || new Error('模型调用失败');
  }

  // ===== 协议 1：OpenAI Chat Completions 兼容协议 =====
  async _streamOpenAi({ baseUrl, apiKey, model, messages, tools, temperature, signal, onDelta, startTime }) {
    const url = `${baseUrl}/chat/completions`;
    const headers = { 'Content-Type': 'application/json' };
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

    const body = {
      model,
      messages,
      stream: true,
      stream_options: { include_usage: true },
    };
    if (!/reasoner|r1|o1|o3/i.test(model)) body.temperature = temperature;
    if (tools && tools.length > 0) {
      body.tools = tools;
      body.tool_choice = 'auto';
    }

    const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal });
    if (!res.ok) {
      const err = new Error(diagnoseHttpError(res.status, await res.text().catch(() => ''), baseUrl));
      err.status = res.status;
      throw err;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let content = '';
    let reasoning = '';
    let rawUsage = null;
    let finishReason = null;
    let firstTokenAt = null;
    let inThinkTag = false;
    const toolCallsMap = new Map();

    const markFirst = () => {
      if (firstTokenAt === null) firstTokenAt = Date.now();
    };

    const handleContentChunk = (text) => {
      if (!text) return;
      markFirst();
      let rest = text;
      while (rest.length > 0) {
        if (!inThinkTag) {
          const idx = rest.indexOf('<think>');
          if (idx >= 0) {
            const before = rest.slice(0, idx);
            if (before) {
              content += before;
              onDelta({ type: 'content', delta: before });
            }
            inThinkTag = true;
            rest = rest.slice(idx + 7);
          } else {
            content += rest;
            onDelta({ type: 'content', delta: rest });
            break;
          }
        } else {
          const idx = rest.indexOf('</think>');
          if (idx >= 0) {
            const thinkPart = rest.slice(0, idx);
            if (thinkPart) {
              reasoning += thinkPart;
              onDelta({ type: 'reasoning', delta: thinkPart });
            }
            inThinkTag = false;
            rest = rest.slice(idx + 8);
          } else {
            reasoning += rest;
            onDelta({ type: 'reasoning', delta: rest });
            break;
          }
        }
      }
    };

    try {
      while (true) {
        if (signal?.aborted) throw new Error('操作已中止');
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;
          let parsed;
          try {
            parsed = JSON.parse(payload);
          } catch {
            continue;
          }
          if (parsed.usage) rawUsage = parsed.usage;
          const choice = parsed.choices?.[0];
          if (!choice) continue;
          if (choice.finish_reason) finishReason = choice.finish_reason;
          const delta = choice.delta || {};
          if (typeof delta.reasoning_content === 'string' && delta.reasoning_content) {
            markFirst();
            reasoning += delta.reasoning_content;
            onDelta({ type: 'reasoning', delta: delta.reasoning_content });
          } else if (typeof delta.reasoning === 'string' && delta.reasoning) {
            markFirst();
            reasoning += delta.reasoning;
            onDelta({ type: 'reasoning', delta: delta.reasoning });
          }
          if (typeof delta.content === 'string' && delta.content) {
            handleContentChunk(delta.content);
          }
          if (Array.isArray(delta.tool_calls)) {
            markFirst();
            for (const tc of delta.tool_calls) {
              const idx = tc.index ?? 0;
              if (!toolCallsMap.has(idx)) {
                toolCallsMap.set(idx, {
                  id: tc.id || `call_${idx}_${Date.now()}`,
                  type: 'function',
                  function: { name: '', arguments: '' },
                });
              }
              const slot = toolCallsMap.get(idx);
              if (tc.id) slot.id = tc.id;
              if (tc.function?.name) slot.function.name += tc.function.name;
              if (tc.function?.arguments) slot.function.arguments += tc.function.arguments;
            }
          }
        }
      }
    } finally {
      try {
        reader.releaseLock();
      } catch {
        // ignore
      }
    }

    const toolCalls = [...toolCallsMap.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([, v]) => v)
      .filter((tc) => tc.function.name);

    return this._finalizeResponse({ content, reasoning, toolCalls, rawUsage, protocol: 'openai', finishReason, startTime, firstTokenAt });
  }

  // ===== 协议 2：Anthropic Messages API（自动注入 cache_control 断点） =====
  async _streamAnthropic({ baseUrl, apiKey, model, messages, tools, temperature, signal, onDelta, startTime }) {
    const apiRoot = baseUrl.endsWith('/v1') ? baseUrl : `${baseUrl}/v1`;
    const headers = {
      'Content-Type': 'application/json',
      'anthropic-version': '2023-06-01',
    };
    if (apiKey) headers['x-api-key'] = apiKey;

    // 拆分 system 块与对话消息，并在冻结 system 块及最后一条历史消息上加 ephemeral 缓存断点
    const systemBlocks = [];
    const anthMessages = [];

    for (const m of messages) {
      if (m.role === 'system') {
        const text = String(m.content || '').trim();
        if (text) systemBlocks.push({ type: 'text', text });
        continue;
      }
      if (m.role === 'tool') {
        const block = {
          type: 'tool_result',
          tool_use_id: m.tool_call_id || 'tool_call',
          content: String(m.content || ''),
        };
        const last = anthMessages[anthMessages.length - 1];
        if (last && last.role === 'user' && Array.isArray(last.content) && last.content[0]?.type === 'tool_result') {
          last.content.push(block);
        } else {
          anthMessages.push({ role: 'user', content: [block] });
        }
        continue;
      }
      if (m.role === 'assistant') {
        const blocks = [];
        if (m.content) blocks.push({ type: 'text', text: String(m.content) });
        if (Array.isArray(m.tool_calls)) {
          for (const tc of m.tool_calls) {
            let inputObj = {};
            try {
              inputObj = JSON.parse(tc.function?.arguments || '{}');
            } catch {
              inputObj = {};
            }
            blocks.push({
              type: 'tool_use',
              id: tc.id,
              name: tc.function?.name,
              input: inputObj,
            });
          }
        }
        if (blocks.length > 0) anthMessages.push({ role: 'assistant', content: blocks });
        continue;
      }
      anthMessages.push({ role: 'user', content: [{ type: 'text', text: String(m.content || '') }] });
    }

    // 在冻结 system 首块加上 Anthropic Prompt Cache 断点
    if (systemBlocks.length > 0) {
      systemBlocks[0].cache_control = { type: 'ephemeral' };
    }
    // 在倒数第二条稳定历史消息上加断点，确保历史前缀缓存命中
    if (anthMessages.length >= 2) {
      const target = anthMessages[anthMessages.length - 2];
      if (Array.isArray(target.content) && target.content.length > 0) {
        target.content[target.content.length - 1].cache_control = { type: 'ephemeral' };
      }
    }

    const anthTools = (tools || []).map((t) => ({
      name: t.function.name,
      description: t.function.description || '',
      input_schema: t.function.parameters || { type: 'object', properties: {} },
    }));
    if (anthTools.length > 0) {
      anthTools[anthTools.length - 1].cache_control = { type: 'ephemeral' };
    }

    const body = {
      model,
      max_tokens: 8192,
      stream: true,
      temperature,
      messages: anthMessages,
    };
    if (systemBlocks.length > 0) body.system = systemBlocks;
    if (anthTools.length > 0) body.tools = anthTools;

    const res = await fetch(`${apiRoot}/messages`, { method: 'POST', headers, body: JSON.stringify(body), signal });
    if (!res.ok) {
      const err = new Error(diagnoseHttpError(res.status, await res.text().catch(() => ''), apiRoot));
      err.status = res.status;
      throw err;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let content = '';
    let reasoning = '';
    let finishReason = null;
    let firstTokenAt = null;
    const rawUsage = { input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };
    const blockState = new Map();

    const markFirst = () => {
      if (firstTokenAt === null) firstTokenAt = Date.now();
    };

    try {
      while (true) {
        if (signal?.aborted) throw new Error('操作已中止');
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (!payload) continue;
          let ev;
          try {
            ev = JSON.parse(payload);
          } catch {
            continue;
          }

          if (ev.type === 'message_start' && ev.message?.usage) {
            Object.assign(rawUsage, ev.message.usage);
          } else if (ev.type === 'content_block_start') {
            const idx = ev.index ?? 0;
            const b = ev.content_block || {};
            if (b.type === 'tool_use') {
              markFirst();
              blockState.set(idx, {
                type: 'tool_use',
                id: b.id || `toolu_${idx}`,
                name: b.name || '',
                arguments: '',
              });
            } else {
              blockState.set(idx, { type: b.type || 'text' });
            }
          } else if (ev.type === 'content_block_delta') {
            const idx = ev.index ?? 0;
            const d = ev.delta || {};
            if (d.type === 'text_delta' && d.text) {
              markFirst();
              content += d.text;
              onDelta({ type: 'content', delta: d.text });
            } else if (d.type === 'thinking_delta' && d.thinking) {
              markFirst();
              reasoning += d.thinking;
              onDelta({ type: 'reasoning', delta: d.thinking });
            } else if (d.type === 'input_json_delta' && typeof d.partial_json === 'string') {
              const slot = blockState.get(idx);
              if (slot && slot.type === 'tool_use') slot.arguments += d.partial_json;
            }
          } else if (ev.type === 'message_delta') {
            if (ev.delta?.stop_reason) finishReason = ev.delta.stop_reason;
            if (ev.usage) Object.assign(rawUsage, ev.usage);
          }
        }
      }
    } finally {
      try {
        reader.releaseLock();
      } catch {
        // ignore
      }
    }

    const toolCalls = [...blockState.values()]
      .filter((b) => b.type === 'tool_use' && b.name)
      .map((b) => ({
        id: b.id,
        type: 'function',
        function: { name: b.name, arguments: b.arguments || '{}' },
      }));

    return this._finalizeResponse({ content, reasoning, toolCalls, rawUsage, protocol: 'anthropic', finishReason, startTime, firstTokenAt });
  }

  // ===== 协议 3：Google Gemini 原生协议 =====
  async _streamGemini({ baseUrl, apiKey, model, messages, tools, temperature, signal, onDelta, startTime }) {
    const apiRoot = baseUrl.includes('/v1') ? baseUrl : `${baseUrl}/v1beta`;
    const qs = apiKey ? `?alt=sse&key=${encodeURIComponent(apiKey)}` : '?alt=sse';
    const url = `${apiRoot}/models/${encodeURIComponent(model)}:streamGenerateContent${qs}`;

    const systemParts = [];
    const contents = [];
    const toolNameByCallId = new Map();

    for (const m of messages) {
      if (m.role === 'system') {
        if (m.content) systemParts.push({ text: String(m.content) });
        continue;
      }
      if (m.role === 'assistant') {
        const parts = [];
        if (m.content) parts.push({ text: String(m.content) });
        if (Array.isArray(m.tool_calls)) {
          for (const tc of m.tool_calls) {
            let argsObj = {};
            try {
              argsObj = JSON.parse(tc.function?.arguments || '{}');
            } catch {
              argsObj = {};
            }
            toolNameByCallId.set(tc.id, tc.function?.name);
            parts.push({ functionCall: { name: tc.function?.name, args: argsObj } });
          }
        }
        if (parts.length) contents.push({ role: 'model', parts });
        continue;
      }
      if (m.role === 'tool') {
        const fnName = toolNameByCallId.get(m.tool_call_id) || 'tool';
        contents.push({
          role: 'user',
          parts: [{ functionResponse: { name: fnName, response: { output: String(m.content || '') } } }],
        });
        continue;
      }
      contents.push({ role: 'user', parts: [{ text: String(m.content || '') }] });
    }

    const body = {
      contents,
      generationConfig: { temperature },
    };
    if (systemParts.length > 0) body.systemInstruction = { parts: systemParts };
    if (tools && tools.length > 0) {
      body.tools = [
        {
          functionDeclarations: tools.map((t) => ({
            name: t.function.name,
            description: t.function.description || '',
            parameters: t.function.parameters || { type: 'object', properties: {} },
          })),
        },
      ];
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
    if (!res.ok) {
      const err = new Error(diagnoseHttpError(res.status, await res.text().catch(() => ''), apiRoot));
      err.status = res.status;
      throw err;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let content = '';
    let reasoning = '';
    let rawUsage = null;
    let finishReason = null;
    let firstTokenAt = null;
    const toolCalls = [];

    const markFirst = () => {
      if (firstTokenAt === null) firstTokenAt = Date.now();
    };

    try {
      while (true) {
        if (signal?.aborted) throw new Error('操作已中止');
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (!payload) continue;
          let ev;
          try {
            ev = JSON.parse(payload);
          } catch {
            continue;
          }
          if (ev.usageMetadata) rawUsage = ev.usageMetadata;
          const cand = ev.candidates?.[0];
          if (!cand) continue;
          if (cand.finishReason) finishReason = cand.finishReason;
          for (const part of cand.content?.parts || []) {
            if (part.thought && part.text) {
              markFirst();
              reasoning += part.text;
              onDelta({ type: 'reasoning', delta: part.text });
            } else if (part.text) {
              markFirst();
              content += part.text;
              onDelta({ type: 'content', delta: part.text });
            } else if (part.functionCall) {
              markFirst();
              toolCalls.push({
                id: `gem_call_${toolCalls.length}_${Date.now()}`,
                type: 'function',
                function: {
                  name: part.functionCall.name,
                  arguments: JSON.stringify(part.functionCall.args || {}),
                },
              });
            }
          }
        }
      }
    } finally {
      try {
        reader.releaseLock();
      } catch {
        // ignore
      }
    }

    return this._finalizeResponse({ content, reasoning, toolCalls, rawUsage, protocol: 'gemini', finishReason, startTime, firstTokenAt });
  }

  _finalizeResponse({ content, reasoning, toolCalls, rawUsage, protocol, finishReason, startTime, firstTokenAt }) {
    const endTime = Date.now();
    const totalMs = Math.max(1, endTime - startTime);
    const ttftMs = firstTokenAt !== null ? Math.max(1, firstTokenAt - startTime) : totalMs;
    const decodeMs = firstTokenAt !== null ? Math.max(1, endTime - firstTokenAt) : totalMs;
    const usage = normalizeUsage(rawUsage || {}, protocol);
    const tokensPerSec = usage.outputTokens > 0 ? Number(((usage.outputTokens * 1000) / decodeMs).toFixed(1)) : 0;

    return {
      content,
      reasoning,
      toolCalls,
      usage,
      finishReason,
      metrics: {
        protocol,
        ttftMs,
        decodeMs,
        totalMs,
        tokensPerSec,
        cacheHitPercent: usage.inputTokens > 0 ? Math.round((usage.cacheReadTokens / usage.inputTokens) * 100) : null,
      },
    };
  }

  async chatCompletionOnce({ role = 'dream', messages, tools = [], temperature = 0.3, signal }) {
    return this.chatCompletionStream({ role, messages, tools, temperature, signal });
  }

  /**
   * 高级选项：外部稠密 Embedding（未开启时自动回退内置零依赖中文 Bigram TF-IDF）
   */
  createEmbedder() {
    const route = this.resolveRoute('embedding');
    if (!route) return null;
    const { baseUrl, apiKey, model } = route;
    const url = `${baseUrl}/embeddings`;

    return async (texts) => {
      const headers = { 'Content-Type': 'application/json' };
      if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({ model, input: texts }),
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) throw new Error(`Embedding HTTP ${res.status}`);
      const json = await res.json();
      return (json.data || []).map((item) => new Float32Array(item.embedding));
    };
  }
}
