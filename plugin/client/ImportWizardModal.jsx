import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { palimpsestRpc } from './rpc.js';
import { getActiveCenterBodyId, getBodiesSnapshot, refreshBodies } from './store.js';

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function formatDateShort(iso) {
  if (!iso) return '未知时间';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '未知时间';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function ImportWizardModal({ initialBodyId = '', onClose, onCompleted }) {
  const [step, setStep] = useState(1); // 1: 选来源 | 2: 选会话 | 3: 提取记忆
  const [sourceTab, setSourceTab] = useState('upload'); // upload | dsh
  const [bodies, setBodies] = useState(() => getBodiesSnapshot().bodies || []);
  const [targetBodyId, setTargetBodyId] = useState(() => initialBodyId || getActiveCenterBodyId());

  // 步骤 1：解析结果
  const [batchId, setBatchId] = useState('');
  const [uploadName, setUploadName] = useState('');
  const [conversations, setConversations] = useState([]);
  const [parsing, setParsing] = useState(false);

  // 步骤 2：筛选、勾选与预览
  const [search, setSearch] = useState('');
  const [hideImported, setHideImported] = useState(false);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [previewId, setPreviewId] = useState('');
  const [previewData, setPreviewData] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  // 步骤 3：模型选择（方案 A）与任务进度
  const [modelsInfo, setModelsInfo] = useState({ available: true, options: [], defaultSelection: null });
  const [selectedModelKey, setSelectedModelKey] = useState('__default__');
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    refreshBodies()
      .then((snap) => {
        setBodies(snap.bodies || []);
        if (!targetBodyId) setTargetBodyId(snap.defaultBodyId || snap.bodies?.[0]?.id || 'default');
      })
      .catch(() => {});
    palimpsestRpc('curator:listModels').then(setModelsInfo).catch(() => {});
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && job?.status !== 'running') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [job, onClose]);

  // 轮询异步提取进度
  useEffect(() => {
    if (!job || job.status !== 'running') return undefined;
    const timer = setInterval(async () => {
      try {
        const latest = await palimpsestRpc('import:getJob', { jobId: job.id });
        setJob(latest);
        if (latest.status === 'done') {
          onCompleted?.(latest.result);
        }
      } catch (err) {
        setError(err.message);
      }
    }, 800);
    return () => clearInterval(timer);
  }, [job, onCompleted]);

  const loadDshSessions = async () => {
    setError('');
    setParsing(true);
    try {
      const res = await palimpsestRpc('import:listDshSessions', { bodyId: targetBodyId });
      const list = res.sessions || [];
      if (list.length === 0) {
        setError('暂未读取到本机已有历史对话，你可以切换到左侧直接上传聊天记录压缩包或文件。');
        return;
      }
      setBatchId('');
      setUploadName('DeepSeek Harness 本地对话');
      setConversations(list);
      setSelectedIds(new Set());
      setPreviewId('');
      setPreviewData(null);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setParsing(false);
    }
  };

  const handleFilePick = async (file) => {
    if (!file) return;
    setError('');
    setParsing(true);
    try {
      const buf = await file.arrayBuffer();
      const base64 = arrayBufferToBase64(buf);
      const res = await palimpsestRpc('import:parseUpload', {
        bodyId: targetBodyId,
        filename: file.name,
        base64,
      });
      setBatchId(res.batchId);
      setUploadName(res.filename);
      setConversations(res.conversations || []);
      setSelectedIds(new Set());
      setPreviewId('');
      setPreviewData(null);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setParsing(false);
    }
  };

  const openPreview = async (conv) => {
    setPreviewId(conv.id);
    setPreviewLoading(true);
    setPreviewData(null);
    try {
      const data = await palimpsestRpc('import:previewConversation', {
        batchId: batchId || undefined,
        conversationId: batchId ? conv.id : undefined,
        sessionId: batchId ? undefined : conv.id,
      });
      setPreviewData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setPreviewLoading(false);
    }
  };

  const filteredConversations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return conversations.filter((c) => {
      if (hideImported && c.alreadyImported) return false;
      if (!q) return true;
      return (
        String(c.title || '').toLowerCase().includes(q) ||
        String(c.preview || '').toLowerCase().includes(q)
      );
    });
  }, [conversations, search, hideImported]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectedList = useMemo(
    () => conversations.filter((c) => selectedIds.has(c.id)),
    [conversations, selectedIds]
  );

  const totalEstimatedSegments = useMemo(
    () => selectedList.reduce((acc, c) => acc + (c.estimatedChunks || 1), 0),
    [selectedList]
  );

  const startExtract = async () => {
    setError('');
    let modelOverride = null;
    if (selectedModelKey !== '__default__') {
      const [provider, model] = selectedModelKey.split('::');
      if (provider && model) modelOverride = { provider, model };
    }
    try {
      const started = await palimpsestRpc('import:startExtract', {
        bodyId: targetBodyId,
        batchId: batchId || undefined,
        conversationIds: batchId ? [...selectedIds] : undefined,
        dshSessionIds: batchId ? undefined : [...selectedIds],
        modelOverride,
      });
      setJob(started);
    } catch (err) {
      setError(err.message);
    }
  };

  const pct = job && job.total > 0 ? Math.min(100, Math.round((job.current / job.total) * 100)) : 0;

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="plm-modal-backdrop" onClick={() => job?.status !== 'running' && onClose?.()}>
      <div className="plm-modal plm-modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="plm-modal-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <strong style={{ fontSize: 15 }}>导入聊天记录到记忆</strong>
            <div className="plm-steps">
              {[
                [1, '1. 选文件/来源'],
                [2, '2. 勾选对话'],
                [3, '3. 提取记忆'],
              ].map(([n, label]) => (
                <span key={n} className={`plm-step-pill ${step === n ? 'active' : step > n ? 'done' : ''}`}>
                  {label}
                </span>
              ))}
            </div>
          </div>
          <button className="plm-btn plm-btn-ghost" disabled={job?.status === 'running'} onClick={onClose}>
            关闭
          </button>
        </div>

        <div className="plm-modal-body" style={{ minHeight: 420, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {error && (
            <div className="plm-card" style={{ padding: '9px 12px', borderColor: 'var(--plm-danger)', color: 'var(--plm-danger)', fontSize: 12.5 }}>
              {error}
            </div>
          )}

          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
              <div className="plm-seg" style={{ alignSelf: 'flex-start' }}>
                <button className={`plm-seg-btn ${sourceTab === 'upload' ? 'active' : ''}`} onClick={() => setSourceTab('upload')}>
                  上传导出压缩包 / 文件
                </button>
                <button className={`plm-seg-btn ${sourceTab === 'dsh' ? 'active' : ''}`} onClick={() => setSourceTab('dsh')}>
                  从本机已有对话挑选
                </button>
              </div>

              {sourceTab === 'upload' ? (
                <label className="plm-dropzone">
                  <input
                    type="file"
                    accept=".zip,.json,.md,.txt"
                    style={{ display: 'none' }}
                    disabled={parsing}
                    onChange={(e) => handleFilePick(e.target.files?.[0])}
                  />
                  <div style={{ fontSize: 15, fontWeight: 600 }}>
                    {parsing ? '正在解析压缩包目录…' : '点击选择 DeepSeek 网页版导出的 .zip 压缩包'}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--plm-fg-2)', marginTop: 6 }}>
                    也支持 ChatGPT 导出的 .zip / conversations.json、Markdown 或纯文本聊天记录
                  </div>
                  <div style={{ fontSize: 11.8, color: 'var(--plm-fg-3)', marginTop: 10 }}>
                    仅读取目录供你挑选特定对话，不会一次性导入全部聊天记录
                  </div>
                </label>
              ) : (
                <div className="plm-dropzone" style={{ cursor: 'default' }}>
                  <div style={{ fontSize: 14.5, fontWeight: 600 }}>读取当前 DeepSeek Harness 中的历史对话</div>
                  <div style={{ fontSize: 12.5, color: 'var(--plm-fg-2)', marginTop: 6 }}>
                    包括你平时聊过的对话，以及通过官方导入功能导进来的网页版聊天记录
                  </div>
                  <button
                    className="plm-btn plm-btn-primary"
                    style={{ marginTop: 14 }}
                    disabled={parsing}
                    onClick={loadDshSessions}
                  >
                    {parsing ? '正在读取对话列表…' : '读取对话列表'}
                  </button>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1, minHeight: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 220 }}>
                  <input
                    className="plm-input"
                    style={{ padding: '6px 10px' }}
                    placeholder={`在「${uploadName}」的 ${conversations.length} 条对话中搜索…`}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--plm-fg-2)', whiteSpace: 'nowrap', cursor: 'pointer' }}>
                    <input type="checkbox" checked={hideImported} onChange={(e) => setHideImported(e.target.checked)} />
                    隐藏已提取
                  </label>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    className="plm-btn"
                    onClick={() => setSelectedIds(new Set(filteredConversations.map((c) => c.id)))}
                  >
                    全选当前
                  </button>
                  <button className="plm-btn" onClick={() => setSelectedIds(new Set())}>
                    清空
                  </button>
                </div>
              </div>

              <div className="plm-import-grid">
                <div className="plm-import-list">
                  {filteredConversations.length === 0 ? (
                    <div style={{ color: 'var(--plm-fg-3)', padding: 24, textAlign: 'center' }}>没有匹配的对话</div>
                  ) : (
                    filteredConversations.map((c) => {
                      const checked = selectedIds.has(c.id);
                      return (
                        <div
                          key={c.id}
                          className={`plm-import-row ${previewId === c.id ? 'active' : ''}`}
                          onClick={() => openPreview(c)}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onClick={(e) => e.stopPropagation()}
                            onChange={() => toggleSelect(c.id)}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {c.title}
                              </span>
                              {c.alreadyImported && <span className="plm-tag">已提取</span>}
                              {c.isLong && <span className="plm-tag plm-tag-info">长对话 · {c.estimatedChunks} 段</span>}
                            </div>
                            <div style={{ fontSize: 11.2, color: 'var(--plm-fg-3)', marginTop: 2 }}>
                              {formatDateShort(c.updatedAt || c.createdAt)} · {c.messageCount} 条消息
                              {c.totalChars ? ` · 約 ${Math.max(1, Math.round(c.totalChars / 1000))}k 字` : ''}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="plm-import-preview">
                  {!previewId ? (
                    <div style={{ color: 'var(--plm-fg-3)', padding: 28, textAlign: 'center', fontSize: 12.5 }}>
                      点击左侧任意对话，可快速预览内容片段再决定是否勾选
                    </div>
                  ) : previewLoading ? (
                    <div style={{ color: 'var(--plm-fg-3)', padding: 28, textAlign: 'center' }}>加载预览中…</div>
                  ) : previewData ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>{previewData.title}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--plm-fg-3)' }}>
                        共 {previewData.messageCount} 条消息 · {formatDateShort(previewData.createdAt)} ~ {formatDateShort(previewData.updatedAt)}
                      </div>
                      {(previewData.sample || []).map((m, idx) => (
                        <div key={idx} className={`plm-preview-msg ${m.role}`}>
                          <div style={{ fontSize: 11, color: 'var(--plm-fg-3)', marginBottom: 2 }}>
                            {m.role === 'user' ? '我' : m.role === 'assistant' ? 'AI' : '提示'}
                          </div>
                          <div style={{ whiteSpace: 'pre-wrap', fontSize: 12.2 }}>
                            {String(m.text || '').slice(0, 320)}{String(m.text || '').length > 320 ? '…' : ''}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 6, borderTop: '1px solid var(--plm-border)' }}>
                <button className="plm-btn" onClick={() => setStep(1)}>← 重选来源</button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 12.5, color: 'var(--plm-fg-2)' }}>
                    已选 <strong>{selectedIds.size}</strong> 条对话
                    {selectedIds.size > 0 && `（预计自动分段 ${totalEstimatedSegments} 段）`}
                  </span>
                  <button
                    className="plm-btn plm-btn-primary"
                    disabled={selectedIds.size === 0}
                    onClick={() => {
                      setJob(null);
                      setError('');
                      setStep(3);
                    }}
                  >
                    下一步：提取记忆 →
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
              <div className="plm-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <label style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <span style={{ fontSize: 12, color: 'var(--plm-fg-2)' }}>写入到哪个记忆 AI</span>
                    <select
                      className="plm-select"
                      disabled={job?.status === 'running'}
                      value={targetBodyId}
                      onChange={(e) => setTargetBodyId(e.target.value)}
                    >
                      {bodies.map((b) => (
                        <option key={b.id} value={b.id}>{b.name}{b.isDefault ? '（默认）' : ''}</option>
                      ))}
                    </select>
                  </label>

                  <label style={{ flex: '1 1 220px', display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <span style={{ fontSize: 12, color: 'var(--plm-fg-2)' }}>分析提取使用的模型（无记忆工作 AI）</span>
                    <select
                      className="plm-select"
                      disabled={job?.status === 'running'}
                      value={selectedModelKey}
                      onChange={(e) => setSelectedModelKey(e.target.value)}
                    >
                      <option value="__default__">
                        {modelsInfo.defaultSelection
                          ? `当前默认模型（${modelsInfo.defaultSelection.model}）`
                          : '当前默认模型'}
                      </option>
                      {(modelsInfo.options || [])
                        .filter((o) => !o.isDefault)
                        .map((o) => (
                          <option key={`${o.provider}::${o.model}`} value={`${o.provider}::${o.model}`}>
                            {o.label}
                          </option>
                        ))}
                    </select>
                  </label>
                </div>

                <div style={{ fontSize: 12.2, color: 'var(--plm-fg-2)', lineHeight: 1.6, background: 'var(--plm-subtle)', padding: '10px 12px', borderRadius: 8 }}>
                  即将按真实时间顺序处理 <strong>{selectedList.length}</strong> 条对话（约 <strong>{totalEstimatedSegments}</strong> 个语义段）：
                  分别提炼 <strong>信息核心</strong>（时间线、背景、关键事实）与 <strong>情感核心</strong>（共同瞬间与相处默契），并自动归并入记忆库，不会破坏原有性格人设。
                </div>
              </div>

              {job && (
                <div className="plm-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
                    <strong>
                      {job.status === 'running' ? '正在提取并归并记忆…' : job.status === 'done' ? '记忆导入完成' : '处理失败'}
                    </strong>
                    <span style={{ fontSize: 12, color: 'var(--plm-fg-2)', fontVariantNumeric: 'tabular-nums' }}>{pct}%</span>
                  </div>
                  <div className="plm-progress-track">
                    <div className="plm-progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div style={{ fontSize: 12.2, color: job.status === 'error' ? 'var(--plm-danger)' : 'var(--plm-fg-2)' }}>
                    {job.message}
                  </div>

                  {job.status === 'done' && job.result && (
                    <div style={{ marginTop: 6, padding: '10px 12px', borderRadius: 8, background: 'var(--plm-subtle)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ fontSize: 13 }}>{job.result.summary}</div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 2 }}>
                        <span className="plm-tag plm-tag-ok">更新 {job.result.writtenFiles?.length || 0} 篇记忆</span>
                        <span className="plm-tag">关键事实 +{job.result.factsWritten || 0}</span>
                        <span className="plm-tag">情感瞬间 +{job.result.momentsExtracted || 0}</span>
                        {job.result.frictionHintsFound > 0 && (
                          <span className="plm-tag plm-tag-warn">
                            发现 {job.result.frictionHintsFound} 条风格线索（可在整理记忆中优化）
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid var(--plm-border)' }}>
                <button className="plm-btn" disabled={job?.status === 'running'} onClick={() => setStep(2)}>
                  ← 返回修改勾选
                </button>
                {job?.status === 'done' ? (
                  <button className="plm-btn plm-btn-primary" onClick={onClose}>
                    完成
                  </button>
                ) : (
                  <button
                    className="plm-btn plm-btn-primary"
                    disabled={job?.status === 'running' || selectedList.length === 0}
                    onClick={startExtract}
                  >
                    {job?.status === 'running' ? '正在分析提取…' : '开始提取记忆'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

/**
 * 注册到 DeepSeek Harness 左侧栏对话操作区（sidebar.session.action）的扩展入口按钮
 */
export function SidebarImportAction() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="plm-dsh-sidebar-action"
        onClick={() => setOpen(true)}
        title="选择性导入聊天记录并提取到记忆 AI"
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 2.5v7.5" />
          <path d="M5.2 7.2L8 10l2.8-2.8" />
          <path d="M2.5 11.5v1a1 1 0 001 1h9a1 1 0 001-1v-1" />
        </svg>
      </button>
      {open && <ImportWizardModal onClose={() => setOpen(false)} />}
    </>
  );
}
