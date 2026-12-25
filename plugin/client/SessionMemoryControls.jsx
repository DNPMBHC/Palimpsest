import React, { useEffect, useRef, useState } from 'react';
import { DshPortal, useDshDarkMode } from './dsh-compat.jsx';
import { palimpsestRpc } from './rpc.js';
import {
  ensureBodiesLoaded,
  getBadgeSummary,
  getBodiesSnapshot,
  getCachedSessionState,
  getEffectiveSessionBinding,
  getSessionBinding,
  isHeroMounted,
  markHeroMounted,
  refreshBadgeSummary,
  refreshBodies,
  refreshSessionState,
  retainBadgeSync,
  retainBindingsSync,
  retainSessionSync,
  setActiveCenterBodyId,
  subscribePalimpsestStore,
  updateSessionState,
} from './store.js';

function useSessionMemory(sessionId, { poll = true, maxAgeMs = 1500 } = {}) {
  const [, force] = useState(0);
  useEffect(() => {
    const unsub = subscribePalimpsestStore(() => force((v) => v + 1));
    ensureBodiesLoaded().catch(() => {});
    if (sessionId) refreshSessionState(sessionId, { maxAgeMs }).catch(() => {});
    const releaseSync = sessionId && poll ? retainSessionSync(sessionId) : () => {};
    return () => {
      releaseSync();
      unsub();
    };
  }, [sessionId, poll, maxAgeMs]);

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

function MemoryPopover({
  anchorEl,
  placement = 'down',
  width = 264,
  useDocumentPortal,
  darkMode = false,
  onClose,
  children,
}) {
  const [pos, setPos] = useState(null);
  const popRef = useRef(null);

  useEffect(() => {
    if (!anchorEl) return;
    const calc = () => {
      const rect = anchorEl.getBoundingClientRect();
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
      const boxW = Math.min(width, Math.max(220, vw - 20));
      let left = placement === 'down-right' || placement === 'up-right' ? rect.right - boxW : rect.left;
      left = Math.max(10, Math.min(vw - boxW - 10, left));
      if (placement === 'up' || placement === 'up-right') {
        setPos({ left, width: boxW, bottom: Math.max(10, vh - rect.top + 8), top: 'auto' });
      } else {
        setPos({ left, width: boxW, top: Math.min(vh - 160, rect.bottom + 8), bottom: 'auto' });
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
  }, [anchorEl, placement, width, onClose]);

  if (!pos || typeof document === 'undefined') return null;

  return (
    <DshPortal useDocumentPortal={useDocumentPortal}>
      <div
        ref={popRef}
        className="plm-dsh-popover"
        data-plm-theme={darkMode ? 'dark' : 'light'}
        style={{ left: pos.left, top: pos.top, bottom: pos.bottom, width: pos.width }}
      >
        {children}
      </div>
    </DshPortal>
  );
}

/**
 * 插槽 1：新建对话界面上方选项栏（发第一条消息前唯一的选择入口）
 */
export function HeroMemorySelector({ sessionId, useDocumentPortal, useTheme }) {
  const { state, bodies } = useSessionMemory(sessionId);
  const darkMode = useDshDarkMode(useTheme);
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
        <MemoryPopover
          anchorEl={btnRef.current}
          placement="down"
          useDocumentPortal={useDocumentPortal}
          darkMode={darkMode}
          onClose={() => setOpen(false)}
        >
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
 * 插槽 3：对话顶栏右侧轻巧展开胶囊弹窗（仅记忆模式下有召回时显示，点击查看本轮想起的记忆）
 */
export function HeaderRecallBadge({ sessionId, useDocumentPortal, useTheme, onOpenCenter }) {
  const { state } = useSessionMemory(sessionId);
  const darkMode = useDshDarkMode(useTheme);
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
        <MemoryPopover
          anchorEl={btnRef.current}
          placement="down-right"
          width={296}
          useDocumentPortal={useDocumentPortal}
          darkMode={darkMode}
          onClose={() => setOpen(false)}
        >
          <div className="plm-dsh-pop-head">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
              <span className="plm-dsh-dot" style={{ background: state.bodyColor || '#2563eb' }} />
              <span className="plm-dsh-pop-head-title">{state.bodyName} · 本轮记忆</span>
            </span>
            {typeof onOpenCenter === 'function' && (
              <button
                type="button"
                className="plm-dsh-pop-link"
                onClick={() => {
                  if (state.bodyId) setActiveCenterBodyId(state.bodyId);
                  setOpen(false);
                  onOpenCenter();
                }}
              >
                记忆中心
              </button>
            )}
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
                <div className="plm-dsh-recall-snippet">{String(r.snippet || '').slice(0, 140)}</div>
              </div>
            ))}
          </div>
        </MemoryPopover>
      )}
    </>
  );
}

