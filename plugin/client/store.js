import { palimpsestRpc } from './rpc.js';

const listeners = new Set();
const sessionMap = new Map();
const heroSessions = new Set();
const sessionPollers = new Map(); // sid -> { refs: number, timer: any }
let bodiesSnapshot = { defaultMode: 'body', defaultBodyId: 'default', defaultMergePolicy: 'auto', bodies: [] };
let activeCenterBodyId = '';
let bodiesLoaded = false;
let bodiesInFlight = null;

// 会话级请求去重与短冷却缓存，避免长对话下每个助手操作栏重复并发拉取
const sessionInFlight = new Map();
const sessionFetchedAt = new Map();

// 侧边栏会话记忆体绑定缓存（单次聚合拉取，避免为每行单独发请求）
let bindingsSnapshot = { defaultMode: 'body', defaultBodyId: 'default', bindings: {} };
let bindingsRefs = 0;
let bindingsTimer = null;
let bindingsInFlight = false;

// 侧边栏「记忆」导航微角标汇总缓存
let badgeSummary = { activeImports: [], pendingFeedbackCount: 0, pendingDreamCount: 0 };
let badgeRefs = 0;
let badgeTimer = null;
let badgeInFlight = false;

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
  if (!signal && bodiesInFlight) return bodiesInFlight;
  const task = palimpsestRpc('bodies:list', {}, { signal }).then((data) => {
    bodiesSnapshot = data;
    bodiesLoaded = true;
    if (!activeCenterBodyId || !data.bodies.some((b) => b.id === activeCenterBodyId)) {
      activeCenterBodyId = data.defaultBodyId || data.bodies[0]?.id || 'default';
    }
    notify();
    return data;
  });
  if (!signal) {
    bodiesInFlight = task;
    task.finally(() => {
      if (bodiesInFlight === task) bodiesInFlight = null;
    }).catch(() => {});
  }
  return task;
}

export async function ensureBodiesLoaded() {
  if (bodiesLoaded) return bodiesSnapshot;
  return refreshBodies();
}

function syncBindingFromSessionState(sid, st) {
  if (!sid || sid === '__default__' || !st) return;
  const prev = bindingsSnapshot.bindings?.[sid];
  const nextEntry = {
    mode: st.mode || 'body',
    locked: Boolean(st.locked),
    bodyId: st.bodyId || null,
    bodyName: st.bodyName || '',
    bodyColor: st.bodyColor || '#2563eb',
  };
  if (
    prev &&
    prev.mode === nextEntry.mode &&
    prev.locked === nextEntry.locked &&
    prev.bodyId === nextEntry.bodyId &&
    prev.bodyName === nextEntry.bodyName &&
    prev.bodyColor === nextEntry.bodyColor
  ) {
    return;
  }
  bindingsSnapshot = {
    ...bindingsSnapshot,
    bindings: { ...bindingsSnapshot.bindings, [sid]: nextEntry },
  };
}

export function getSessionBinding(sessionId) {
  const sid = String(sessionId || '');
  if (!sid || sid === '__default__') return null;
  const cached = sessionMap.get(sid);
  if (cached) return cached;
  return bindingsSnapshot.bindings?.[sid] || null;
}

/**
 * 供输入框 placeholder 路由选择器读取当前会话生效绑定：
 * 优先会话显式缓存与侧栏聚合绑定；新建会话尚未入库时在记忆体清单已就绪后回退默认记忆体
 */
export function getEffectiveSessionBinding(sessionId) {
  const sid = String(sessionId || '');
  if (!sid || sid === '__default__') return null;
  const direct = getSessionBinding(sid);
  if (direct) return direct;
  if (!bodiesLoaded) return null;
  const defaultMode = bodiesSnapshot.defaultMode || 'body';
  if (defaultMode !== 'body') return { mode: 'stateless', bodyId: null, bodyName: '', bodyColor: '' };
  const defaultBody =
    bodiesSnapshot.bodies.find((b) => b.id === bodiesSnapshot.defaultBodyId) || bodiesSnapshot.bodies[0];
  if (!defaultBody?.name) return null;
  return {
    mode: 'body',
    bodyId: defaultBody.id,
    bodyName: defaultBody.name,
    bodyColor: defaultBody.color || '#2563eb',
  };
}

/**
 * 生成仅包含 placeholder 文本决定因素的稳定指纹，供槽位注册器判断是否需要刷新 chain 选举
 */
