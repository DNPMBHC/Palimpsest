import React, { useEffect, useMemo, useState } from 'react';

function formatHistoryDate(value) {
  if (!value) return '未知时间';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '未知时间' : date.toLocaleString('zh-CN');
}

function statusLabel(record) {
  if (record.stalled) return '疑似卡住';
  if (record.status === 'running') return '进行中';
  if (record.status === 'paused') return '已暂停';
  if (record.status === 'done') return '已完成';
  if (record.status === 'cancelled') return '已取消 · 可继续';
  if (record.status === 'error') return '失败 · 可继续';
  return '可继续';
}

export default function ImportHistoryPanel({ records, loading, error, busyId, onRefresh, onOpen, onDelete }) {
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [confirmIds, setConfirmIds] = useState([]);
  const [purge, setPurge] = useState(true);
  const selectedRecords = useMemo(() => records.filter((record) => selectedIds.has(record.id)), [records, selectedIds]);
  const confirmingRecords = records.filter((record) => confirmIds.includes(record.id));
  const allVisibleSelected = records.length > 0 && records.slice(0, 50).every((record) => selectedIds.has(record.id));

  useEffect(() => {
    setSelectedIds((previous) => new Set([...previous].filter((id) => records.some((record) => record.id === id))));
  }, [records]);

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(records.slice(0, 50).map((record) => record.id)));
    }
  };

  const beginDelete = (ids) => {
    if (busyId || !ids.length) return;
    setPurge(true);
    setConfirmIds(ids);
  };
  const confirmDelete = async () => {
    if (!confirmIds.length || busyId) return;
    const ids = confirmIds;
    setConfirmIds([]);
    await onDelete(ids, { purge, force: confirmingRecords.some((record) => ['running', 'paused'].includes(record.status)) });
    setSelectedIds((previous) => new Set([...previous].filter((id) => !ids.includes(id))));
  };

  return (
    <section className="plm-import-history" aria-label="最近分析">
      <div className="plm-import-history-heading">
        <div>
          <div className="plm-imp-h2">最近分析{records.length > 0 ? `（${records.length}）` : ''}</div>
          <div className="plm-imp-meta">继续上次进度或查看成果，已完成分段自动复用</div>
        </div>
        <div className="plm-import-history-tools">
          {records.length > 0 && (
            <button type="button" className="plm-btn plm-btn-sm" disabled={Boolean(busyId)} onClick={toggleSelectAll}>
              {allVisibleSelected ? '取消全选' : '全选'}
            </button>
          )}
          {selectedRecords.length > 0 && (
            <button type="button" className="plm-btn plm-btn-sm plm-btn-danger-quiet" disabled={Boolean(busyId)} onClick={() => beginDelete(selectedRecords.map((record) => record.id))}>
              删除所选（{selectedRecords.length}）
            </button>
          )}
          <button type="button" className="plm-btn plm-btn-sm" disabled={loading || Boolean(busyId)} onClick={onRefresh}>
            {loading ? '查找中…' : '刷新'}
          </button>
        </div>
      </div>

      {error && <div className="plm-imp-meta" style={{ color: 'var(--plm-danger)' }} role="status">{error}</div>}
      {!loading && !error && !records.length && (
        <div className="plm-import-history-empty">暂无最近分析记录，上传新文件后会自动出现在这里。</div>
      )}

      {records.length > 0 && (
        <div className="plm-import-history-list" role="list" aria-label="分析记录">
          {records.slice(0, 50).map((record) => {
            const confirming = confirmIds.includes(record.id);
            const active = ['running', 'paused'].includes(record.status);
            const totalWin = record.sourceWindowIds?.length || record.total || 0;
            return (
              <div className="plm-import-history-card" role="listitem" key={record.id}>
                <div className="plm-import-history-main">
                  <input
                    aria-label={`选择${record.sourceName || '分析记录'}`}
                    type="checkbox"
                    checked={selectedIds.has(record.id)}
                    onChange={(event) => setSelectedIds((previous) => {
                      const next = new Set(previous);
                      if (event.target.checked) next.add(record.id); else next.delete(record.id);
                      return next;
                    })}
                  />
                  <div className="plm-import-history-info">
                    <div className="plm-import-history-title" title={record.sourceName || '聊天记录分析'}>
                      {record.sourceName || '聊天记录分析'}
                    </div>
                    <div className="plm-import-history-sub">
                      <span className="plm-import-history-status">
                        <i className={record.status === 'done' ? 'complete' : active ? 'active' : 'idle'} aria-hidden="true" />
                        {statusLabel(record)}
                      </span>
                      <span>·</span>
                      <span>{record.archivedSegments || 0}/{totalWin} 窗口</span>
                      <span>·</span>
                      <span>{formatHistoryDate(record.updatedAt || record.createdAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="plm-import-history-actions">
                  {confirming && confirmIds[0] !== record.id ? (
                    <span className="plm-imp-meta">将一并删除</span>
                  ) : confirming ? (
                    <>
                      <label className="plm-import-purge-option">
                        <input type="checkbox" checked={purge} onChange={(event) => setPurge(event.target.checked)} />
                        清除缓存
                      </label>
                      <button type="button" className="plm-btn plm-btn-sm plm-btn-danger-quiet" disabled={Boolean(busyId)} onClick={confirmDelete}>
                        {active ? '取消并删除' : '确认删除'}
                      </button>
                      <button type="button" className="plm-btn plm-btn-sm" onClick={() => setConfirmIds([])}>保留</button>
                    </>
                  ) : (
                    <>
                      <button type="button" className="plm-btn plm-btn-sm plm-btn-primary" disabled={Boolean(busyId)} onClick={() => onOpen(record)}>
                        {busyId === record.id ? '处理中…' : active ? '查看进度' : '打开'}
                      </button>
                      <button type="button" className="plm-btn plm-btn-sm plm-btn-danger-quiet" disabled={Boolean(busyId)} onClick={() => beginDelete([record.id])} aria-label={`删除${record.sourceName || '分析记录'}`}>
                        {active ? '取消' : '删除'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
