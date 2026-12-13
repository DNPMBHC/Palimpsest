import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ensureBodiesLoaded,
  getBodiesSnapshot,
  getCachedSessionState,
  isHeroMounted,
  markHeroMounted,
  refreshBodies,
  refreshSessionState,
  retainSessionSync,
  subscribePalimpsestStore,
  updateSessionState,
} from './store.js';

function useSessionMemory(sessionId) {
  const [, force] = useState(0);
  useEffect(() => {
    const unsub = subscribePalimpsestStore(() => force((v) => v + 1));
    ensureBodiesLoaded().catch(() => {});
    if (sessionId) refreshSessionState(sessionId).catch(() => {});
    const releaseSync = sessionId ? retainSessionSync(sessionId) : () => {};
    return () => {
      releaseSync();
      unsub();
    };
  }, [sessionId]);

  const bodiesSnap = getBodiesSnapshot();
  const defaultBody =
    bodiesSnap.bodies.find((b) => b.id === bodiesSnap.defaultBodyId) || bodiesSnap.bodies[0];
  const state = getCachedSessionState(sessionId) || {
    sessionId: sessionId || '__default__',
    mode: bodiesSnap.defaultMode || 'body',
    locked: false,
    bodyId: defaultBody?.id || null,
    bodyName: defaultBody?.name || '默认记忆助手',
    bodyColor: defaultBody?.color || '#2563eb',
    lastRecall: null,
  };

  return {
    state,
    bodies: bodiesSnap.bodies || [],
    heroActive: isHeroMounted(sessionId),
  };
}

function ChevronDown() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 4.5L6 7.5L9 4.5" />
    </svg>
  );
}

