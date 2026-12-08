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
  const [step, setStep] = useState(1); // 1: 选来源 | 2: 选会话 | 3: 处理与导入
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
        setError('当前软件里还没有可读取的历史对话，你可以直接从上方上传聊天记录压缩包。');
        return;
      }
      setBatchId('');
      setUploadName('本机已有历史对话');
      setConversations(list);
      setSelectedIds(new Set());
      setPreviewId('');
      setPreviewData(null);
      setSaveToDshSessions(false); // 已来自本机对话，默认仅提取记忆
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
        <div className="plm-modal-head" style={{ padding: '16px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
            <div>
              <div className="plm-ed-kicker">IMPORT & DISTILL</div>
              <div style={{ fontSize: 16.5, fontWeight: 650, letterSpacing: '-0.02em' }}>导入聊天记录</div>
            </div>
            <div className="plm-steps">
              {[
                [1, '01 选择来源'],
                [2, '02 挑选对话'],
                [3, '03 导入与提取'],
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

        <div className="plm-modal-body" style={{ padding: '18px 24px 22px', minHeight: 430, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {error && (
            <div style={{ padding: '10px 14px', borderRadius: 8, border: '1px solid rgba(220,38,38,0.35)', background: 'var(--plm-danger-soft)', color: 'var(--plm-danger)', fontSize: 12.5 }}>
              {error}
            </div>
          )}

          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              <div className="plm-ed-grid">
                <div>
                  <div className="plm-ed-anchor-num">01 / ARCHIVE</div>
                  <div className="plm-ed-anchor-title">压缩包或文件</div>
                  <div className="plm-ed-anchor-desc">
                    支持 DeepSeek 网页版导出的 .zip 压缩包、ChatGPT 导出文件，以及 Markdown / TXT。
                  </div>
                </div>
                <label className="plm-dropzone" style={{ minHeight: 168 }}>
                  <input
                    type="file"
                    accept=".zip,.json,.md,.txt"
                    style={{ display: 'none' }}
                    disabled={parsing}
                    onChange={(e) => handleFilePick(e.target.files?.[0])}
                  />
                  <div style={{ fontSize: 14.5, fontWeight: 600, color: 'var(--plm-fg)' }}>
                    {parsing ? '正在读取压缩包目录…' : '点击选择聊天记录压缩包（.zip / .json / .md / .txt）'}
                  </div>
                  <div style={{ fontSize: 12.2, color: 'var(--plm-fg-2)', marginTop: 6 }}>
                    下一步可逐条预览并勾选，只处理你真正想留下的对话，不会全量灌入
                  </div>
                </label>
              </div>

              <div className="plm-ed-grid">
                <div>
                  <div className="plm-ed-anchor-num">02 / LOCAL</div>
                  <div className="plm-ed-anchor-title">本机已有对话</div>
                  <div className="plm-ed-anchor-desc">
                    直接从 DeepSeek Harness 已保存的历史对话中挑选几段，补充提取记忆。
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '14px 16px', borderRadius: 10, background: 'var(--plm-subtle)', border: '1px solid var(--plm-border)' }}>
                  <div style={{ fontSize: 12.8, color: 'var(--plm-fg-2)', lineHeight: 1.6 }}>
                    列出当前软件内的历史会话，按时间排序并过滤噪音后提取关键信息与相处默契。
                  </div>
                  <button
                    className="plm-btn"
                    style={{ flexShrink: 0 }}
                    disabled={parsing}
                    onClick={loadDshSessions}
                  >
                    {parsing ? '读取中…' : '浏览对话列表'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1, minHeight: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 240 }}>
                  <input
                    className="plm-input"
                    style={{ padding: '7px 11px' }}
                    placeholder={`在「${uploadName}」共 ${conversations.length} 条对话中搜索标题或关键词…`}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.2, color: 'var(--plm-fg-2)', whiteSpace: 'nowrap', cursor: 'pointer' }}>
                    <input type="checkbox" checked={hideImported} onChange={(e) => setHideImported(e.target.checked)} />
                    隐藏已提取
                  </label>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="plm-btn" onClick={() => setSelectedIds(new Set(filteredConversations.map((c) => c.id)))}>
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
                    <div style={{ color: 'var(--plm-fg-3)', padding: 28, textAlign: 'center' }}>没有符合条件的对话</div>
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
                            style={{ marginTop: 3 }}
                            checked={checked}
                            onClick={(e) => e.stopPropagation()}
                            onChange={() => toggleSelect(c.id)}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span style={{ fontWeight: 500, fontSize: 13.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {c.title}
                              </span>
                              {c.alreadyImported && <span className="plm-tag">已提取</span>}
                              {c.isLong && <span className="plm-tag plm-tag-info">{c.estimatedChunks} 段</span>}
                            </div>
                            <div style={{ fontSize: 11.5, color: 'var(--plm-fg-3)', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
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
                    <div style={{ color: 'var(--plm-fg-3)', padding: 32, textAlign: 'center', fontSize: 12.5, lineHeight: 1.7 }}>
                      点击左侧任意一条对话<br />即可快速预览首尾内容再决定是否勾选
                    </div>
                  ) : previewLoading ? (
                    <div style={{ color: 'var(--plm-fg-3)', padding: 32, textAlign: 'center' }}>加载预览中…</div>
                  ) : previewData ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div style={{ paddingBottom: 8, borderBottom: '1px solid var(--plm-border)' }}>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{previewData.title}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--plm-fg-3)', marginTop: 2 }}>
                          共 {previewData.messageCount} 条消息 · {formatDateShort(previewData.createdAt)} — {formatDateShort(previewData.updatedAt)}
                        </div>
                      </div>
                      {(previewData.sample || []).map((m, idx) => (
                        <div key={idx} className={`plm-preview-msg ${m.role}`}>
                          <div style={{ fontSize: 11, color: 'var(--plm-fg-3)', marginBottom: 3, fontWeight: 500 }}>
                            {m.role === 'user' ? '我' : m.role === 'assistant' ? 'AI' : '省略'}
                          </div>
                          <div style={{ whiteSpace: 'pre-wrap', fontSize: 12.5, lineHeight: 1.6 }}>
                            {String(m.text || '').slice(0, 320)}{String(m.text || '').length > 320 ? '…' : ''}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid var(--plm-border)' }}>
                <button className="plm-btn" onClick={() => setStep(1)}>← 重选来源</button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 12.5, color: 'var(--plm-fg-2)', fontVariantNumeric: 'tabular-nums' }}>
                    已选 <strong>{selectedIds.size}</strong> 条对话
                    {selectedIds.size > 0 && ` · 预计分段 ${totalEstimatedSegments} 段`}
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
                    下一步：配置处理 →
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: 6 }}>
              <div className="plm-ed-grid">
                <div>
                  <div className="plm-ed-anchor-num">01 / MEMORY</div>
                  <div className="plm-ed-anchor-title">提取为记忆</div>
                  <div className="plm-ed-anchor-desc">
                    按时间顺序分段提炼信息核心与情感核心，写入指定记忆 AI。
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 500, cursor: bodies.length > 0 ? 'pointer' : 'not-allowed' }}>
                    <input
                      type="checkbox"
                      checked={extractToMemory}
                      disabled={job?.status === 'running' || bodies.length === 0}
                      onChange={(e) => setExtractToMemory(e.target.checked)}
                    />
                    <span>
                      {bodies.length > 0
                        ? `将选中的 ${selectedList.length} 条对话（约 ${totalEstimatedSegments} 段）分析并写入记忆 AI`
                        : '当前还没有创建记忆 AI（请先在「记忆 → 管理 AI」中新建）'}
                    </span>
                  </label>

                  {extractToMemory && bodies.length > 0 && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                        <span style={{ fontSize: 11.8, color: 'var(--plm-fg-3)' }}>写入到哪个记忆 AI</span>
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

                      <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                        <span style={{ fontSize: 11.8, color: 'var(--plm-fg-3)' }}>无记忆工作模型</span>
                        <select
                          className="plm-select"
                          disabled={job?.status === 'running'}
                          value={selectedModelKey}
                          onChange={(e) => setSelectedModelKey(e.target.value)}
                        >
                          <option value="__default__">
                            {modelsInfo.defaultSelection ? `当前默认（${modelsInfo.defaultSelection.model}）` : '当前默认模型'}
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
              </div>

              {batchId && (
                <div className="plm-ed-grid">
                  <div>
                    <div className="plm-ed-anchor-num">02 / SESSIONS</div>
                    <div className="plm-ed-anchor-title">保存为对话</div>
                    <div className="plm-ed-anchor-desc">
                      替代官方全量导入，仅将勾选出的对话写入左侧对话列表。
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 500, cursor: workspaces.length > 0 ? 'pointer' : 'not-allowed' }}>
                      <input
                        type="checkbox"
                        checked={saveToDshSessions}
                        disabled={job?.status === 'running' || workspaces.length === 0}
                        onChange={(e) => setSaveToDshSessions(e.target.checked)}
                      />
                      <span>同时将勾选的 {selectedList.length} 条对话导入到左侧历史对话列表</span>
                    </label>
                    {saveToDshSessions && workspaces.length > 0 && (
                      <label style={{ display: 'flex', flexDirection: 'column', gap: 5, maxWidth: 340 }}>
                        <span style={{ fontSize: 11.8, color: 'var(--plm-fg-3)' }}>导入到目标工作区</span>
                        <select
                          className="plm-select"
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
                </div>
              )}

              {job && (
                <div className="plm-ed-grid">
                  <div>
                    <div className="plm-ed-anchor-num">03 / STATUS</div>
                    <div className="plm-ed-anchor-title">
                      {job.status === 'running' ? '处理进度' : job.status === 'done' ? '已完成' : '处理中断'}
                    </div>
                    <div className="plm-ed-anchor-desc" style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {pct}%
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div className="plm-progress-track">
                      <div className="plm-progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <div style={{ fontSize: 12.8, color: job.status === 'error' ? 'var(--plm-danger)' : 'var(--plm-fg-2)' }}>
                      {job.message}
                    </div>
                    {job.status === 'done' && job.result && (
                      <div style={{ paddingTop: 6, borderTop: '1px solid var(--plm-border)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div style={{ fontSize: 13.5, lineHeight: 1.65 }}>{job.result.summary}</div>
                        <div style={{ fontSize: 12, color: 'var(--plm-fg-2)', display: 'flex', gap: 14, flexWrap: 'wrap', fontVariantNumeric: 'tabular-nums' }}>
                          {job.result.importedDshCount > 0 && <span>已导入左侧对话：{job.result.importedDshCount} 条</span>}
                          {job.result.writtenFiles?.length > 0 && <span>更新记忆文件：{job.result.writtenFiles.length} 篇</span>}
                          {job.result.factsWritten > 0 && <span>新增关键事实：{job.result.factsWritten} 条</span>}
                          {job.result.momentsExtracted > 0 && <span>情感与默契：{job.result.momentsExtracted} 条</span>}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--plm-border)' }}>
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
                    disabled={job?.status === 'running' || (!extractToMemory && !saveToDshSessions)}
                    onClick={startExtract}
                  >
                    {job?.status === 'running' ? '正在处理…' : '开始导入与处理'}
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
 * 侧边栏对话操作区（sidebar.session.action）唯一整合入口按钮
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
