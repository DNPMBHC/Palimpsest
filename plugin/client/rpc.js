export async function palimpsestRpc(method, params = {}, options = {}) {
  const controller = options.signal || options.timeoutMs ? new AbortController() : null;
  const abort = () => controller?.abort();
  options.signal?.addEventListener('abort', abort, { once: true });
  if (options.signal?.aborted) abort();
  const timer = options.timeoutMs ? setTimeout(abort, options.timeoutMs) : null;
  try {
  const res = await fetch('/api/palimpsest/rpc', {
    method: 'POST',
    signal: controller?.signal,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ method, params }),
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(`请求 ${method} 失败（HTTP ${res.status}，服务返回了非 JSON 响应）`);
  }
  if (!res.ok || !json?.ok) {
    const error = new Error(json?.error || `请求 ${method} 失败（HTTP ${res.status}）`);
    error.code = json?.code || ''; throw error;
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

  const res = await fetch('/api/palimpsest/upload', {
    method: 'POST',
    headers,
    credentials: 'same-origin',
    body: file,
    signal,
  });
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
