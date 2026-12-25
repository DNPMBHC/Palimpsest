/**
 * 解析 Palimpsest 插件 API 基础路径：
 * 若宿主在 window 上注入了 basePath / endpoint 前缀则优先拼接，否则回退根路径。
 */
export function resolvePalimpsestEndpoint(suffix) {
  const cleanSuffix = String(suffix || '').startsWith('/') ? String(suffix) : `/${suffix}`;
  try {
    const rawBase =
      (typeof globalThis !== 'undefined' && (
        globalThis.__PALIMPSEST_BASE_URL__ ||
        globalThis.__DSH_BASE_PATH__ ||
        globalThis.location?.__basePath
      )) || '';
    const base = String(rawBase || '').trim().replace(/\/+$/, '');
    if (base && base !== '/') return `${base}${cleanSuffix}`;
  } catch {
    // ignore
  }
  return cleanSuffix;
}

function wrapNetworkError(err, label) {
  if (err?.name === 'AbortError') return err;
  const msg = String(err?.message || err || '');
  if (err instanceof TypeError || /failed to fetch|networkerror|load failed/i.test(msg)) {
    const wrapped = new Error(`${label}网络请求中断（${msg || 'Failed to fetch'}）。可能原因：请求耗时过长导致连接断开、宿主服务重启、代理超时或插件路径未正确挂载。`);
    wrapped.code = 'NETWORK_FETCH_FAILED';
    wrapped.cause = err;
    return wrapped;
  }
  return err;
}

export async function palimpsestRpc(method, params = {}, options = {}) {
  const controller = options.signal || options.timeoutMs ? new AbortController() : null;
  const abort = () => controller?.abort();
  options.signal?.addEventListener('abort', abort, { once: true });
  if (options.signal?.aborted) abort();
  const timer = options.timeoutMs ? setTimeout(abort, options.timeoutMs) : null;
  try {
    let res;
    try {
      res = await fetch(resolvePalimpsestEndpoint('/api/palimpsest/rpc'), {
        method: 'POST',
        signal: controller?.signal,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ method, params }),
      });
    } catch (err) {
      throw wrapNetworkError(err, `请求 ${method} 失败：`);
    }
    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      throw new Error(`请求 ${method} 失败（HTTP ${res.status}，服务返回了非 JSON 响应）`);
    }
    if (!res.ok || !json?.ok) {
      const error = new Error(json?.error || `请求 ${method} 失败（HTTP ${res.status}）`);
      error.code = json?.code || '';
      throw error;
    }
    return json.result;
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener('abort', abort);
  }
}

export { palimpsestRpc as requestRpc };

export async function palimpsestUpload(file, { bodyId = '', signal } = {}) {
  const headers = {
    'Content-Type': 'application/octet-stream',
    'X-Palimpsest-Filename': encodeURIComponent(file.name || 'export.zip'),
  };
  if (bodyId) headers['X-Palimpsest-Body-Id'] = bodyId;

  let res;
  try {
    res = await fetch(resolvePalimpsestEndpoint('/api/palimpsest/upload'), {
      method: 'POST',
      headers,
      credentials: 'same-origin',
      body: file,
      signal,
    });
  } catch (err) {
    throw wrapNetworkError(err, '上传文件失败：');
  }
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(`上传文件失败（HTTP ${res.status}，服务返回了非 JSON 响应）`);
  }
  if (!res.ok || !json?.ok) {
    throw new Error(json?.error || `上传文件失败（HTTP ${res.status}）`);
  }
  return json.result;
}

export async function palimpsestUploadBackup(file, { signal } = {}) {
  const headers = {
    'Content-Type': 'application/octet-stream',
    'X-Palimpsest-Filename': encodeURIComponent(file.name || 'backup.palimpsest.zip'),
  };
  let res;
  try {
    res = await fetch(resolvePalimpsestEndpoint('/api/palimpsest/backup/upload'), {
      method: 'POST',
      headers,
      credentials: 'same-origin',
      body: file,
      signal,
    });
  } catch (err) {
    throw wrapNetworkError(err, '上传备份包失败：');
  }
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(`上传备份包失败（HTTP ${res.status}，服务返回了非 JSON 响应）`);
  }
  if (!res.ok || !json?.ok) {
    throw new Error(json?.error || `上传备份包失败（HTTP ${res.status}）`);
  }
  return json.result;
}