/**
 * 新版渐进插槽（DSH 0.3.x+）：助手回复底部操作栏的「就地风格反馈」快捷按钮
 * - 仅在记忆模式下显示，无记忆模式彻底隐藏
 * - 展开浮层时附加 data-action-ongoing 保持操作行可见，提交后直接进入根因反查队列
 */
export function AssistantFeedbackAction({ sessionId, messageId, useDocumentPortal, useTheme }) {
  // 关闭逐条轮询并使用 5s 短冷却 + store in-flight 去重，防止长对话并发请求风暴
  const { state } = useSessionMemory(sessionId, { poll: false, maxAgeMs: 5000 });
  const darkMode = useDshDarkMode(useTheme);
  const [open, setOpen] = useState(false);
  const [issue, setIssue] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedTip, setSavedTip] = useState('');
  const [errMsg, setErrMsg] = useState('');
  const btnRef = useRef(null);
  const closeTimerRef = useRef(null);

  useEffect(() => () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  if (state.mode !== 'body' || !state.bodyId) return null;

  const submit = async (e) => {
    e?.preventDefault?.();
    const trimmed = issue.trim();
    if (!trimmed || saving) return;
    setSaving(true);
    setErrMsg('');
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    try {
      await palimpsestRpc('curator:addFeedback', {
        bodyId: state.bodyId,
        issue: trimmed,
        context: messageId ? `针对对话回复（消息 ID: ${String(messageId).slice(0, 24)}）的即时风格反馈` : '对话中即时风格反馈',
        source: 'chat',
        sessionId: sessionId || '',
      });
      setIssue('');
      setSavedTip('已记入风格反馈，下次整理时将从根因优化人设');
      refreshBadgeSummary().catch(() => {});
      closeTimerRef.current = setTimeout(() => {
        closeTimerRef.current = null;
        setSavedTip('');
        setOpen(false);
      }, 1300);
    } catch (err) {
      setErrMsg(err?.message || '提交反馈失败');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className={`plm-dsh-assist-btn ${open ? 'active' : ''}`}
        data-action-ongoing={open ? 'true' : undefined}
        onClick={() => {
          setErrMsg('');
          setSavedTip('');
          setOpen((v) => !v);
        }}
        title={`反馈「${state.bodyName || '记忆 AI'}」的语气或风格`}
        aria-label="反馈语气风格"
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 4.2h10" />
          <path d="M3 8h6.2" />
          <path d="M3 11.8h4.5" />
          <path d="M11.6 8.6l1.8 1.8-2.8 2.8-2.1.3.3-2.1 2.8-2.8z" />
        </svg>
      </button>

      {open && (
        <MemoryPopover
          anchorEl={btnRef.current}
          placement="up"
          width={292}
          useDocumentPortal={useDocumentPortal}
          darkMode={darkMode}
          onClose={() => setOpen(false)}
        >
          <div className="plm-dsh-pop-head">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span className="plm-dsh-dot" style={{ background: state.bodyColor || '#2563eb' }} />
              <span>记录语气反馈</span>
            </span>
            <span className="plm-dsh-pop-sub">{state.bodyName}</span>
          </div>

          {savedTip ? (
            <div className="plm-dsh-fb-done">✓ {savedTip}</div>
          ) : (
            <form className="plm-dsh-fb-form" onSubmit={submit}>
              {errMsg && <div className="plm-dsh-pop-err">{errMsg}</div>}
              <textarea
                className="plm-dsh-fb-input"
                rows={3}
                autoFocus
                placeholder="哪里让你觉得不够自然？比如：太说教、过度共情、措辞太书面…"
                value={issue}
                onChange={(e) => setIssue(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') submit(e);
                }}
              />
              <div className="plm-dsh-fb-foot">
                <span className="plm-dsh-pop-sub">自动关联本轮语境</span>
                <button
                  type="submit"
                  className="plm-dsh-fb-submit"
                  disabled={saving || !issue.trim()}
                >
                  {saving ? '记录中…' : '记入队列'}
                </button>
              </div>
            </form>
          )}
        </MemoryPopover>
      )}
    </>
  );
}

/**
 * 新版渐进插槽（DSH 0.3.x+）：左侧栏「记忆」导航行尾轻量非交互微角标
 * - 仅在有后台导入分析进行中、待处理反馈或待审核梦境时显示，平时返回 null 零打扰
 */
export function SidebarPanelTrailingBadge({ wide = true }) {
  const [, force] = useState(0);
  useEffect(() => {
    const unsub = subscribePalimpsestStore(() => force((v) => v + 1));
    const release = retainBadgeSync();
    return () => {
      release();
      unsub();
    };
  }, []);

  const summary = getBadgeSummary();
  const active = summary.activeImports?.[0] || null;
  if (active) {
    if (!wide) {
      return <span className="plm-dsh-nav-dot is-running" aria-hidden="true" />;
    }
    const label = active.status === 'paused' ? '暂停' : `${active.pct}%`;
    return (
      <span className="plm-dsh-nav-badge is-running" aria-hidden="true">
        {label}
      </span>
    );
  }

  const pendingTotal = (summary.pendingFeedbackCount || 0) + (summary.pendingDreamCount || 0);
  if (pendingTotal <= 0) return null;

  if (!wide) {
    return <span className="plm-dsh-nav-dot" aria-hidden="true" />;
  }
  return (
    <span className="plm-dsh-nav-badge" aria-hidden="true">
      {pendingTotal > 9 ? '9+' : pendingTotal}
    </span>
  );
}

/**
 * 新版渐进插槽（DSH 0.3.x+）：侧边栏每条历史会话行尾的 6px 记忆体归属色点
 * - 通过单例聚合缓存读取，绝不触发逐行请求，也绝不 bind/retain Session
 */
export function SidebarSessionMemoryDot({ sessionId }) {
  const [, force] = useState(0);
  useEffect(() => {
    const unsub = subscribePalimpsestStore(() => force((v) => v + 1));
    const release = retainBindingsSync();
    return () => {
      release();
      unsub();
    };
  }, []);

  const binding = getSessionBinding(sessionId);
  if (!binding || binding.mode !== 'body' || !binding.bodyId) return null;

  return (
    <span
      className="plm-dsh-row-dot"
      style={{ background: binding.bodyColor || '#2563eb' }}
      title={`记忆 AI：${binding.bodyName || '默认记忆助手'}`}
      aria-hidden="true"
    />
  );
}

/**
 * 新版渐进插槽（DSH 0.3.x+）：空白输入框柔和提示路由选择与渲染
 * - 同步读取缓存，明确为记忆模式且已有记忆体名时生效，无记忆或未就绪时返回 null 回退原生提示
 */
export function selectMemoryPlaceholder(owner) {
  const sid = owner?.sessionId;
  if (!sid) return null;
  const binding = getEffectiveSessionBinding(sid);
  if (!binding || binding.mode !== 'body' || !binding.bodyName) return null;
  return { bodyName: binding.bodyName };
}

export function ComposerMemoryPlaceholder({ matched }) {
  if (!matched?.bodyName) return null;
  return <span>和「{matched.bodyName}」聊聊…</span>;
}
