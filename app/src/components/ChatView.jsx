import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Square,
  Sparkles,
  Wrench,
  ChevronDown,
  ChevronRight,
  ShieldAlert,
  Brain,
  FolderCode,
  PanelRight,
  AlertCircle,
  RefreshCw,
  Plus,
  AtSign,
  X,
  Database,
  Gauge,
  FileText,
  SlidersHorizontal,
} from 'lucide-react';
import { rpc } from '../api/transport.js';
import Markdown from './Markdown.jsx';

const BUILTIN_SLASH = [
  { name: 'dream', desc: '打开本地梦境引擎 / PR 审核台' },
  { name: 'memory', desc: '切换到记忆中心图谱' },
  { name: 'lint', desc: '让智能体体检当前记忆库健康度' },
];

const PROTOCOL_BADGE = {
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  gemini: 'Gemini',
};

/**
 * 借鉴 deepseek-harness ContextMeter.tsx：14px 环形进度 + 点击展开分段明细浮层
 */
function ContextRingMeter({ ctxInfo }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    window.addEventListener('pointerdown', onDocClick);
    return () => window.removeEventListener('pointerdown', onDocClick);
  }, [open]);

  if (!ctxInfo) return null;
  const pct = Math.min(100, Math.round((ctxInfo.ratio || 0) * 100));
  const radius = 5.5;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - pct / 100);
  const strokeColor = pct >= 80 ? 'var(--danger)' : pct >= 60 ? 'var(--warning)' : 'var(--accent)';

  return (
    <div ref={wrapRef} style={{ position: 'relative' }}>
      <button
        type="button"
        className="ctx-meter-btn"
        onClick={() => setOpen((v) => !v)}
        title={`上下文窗口已用 ${pct}%（点击查看明细）`}
      >
        <svg width="14" height="14" viewBox="0 0 14 14">
          <circle cx="7" cy="7" r={radius} fill="none" stroke="var(--border-strong)" strokeWidth="1.8" />
          <circle
            cx="7"
            cy="7"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.8"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform="rotate(-90 7 7)"
          />
        </svg>
        <span>{pct}%</span>
      </button>

      {open && (
        <div className="ctx-popover">
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>
            <span>上下文窗口已用 {pct}%</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 400, color: 'var(--text-muted)' }}>
              {Math.round(ctxInfo.usedTokens / 1000)}k / {Math.round(ctxInfo.totalWindow / 1000)}k
            </span>
          </div>
          <div className="ctx-bar-track" style={{ marginBottom: 10 }}>
            <div className="ctx-seg-sys" style={{ width: `${Math.max(2, (ctxInfo.segments.system / ctxInfo.totalWindow) * 100)}%` }} />
            <div className="ctx-seg-core" style={{ width: `${Math.max(2, (ctxInfo.segments.coreMemory / ctxInfo.totalWindow) * 100)}%` }} />
            <div className="ctx-seg-tree" style={{ width: `${Math.max(1, (ctxInfo.segments.indexTree / ctxInfo.totalWindow) * 100)}%` }} />
            <div className="ctx-seg-conv" style={{ width: `${(ctxInfo.segments.conversation / ctxInfo.totalWindow) * 100}%` }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12, color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>冻结系统前缀</span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>{ctxInfo.segments.system} tok</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>核心常驻记忆</span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>{ctxInfo.segments.coreMemory} tok</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>外部索引与技能</span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>{ctxInfo.segments.indexTree + ctxInfo.segments.skills} tok</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>当前对话消息</span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>{ctxInfo.segments.conversation} tok</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ChatView({
  bootstrap,
  convId,
  events,
  liveState,
  sessionStats,
  skills = [],
  onSendMessage,
  onAbort,
  onResolveApproval,
  onOpenMemoryFile,
  onNavigateView,
  onTogglePrefetch,
  rightDockOpen,
  onToggleRightDock,
}) {
  const [input, setInput] = useState('');
  const [references, setReferences] = useState([]); // [{ kind: 'memory'|'workspace', path }]
  const [refPickerOpen, setRefPickerOpen] = useState(false);
  const [refFilter, setRefFilter] = useState('');
  const [expandedTools, setExpandedTools] = useState({});
  const [dockTab, setDockTab] = useState('memory');
  const [memoryFiles, setMemoryFiles] = useState([]);
  const [ctxInfo, setCtxInfo] = useState(null);
  const [wsEntries, setWsEntries] = useState({ relPath: '.', entries: [] });

  const textareaRef = useRef(null);
  const endRef = useRef(null);

  const isStreaming = Boolean(liveState?.running);
  const hasChatModel = Boolean(bootstrap?.hasChatModel);
  const autoPrefetch = bootstrap?.config?.memory?.autoPrefetch !== false;
  const apiCfg = bootstrap?.config?.api || {};

  // 自动增高 textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(220, Math.max(44, el.scrollHeight))}px`;
  }, [input]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [events.length, liveState?.assistantDelta, liveState?.reasoningDelta, liveState?.pendingApproval?.approvalId]);

  useEffect(() => {
    Promise.all([
      rpc('memory:list', { includeAssets: false }),
      rpc('app:contextWindow', { convId }),
      rpc('workspace:list', { path: '' }),
    ])
      .then(([files, ctx, ws]) => {
        setMemoryFiles(files);
        setCtxInfo(ctx);
        setWsEntries(ws);
      })
      .catch(() => {});
  }, [convId, events.length, rightDockOpen]);

  // 检测斜杠命令或 @ 引用弹层
  const slashCandidates = useMemo(() => {
    if (!input.startsWith('/') || input.includes(' ')) return [];
    const needle = input.slice(1).toLowerCase();
    const skillCmds = skills
      .filter((s) => s.enabled)
      .map((s) => ({ name: s.name, desc: s.description || '本地技能', isSkill: true }));
    return [...BUILTIN_SLASH, ...skillCmds].filter((c) => c.name.toLowerCase().includes(needle));
  }, [input, skills]);

  const atMatch = useMemo(() => {
    const m = input.match(/(?:^|\s)@([^\s@]*)$/);
    return m ? m[1] : null;
  }, [input]);

  const refCandidates = useMemo(() => {
    const query = (refPickerOpen ? refFilter : atMatch || '').toLowerCase();
    const mem = memoryFiles.map((f) => ({ kind: 'memory', path: f.path, desc: f.description || (f.tier === 'core' ? '核心记忆' : '外部记忆') }));
    const ws = (wsEntries.entries || [])
      .filter((e) => e.type === 'file')
      .map((e) => ({ kind: 'workspace', path: e.path, desc: '工作区文件' }));
    return [...mem, ...ws]
      .filter((item) => !references.some((r) => r.kind === item.kind && r.path === item.path))
      .filter((item) => !query || item.path.toLowerCase().includes(query) || item.desc.toLowerCase().includes(query))
      .slice(0, 14);
  }, [memoryFiles, wsEntries, references, refPickerOpen, refFilter, atMatch]);

  const addReference = (item) => {
    setReferences((prev) => [...prev, { kind: item.kind, path: item.path }]);
    if (atMatch !== null) {
      setInput((prev) => prev.replace(/(?:^|\s)@[^\s@]*$/, (m) => (m.startsWith(' ') ? ' ' : '')));
    }
    setRefPickerOpen(false);
    setRefFilter('');
    textareaRef.current?.focus();
  };

  const removeReference = (idx) => setReferences((prev) => prev.filter((_, i) => i !== idx));

  const submit = async () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    if (trimmed === '/dream' || trimmed === '/memory') {
      setInput('');
      onNavigateView?.('memory');
      return;
    }
    if (trimmed === '/lint') {
      setInput('');
      await onSendMessage('请调用 memory_lint 对当前记忆库进行一次完整健康体检，并总结需要优化的地方。', []);
      return;
    }
    const refsToSend = references;
    setInput('');
    setReferences([]);
    await onSendMessage(trimmed, refsToSend);
  };

  const toggleTool = (id) => setExpandedTools((prev) => ({ ...prev, [id]: !prev[id] }));

  const toolResultByCallId = useMemo(() => {
    const map = new Map();
    for (const ev of events) {
      if (ev.type === 'tool_result' && ev.toolCallId) map.set(ev.toolCallId, ev);
    }
    return map;
  }, [events]);

  const coreFiles = useMemo(() => memoryFiles.filter((f) => f.tier === 'core'), [memoryFiles]);
  const agentName = bootstrap?.config?.agent?.name || 'Palimpsest';

  return (
    <div className="chat-layout">
      <div className="chat-main">
        <div className="chat-scroll">
          {events.length === 0 && !isStreaming ? (
            <div className="chat-empty">
              <img src="./icon.svg" alt="Palimpsest" style={{ width: 54, height: 54, borderRadius: 14 }} />
              <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em' }}>{agentName}</div>
              <div style={{ color: 'var(--text-secondary)', maxWidth: 480, fontSize: 13.5, lineHeight: 1.65 }}>
                本地优先、长期记忆可追溯的智能伴侣。冻结前缀高命中 KV Cache，每轮自动三路混合预取记忆，支持并行只读工具执行。
              </div>

              {!hasChatModel && (
                <div
                  className="card"
                  style={{
                    padding: '12px 16px',
                    borderColor: 'var(--warning)',
                    background: 'var(--warning-soft)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    maxWidth: 500,
                  }}
                >
                  <AlertCircle size={18} style={{ color: 'var(--warning)', flexShrink: 0 }} />
                  <div style={{ textAlign: 'left', fontSize: 13 }}>
                    尚未配置模型接口。只需选择协议并填写地址、Key、模型即可开箱使用。
                  </div>
                  <button className="btn btn-sm btn-primary" onClick={() => onNavigateView?.('settings')}>
                    去配置
                  </button>
                </div>
              )}

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 4 }}>
                {[
                  '回顾一下你目前记住的关键信息',
                  '调用 memory_lint 给记忆库做一次体检',
                  '用 /memory-curator 帮我梳理目录结构',
                ].map((prompt) => (
                  <button
                    key={prompt}
                    className="btn btn-sm"
                    disabled={!hasChatModel}
                    onClick={() => onSendMessage(prompt, [])}
                  >
                    <Sparkles size={12} style={{ color: 'var(--accent)' }} />
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="chat-thread">
              {events.map((ev) => {
                if (ev.type === 'user') {
                  return (
                    <div key={ev.id} style={{ alignSelf: 'flex-end', maxWidth: '82%', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5 }}>
                      {ev.references?.length > 0 && (
                        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                          {ev.references.map((r, i) => (
                            <span key={i} className="tag tag-accent" style={{ fontFamily: 'var(--font-mono)' }}>
                              @{r.path}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="msg-user" style={{ maxWidth: '100%' }}>
                        {ev.content}
                      </div>
                    </div>
                  );
                }
                if (ev.type === 'reasoning') {
                  const opened = Boolean(expandedTools[ev.id]);
                  return (
                    <div key={ev.id} className="reasoning-box">
                      <div
                        style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontWeight: 500 }}
                        onClick={() => toggleTool(ev.id)}
                      >
                        {opened ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        <span>思考过程（{ev.content?.length || 0} 字）</span>
                      </div>
                      {opened && (
                        <div style={{ marginTop: 8, whiteSpace: 'pre-wrap', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                          {ev.content}
                        </div>
                      )}
                    </div>
                  );
                }
                if (ev.type === 'tool_call') {
                  const res = toolResultByCallId.get(ev.toolCallId);
                  const opened = Boolean(expandedTools[ev.id]);
                  const isMcp = String(ev.name || '').startsWith('mcp__');
                  return (
                    <div key={ev.id} className="tool-card">
                      <div className="tool-card-head" onClick={() => toggleTool(ev.id)}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                          {opened ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                          <Wrench size={13} style={{ color: isMcp ? 'var(--warning)' : 'var(--accent)' }} />
                          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500 }}>{ev.name}</span>
                          {isMcp && <span className="tag tag-warning">MCP</span>}
                          {res?.parallel && <span className="tag tag-accent">并行</span>}
                          {res && (
                            <span style={{ color: 'var(--text-muted)', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              — {res.summary}
                            </span>
                          )}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                          {res?.durationMs != null && (
                            <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                              {res.durationMs}ms
                            </span>
                          )}
                          <span className={`tag ${!res ? '' : res.ok ? 'tag-success' : 'tag-danger'}`}>
                            {!res ? '运行中' : res.ok ? '完成' : '失败'}
                          </span>
                        </div>
                      </div>
                      {opened && (
                        <div className="tool-card-body">
                          <div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>入参：</div>
                          <div>{JSON.stringify(ev.args || {}, null, 2)}</div>
                          {res && (
                            <>
                              <div style={{ color: 'var(--text-muted)', marginTop: 10, marginBottom: 4 }}>输出：</div>
                              <div>{res.content}</div>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                }
                if (ev.type === 'compaction') {
                  return (
                    <div key={ev.id} className="card" style={{ padding: '10px 14px', fontSize: 12.5, color: 'var(--text-secondary)' }}>
                      <strong style={{ fontWeight: 600 }}>上下文已自动压缩</strong>（归档早期 {ev.compactedCount} 条消息并触发增量梦境）：{ev.summary}
                    </div>
                  );
                }
                if (ev.type === 'assistant') {
                  return (
                    <div key={ev.id} className="msg-assistant">
                      <Markdown content={ev.content} onOpenMemoryLink={onOpenMemoryFile} />
                      {ev.recallPaths?.length > 0 && (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                          <span style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Brain size={12} /> 预取记忆：
                          </span>
                          {ev.recallPaths.map((p) => (
                            <button
                              key={p}
                              className="tag"
                              style={{ cursor: 'pointer', fontFamily: 'var(--font-mono)' }}
                              onClick={() => onOpenMemoryFile?.(p)}
                            >
                              {p}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }
                if (ev.type === 'error') {
                  return (
                    <div key={ev.id} className="card" style={{ padding: '10px 14px', borderColor: 'var(--danger)', color: 'var(--danger)', fontSize: 13 }}>
                      {ev.aborted ? '已手动中止生成。' : `错误：${ev.message}`}
                    </div>
                  );
                }
                return null;
              })}

              {/* 实时流式反馈 */}
              {liveState?.activeRecall?.length > 0 && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', fontSize: 11.5, color: 'var(--text-muted)' }}>
                  <Brain size={12} style={{ color: 'var(--accent)' }} />
                  <span>主动预取命中 {liveState.activeRecall.length} 片段（{liveState.recallElapsedMs || 0}ms）：</span>
                  {liveState.activeRecall.map((r, i) => (
                    <span key={i} className="tag tag-accent" style={{ fontFamily: 'var(--font-mono)' }}>
                      {r.path}
                    </span>
                  ))}
                </div>
              )}

              {liveState?.retryInfo && (
                <div className="card" style={{ padding: '8px 12px', borderColor: 'var(--warning)', fontSize: 12.5, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <RefreshCw size={13} />
                  <span>
                    连接波动（{liveState.retryInfo.reason}），正在执行第 {liveState.retryInfo.attempt}/{liveState.retryInfo.maxRetries} 次退避重试…
                  </span>
                </div>
              )}

              {liveState?.pendingApproval && (
                <div className="approval-banner">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600 }}>
                    <ShieldAlert size={16} style={{ color: 'var(--warning)' }} />
                    <span>需要确认工具执行：{liveState.pendingApproval.name}</span>
                  </div>
                  <pre style={{ margin: 0, padding: 10, borderRadius: 8, background: 'var(--bg-canvas)', fontFamily: 'var(--font-mono)', fontSize: 12, overflowX: 'auto' }}>
                    {JSON.stringify(liveState.pendingApproval.args || {}, null, 2)}
                  </pre>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-sm btn-primary" onClick={() => onResolveApproval(liveState.pendingApproval.approvalId, 'allow_once')}>
                      允许此次
                    </button>
                    <button className="btn btn-sm" onClick={() => onResolveApproval(liveState.pendingApproval.approvalId, 'allow_session')}>
                      本会话始终允许
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => onResolveApproval(liveState.pendingApproval.approvalId, 'reject')}>
                      拒绝
                    </button>
                  </div>
                </div>
              )}

              {liveState?.reasoningDelta && (
                <div className="reasoning-box">
                  <div style={{ fontWeight: 500, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="pulse-dot" /> 正在思考…
                  </div>
                  <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.65 }}>{liveState.reasoningDelta}</div>
                </div>
              )}

              {liveState?.assistantDelta && (
                <div className="msg-assistant">
                  <Markdown content={liveState.assistantDelta} onOpenMemoryLink={onOpenMemoryFile} />
                </div>
              )}

              <div ref={endRef} />
            </div>
          )}
        </div>

        {/* DeepSeek Harness 级悬浮高级输入盒（InputBar + ContextMeter + StatsPills） */}
        <div className="composer-dock-outer">
          {liveState?.queue?.length > 0 && (
            <div style={{ width: '100%', maxWidth: 796, padding: '6px 12px', borderRadius: 10, background: 'var(--bg-surface-2)', border: '1px solid var(--border)', fontSize: 12, color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between' }}>
              <span>待发送队列（{liveState.queue.length}）：{liveState.queue[0]?.preview}</span>
              <span style={{ color: 'var(--text-muted)' }}>当前回合结束后自动发送</span>
            </div>
          )}

          <div className="composer-card">
            {/* / 斜杠命令弹层 */}
            {slashCandidates.length > 0 && (
              <div className="slash-popover">
                {slashCandidates.map((cmd) => (
                  <button key={cmd.name} className="slash-item" onClick={() => setInput(`/${cmd.name} `)}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>/{cmd.name}</span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{cmd.desc}</span>
                  </button>
                ))}
              </div>
            )}

            {/* @ 记忆/文件引用选择器弹层 */}
            {(refPickerOpen || atMatch !== null) && (
              <div className="slash-popover">
                {refPickerOpen && (
                  <div style={{ padding: '4px 6px 8px' }}>
                    <input
                      className="input"
                      autoFocus
                      style={{ padding: '6px 10px', fontSize: 12.5 }}
                      placeholder="搜索记忆文件或工作区文件作为本轮上下文引用…"
                      value={refFilter}
                      onChange={(e) => setRefFilter(e.target.value)}
                    />
                  </div>
                )}
                {refCandidates.length === 0 ? (
                  <div style={{ padding: 10, fontSize: 12, color: 'var(--text-muted)' }}>无匹配文件</div>
                ) : (
                  refCandidates.map((item) => (
                    <button key={`${item.kind}:${item.path}`} className="slash-item" onClick={() => addReference(item)}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontFamily: 'var(--font-mono)', fontSize: 12.2 }}>
                        {item.kind === 'memory' ? <Brain size={13} style={{ color: 'var(--accent)' }} /> : <FileText size={13} />}
                        {item.path}
                      </span>
                      <span style={{ fontSize: 11.5, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 260 }}>
                        {item.desc}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}

            {/* 已附加的上下文引用 Chip */}
            {references.length > 0 && (
              <div className="composer-chips">
                {references.map((r, idx) => (
                  <span key={`${r.kind}:${r.path}`} className="ref-chip">
                    {r.kind === 'memory' ? <Brain size={11} /> : <FileText size={11} />}
                    <span>{r.path}</span>
                    <button type="button" onClick={() => removeReference(idx)} aria-label="移除引用">
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <textarea
              ref={textareaRef}
              className="composer-textarea"
              placeholder={
                hasChatModel
                  ? '发消息给智能体…（Enter 发送，@ 引用记忆/文件，/ 调用技能）'
                  : '点击下方「配置模型」选择协议并填入接口信息即可开始对话…'
              }
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && refPickerOpen) {
                  setRefPickerOpen(false);
                  return;
                }
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  submit();
                }
              }}
            />

            {/* 底部全交互工具栏 */}
            <div className="composer-toolbar">
              <div className="composer-tools-left">
                <button
                  type="button"
                  className="icon-btn"
                  title="引用记忆或工作区文件 (@)"
                  onClick={() => setRefPickerOpen((v) => !v)}
                >
                  <Plus size={16} />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  title="快捷引用记忆 (@)"
                  onClick={() => {
                    setInput((v) => `${v}${v && !v.endsWith(' ') ? ' ' : ''}@`);
                    textareaRef.current?.focus();
                  }}
                >
                  <AtSign size={15} />
                </button>

                <button
                  type="button"
                  className={`composer-pill-btn ${autoPrefetch ? 'active' : ''}`}
                  onClick={onTogglePrefetch}
                  title="点击切换每轮对话前自动执行三路混合记忆预取"
                >
                  <Brain size={13} />
                  <span>记忆预取 {autoPrefetch ? '开' : '关'}</span>
                </button>

                <button
                  type="button"
                  className="composer-pill-btn"
                  onClick={() => onNavigateView?.('settings')}
                  title="点击配置或切换模型接口"
                >
                  <SlidersHorizontal size={12} />
                  <span>
                    {apiCfg.model
                      ? `${PROTOCOL_BADGE[apiCfg.protocol] || 'OpenAI'} · ${apiCfg.model}`
                      : '配置模型'}
                  </span>
                </button>
              </div>

              <div className="composer-tools-right">
                <ContextRingMeter ctxInfo={ctxInfo} />
                <button
                  type="button"
                  className={`icon-btn ${rightDockOpen ? 'active' : ''}`}
                  onClick={onToggleRightDock}
                  title="展开/收起右侧记忆与工作区抽屉 (⌘\)"
                >
                  <PanelRight size={15} />
                </button>

                {isStreaming ? (
                  <button type="button" className="composer-send-btn stop" onClick={onAbort} title="停止生成">
                    <Square size={13} fill="currentColor" />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="composer-send-btn"
                    disabled={!input.trim() || !hasChatModel}
                    onClick={submit}
                    title="发送 (Enter)"
                  >
                    <ArrowUp size={16} strokeWidth={2.4} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 借鉴 deepseek-harness StatsPills：克制、精准的缓存命中率与速度遥测行 */}
          <div className="composer-stats-dock">
            {sessionStats?.cacheHitPercent != null && (
              <span
                className={`stat-pill ${sessionStats.cacheHitPercent >= 50 ? 'good' : ''}`}
                title={`Prefix Cache 命中 ${sessionStats.cacheReadTokens} / 总输入 ${sessionStats.billedInputTokens} tokens`}
              >
                <Database size={11} />
                Cache 命中 {sessionStats.cacheHitPercent}%
              </span>
            )}
            {sessionStats?.tokensPerSec != null && (
              <span className="stat-pill">
                <Gauge size={11} />
                {sessionStats.tokensPerSec} tok/s
              </span>
            )}
            {sessionStats?.avgTtftMs != null && (
              <span className="stat-pill">首字 {sessionStats.avgTtftMs}ms</span>
            )}
            {sessionStats?.turns > 0 && (
              <span className="stat-pill">
                累计 {Math.round((sessionStats.billedInputTokens + sessionStats.outputTokens) / 100) / 10}k tokens
              </span>
            )}
            {(!sessionStats || sessionStats.turns === 0) && (
              <span>冻结前缀缓存就绪 · 输入 @ 引用记忆或文件 · 输入 / 调用本地技能</span>
            )}
          </div>
        </div>
      </div>

      {/* 右侧可折叠核心记忆与工作区抽屉 */}
      {rightDockOpen && (
        <aside className="right-dock">
          <div style={{ padding: 10, borderBottom: '1px solid var(--border)' }}>
            <div className="seg-control" style={{ width: '100%' }}>
              <button className={`seg-btn ${dockTab === 'memory' ? 'active' : ''}`} style={{ flex: 1, justifyContent: 'center' }} onClick={() => setDockTab('memory')}>
                <Brain size={12} /> 核心记忆
              </button>
              <button className={`seg-btn ${dockTab === 'workspace' ? 'active' : ''}`} style={{ flex: 1, justifyContent: 'center' }} onClick={() => setDockTab('workspace')}>
                <FolderCode size={12} /> 工作区
              </button>
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {dockTab === 'memory' && (
              <>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>常驻核心记忆（点击编辑）</div>
                {coreFiles.map((f) => (
                  <button
                    key={f.path}
                    className="card"
                    style={{ padding: '10px 12px', textAlign: 'left', cursor: 'pointer', color: 'var(--text-primary)' }}
                    onClick={() => onOpenMemoryFile?.(f.path)}
                  >
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600 }}>{f.path}</div>
                    {f.description && <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 3 }}>{f.description}</div>}
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{f.chars} 字符</div>
                  </button>
                ))}
              </>
            )}

            {dockTab === 'workspace' && (
              <>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', wordBreak: 'break-all' }}>
                  {wsEntries.root}
                </div>
                {wsEntries.entries.length === 0 ? (
                  <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>当前工作区为空。</div>
                ) : (
                  wsEntries.entries.map((e) => (
                    <div key={e.path} style={{ fontSize: 12, fontFamily: 'var(--font-mono)', padding: '5px 8px', borderRadius: 7, background: 'var(--bg-surface)' }}>
                      {e.type === 'dir' ? '📁 ' : '📄 '}
                      {e.name}
                    </div>
                  ))
                )}
              </>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
