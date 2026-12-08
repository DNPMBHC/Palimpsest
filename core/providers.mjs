/**
 * 多模型 Provider 管理器
 * 支持 DeepSeek / OpenAI 兼容网关 / Ollama / LM Studio / OpenRouter / SiliconFlow
 * 内置：流式解析（含 reasoning_content / <think>）、工具调用增量拼接、有界指数退避重试、连通性测速、本地模型自动发现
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
  const snippet = String(bodyText || '').slice(0, 200);
  if (status === 401 || status === 403) {
    return `鉴权失败（HTTP ${status}）：请检查 API Key 是否有效或额度是否充足。${snippet ? ` 详情：${snippet}` : ''}`;
  }
  if (status === 404) {
    return `接口不存在（HTTP 404）：请检查 Base URL（${url}）是否缺少 /v1 后缀，或模型名称是否拼写正确。`;
  }
  if (status === 429) {
    return `请求触发限流（HTTP 429）：服务端繁忙或超出速率限制。${snippet ? ` 详情：${snippet}` : ''}`;
  }
  return `模型服务返回错误（HTTP ${status}）：${snippet || '未知错误'}`;
}

export class ProviderManager {
  constructor(store) {
    this.store = store;
  }

  getProvider(providerId) {
    const cfg = this.store.getConfig({ maskSecrets: false });
    return (cfg.providers || []).find((p) => p.id === providerId) || null;
  }

  resolveRoute(role = 'chat') {
    const cfg = this.store.getConfig({ maskSecrets: false });
    const route = cfg.routing?.[role] || cfg.routing?.chat;
    if (!route?.providerId) return null;
    const provider = this.getProvider(route.providerId);
    if (!provider) return null;
    const apiKey = this.store.interpolateSecrets(provider.apiKey || '');
    const model = route.model || provider.defaultModel || provider.models?.[0] || '';
    if (!provider.baseUrl || !model) return null;
    if (provider.kind !== 'ollama' && !apiKey) return null;
    return {
      provider: { ...provider, apiKey },
      model,
      enabled: route.enabled !== false,
    };
  }

  /**
   * 探测本机 Ollama (11434) 与 LM Studio (1234)
   */
  async discoverLocalProviders() {
    const found = [];

    // Ollama
    try {
      const res = await fetch('http://127.0.0.1:11434/api/tags', { signal: AbortSignal.timeout(2000) });
      if (res.ok) {
        const data = await res.json();
        const models = (data.models || []).map((m) => m.name).filter(Boolean);
        found.push({
          kind: 'ollama',
          name: 'Ollama 本机',
          baseUrl: 'http://127.0.0.1:11434/v1',
          models,
          reachable: true,
        });
      }
    } catch {
      // not running
    }

    // LM Studio
    try {
      const res = await fetch('http://127.0.0.1:1234/v1/models', { signal: AbortSignal.timeout(2000) });
      if (res.ok) {
        const data = await res.json();
        const models = (data.data || []).map((m) => m.id).filter(Boolean);
        found.push({
          kind: 'lmstudio',
          name: 'LM Studio 本机',
          baseUrl: 'http://127.0.0.1:1234/v1',
          models,
          reachable: true,
        });
      }
    } catch {
      // not running
    }

    return found;
  }

  /**
   * 一键连通性与延迟测速 + 模型列表探测
   */
  async testProvider(input) {
    const existing = input.id ? this.getProvider(input.id) : null;
    const baseUrl = normalizeBaseUrl(input.baseUrl || existing?.baseUrl || '');
    const apiKey = this.store.interpolateSecrets(input.apiKey || existing?.apiKey || '');
    const model = input.model || input.defaultModel || existing?.defaultModel || '';

    if (!baseUrl) {
      return { ok: false, latencyMs: 0, error: 'Base URL 不能为空', models: [] };
    }

    const t0 = Date.now();
    const headers = { 'Content-Type': 'application/json' };
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

    // 1) 尝试拉取 /models
    let models = [];
    try {
      const mRes = await fetch(`${baseUrl}/models`, {
        headers,
        signal: AbortSignal.timeout(8000),
      });
      if (mRes.ok) {
        const mJson = await mRes.json();
        models = (mJson.data || []).map((m) => m.id).filter(Boolean).slice(0, 60);
      }
    } catch {
      // 部分兼容网关不支持 /models，继续用极短 chat completion 验证
    }

    // 2) 极简 1-token chat completion 验证真正可用性
    const testModel = model || models[0] || 'deepseek-chat';
    try {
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
        const body = await res.text().catch(() => '');
        return { ok: false, latencyMs, models, error: diagnoseHttpError(res.status, body, baseUrl) };
      }
      return { ok: true, latencyMs, models, testedModel: testModel };
    } catch (err) {
      const latencyMs = Date.now() - t0;
      const msg =
        err.name === 'TimeoutError'
          ? '连接超时（15s）：请检查网络代理或端点地址'
          : err.cause?.code === 'ECONNREFUSED'
            ? `连接被拒绝（${baseUrl}）：本地模型服务可能未启动`
            : `网络请求失败：${err.message}`;
      return { ok: false, latencyMs, models, error: msg };
    }
  }

  /**
   * 有界指数退避重试的流式 Chat Completions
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
      throw new Error(
        role === 'dream'
          ? '未配置可用的梦境模型端点，请在「设置 → 模型端点」中配置。'
          : '未配置可用的模型端点，请先在「设置 → 模型端点」中填写 API Key 或连接本机 Ollama。'
      );
    }

    const { provider, model } = resolved;
    const baseUrl = normalizeBaseUrl(provider.baseUrl);
    const url = `${baseUrl}/chat/completions`;
    const headers = { 'Content-Type': 'application/json' };
    if (provider.apiKey) headers.Authorization = `Bearer ${provider.apiKey}`;

    const body = {
      model,
      messages,
      stream: true,
      stream_options: { include_usage: true },
    };
    if (!/reasoner|r1|o1|o3/i.test(model)) {
      body.temperature = temperature;
    }
    if (tools && tools.length > 0) {
      body.tools = tools;
      body.tool_choice = 'auto';
    }

    let lastError = null;
    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      if (signal?.aborted) throw new Error('操作已中止');
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify(body),
          signal,
        });

        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          const err = new Error(diagnoseHttpError(res.status, errText, baseUrl));
          err.status = res.status;
          if (RETRYABLE_STATUS.has(res.status) && attempt < maxRetries) {
            const delayMs = 1000 * 2 ** attempt;
            onRetry({ attempt: attempt + 1, maxRetries, delayMs, reason: `HTTP ${res.status}` });
            await sleep(delayMs, signal);
            continue;
          }
          throw err;
        }

        return await this._consumeSseStream(res, { onDelta, signal });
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

  async _consumeSseStream(res, { onDelta, signal }) {
    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let content = '';
    let reasoning = '';
    let usage = null;
    let finishReason = null;
    const toolCallsMap = new Map();

    // 支持部分模型把 <think>...</think> 内联在 content 中
    let inThinkTag = false;

    const handleContentChunk = (text) => {
      if (!text) return;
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

          if (parsed.usage) usage = parsed.usage;
          const choice = parsed.choices?.[0];
          if (!choice) continue;
          if (choice.finish_reason) finishReason = choice.finish_reason;

          const delta = choice.delta || {};
          if (typeof delta.reasoning_content === 'string' && delta.reasoning_content) {
            reasoning += delta.reasoning_content;
            onDelta({ type: 'reasoning', delta: delta.reasoning_content });
          } else if (typeof delta.reasoning === 'string' && delta.reasoning) {
            reasoning += delta.reasoning;
            onDelta({ type: 'reasoning', delta: delta.reasoning });
          }
          if (typeof delta.content === 'string' && delta.content) {
            handleContentChunk(delta.content);
          }

          if (Array.isArray(delta.tool_calls)) {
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

    return { content, reasoning, toolCalls, usage, finishReason };
  }

  /**
   * 非流式请求封装（用于梦境反思与摘要压缩）
   */
  async chatCompletionOnce({ role = 'dream', messages, tools = [], temperature = 0.3, signal }) {
    return this.chatCompletionStream({ role, messages, tools, temperature, signal });
  }

  /**
   * 可选外部 Embedding 向量生成函数；未启用时返回 null（自动回退内置中文 Bigram TF-IDF）
   */
  createEmbedder() {
    const cfg = this.store.getConfig({ maskSecrets: false });
    const emb = cfg.routing?.embedding;
    if (!emb?.enabled || !emb.providerId || !emb.model) return null;
    const provider = this.getProvider(emb.providerId);
    if (!provider || !provider.baseUrl) return null;
    const apiKey = this.store.interpolateSecrets(provider.apiKey || '');
    const url = `${normalizeBaseUrl(provider.baseUrl)}/embeddings`;

    return async (texts) => {
      const headers = { 'Content-Type': 'application/json' };
      if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({ model: emb.model, input: texts }),
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) throw new Error(`Embedding HTTP ${res.status}`);
      const json = await res.json();
      return (json.data || []).map((item) => new Float32Array(item.embedding));
    };
  }
}
