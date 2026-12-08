import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Send,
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
} from 'lucide-react';
import { rpc } from '../api/transport.js';
import Markdown from './Markdown.jsx';

const BUILTIN_SLASH = [
  { name: 'dream', desc: '立即打开本地梦境引擎 / PR 审核台' },
  { name: 'memory', desc: '切换到记忆中心图谱视图' },
  { name: 'lint', desc: '让智能体运行 MemFS v2 记忆体检' },
];

export default function ChatView({
  bootstrap,
  convId,
  events,
  liveState,
  skills = [],
  onSendMessage,
  onAbort,
  onResolveApproval,
  onOpenMemoryFile,
  onNavigateView,
  rightDockOpen,
  onToggleRightDock,
}) {
  const [input, setInput] = useState('');
  const [expandedTools, setExpandedTools] = useState({});
  const [dockTab, setDockTab] = useState('memory'); // memory | workspace
  const [coreFiles, setCoreFiles] = useState([]);
  const [ctxInfo, setCtxInfo] = useState(null);
  const [wsEntries, setWsEntries] = useState({ relPath: '.', entries: [] });
  const endRef = useRef(null);

  const isStreaming = Boolean(liveState?.running);
  const hasChatModel = Boolean(bootstrap?.hasChatModel);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [events.length, liveState?.assistantDelta, liveState?.reasoningDelta, liveState?.pendingApproval?.approvalId]);

  useEffect(() => {
    if (!rightDockOpen) return;
    Promise.all([
      rpc('memory:list', { includeAssets: false }),
      rpc('app:contextWindow', { convId }),
      rpc('workspace:list', { path: '' }),
    ])
      .then(([files, ctx, ws]) => {
        setCoreFiles(files.filter((f) => f.tier === 'core'));
        setCtxInfo(ctx);
        setWsEntries(ws);
      })
      .catch(() => {});
  }, [rightDockOpen, convId, events.length]);

  const slashCandidates = useMemo(() => {
    if (!input.startsWith('/') || input.includes(' ')) return [];
    const needle = input.slice(1).toLowerCase();
    const skillCmds = skills
      .filter((s) => s.enabled)
      .map((s) => ({ name: s.name, desc: s.description || '本地 Skill', isSkill: true }));
    return [...BUILTIN_SLASH, ...skillCmds].filter((c) => c.name.toLowerCase().includes(needle));
  }, [input, skills]);

  const submit = async () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    if (trimmed === '/dream') {
      setInput('');
      onNavigateView?.('memory');
      return;
    }
    if (trimmed === '/memory') {
      setInput('');
      onNavigateView?.('memory');
      return;
    }
    if (trimmed === '/lint') {
      setInput('');
      await onSendMessage('请调用 memory_lint 对当前记忆库进行一次完整健康体检，并总结需要优化的地方。');
      return;
    }
    setInput('');
    await onSendMessage(trimmed);
  };

  const toggleTool = (id) => setExpandedTools((prev) => ({ ...prev, [id]: !prev[id] }));

  // 合并 tool_call 与 tool_result 便于渲染紧凑富卡片
  const toolResultByCallId = useMemo(() => {
    const map = new Map();
    for (const ev of events) {
      if (ev.type === 'tool_result' && ev.toolCallId) map.set(ev.toolCallId, ev);
    }
    return map;
  }, [events]);

  const agentName = bootstrap?.config?.agent?.name || 'Palimpsest';

  return (
    <div className="chat-layout">
      <div className="chat-main">
        <div className="chat-scroll">
          {events.length === 0 && !isStreaming ? (
            <div className="chat-empty">
              <img src="./icon.svg" alt="Palimpsest" style={{ width: 58, height: 58, borderRadius: 15 }} />
              <div style={{ fontSize: 21, fontWeight: 650, letterSpacing: '-0.02em' }}>{agentName}</div>
              <div style={{ color: 'var(--text-secondary)', maxWidth: 500, fontSize: 13.5 }}>
                Palimpsest（重卷）· 本地优先的四层混合记忆智能体。每轮对话前自动触发 FTS5 + 向量 + HippoRAG 2 图谱扩散预取，并在隔离分支中持续演化记忆。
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
                    maxWidth: 540,
                  }}
                >
                  <AlertCircle size={18} style={{ color: 'var(--warning)', flexShrink: 0 }} />
                  <div style={{ textAlign: 'left', fontSize: 12.8 }}>
                    尚未配置可用模型端点。请点击右侧按钮填写 DeepSeek / OpenAI 兼容 Key，或自动连接本机 Ollama。
                  </div>
                  <button className="btn btn-sm btn-primary" onClick={() => onNavigateView?.('settings')}>
                    去配置
                  </button>
                </div>
              )}

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 6 }}>
                {[
                  '帮我回顾一下你现在记住的核心信息',
                  '调用 memory_lint 给当前记忆库做一次体检',
                  '用 /memory-curator 帮我梳理项目与参考资料目录',
                ].map((prompt) => (
                  <button
                    key={prompt}
                    className="btn btn-sm"
                    disabled={!hasChatModel}
                    onClick={() => onSendMessage(prompt)}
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
                    <div key={ev.id} className="msg-user">
                      {ev.content}
                    </div>
                  );
                }
                if (ev.type === 'reasoning') {
                  const opened = Boolean(expandedTools[ev.id]);
                  return (
                    <div key={ev.id} className="reasoning-box">
                      <div
                        style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontWeight: 550 }}
                        onClick={() => toggleTool(ev.id)}
                      >
                        {opened ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        <span>思考过程（{ev.content?.length || 0} 字）</span>
                      </div>
                      {opened && (
                        <div style={{ marginTop: 8, whiteSpace: 'pre-wrap', color: 'var(--text-secondary)' }}>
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
                          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 560 }}>{ev.name}</span>
                          {isMcp && <span className="tag tag-warning">MCP</span>}
                          {res && (
                            <span style={{ color: 'var(--text-muted)', fontSize: 11.8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              — {res.summary}
                            </span>
                          )}
                        </div>
                        <span className={`tag ${!res ? '' : res.ok ? 'tag-success' : 'tag-danger'}`}>
                          {!res ? '执行中' : res.ok ? '完成' : '失败'}
                        </span>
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
                    <div key={ev.id} className="card" style={{ padding: '10px 13px', fontSize: 12.2, color: 'var(--text-secondary)' }}>
                      <strong>上下文已自动压缩</strong>（归档早期 {ev.compactedCount} 条消息并触发增量梦境）：{ev.summary}
                    </div>
                  );
                }
                if (ev.type === 'assistant') {
                  return (
                    <div key={ev.id} className="msg-assistant">
                      <Markdown content={ev.content} onOpenMemoryLink={onOpenMemoryFile} />
                      {ev.recallPaths?.length > 0 && (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                          <span style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Brain size={11} /> 本轮主动预取：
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
                    <div key={ev.id} className="card" style={{ padding: '10px 12px', borderColor: 'var(--danger)', color: 'var(--danger)', fontSize: 12.8 }}>
                      {ev.aborted ? '已手动中止生成。' : `错误：${ev.message}`}
                    </div>
                  );
                }
                return null;
              })}

              {/* 实时流式状态：主动预取 / 重试 / 思考 / 审批 / 输出 */}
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
                <div className="card" style={{ padding: '8px 12px', borderColor: 'var(--warning)', fontSize: 12.2, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <RefreshCw size={13} />
                  <span>
                    网络/服务端波动（{liveState.retryInfo.reason}），正在执行第 {liveState.retryInfo.attempt}/{liveState.retryInfo.maxRetries} 次指数退避重试…
                  </span>
                </div>
              )}

              {liveState?.pendingApproval && (
                <div className="approval-banner">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600 }}>
                    <ShieldAlert size={16} style={{ color: 'var(--warning)' }} />
                    <span>需要你审批工具执行：{liveState.pendingApproval.name}</span>
                  </div>
                  <pre
                    style={{
                      margin: 0,
                      padding: 9,
                      borderRadius: 8,
                      background: 'var(--bg-canvas)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 11.8,
                      overflowX: 'auto',
                    }}
                  >
                    {JSON.stringify(liveState.pendingApproval.args || {}, null, 2)}
                  </pre>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => onResolveApproval(liveState.pendingApproval.approvalId, 'allow_once')}
                    >
                      允许此次执行
                    </button>
                    <button
                      className="btn btn-sm"
                      onClick={() => onResolveApproval(liveState.pendingApproval.approvalId, 'allow_session')}
                    >
                      本会话始终允许此类工具
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => onResolveApproval(liveState.pendingApproval.approvalId, 'reject')}
                    >
                      拒绝
                    </button>
                  </div>
                </div>
              )}

              {liveState?.reasoningDelta && (
                <div className="reasoning-box">
                  <div style={{ fontWeight: 550, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="pulse-dot" /> 正在思考…
                  </div>
                  <div style={{ whiteSpace: 'pre-wrap' }}>{liveState.reasoningDelta}</div>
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

        {/* 底部输入区 */}
        <div className="composer-wrap">
          <div className="composer-box">
            {slashCandidates.length > 0 && (
              <div className="slash-popover">
                {slashCandidates.map((cmd) => (
                  <button
                    key={cmd.name}
                    className="slash-item"
                    onClick={() => setInput(`/${cmd.name} `)}
                  >
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>/{cmd.name}</span>
                    <span style={{ fontSize: 11.8, color: 'var(--text-muted)' }}>{cmd.desc}</span>
                  </button>
                ))}
              </div>
            )}

            <textarea
              className="composer-textarea"
              placeholder={
                hasChatModel
                  ? '输入消息，Enter 发送，Shift+Enter 换行，输入 / 调用本地技能或命令…'
                  : '请先在「设置」中配置模型端点，或直接浏览「记忆中心」'
              }
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  submit();
                }
              }}
            />

            <div className="composer-footer">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.8, color: 'var(--text-muted)' }}>
                <span className="tag">
                  模型：{bootstrap?.config?.routing?.chat?.model || '未配置'}
                </span>
                {bootstrap?.config?.memory?.autoPrefetch !== false && (
                  <span className="tag tag-accent">三路混合预取 ON</span>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button className="icon-btn" onClick={onToggleRightDock} title="展开/收起右侧抽屉 (⌘\)">
                  <PanelRight size={15} />
                </button>
                {isStreaming ? (
                  <button className="btn btn-sm btn-danger" onClick={onAbort}>
                    <Square size={12} /> 停止
                  </button>
                ) : (
                  <button className="btn btn-sm btn-primary" disabled={!input.trim() || !hasChatModel} onClick={submit}>
                    <Send size={12} /> 发送
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 右侧可折叠记忆与工作区抽屉 */}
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

          <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {dockTab === 'memory' && (
              <>
                {ctxInfo && (
                  <div className="card" style={{ padding: 11 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.8, marginBottom: 6 }}>
                      <span style={{ color: 'var(--text-secondary)' }}>上下文窗口</span>
                      <span style={{ fontFamily: 'var(--font-mono)' }}>{Math.round(ctxInfo.ratio * 100)}%</span>
                    </div>
                    <div className="ctx-bar-track">
                      <div className="ctx-seg-sys" style={{ width: `${Math.max(2, (ctxInfo.segments.system / ctxInfo.totalWindow) * 100)}%` }} />
                      <div className="ctx-seg-core" style={{ width: `${Math.max(2, (ctxInfo.segments.coreMemory / ctxInfo.totalWindow) * 100)}%` }} />
                      <div className="ctx-seg-tree" style={{ width: `${Math.max(1, (ctxInfo.segments.indexTree / ctxInfo.totalWindow) * 100)}%` }} />
                      <div className="ctx-seg-conv" style={{ width: `${(ctxInfo.segments.conversation / ctxInfo.totalWindow) * 100}%` }} />
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
                      {ctxInfo.usedTokens.toLocaleString()} / {ctxInfo.totalWindow.toLocaleString()} tokens
                    </div>
                  </div>
                )}

                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>常驻核心记忆（点击编辑）</div>
                {coreFiles.map((f) => (
                  <button
                    key={f.path}
                    className="card"
                    style={{
                      padding: '9px 11px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      color: 'var(--text-primary)',
                    }}
                    onClick={() => onOpenMemoryFile?.(f.path)}
                  >
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600 }}>{f.path}</div>
                    {f.description && (
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 3 }}>{f.description}</div>
                    )}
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
                  <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>当前工作区目录为空。</div>
                ) : (
                  wsEntries.entries.map((e) => (
                    <div key={e.path} style={{ fontSize: 12.2, fontFamily: 'var(--font-mono)', padding: '4px 6px', borderRadius: 6, background: 'var(--bg-surface)' }}>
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
