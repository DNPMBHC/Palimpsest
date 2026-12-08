import React, { useState } from 'react';
import { Sparkles, Check, XCircle, GitBranch, Play, Wrench } from 'lucide-react';
import ModalDialog from './ModalDialog.jsx';
import { rpc } from '../api/transport.js';

export default function DreamReviewModal({ open, onClose, runs = [], hasDreamModel, onUpdated }) {
  const [focusPrompt, setFocusPrompt] = useState('');
  const [mergePolicy, setMergePolicy] = useState('review');
  const [running, setRunning] = useState(false);
  const [actionBusy, setActionBusy] = useState('');
  const [error, setError] = useState('');
  const [selectedRunId, setSelectedRunId] = useState(runs[0]?.id || '');

  const currentRun = runs.find((r) => r.id === selectedRunId) || runs[0] || null;

  const trigger = async (forceLintOnly = false) => {
    setRunning(true);
    setError('');
    try {
      const res = await rpc('dream:run', { focusPrompt, mergePolicy, forceLintOnly });
      setSelectedRunId(res.id);
      await onUpdated?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setRunning(false);
    }
  };

  const handleApprove = async (runId) => {
    setActionBusy(runId);
    setError('');
    try {
      await rpc('dream:approve', { runId });
      await onUpdated?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionBusy('');
    }
  };

  const handleReject = async (runId) => {
    setActionBusy(runId);
    setError('');
    try {
      await rpc('dream:reject', { runId });
      await onUpdated?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionBusy('');
    }
  };

  const statusBadge = (status) => {
    if (status === 'pending_review') return <span className="tag tag-accent">待审核 PR</span>;
    if (status === 'merged') return <span className="tag tag-success">已合并</span>;
    if (status === 'rejected') return <span className="tag tag-danger">已驳回</span>;
    if (status === 'running') return <span className="tag tag-warning">运行中</span>;
    if (status === 'no_changes') return <span className="tag">无变更</span>;
    return <span className="tag tag-danger">失败</span>;
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="本地梦境引擎 · Sleep-time Compute & PR 审核台"
      subtitle="在隔离 Git Worktree 分支中完成异步反思、A-MEM 双向链接整理与双时态事实演进，审核 Diff 后零风险合并"
      width={940}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* 触发控制栏 */}
        <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              className="input"
              style={{ flex: 1, minWidth: 220 }}
              placeholder="可选：给本次梦境指定反思重点（例如：整理近期项目决策、补全人物关系双向链接）"
              value={focusPrompt}
              onChange={(e) => setFocusPrompt(e.target.value)}
            />
            <select className="select" style={{ width: 165 }} value={mergePolicy} onChange={(e) => setMergePolicy(e.target.value)}>
              <option value="review">生成待审核 PR（推荐）</option>
              <option value="auto">反思后自动合并</option>
            </select>
            <button
              className="btn btn-primary"
              disabled={running || !hasDreamModel}
              onClick={() => trigger(false)}
              title={!hasDreamModel ? '请先在设置页配置梦境模型' : ''}
            >
              <Sparkles size={14} />
              {running ? '梦境反思中...' : '启动深度梦境'}
            </button>
            <button className="btn" disabled={running} onClick={() => trigger(true)} title="无需模型，在隔离分支自动修复 MemFS 规范并生成 PR">
              <Wrench size={14} />
              离线规范整理
            </button>
          </div>
          {!hasDreamModel && (
            <div style={{ fontSize: 12, color: 'var(--warning)' }}>
              提示：当前尚未配置梦境模型端点，可使用「离线规范整理」体验完整 Worktree PR 流程，或在「设置 → 模型端点」配置独立低成本梦境模型。
            </div>
          )}
          {error && <div style={{ fontSize: 12.5, color: 'var(--danger)' }}>{error}</div>}
        </div>

        {/* 历史与 PR 审阅双栏 */}
        <div style={{ display: 'flex', gap: 14, minHeight: 360 }}>
          <div style={{ width: 250, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 440, overflowY: 'auto' }}>
            {runs.length === 0 && (
              <div style={{ color: 'var(--text-muted)', fontSize: 12.5, padding: 10 }}>尚未运行过本地梦境整理。</div>
            )}
            {runs.map((r) => (
              <button
                key={r.id}
                onClick={() => setSelectedRunId(r.id)}
                style={{
                  textAlign: 'left',
                  padding: '10px 11px',
                  borderRadius: 10,
                  border: `1px solid ${currentRun?.id === r.id ? 'var(--accent)' : 'var(--border)'}`,
                  background: currentRun?.id === r.id ? 'var(--accent-soft)' : 'var(--bg-surface-2)',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                  <span style={{ fontSize: 11.5, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                    {r.startedAt?.slice(5, 16).replace('T', ' ')}
                  </span>
                  {statusBadge(r.status)}
                </div>
                <div style={{ fontSize: 12.5, marginTop: 5, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {r.summary || r.focusPrompt || '离线记忆整理'}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                  {r.files?.length || 0} 个文件变更 · {r.factChanges?.length || 0} 条事实
                </div>
              </button>
            ))}
          </div>

          <div style={{ flex: 1, minWidth: 0, maxHeight: 440, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {!currentRun && (
              <div style={{ color: 'var(--text-muted)', padding: 20, textAlign: 'center' }}>
                点击上方按钮触发一次本地梦境，或在左侧选择历史记录查看 Diff。
              </div>
            )}
            {currentRun && (
              <>
                <div className="card" style={{ padding: 13 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <GitBranch size={14} />
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{currentRun.branch}</span>
                      {statusBadge(currentRun.status)}
                    </div>
                    {currentRun.status === 'pending_review' && (
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          className="btn btn-sm btn-danger"
                          disabled={actionBusy === currentRun.id}
                          onClick={() => handleReject(currentRun.id)}
                        >
                          <XCircle size={13} />
                          驳回丢弃
                        </button>
                        <button
                          className="btn btn-sm btn-primary"
                          disabled={actionBusy === currentRun.id}
                          onClick={() => handleApprove(currentRun.id)}
                        >
                          <Check size={13} />
                          批准合并到主记忆
                        </button>
                      </div>
                    )}
                  </div>
                  <div style={{ marginTop: 8, fontSize: 13 }}>{currentRun.summary || '（无摘要）'}</div>
                  {currentRun.error && <div style={{ marginTop: 6, color: 'var(--danger)', fontSize: 12 }}>{currentRun.error}</div>}
                </div>

                {currentRun.factChanges?.length > 0 && (
                  <div className="card" style={{ padding: 12 }}>
                    <div style={{ fontWeight: 600, fontSize: 12.5, marginBottom: 8 }}>待写入 / 演化的双时态事实</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {currentRun.factChanges.map((f, i) => (
                        <div key={i} style={{ fontSize: 12, padding: '6px 9px', borderRadius: 7, background: 'var(--bg-surface-2)' }}>
                          <strong>{f.subject}</strong> · {f.predicate} → <span style={{ color: 'var(--accent)' }}>{f.object}</span>
                          <span style={{ color: 'var(--text-muted)', marginLeft: 8 }}>({f.sourcePath})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {(currentRun.files || []).map((file) => (
                  <div key={file.path} className="diff-file-card">
                    <div className="diff-file-header">
                      <span>{file.path}</span>
                      <span style={{ display: 'flex', gap: 8, fontSize: 11 }}>
                        <span style={{ color: 'var(--success)' }}>+{file.additions}</span>
                        <span style={{ color: 'var(--danger)' }}>-{file.deletions}</span>
                      </span>
                    </div>
                    <div className="diff-lines">
                      {file.lines.map((ln, idx) => (
                        <div key={idx} className={`diff-line ${ln.type}`}>
                          {ln.type === 'hunk' ? (
                            <span>{ln.text}</span>
                          ) : (
                            <>
                              <span className="diff-ln">{ln.oldNum ?? ''}</span>
                              <span className="diff-ln">{ln.newNum ?? ''}</span>
                              <span className="diff-sign">{ln.type === 'add' ? '+' : ln.type === 'del' ? '-' : ' '}</span>
                              <span>{ln.text}</span>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}
