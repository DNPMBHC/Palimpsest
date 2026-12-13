import React, { useEffect, useRef, useState } from 'react';
import { requestRpc } from './rpc.js';

const roleLabel = (role) => ({ user: '用户', assistant: '助手', system: '系统', tool: '工具', legacy: '历史档案' }[role] || '原文');
const stateLabel = (state) => ({ reading: '读取中', waiting: '等待子窗口', complete: '已完成', failed: '待重试' }[state] || '参考窗口');
function windowLabel(item, index) {
  const window = item.segmentIndex ? `主窗口 ${item.segmentIndex}/${item.totalSegments || item.segmentIndex}` : `参考窗口 ${index + 1}`;
  return `${window}${item.splitPath ? ` · 子窗口 ${item.splitPath}` : ''} · ${Number(item.totalChars || 0).toLocaleString()} 字符 · ${stateLabel(item.state)}`;
}
function dateLabel(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString('zh-CN');
}

export default function ImportAnalysisPreview({ job, onHide }) {
  const [following, setFollowing] = useState(true);
  const [selection, setSelection] = useState('');
  const [page, setPage] = useState({ id: '', offset: 0 });
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const scrollRef = useRef(null);
  const documents = job.previewDocuments || job.currentDocuments || [];
  const groups = new Map();
  for (const document of documents) {
    const id = document.conversationId || document.id;
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(document);
  }
  const documentId = following ? job.currentDocumentId || documents[0]?.id || '' : selection;
  const offset = page.id === documentId ? page.offset : 0;
  const current = documents.find((item) => item.id === documentId);
  const shown = preview?.id === documentId && preview.offset === offset ? preview : null;
  const displayed = shown || (following ? preview : null);

  useEffect(() => {
    setError('');
    if (!job.id || !documentId) { setLoading(false); return undefined; }
    let live = true;
    const controller = new AbortController();
    setLoading(true);
    requestRpc('import:previewJobDocument', { jobId: job.id, documentId, offset }, { signal: controller.signal, timeoutMs: 15000 })
      .then((data) => { if (live) setPreview(data); })
      .catch((err) => {
        if (live) setError(err.name === 'AbortError' ? '读取原文超时或连接中断，请重试。' : err.message || '读取原文失败');
      })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; controller.abort(); };
  }, [job.id, documentId, offset, revision]);

  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = 0; }, [shown]);
  const goTo = (nextOffset) => setPage({ id: documentId, offset: nextOffset });
  const hasDetachedSelection = !following && documentId && !current;

  return (
    <aside className="plm-imp-run-preview" aria-label="正在分析的聊天原文">
      <div className="plm-import-preview-heading">
        <div>
          <strong>分析原文</strong>
          <div className="plm-field-hint">{job.sourceConversationCount || groups.size} 个会话{job.sourceWindowCount ? ` · ${job.sourceWindowCount} 个主窗口` : ''} · 按原文范围分段显示</div>
        </div>
        <button type="button" className="plm-btn plm-btn-sm plm-btn-subtle" onClick={onHide} aria-label="收起分析原文">收起</button>
      </div>
      <label className="plm-import-preview-follow">
        <input type="checkbox" checked={following} onChange={(event) => {
          setFollowing(event.target.checked);
          if (!event.target.checked) setSelection(documentId);
          setPage({ id: '', offset: 0 });
        }} />
        跟随当前分析
      </label>
      {documentId && (
        <label className="plm-field">
          <span className="plm-field-label">原文窗口{documents.length > 1 ? `（${documents.length} 个可查看分段）` : ''}</span>
          <select className="plm-input" aria-label="选择分析原文" value={documentId} onChange={(event) => {
            setFollowing(false); setSelection(event.target.value); setPage({ id: '', offset: 0 });
          }}>
            {[...groups.values()].map((items, groupIndex) => <optgroup key={items[0].conversationId || items[0].id} label={`${items[0].title} · 会话 ${groupIndex + 1}`}>
              {items.map((item, index) => <option key={item.id} value={item.id}>{windowLabel(item, index)}</option>)}
            </optgroup>)}
            {hasDetachedSelection && <option value={documentId}>{shown?.title || '已选择的聊天窗口'}</option>}
          </select>
        </label>
      )}
      <div className="plm-import-preview-content" ref={scrollRef} aria-busy={loading} tabIndex={0} aria-label="聊天原文内容">
        {!documentId && <div className="plm-import-preview-empty" role="status">当前阶段尚未提供原文，开始读取后会自动显示。</div>}
        {loading && !displayed && <div className="plm-import-preview-empty" role="status">正在读取聊天原文…</div>}
        {error && <div className="plm-import-preview-empty" role="status"><p>{error}</p><button type="button" className="plm-btn plm-btn-sm" onClick={() => setRevision((value) => value + 1)}>重试读取</button></div>}
        {displayed && <>
          <div className="plm-import-preview-meta">{displayed.title}<br />{windowLabel({ ...displayed, state: current?.state }, documents.findIndex((item) => item.id === displayed.id))}<br />{dateLabel(displayed.startTime)}{displayed.endTime && displayed.endTime !== displayed.startTime ? ` — ${dateLabel(displayed.endTime)}` : ''}<br />{displayed.messageCount} 条消息片段 · {displayed.totalChars.toLocaleString()} 字符</div>
          {displayed.sample.map((message, index) => <article className="plm-import-preview-message" key={`${message.messageId}-${message.rangeStart}-${index}`}>
            <div className="plm-import-preview-message-meta"><strong>{roleLabel(message.role)}</strong><span>{dateLabel(message.timestamp)}</span><span className={message.ownership === 'context' ? 'plm-import-preview-context' : ''}>{message.ownership === 'context' ? '仅作上下文' : '主分析范围'}</span></div>
            <div className="plm-import-preview-text">{message.text}</div>
          </article>)}
          {!displayed.sample.length && <div className="plm-import-preview-empty">当前窗口没有文本内容。</div>}
        </>}
      </div>
      {displayed && <div className="plm-import-preview-pagination">
        <button type="button" className="plm-btn plm-btn-sm" disabled={!shown || shown.offset === 0} onClick={() => goTo(shown.previousOffset)}>上一页</button>
        <span aria-live="polite">{displayed.totalChars ? displayed.offset + 1 : 0}–{displayed.end} / {displayed.totalChars}</span>
        <button type="button" className="plm-btn plm-btn-sm" disabled={!shown || shown.nextOffset === null} onClick={() => goTo(shown.nextOffset)}>下一页</button>
      </div>}
    </aside>
  );
}