export function getPlaceholderVersionKey() {
  const defaultBody =
    bodiesSnapshot.bodies.find((b) => b.id === bodiesSnapshot.defaultBodyId) || bodiesSnapshot.bodies[0];
  const entries = new Map();
  for (const [sid, b] of Object.entries(bindingsSnapshot.bindings || {})) {
    if (!sid || sid === '__default__' || !b) continue;
    entries.set(sid, b.mode === 'body' ? `b:${b.bodyName || ''}` : 's');
  }
  for (const [sid, st] of sessionMap.entries()) {
    if (!sid || sid === '__default__' || !st) continue;
    entries.set(sid, st.mode === 'body' ? `b:${st.bodyName || ''}` : 's');
  }
  const sorted = [...entries.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  return JSON.stringify([
    bodiesLoaded ? 1 : 0,
    bodiesSnapshot.defaultMode || 'body',
    defaultBody?.name || '',
    sorted,
  ]);
}

export async function refreshSessionBindings() {
  if (bindingsInFlight) return bindingsSnapshot;
  bindingsInFlight = true;
  try {
    const next = await palimpsestRpc('sessions:bindings');
    if (next && typeof next === 'object') {
      const prevStr = JSON.stringify(bindingsSnapshot.bindings || {});
      const nextStr = JSON.stringify(next.bindings || {});
      bindingsSnapshot = {
        defaultMode: next.defaultMode || 'body',
        defaultBodyId: next.defaultBodyId || 'default',
        bindings: next.bindings || {},
      };
      if (prevStr !== nextStr) notify();
    }
  } catch {
    // 忽略低版本宿主不支持时的错误
  } finally {
    bindingsInFlight = false;
  }
  return bindingsSnapshot;
}

export function retainBindingsSync() {
  bindingsRefs += 1;
  if (bindingsRefs === 1) {
    refreshSessionBindings().catch(() => {});
    bindingsTimer = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      refreshSessionBindings().catch(() => {});
    }, 12000);
  }
  return () => {
    bindingsRefs = Math.max(0, bindingsRefs - 1);
    if (bindingsRefs === 0 && bindingsTimer) {
      clearInterval(bindingsTimer);
      bindingsTimer = null;
    }
  };
}

export function getBadgeSummary() {
  return badgeSummary;
}

export async function refreshBadgeSummary() {
  if (badgeInFlight) return badgeSummary;
  badgeInFlight = true;
  try {
    const next = await palimpsestRpc('badge:summary');
    if (next && typeof next === 'object') {
      const normalized = {
        activeImports: Array.isArray(next.activeImports) ? next.activeImports : [],
        pendingFeedbackCount: Number(next.pendingFeedbackCount || 0),
        pendingDreamCount: Number(next.pendingDreamCount || 0),
      };
      if (JSON.stringify(badgeSummary) !== JSON.stringify(normalized)) {
        badgeSummary = normalized;
        notify();
      }
    }
  } catch {
    // 忽略低版本宿主不支持时的错误
  } finally {
    badgeInFlight = false;
  }
  return badgeSummary;
}

export function retainBadgeSync() {
  badgeRefs += 1;
  const schedule = () => {
    if (badgeRefs <= 0) return;
    const delay = badgeSummary.activeImports.length > 0 ? 2500 : 10000;
    badgeTimer = setTimeout(async () => {
      badgeTimer = null;
      if (typeof document === 'undefined' || document.visibilityState !== 'hidden') {
        await refreshBadgeSummary().catch(() => {});
      }
      schedule();
    }, delay);
  };
  if (badgeRefs === 1) {
    refreshBadgeSummary().catch(() => {});
    schedule();
  }
  return () => {
    badgeRefs = Math.max(0, badgeRefs - 1);
    if (badgeRefs === 0 && badgeTimer) {
      clearTimeout(badgeTimer);
      badgeTimer = null;
    }
  };
}

export async function refreshSessionState(sessionId, { force = false, maxAgeMs = 0, signal } = {}) {
  const sid = String(sessionId || '__default__');
  const prev = sessionMap.get(sid);
  if (!force && maxAgeMs > 0 && prev && Date.now() - (sessionFetchedAt.get(sid) || 0) < maxAgeMs) {
    return prev;
  }
  if (!force && !signal && sessionInFlight.has(sid)) {
    return sessionInFlight.get(sid);
  }
  const task = palimpsestRpc('session:getState', { sessionId: sid }, { signal }).then((st) => {
    if (signal?.aborted) return st;
    const latestPrev = sessionMap.get(sid);
    sessionMap.set(sid, st);
    sessionFetchedAt.set(sid, Date.now());
    syncBindingFromSessionState(sid, st);
    if (sessionStateChanged(latestPrev, st)) {
      notify();
    }
    return st;
  });
  if (!signal) {
    sessionInFlight.set(sid, task);
    task.finally(() => {
      if (sessionInFlight.get(sid) === task) sessionInFlight.delete(sid);
    }).catch(() => {});
  }
  return task;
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
        refreshSessionState(sid, { force: true, signal: controller.signal }).catch(() => {});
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
  sessionFetchedAt.set(sid, Date.now());
  syncBindingFromSessionState(sid, st);
  notify();
  return st;
}
