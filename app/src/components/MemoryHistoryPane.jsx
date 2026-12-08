import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Copy, Check, GitCommitHorizontal } from 'lucide-react';
import { rpc } from '../api/transport.js';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function MemoryHistoryPane({ history, onRefresh, onOpenFile }) {
  const commits = history?.commits || [];
  const [selectedHash, setSelectedHash] = useState(commits[0]?.hash || '');
  const [diffData, setDiffData] = useState(null);
  const [loadingDiff, setLoadingDiff] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);

  useEffect(() => {
    if (commits.length > 0 && (!selectedHash || !commits.some((c) => c.hash === selectedHash))) {
      setSelectedHash(commits[0].hash);
    }
  }, [commits, selectedHash]);

  useEffect(() => {
    if (!selectedHash) {
      setDiffData(null);
      return;
    }
    let alive = true;
    setLoadingDiff(true);
    rpc('memory:commitDiff', { hash: selectedHash })
      .then((res) => {
        if (alive) setDiffData(res);
      })
      .catch(() => {
        if (alive) setDiffData(null);
      })
      .finally(() => {
        if (alive) setLoadingDiff(false);
      });
    return () => {
      alive = false;
    };
  }, [selectedHash]);

  // 将 26 周单元格按列分组，并标注月份标签
  const weeks = useMemo(() => {
    const cells = history?.heatmap?.cells || [];
    const cols = [];
    let current = [];
    for (const cell of cells) {
      if (cell.dow === 0 && current.length > 0) {
        cols.push(current);
        current = [];
      }
      current.push(cell);
    }
    if (current.length > 0) cols.push(current);

    let lastMonth = -1;
    return cols.map((col) => {
      const m = col[0]?.month;
      const showMonth = m !== undefined && m !== lastMonth;
      if (showMonth) lastMonth = m;
      return { cells: col, monthLabel: showMonth ? MONTH_NAMES[m] : '' };
    });
  }, [history]);

  const copyHash = () => {
    if (!diffData?.shortHash) return;
    navigator.clipboard?.writeText(diffData.shortHash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 1400);
  };

  return (
    <div className="card history-card">
      {/* 顶部 6 个月紫色热力图 */}
      <div className="heatmap-section">
        <div className="heatmap-head">
          <span>最近的记忆演化</span>
          <button className="icon-btn" onClick={onRefresh} title="刷新 Git 提交历史">
            <RefreshCw size={13} />
          </button>
        </div>

        <div className="heatmap-grid-wrap">
          <div className="heatmap-days">
            <span />
            <span>Mon</span>
            <span />
            <span>Wed</span>
            <span />
            <span>Fri</span>
            <span />
          </div>
          <div className="heatmap-weeks">
            {weeks.map((w, wi) => (
              <div key={wi} className="heatmap-week-col">
                <div className="heatmap-month-label">{w.monthLabel}</div>
                {w.cells.map((c) => (
                  <div
                    key={c.date}
                    className={`heatmap-cell lvl-${c.level}`}
                    title={`${c.date}：${c.count} 次记忆变更`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="heatmap-foot">
          <span>过去 6 个月共 {history?.totalLast6Months ?? commits.length} 次记忆演化</span>
          <div className="heatmap-scale">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((lvl) => (
              <span key={lvl} className={`heatmap-cell lvl-${lvl}`} style={{ display: 'inline-block' }} />
            ))}
            <span>More</span>
          </div>
        </div>
      </div>

      {/* 下半区：左侧时间线 + 右侧带行号红绿 Diff 卡片 */}
      <div className="history-body">
        <div className="commit-timeline">
          {commits.length === 0 && (
            <div style={{ padding: 14, color: 'var(--text-muted)', fontSize: 12 }}>暂无提交历史</div>
          )}
          {commits.map((c) => (
            <button
              key={c.hash}
              className={`commit-item ${selectedHash === c.hash ? 'active' : ''}`}
              onClick={() => setSelectedHash(c.hash)}
            >
              <div className="commit-msg">{c.message}</div>
              <div className="commit-meta">{c.relativeTime || c.date?.slice(0, 10)}</div>
            </button>
          ))}
        </div>

        <div className="diff-viewer">
          {loadingDiff && <div style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>正在加载变更详情...</div>}
          {!loadingDiff && diffData && (
            <>
              <div className="diff-commit-head">
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>{diffData.message}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 3, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <GitCommitHorizontal size={12} />
                    <span>{diffData.author}</span>
                    <span>·</span>
                    <span>{diffData.relativeTime}</span>
                  </div>
                </div>
                <button className="btn btn-sm btn-ghost" onClick={copyHash} style={{ fontFamily: 'var(--font-mono)' }}>
                  {diffData.shortHash}
                  {copiedHash ? <Check size={12} /> : <Copy size={12} />}
                </button>
              </div>

              {diffData.files.length === 0 && (
                <div style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>此次提交无文本行变更。</div>
              )}

              {diffData.files.map((file) => (
                <div key={file.path} className="diff-file-card">
                  <div className="diff-file-header">
                    <span
                      style={{ cursor: 'pointer' }}
                      onClick={() => onOpenFile?.(file.path)}
                      title="点击在文件编辑器中打开"
                    >
                      {file.path}
                    </span>
                    <span style={{ display: 'flex', gap: 8, fontSize: 11 }}>
                      <span style={{ color: 'var(--success)' }}>+{file.additions}</span>
                      <span style={{ color: 'var(--danger)' }}>-{file.deletions}</span>
                    </span>
                  </div>
                  <div className="diff-lines">
                    {file.lines.slice(0, 260).map((ln, idx) => (
                      <div key={idx} className={`diff-line ${ln.type}`}>
                        {ln.type === 'hunk' ? (
                          <span>{ln.text}</span>
                        ) : (
                          <>
                            <span className="diff-ln">{ln.oldNum ?? ''}</span>
                            <span className="diff-ln">{ln.newNum ?? ''}</span>
                            <span className="diff-sign">
                              {ln.type === 'add' ? '+' : ln.type === 'del' ? '-' : ' '}
                            </span>
                            <span>{ln.text}</span>
                          </>
                        )}
                      </div>
                    ))}
                    {file.lines.length > 260 && (
                      <div style={{ padding: '6px 12px', color: 'var(--text-muted)', fontSize: 11 }}>
                        … 余下 {file.lines.length - 260} 行已折叠
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
