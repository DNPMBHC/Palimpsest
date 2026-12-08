import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ensureBodiesLoaded,
  getBodiesSnapshot,
  getCachedSessionState,
  refreshBodies,
  refreshSessionState,
  setActiveCenterBodyId,
  subscribePalimpsestStore,
  updateSessionState,
} from './store.js';

function useSessionMemory(sessionId) {
  const [, force] = useState(0);
  useEffect(() => {
    const unsub = subscribePalimpsestStore(() => force((v) => v + 1));
    ensureBodiesLoaded().catch(() => {});
    if (sessionId) refreshSessionState(sessionId).catch(() => {});
    return unsub;
  }, [sessionId]);

  const bodiesSnap = getBodiesSnapshot();
  const state = getCachedSessionState(sessionId) || {
    sessionId: sessionId || '__default__',
    mode: bodiesSnap.defaultMode || 'body',
    bodyId: bodiesSnap.defaultBodyId || bodiesSnap.bodies[0]?.id || null,
    bodyName:
      bodiesSnap.bodies.find((b) => b.id === bodiesSnap.defaultBodyId)?.name ||
      bodiesSnap.bodies[0]?.name ||
      'Palimpsest',
    bodyColor:
      bodiesSnap.bodies.find((b) => b.id === bodiesSnap.defaultBodyId)?.color || '#2563eb',
    autoPrefetch: true,
    lastRecall: null,
  };

  return { state, bodies: bodiesSnap.bodies || [] };
}

function ChevronDown() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 4.5L6 7.5L9 4.5" />
    </svg>
  );
}

