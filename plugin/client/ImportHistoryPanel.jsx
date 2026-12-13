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
  const [purge, setPurge] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const selectedRecords = useMemo(() => records.filter((record) => selectedIds.has(record.id)), [records, selectedIds]);
  const confirmingRecords = records.filter((record) => confirmIds.includes(record.id));

  useEffect(() => {
    setSelectedIds((previous) => new Set([...previous].filter((id) => records.some((record) => record.id === id))));
  }, [records]);

  useEffect(() => {
    if (!confirmIds.length) { setSecondsLeft(0); return undefined; }
    setSecondsLeft(3);
    const interval = setInterval(() => setSecondsLeft((value) => Math.max(0, value - 1)), 1000);
    const timeout = setTimeout(() => setConfirmIds([]), 3000);
    return () => { clearInterval(interval); clearTimeout(timeout); };
  }, [confirmIds]);

  const beginDelete = (ids) => {
    if (busyId) return;
    setPurge(false);
    setConfirmIds(ids);
  };
  const confirmDelete = async () => {
    if (secondsLeft > 0 || !confirmIds.length) return;
    const ids = confirmIds;
    setConfirmIds([]);
    await onDelete(ids, { purge, force: confirmingRecords.some((record) => ['running', 'paused'].includes(record.status)) });
    setSelectedIds((previous) => new Set([...previous].filter((id) => !ids.includes(id))));
    setPurge(false);
  };

  return (
    <section className="plm-import-history" aria-label="最近分析">
      <div className="plm-import-history-heading">
        <div><strong>最近分析</strong><div className="plm-field-hint">打开上次进度或成果，已完成窗口会自动复用。</div></div>
        <div className="plm-import-history-tools">
          {selectedRecords.length > 0 && <button type="button" className="plm-btn plm-btn-sm" disabled={Boolean(busyId)} onClick={() => beginDelete(selectedRecords.map((record) => record.id))}>删除所选（{selectedRecords.length}）</button>}
          <button type="button" className="plm-btn plm-btn-sm" disabled={loading || Boolean(busyId)} onClick={onRefresh}>{loading ? '查找中…' : '刷新记录'}</button>
        </div>
      </div>
      {error && <div className="plm-field-hint" role="status">{error}</div>}
      {!loading && !error && !records.length && <div className="plm-field-hint">暂无分析记录；也可在下方选择已有存档文件夹。</div>}
      {records.length > 0 && <div className="plm-import-history-table" role="table" aria-label="分析记录">
        <div className="plm-import-history-table-head" role="row">
          <span role="columnheader"><input aria-label="全选分析记录" type="checkbox" checked={records.length > 0 && selectedIds.size === records.length} onChange={(event) => setSelectedIds(event.target.checked ? new Set(records.map((record) => record.id)) : new Set())} /></span>
          <span role="columnheader">名称</span><span role="columnheader">时间</span><span role="columnheader">窗口 n/m</span><span role="columnheader">状态</span><span role="columnheader">操作</span>
        </div>
        {records.slice(0, 50).map((record) => {
          const confirming = confirmIds.includes(record.id);
          const active = ['running', 'paused'].includes(record.status);
          return <div className="plm-import-history-row" role="row" key={record.id}>
            <span role="cell"><input aria-label={`选择${record.sourceName || '分析记录'}`} type="checkbox" checked={selectedIds.has(record.id)} onChange={(event) => setSelectedIds((previous) => {
              const next = new Set(previous);
              if (event.target.checked) next.add(record.id); else next.delete(record.id);
              return next;
            })} /></span>
            <span role="cell" className="plm-import-history-title" title={record.sourceName || '聊天记录分析'}>{record.sourceName || '聊天记录分析'}</span>
            <span role="cell" className="plm-import-history-cell">{formatHistoryDate(record.updatedAt || record.createdAt)}</span>
            <span role="cell" className="plm-import-history-cell">{record.archivedSegments || 0}/{record.sourceWindowIds?.length || record.total || 0}</span>
            <span role="cell" className="plm-import-history-status"><i className={record.status === 'done' ? 'complete' : active ? 'active' : 'idle'} aria-hidden="true" />{statusLabel(record)}</span>
            <span role="cell" className="plm-import-history-actions">
              {confirming && confirmIds[0] !== record.id ? <span className="plm-import-history-cell">将一并删除</span> : confirming ? <>
                <label className="plm-import-purge-option"><input type="checkbox" checked={purge} onChange={(event) => setPurge(event.target.checked)} />同时清除分析缓存</label>
                <button type="button" className="plm-btn plm-btn-sm plm-btn-danger-quiet" disabled={secondsLeft > 0 || Boolean(busyId)} onClick={confirmDelete}>{secondsLeft ? `确认（${secondsLeft}）` : active ? '取消并删除' : '确认删除'}</button>
                <button type="button" className="plm-btn plm-btn-sm" onClick={() => setConfirmIds([])}>保留</button>
              </> : <>
                {active && <button type="button" className="plm-btn plm-btn-sm" disabled={Boolean(busyId)} onClick={() => beginDelete([record.id])}>取消并删除</button>}
                <button type="button" className="plm-btn plm-btn-sm plm-btn-primary" disabled={Boolean(busyId)} onClick={() => onOpen(record)}>{busyId === record.id ? '处理中…' : active ? '查看进度' : '打开分析'}</button>
                {!active && <button type="button" className="plm-btn plm-btn-sm plm-btn-danger-quiet" disabled={Boolean(busyId)} onClick={() => beginDelete([record.id])} aria-label={`删除${record.sourceName || '分析记录'}`}>删除</button>}
              </>}
            </span>
          </div>;
        })}
      </div>}
    </section>
  );
}
