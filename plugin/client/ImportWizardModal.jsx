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
  const [step, setStep] = useState(1); // 1: 选择来源 | 2: 挑选对话 | 3: 导入与提取
  const [bodies, setBodies] = useState(() => getBodiesSnapshot().bodies || []);
  const [targetBodyId, setTargetBodyId] = useState(() => initialBodyId || getActiveCenterBodyId());
  const [workspaces, setWorkspaces] = useState([]);
  const [workspaceCwd, setWorkspaceCwd] = useState('');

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

  // 步骤 3：双目标配置（提取到记忆 AI + 同步导入为左侧历史对话）
  const [extractToMemory, setExtractToMemory] = useState(true);
  const [saveToDshSessions, setSaveToDshSessions] = useState(false);
  const [modelsInfo, setModelsInfo] = useState({ available: true, options: [], defaultSelection: null });
  const [selectedModelKey, setSelectedModelKey] = useState('__default__');
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    refreshBodies()
      .then((snap) => {
        const list = snap.bodies || [];
        setBodies(list);
        if (list.length === 0) {
          setExtractToMemory(false);
          setSaveToDshSessions(true);
        } else if (!targetBodyId || !list.some((b) => b.id === targetBodyId)) {
          setTargetBodyId(snap.defaultBodyId || list[0].id);
        }
      })
      .catch(() => {});
    palimpsestRpc('curator:listModels').then(setModelsInfo).catch(() => {});
    palimpsestRpc('import:listWorkspaces')
      .then((res) => {
        const ws = res?.workspaces || [];
        setWorkspaces(ws);
        if (ws[0]?.path) setWorkspaceCwd(ws[0].path);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && job?.status !== 'running') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [job, onClose]);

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
      const res = await palimpsestRpc('import:listDshSessions', { bodyId: targetBodyId || undefined });
      const list = res.sessions || [];
      if (list.length === 0) {
        setError('当前软件里还没有可读取的历史对话，可以直接上传聊天记录压缩包。');
        return;
      }
      setBatchId('');
      setUploadName('本机已有历史对话');
      setConversations(list);
      setSelectedIds(new Set());
      setPreviewId('');
      setPreviewData(null);
      setSaveToDshSessions(false);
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
        bodyId: targetBodyId || undefined,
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
        bodyId: targetBodyId || undefined,
        batchId: batchId || undefined,
        conversationIds: batchId ? [...selectedIds] : undefined,
        dshSessionIds: batchId ? undefined : [...selectedIds],
        extractToMemory,
        saveToDshSessions: Boolean(batchId && saveToDshSessions),
        workspaceCwd: workspaceCwd || undefined,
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
          <div className="plm-modal-head-row">
            <span className="plm-modal-title">导入聊天记录</span>
            <button className="plm-btn plm-btn-sm" disabled={job?.status === 'running'} onClick={onClose}>
              关闭
            </button>
          </div>
          <div className="plm-steps" style={{ paddingBottom: 14, borderBottom: '1px solid var(--plm-hairline)' }}>
            {[
              [1, '选择来源'],
              [2, '挑选对话'],
              [3, '导入与提取'],
            ].map(([n, label]) => (
              <span key={n} className={`plm-step-item ${step === n ? 'active' : step > n ? 'done' : ''}`}>
                <span className="plm-step-num">{step > n ? '✓' : n}</span>
                <span>{label}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="plm-modal-body" style={{ minHeight: 420 }}>
          {error && (
            <div className="plm-danger-box" style={{ padding: '10px 14px', color: 'var(--plm-danger)', fontSize: 12.8 }}>
              {error}
            </div>
          )}

          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, flex: 1 }}>
              <label className="plm-dropzone">
                <input
                  type="file"
                  accept=".zip,.json,.md,.txt"
                  style={{ display: 'none' }}
                  disabled={parsing}
                  onChange={(e) => handleFilePick(e.target.files?.[0])}
                />
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--plm-fg)' }}>
                  {parsing ? '正在读取压缩包目录…' : '选择聊天记录文件'}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--plm-fg-2)', marginTop: 6 }}>
                  支持 DeepSeek 网页版 .zip 压缩包、ChatGPT 导出文件，以及 Markdown / TXT
                </div>
                <div style={{ fontSize: 12, color: 'var(--plm-fg-3)', marginTop: 4 }}>
                  下一步可以逐条预览并挑选，不会直接全量导入
                </div>
              </label>

              <div className="plm-surface-block" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>从本机已有对话中挑选</div>
                  <div style={{ fontSize: 12.5, color: 'var(--plm-fg-2)', marginTop: 3 }}>
                    浏览 DeepSeek Harness 已保存的历史对话，选择特定几段补充提取记忆。
                  </div>
                </div>
                <button
                  className="plm-btn plm-btn-subtle"
                  style={{ flexShrink: 0, background: 'var(--plm-elevated)' }}
                  disabled={parsing}
                  onClick={loadDshSessions}
                >
                  {parsing ? '读取中…' : '浏览对话'}
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, flex: 1, minHeight: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 240 }}>
                  <input
                    className="plm-input"
                    placeholder={`在「${uploadName}」共 ${conversations.length} 条对话中搜索…`}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--plm-fg-2)', whiteSpace: 'nowrap', cursor: 'pointer' }}>
                    <input type="checkbox" checked={hideImported} onChange={(e) => setHideImported(e.target.checked)} />
                    隐藏已提取
                  </label>
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button className="plm-btn plm-btn-sm" onClick={() => setSelectedIds(new Set(filteredConversations.map((c) => c.id)))}>
                    全选
                  </button>
                  <button className="plm-btn plm-btn-sm" onClick={() => setSelectedIds(new Set())}>
                    清空
                  </button>
                </div>
              </div>

              <div className="plm-import-grid">
                <div className="plm-import-list">
                  {filteredConversations.length === 0 ? (
                    <div style={{ color: 'var(--plm-fg-3)', padding: 32, textAlign: 'center', fontSize: 13 }}>没有符合条件的对话</div>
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
                            style={{ marginTop: 4 }}
                            checked={checked}
                            onClick={(e) => e.stopPropagation()}
                            onChange={() => toggleSelect(c.id)}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span style={{ fontWeight: 500, fontSize: 13.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {c.title}
                              </span>
                              {c.alreadyImported && <span className="plm-pill">已提取</span>}
                              {c.isLong && <span className="plm-pill plm-pill-info">{c.estimatedChunks} 段</span>}
                            </div>
                            <div style={{ fontSize: 11.8, color: 'var(--plm-fg-3)', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
                              {formatDateShort(c.updatedAt || c.createdAt)} · {c.messageCount} 条消息
                              {c.totalChars ? ` · 约 ${Math.max(1, Math.round(c.totalChars / 1000))}k 字` : ''}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="plm-import-preview">
                  {!previewId ? (
                    <div style={{ color: 'var(--plm-fg-3)', padding: 40, textAlign: 'center', fontSize: 12.8, lineHeight: 1.75 }}>
                      点击左侧对话即可预览内容
                    </div>
                  ) : previewLoading ? (
                    <div style={{ color: 'var(--plm-fg-3)', padding: 40, textAlign: 'center', fontSize: 13 }}>加载预览中…</div>
                  ) : previewData ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div style={{ paddingBottom: 10, borderBottom: '1px solid var(--plm-hairline)' }}>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{previewData.title}</div>
                        <div style={{ fontSize: 11.8, color: 'var(--plm-fg-3)', marginTop: 3 }}>
                          共 {previewData.messageCount} 条消息 · {formatDateShort(previewData.createdAt)} — {formatDateShort(previewData.updatedAt)}
                        </div>
                      </div>
                      {(previewData.sample || []).map((m, idx) => (
                        <div key={idx} className={`plm-preview-msg ${m.role}`}>
                          {m.role !== 'system' && (
                            <div style={{ fontSize: 11, color: 'var(--plm-fg-3)', marginBottom: 3, fontWeight: 500 }}>
                              {m.role === 'user' ? '我' : 'AI'}
                            </div>
                          )}
                          <div style={{ whiteSpace: 'pre-wrap', fontSize: 12.5, lineHeight: 1.65 }}>
                            {String(m.text || '').slice(0, 320)}{String(m.text || '').length > 320 ? '…' : ''}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--plm-hairline)' }}>
                <button className="plm-btn" onClick={() => setStep(1)}>← 上一步</button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span style={{ fontSize: 12.5, color: 'var(--plm-fg-2)', fontVariantNumeric: 'tabular-nums' }}>
                    已选 <strong>{selectedIds.size}</strong> 条
                    {selectedIds.size > 0 && ` · 约 ${totalEstimatedSegments} 段`}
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
                    下一步
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, flex: 1 }}>
              <div className="plm-surface-block" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontWeight: 600, fontSize: 14, cursor: bodies.length > 0 ? 'pointer' : 'not-allowed' }}>
                  <input
                    type="checkbox"
                    checked={extractToMemory}
                    disabled={job?.status === 'running' || bodies.length === 0}
                    onChange={(e) => setExtractToMemory(e.target.checked)}
                  />
                  <span>
                    {bodies.length > 0
                      ? `分析选中的 ${selectedList.length} 条对话并写入记忆（约 ${totalEstimatedSegments} 段）`
                      : '暂无可用的记忆 AI（请先新建一个记忆 AI）'}
                  </span>
                </label>

                {extractToMemory && bodies.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, paddingLeft: 24 }}>
                    <label className="plm-field">
                      <span className="plm-field-label">目标记忆 AI</span>
                      <select
                        className="plm-select"
                        style={{ background: 'var(--plm-elevated)' }}
                        disabled={job?.status === 'running'}
                        value={targetBodyId}
                        onChange={(e) => setTargetBodyId(e.target.value)}
                      >
                        {bodies.map((b) => (
                          <option key={b.id} value={b.id}>{b.name}{b.isDefault ? '（默认）' : ''}</option>
                        ))}
                      </select>
                    </label>

                    <label className="plm-field">
                      <span className="plm-field-label">整理模型（无记忆）</span>
                      <select
                        className="plm-select"
                        style={{ background: 'var(--plm-elevated)' }}
                        disabled={job?.status === 'running'}
                        value={selectedModelKey}
                        onChange={(e) => setSelectedModelKey(e.target.value)}
                      >
                        <option value="__default__">
                          {modelsInfo.defaultSelection ? `默认（${modelsInfo.defaultSelection.model}）` : '当前默认模型'}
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
                )}
              </div>

              {batchId && (
                <div className="plm-surface-block" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontWeight: 500, fontSize: 13.5, cursor: workspaces.length > 0 ? 'pointer' : 'not-allowed' }}>
                    <input
                      type="checkbox"
                      checked={saveToDshSessions}
                      disabled={job?.status === 'running' || workspaces.length === 0}
                      onChange={(e) => setSaveToDshSessions(e.target.checked)}
                    />
                    <span>同时将勾选的 {selectedList.length} 条对话保存到左侧历史对话列表</span>
                  </label>
                  {saveToDshSessions && workspaces.length > 0 && (
                    <label className="plm-field" style={{ maxWidth: 360, paddingLeft: 24 }}>
                      <span className="plm-field-label">保存到的工作区</span>
                      <select
                        className="plm-select"
                        style={{ background: 'var(--plm-elevated)' }}
                        disabled={job?.status === 'running'}
                        value={workspaceCwd}
                        onChange={(e) => setWorkspaceCwd(e.target.value)}
                      >
                        {workspaces.map((w) => (
                          <option key={w.id || w.path} value={w.path}>{w.title} ({w.path})</option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>
              )}

              {job && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 4 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 13 }}>
                    <span style={{ fontWeight: 600 }}>
                      {job.status === 'running' ? '正在处理' : job.status === 'done' ? '处理完成' : '处理中断'}
                    </span>
                    <span style={{ fontSize: 12, color: 'var(--plm-fg-3)', fontVariantNumeric: 'tabular-nums' }}>{pct}%</span>
                  </div>
                  <div className="plm-progress-track">
                    <div className="plm-progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div style={{ fontSize: 12.5, color: job.status === 'error' ? 'var(--plm-danger)' : 'var(--plm-fg-2)' }}>
                    {job.message}
                  </div>
                  {job.status === 'done' && job.result && (
                    <div style={{ paddingTop: 10, borderTop: '1px solid var(--plm-hairline)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ fontSize: 13.5, lineHeight: 1.65 }}>{job.result.summary}</div>
                      <div style={{ fontSize: 12, color: 'var(--plm-fg-3)', display: 'flex', gap: 16, flexWrap: 'wrap', fontVariantNumeric: 'tabular-nums' }}>
                        {job.result.importedDshCount > 0 && <span>已导入左侧对话 {job.result.importedDshCount} 条</span>}
                        {job.result.writtenFiles?.length > 0 && <span>更新记忆 {job.result.writtenFiles.length} 篇</span>}
                        {job.result.factsWritten > 0 && <span>新增事实 {job.result.factsWritten} 条</span>}
                        {job.result.momentsExtracted > 0 && <span>相处默契 {job.result.momentsExtracted} 条</span>}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 14, borderTop: '1px solid var(--plm-hairline)' }}>
                <button className="plm-btn" disabled={job?.status === 'running'} onClick={() => setStep(2)}>
                  ← 返回修改
                </button>
                {job?.status === 'done' ? (
                  <button className="plm-btn plm-btn-primary" onClick={onClose}>
                    完成
                  </button>
                ) : (
                  <button
                    className="plm-btn plm-btn-primary"
                    disabled={job?.status === 'running' || (!extractToMemory && !saveToDshSessions)}
                    onClick={startExtract}
                  >
                    {job?.status === 'running' ? '正在处理…' : '开始处理'}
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
 * 侧边栏对话操作区（sidebar.session.action）整合入口：与原生左侧导航项对齐
 */
export function SidebarImportAction() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="plm-dsh-sidebar-action"
        onClick={() => setOpen(true)}
        title="导入聊天记录（支持挑选特定对话并提取为记忆）"
      >
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 2.5v7.5" />
          <path d="M5.2 7.2L8 10l2.8-2.8" />
          <path d="M2.5 11.5v1a1 1 0 001 1h9a1 1 0 001-1v-1" />
        </svg>
        <span>导入对话</span>
      </button>
      {open && <ImportWizardModal onClose={() => setOpen(false)} />}
    </>
  );
}