function MemoryPopover({ anchorEl, placement = 'up', onClose, children }) {
  const [pos, setPos] = useState(null);
  const popRef = useRef(null);

  useEffect(() => {
    if (!anchorEl) return;
    const calc = () => {
      const rect = anchorEl.getBoundingClientRect();
      const width = 276;
      let left = rect.left;
      if (placement === 'down-right') {
        left = rect.right - width;
      }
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

function ModeSwitcherMenu({ sessionId, state, bodies, onClose, openMemoryCenter }) {
  const [busy, setBusy] = useState(false);

  const selectMode = async (patch) => {
    setBusy(true);
    try {
      await updateSessionState(sessionId, patch);
      onClose?.();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="plm-dsh-pop-head">
        <span>会话记忆模式</span>
        <span className="plm-dsh-pop-sub">仅作用于当前对话</span>
      </div>

      <div className="plm-dsh-pop-section">记忆体（独立人格与长程记忆）</div>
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
          <span className="plm-dsh-pop-item-title">工作模式（无记忆）</span>
          <span className="plm-dsh-pop-item-desc">不注入记忆提示词，隐藏记忆工具</span>
        </span>
        {state.mode === 'stateless' && <span className="plm-dsh-check">✓</span>}
      </button>

      {state.mode === 'body' && (
        <>
          <div className="plm-dsh-pop-divider" />
          <label className="plm-dsh-pop-toggle">
            <span>每轮自动联想预取</span>
            <input
              type="checkbox"
              checked={Boolean(state.autoPrefetch)}
              disabled={busy}
              onChange={(e) => updateSessionState(sessionId, { autoPrefetch: e.target.checked })}
            />
          </label>
        </>
      )}

      <div className="plm-dsh-pop-divider" />
      <button
        type="button"
        className="plm-dsh-pop-footer-btn"
        onClick={() => {
          if (state.bodyId) setActiveCenterBodyId(state.bodyId);
          onClose?.();
          openMemoryCenter?.();
        }}
      >
        打开记忆中心管理记忆体 →
      </button>
    </>
  );
}

/**
 * 插槽 1：新建对话 Hero 顶排（紧邻 Desktop v / PTC 模式 v）
 */
export function HeroMemorySelector({ sessionId, openMemoryCenter }) {
  const { state, bodies } = useSessionMemory(sessionId);
  const [open, setOpen] = useState(false);
  const btnRef = useRef(null);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className={`plm-dsh-trigger plm-dsh-trigger-hero ${state.mode === 'stateless' ? 'is-stateless' : ''}`}
        onClick={() => {
          refreshBodies().catch(() => {});
          setOpen((v) => !v);
        }}
        title="切换当前对话的记忆体或无记忆工作模式"
      >
        <span
          className={`plm-dsh-dot ${state.mode === 'stateless' ? 'stateless' : ''}`}
          style={state.mode === 'body' ? { background: state.bodyColor || '#2563eb' } : undefined}
        />
        <span>{state.mode === 'body' ? state.bodyName || '记忆体' : '无记忆'}</span>
        <ChevronDown />
      </button>
      {open && (
        <MemoryPopover anchorEl={btnRef.current} placement="down" onClose={() => setOpen(false)}>
          <ModeSwitcherMenu
            sessionId={sessionId}
            state={state}
            bodies={bodies}
            onClose={() => setOpen(false)}
            openMemoryCenter={openMemoryCenter}
          />
        </MemoryPopover>
      )}
    </>
  );
}

/**
 * 插槽 2：输入框底部左侧工具栏（紧邻 + / 工作区内修改 v）
 */
export function ComposerMemoryButton({ sessionId, openMemoryCenter }) {
  const { state, bodies } = useSessionMemory(sessionId);
  const [open, setOpen] = useState(false);
  const btnRef = useRef(null);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className={`plm-dsh-trigger ${state.mode === 'stateless' ? 'is-stateless' : ''}`}
        onClick={() => {
          refreshBodies().catch(() => {});
          setOpen((v) => !v);
        }}
        title={state.mode === 'body' ? `当前记忆体：${state.bodyName}` : '当前处于无记忆工作模式'}
      >
        <span
          className={`plm-dsh-dot ${state.mode === 'stateless' ? 'stateless' : ''}`}
          style={state.mode === 'body' ? { background: state.bodyColor || '#2563eb' } : undefined}
        />
        <span>{state.mode === 'body' ? state.bodyName || '记忆体' : '无记忆'}</span>
        <ChevronDown />
      </button>
      {open && (
        <MemoryPopover anchorEl={btnRef.current} placement="up" onClose={() => setOpen(false)}>
          <ModeSwitcherMenu
            sessionId={sessionId}
            state={state}
            bodies={bodies}
            onClose={() => setOpen(false)}
            openMemoryCenter={openMemoryCenter}
          />
        </MemoryPopover>
      )}
    </>
  );
}

/**
 * 插槽 3：对话顶栏右侧工具区（仅记忆体模式下展示，点击查看本轮主动预取与有效事实）
 */
export function HeaderRecallBadge({ sessionId, openMemoryCenter }) {
  const { state } = useSessionMemory(sessionId);
  const [open, setOpen] = useState(false);
  const btnRef = useRef(null);

  // 轻量轮询刷新当前会话最新预取状态（当弹窗打开或处于记忆体模式时）
  useEffect(() => {
    if (!open || !sessionId) return;
    refreshSessionState(sessionId).catch(() => {});
  }, [open, sessionId]);

  if (state.mode !== 'body') return null;

  const hits = (state.lastRecall?.hitsCount || 0) + (state.lastRecall?.factsCount || 0);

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
        title={`当前记忆体：${state.bodyName}（点击查看本轮记忆召回）`}
      >
        <span className="plm-dsh-dot" style={{ background: state.bodyColor || '#2563eb' }} />
        <span>{state.bodyName}</span>
        {hits > 0 && <span className="plm-dsh-pill-count">{hits}</span>}
      </button>

      {open && (
        <MemoryPopover anchorEl={btnRef.current} placement="down-right" onClose={() => setOpen(false)}>
          <div className="plm-dsh-pop-head">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span className="plm-dsh-dot" style={{ background: state.bodyColor || '#2563eb' }} />
              {state.bodyName}
            </span>
            <span className="plm-dsh-pop-sub">
              {state.lastRecall ? `${state.lastRecall.elapsedMs}ms` : '待触发预取'}
            </span>
          </div>

          {!state.lastRecall ? (
            <div className="plm-dsh-recall-empty">
              发送消息后，这里会实时展示本轮通过三路混合检索与双时态事实层联想到的记忆片段。
            </div>
          ) : (
            <div className="plm-dsh-recall-list">
              {(state.lastRecall.facts || []).map((f) => (
                <div key={f.id} className="plm-dsh-recall-card">
                  <div className="plm-dsh-recall-path">事实 · {f.subject} · {f.predicate}</div>
                  <div className="plm-dsh-recall-snippet">{f.object}</div>
                </div>
              ))}
              {(state.lastRecall.results || []).map((r, i) => (
                <div key={`${r.path}:${r.lineStart}:${i}`} className="plm-dsh-recall-card">
                  <div className="plm-dsh-recall-path">
                    {r.path} (L{r.lineStart}-{r.lineEnd})
                  </div>
                  <div className="plm-dsh-recall-snippet">{String(r.snippet || '').slice(0, 110)}</div>
                </div>
              ))}
              {hits === 0 && (
                <div className="plm-dsh-recall-empty">上一轮未命中额外外部片段（已注入核心人设记忆）。</div>
              )}
            </div>
          )}

          <div className="plm-dsh-pop-divider" />
          <button
            type="button"
            className="plm-dsh-pop-footer-btn"
            onClick={() => {
              if (state.bodyId) setActiveCenterBodyId(state.bodyId);
              onClose?.();
              openMemoryCenter?.();
            }}
          >
            打开「{state.bodyName}」记忆中心 →
          </button>
        </MemoryPopover>
      )}
    </>
  );
}
