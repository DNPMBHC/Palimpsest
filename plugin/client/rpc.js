let boundConnection = null;

/**
 * 绑定 DeepSeek Harness 客户端的 ctx.connection 服务。
 * 绑定后所有 RPC 自动走 carrier-neutral 通道（同时兼容 Electron Desktop IPC 与 Web HTTP）。
 */
export function bindConnection(connection) {
  boundConnection = connection || null;
  return () => {
    if (boundConnection === connection) boundConnection = null;
  };
}

export async function palimpsestRpc(method, params = {}) {
  if (boundConnection?.rpc && typeof boundConnection.rpc.call === 'function') {
    const out = await boundConnection.rpc.call('/api', 'palimpsest/invoke', { method, params });
    if (!out?.ok) {
      throw new Error(out?.error?.message || `请求 ${method} 失败`);
    }
    return out.value;
  }

  const res = await fetch('/api/palimpsest/rpc', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ method, params }),
  });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || `请求 ${method} 失败`);
  return json.result;
}
