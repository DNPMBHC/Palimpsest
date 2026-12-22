import { palimpsestRpc } from './rpc.js';

const listeners = new Set();
const sessionMap = new Map();
const heroSessions = new Set();
const sessionPollers = new Map(); // sid -> { refs: number, timer: any }
let bodiesSnapshot = { defaultMode: 'body', defaultBodyId: 'default', defaultMergePolicy: 'auto', bodies: [] };
let activeCenterBodyId = '';
let bodiesLoaded = false;

function sessionStateChanged(prev, next) {
  if (!prev || !next) return prev !== next;
  return (
    prev.mode !== next.mode ||
    prev.locked !== next.locked ||
    prev.bodyId !== next.bodyId ||
    prev.bodyName !== next.bodyName ||
    prev.lastRecall?.at !== next.lastRecall?.at ||
    prev.lastRecall?.hitsCount !== next.lastRecall?.hitsCount ||
    prev.lastRecall?.factsCount !== next.lastRecall?.factsCount
  );
}

function notify() {
  for (const fn of listeners) {
    try {
      fn();
    } catch {
      // ignore
    }
  }
}

export function subscribePalimpsestStore(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function markHeroMounted(sessionId, mounted) {
  const sid = String(sessionId || '__default__');
  const changed = mounted ? !heroSessions.has(sid) : heroSessions.has(sid);
  if (mounted) heroSessions.add(sid);
  else heroSessions.delete(sid);
  if (changed) notify();
}

export function isHeroMounted(sessionId) {
  return heroSessions.has(String(sessionId || '__default__'));
}

export function getBodiesSnapshot() {
  return bodiesSnapshot;
}

export function getActiveCenterBodyId() {
  return activeCenterBodyId || bodiesSnapshot.defaultBodyId || bodiesSnapshot.bodies[0]?.id || 'default';
}

export function setActiveCenterBodyId(bodyId) {
  if (!bodyId) return;
  activeCenterBodyId = bodyId;
  notify();
}

export function getCachedSessionState(sessionId) {
  return sessionMap.get(String(sessionId || '__default__')) || null;
}

export async function refreshBodies({ signal } = {}) {
  const data = await palimpsestRpc('bodies:list', {}, { signal });
  bodiesSnapshot = data;
  bodiesLoaded = true;
  if (!activeCenterBodyId || !data.bodies.some((b) => b.id === activeCenterBodyId)) {
    activeCenterBodyId = data.defaultBodyId || data.bodies[0]?.id || 'default';
  }
  notify();
  return data;
}

export async function ensureBodiesLoaded() {
  if (bodiesLoaded) return bodiesSnapshot;
  return refreshBodies();
}

export async function refreshSessionState(sessionId, { signal } = {}) {
  const sid = String(sessionId || '__default__');
  const prev = sessionMap.get(sid);
  const st = await palimpsestRpc('session:getState', { sessionId: sid }, { signal });
  if (signal?.aborted) return st;
  sessionMap.set(sid, st);
  if (sessionStateChanged(prev, st)) {
    notify();
  }
  return st;
}

/**
 * 引用计数式轻量会话状态同步（每 4s，仅页面可见且状态实际变化时触发重渲染）
 */
export function retainSessionSync(sessionId) {
  if (!sessionId) return () => {};
  const sid = String(sessionId);
  let entry = sessionPollers.get(sid);
  if (!entry) {
    const controller = new AbortController();
    entry = {
      refs: 0,
      controller,
      timer: setInterval(() => {
        if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
        refreshSessionState(sid, { signal: controller.signal }).catch(() => {});
      }, 4000),
    };
    sessionPollers.set(sid, entry);
  }
  entry.refs += 1;
  return () => {
    const cur = sessionPollers.get(sid);
    if (!cur) return;
    cur.refs -= 1;
    if (cur.refs <= 0) {
      clearInterval(cur.timer);
      cur.controller?.abort();
      sessionPollers.delete(sid);
    }
  };
}

export async function updateSessionState(sessionId, patch) {
  const sid = String(sessionId || '__default__');
  const st = await palimpsestRpc('session:setState', { sessionId: sid, ...patch });
  sessionMap.set(sid, st);
  notify();
  return st;
}
