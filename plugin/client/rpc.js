export async function palimpsestRpc(method, params = {}) {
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
