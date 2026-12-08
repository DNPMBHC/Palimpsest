import { palimpsestRpc } from './rpc.js';

const listeners = new Set();
const sessionMap = new Map();
const heroSessions = new Set();
let bodiesSnapshot = { defaultMode: 'body', defaultBodyId: 'default', defaultMergePolicy: 'auto', bodies: [] };
let activeCenterBodyId = '';
let bodiesLoaded = false;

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

export async function refreshBodies() {
  const data = await palimpsestRpc('bodies:list');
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

export async function refreshSessionState(sessionId) {
  const sid = String(sessionId || '__default__');
  const st = await palimpsestRpc('session:getState', { sessionId: sid });
  sessionMap.set(sid, st);
  notify();
  return st;
}

export async function updateSessionState(sessionId, patch) {
  const sid = String(sessionId || '__default__');
  const st = await palimpsestRpc('session:setState', { sessionId: sid, ...patch });
  sessionMap.set(sid, st);
  notify();
  return st;
}
