/**
 * 统一传输层：自动适配 Electron 原生 IPC 或 Web HTTP RPC + SSE
 */
const isElectron = typeof window !== 'undefined' && Boolean(window.palimpsest?.rpc);

export const platformInfo = {
  isElectron,
  isMac: isElectron
    ? window.palimpsest.platform === 'darwin'
    : typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform || navigator.userAgent),
};

export async function rpc(method, params = {}) {
  if (isElectron) {
    const res = await window.palimpsest.rpc(method, params);
    if (!res?.ok) throw new Error(res?.error || `IPC ${method} 调用失败`);
    return res.result;
  }
  const res = await fetch('/api/rpc', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ method, params }),
  });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || `RPC ${method} 调用失败`);
  return json.result;
}

export function subscribeEvents(handler) {
  if (isElectron && typeof window.palimpsest.onEvent === 'function') {
    return window.palimpsest.onEvent(handler);
  }
  let es = null;
  let closed = false;
  let retryTimer = null;

  const connect = () => {
    if (closed) return;
    es = new EventSource('/api/events');
    es.onmessage = (ev) => {
      try {
        const parsed = JSON.parse(ev.data);
        handler(parsed);
      } catch {
        // ignore ping
      }
    };
    es.onerror = () => {
      es?.close();
      if (!closed) {
        retryTimer = setTimeout(connect, 2000);
      }
    };
  };
  connect();

  return () => {
    closed = true;
    clearTimeout(retryTimer);
    es?.close();
  };
}

export async function pickDirectory(title = '选择目录') {
  if (isElectron && typeof window.palimpsest.pickDirectory === 'function') {
    return window.palimpsest.pickDirectory(title);
  }
  return null;
}

export function onMenuAction(handler) {
  if (isElectron && typeof window.palimpsest.onMenuAction === 'function') {
    return window.palimpsest.onMenuAction(handler);
  }
  return () => {};
}

export function setNativeTheme(pref) {
  try {
    localStorage.setItem('palimpsest:theme', pref);
  } catch {
    // ignore
  }
  const isDark = pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const resolved = isDark ? 'dark' : 'light';
  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.themePref = pref;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.content = resolved;
  if (isElectron && typeof window.palimpsest.setTheme === 'function') {
    window.palimpsest.setTheme(pref);
  }
  return resolved;
}