function MemoryPopover({ anchorEl, placement = 'down', onClose, children }) {
  const [pos, setPos] = useState(null);
  const popRef = useRef(null);

  useEffect(() => {
    if (!anchorEl) return;
    const calc = () => {
      const rect = anchorEl.getBoundingClientRect();
      const width = 264;
      let left = placement === 'down-right' ? rect.right - width : rect.left;
      left = Math.max(10, Math.min(window.innerWidth - width - 10, left));
      if (placement === 'up') {
        setPos({ left, bottom: Math.max(10, window.innerHeight - rect.top + 8), top: 'auto' });
      } else {
        setPos({ left, top: Math.min(window.innerHeight - 160, rect.bottom + 8), bottom: 'auto' });
      }
    };
    calc();
    window.addEventListener('resize', calc);
    const onDown = (e) => {
      if (anchorEl.contains(e.target)) return;
      if (popRef.current && popRef.current.contains(e.target)) return;
      onClose?.();
    };
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('resize', calc);
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [anchorEl, placement, onClose]);

  if (!pos || typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={popRef}
      className="plm-dsh-popover"
      style={{ left: pos.left, top: pos.top, bottom: pos.bottom }}
    >
      {children}
    </div>,
    document.body
  );
}

/**
 * 插槽 1：新建对话界面上方选项栏（发第一条消息前唯一的选择入口）
 */
export function HeroMemorySelector({ sessionId }) {
  const { state, bodies } = useSessionMemory(sessionId);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const btnRef = useRef(null);

  useEffect(() => {
    markHeroMounted(sessionId, true);
    return () => markHeroMounted(sessionId, false);
  }, [sessionId]);

  const selectMode = async (patch) => {
    setBusy(true);
    setErrMsg('');
    try {
      await updateSessionState(sessionId, patch);
      setOpen(false);
    } catch (err) {
      setErrMsg(err?.message || '当前对话已锁定，无法切换');
      refreshSessionState(sessionId).catch(() => {});
    } finally {
      setBusy(false);
    }
  };

  const label = state.mode === 'body' ? state.bodyName || '记忆助手' : '无记忆';

  if (state.locked) {
    return (
      <span
        className={`plm-dsh-readonly ${state.mode === 'stateless' ? 'is-stateless' : ''}`}
        title="对话已开始，如需切换请新建对话"
      >
        <span
          className={`plm-dsh-dot ${state.mode === 'stateless' ? 'stateless' : ''}`}
          style={state.mode === 'body' ? { background: state.bodyColor || '#2563eb' } : undefined}
        />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className={`plm-dsh-trigger plm-dsh-trigger-hero ${state.mode === 'stateless' ? 'is-stateless' : ''}`}
        onClick={() => {
          setErrMsg('');
          refreshBodies().catch(() => {});
          refreshSessionState(sessionId).catch(() => {});
          setOpen((v) => !v);
        }}
        title="开始对话前可选择记忆 AI 或无记忆"
      >
        <span
          className={`plm-dsh-dot ${state.mode === 'stateless' ? 'stateless' : ''}`}
          style={state.mode === 'body' ? { background: state.bodyColor || '#2563eb' } : undefined}
        />
        <span>{label}</span>
        <ChevronDown />
      </button>
      {open && (
        <MemoryPopover anchorEl={btnRef.current} placement="down" onClose={() => setOpen(false)}>
          <div className="plm-dsh-pop-head">
            <span>选择记忆</span>
            <span className="plm-dsh-pop-sub">开始对话后锁定</span>
          </div>

          {errMsg && <div className="plm-dsh-pop-err">{errMsg}</div>}

          <div className="plm-dsh-pop-list">
            {bodies.map((b) => {
              const active = state.mode === 'body' && state.bodyId === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  disabled={busy}
                  className={`plm-dsh-pop-item ${active ? 'active' : ''}`}
                  onClick={() => selectMode({ mode: 'body', bodyId: b.id })}
                >
                  <span className="plm-dsh-dot" style={{ background: b.color || '#2563eb' }} />
                  <span className="plm-dsh-pop-item-main">
                    <span className="plm-dsh-pop-item-title">
                      {b.name}
                      {b.isDefault && <span className="plm-dsh-mini-badge">默认</span>}
                    </span>
                    {b.tagline && <span className="plm-dsh-pop-item-desc">{b.tagline}</span>}
                  </span>
                  {active && <span className="plm-dsh-check">✓</span>}
                </button>
              );
            })}
          </div>

          <div className="plm-dsh-pop-divider" />

          <button
            type="button"
            disabled={busy}
            className={`plm-dsh-pop-item ${state.mode === 'stateless' ? 'active' : ''}`}
            onClick={() => selectMode({ mode: 'stateless' })}
          >
            <span className="plm-dsh-dot stateless" />
            <span className="plm-dsh-pop-item-main">
              <span className="plm-dsh-pop-item-title">无记忆</span>
              <span className="plm-dsh-pop-item-desc">纯对话，不读取也不记录记忆</span>
            </span>
            {state.mode === 'stateless' && <span className="plm-dsh-check">✓</span>}
          </button>
        </MemoryPopover>
      )}
    </>
  );
}

/**
 * 插槽 2：对话框底部左侧工具栏
 * - 新建对话 Hero 阶段不重复渲染（上方已有唯一选择入口）
 * - 对话开始后仅显示安静的只读标识，不可再中途切换
 */
export function ComposerMemoryBadge({ sessionId }) {
  const { state, heroActive } = useSessionMemory(sessionId);

  // 新建对话尚未发言时，Hero 上方已有唯一选择入口，下方不重复显示
  if (heroActive && !state.locked) return null;

  const label = state.mode === 'body' ? state.bodyName || '记忆助手' : '无记忆';

  return (
    <span
      className={`plm-dsh-readonly ${state.mode === 'stateless' ? 'is-stateless' : ''}`}
      title={
        state.mode === 'body'
          ? `当前由「${label}」陪伴记忆，如需切换请新建对话`
          : '当前为无记忆对话，如需启用记忆请新建对话'
      }
    >
      <span
        className={`plm-dsh-dot ${state.mode === 'stateless' ? 'stateless' : ''}`}
        style={state.mode === 'body' ? { background: state.bodyColor || '#2563eb' } : undefined}
      />
      <span>{label}</span>
    </span>
  );
}

/**
 * 插槽 3：对话顶栏右侧（仅记忆模式下显示，点击可查看本轮想起的记忆片段）
 */
export function HeaderRecallBadge({ sessionId }) {
  const { state } = useSessionMemory(sessionId);
  const [open, setOpen] = useState(false);
  const btnRef = useRef(null);

  useEffect(() => {
    if (!open || !sessionId) return;
    refreshSessionState(sessionId).catch(() => {});
  }, [open, sessionId]);

  if (state.mode !== 'body') return null;

  const hits = (state.lastRecall?.hitsCount || 0) + (state.lastRecall?.factsCount || 0);
  if (hits === 0 && !open) return null;

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className="plm-dsh-header-pill"
        onClick={() => {
          if (sessionId) refreshSessionState(sessionId).catch(() => {});
          setOpen((v) => !v);
        }}
        title="查看本轮想起的记忆"
      >
        <span className="plm-dsh-dot" style={{ background: state.bodyColor || '#2563eb' }} />
        <span>想起 {hits} 条记忆</span>
      </button>

      {open && (
        <MemoryPopover anchorEl={btnRef.current} placement="down-right" onClose={() => setOpen(false)}>
          <div className="plm-dsh-pop-head">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span className="plm-dsh-dot" style={{ background: state.bodyColor || '#2563eb' }} />
              {state.bodyName} · 本轮记忆
            </span>
          </div>

          <div className="plm-dsh-recall-list">
            {(state.lastRecall?.facts || []).map((f) => (
              <div key={f.id} className="plm-dsh-recall-card">
                <div className="plm-dsh-recall-path">事实 · {f.subject} · {f.predicate}</div>
                <div className="plm-dsh-recall-snippet">{f.object}</div>
              </div>
            ))}
            {(state.lastRecall?.results || []).map((r, i) => (
              <div key={`${r.path}:${r.lineStart}:${i}`} className="plm-dsh-recall-card">
                <div className="plm-dsh-recall-path">
                  {r.linkedVia === 'summary->fact' ? '关联事实 · ' : r.linkedVia === 'fact->summary' ? '关系总结 · ' : ''}
                  {r.path} (L{r.lineStart}-{r.lineEnd})
                  {r.tone ? ` · ${r.tone}` : ''}
                </div>
                <div className="plm-dsh-recall-snippet">{String(r.snippet || '').slice(0, 110)}</div>
              </div>
            ))}
          </div>
        </MemoryPopover>
      )}
    </>
  );
}
