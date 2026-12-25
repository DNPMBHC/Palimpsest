import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DshPortal } from './dsh-compat.jsx';
import { DirectoryBrowserModal } from './ImportWizardModal.jsx';
import { palimpsestRpc, palimpsestUploadBackup } from './rpc.js';

function formatBytes(bytes = 0) {
  const n = Math.max(0, Number(bytes) || 0);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function shortUid(uid = '') {
  const s = String(uid || '').trim();
  return s.length > 10 ? s.slice(0, 8) : s || '待生成';
}

const MODULE_ITEMS = [
  { key: 'memoryFiles', label: '记忆库文档与附件', desc: '所有 Markdown 记忆文件与图片附件', defaultOn: true },
  { key: 'gitHistory', label: 'Git 版本演化历史', desc: '保留完整提交记录与回滚能力（依赖记忆库文档）', defaultOn: true, dependsOn: 'memoryFiles' },
  { key: 'indexAndFacts', label: '核心索引与双时态记忆', desc: '包含 FTS5/图谱索引、双时态事实、挂念与导入台账，可实现瞬间导入免重建', defaultOn: true },
  { key: 'activeSessions', label: '关联的活跃完整会话', desc: '仅导出未归档的完整对话事件流（含工具调用），自动跳过已归档会话', defaultOn: true },
  { key: 'metadataState', label: '反馈、报告与梦境记录', desc: '包含风格反馈、诊断报告、梦境整理历史与分析台账', defaultOn: true },
  { key: 'turns', label: '近 7 天召回诊断快照（可选）', desc: 'turns.sqlite，用于回顾近期人设诊断上下文', defaultOn: false },
  { key: 'repairBackups', label: '人设修复前备份（可选）', desc: 'repair-backups/，撤销自动修复用', defaultOn: false },
  { key: 'importPublications', label: '导入发布回滚快照（可选）', desc: 'import-publications/，体积通常较大，按需勾选', defaultOn: false },
];

export default function BackupPanel({
  bodies = [],
  preselectBodyId = '',
  darkMode = false,
  useDocumentPortal,
  onImported,
  setParentNotice,
  setParentError,
}) {
  const fileInputRef = useRef(null);
  const [subMode, setSubMode] = useState('export'); // export | import

  // === 导出状态 ===
  const [selectedBodyIds, setSelectedBodyIds] = useState(() =>
    preselectBodyId ? [preselectBodyId] : bodies.map((b) => b.id)
  );
  const [selection, setSelection] = useState(() => {
    const init = {};
    for (const m of MODULE_ITEMS) init[m.key] = m.defaultOn;
    return init;
  });
  const [estimate, setEstimate] = useState(null);
  const [estimating, setEstimating] = useState(false);
  const [outputDir, setOutputDir] = useState('');
  const [customFilename, setCustomFilename] = useState('');
  const [pickerMode, setPickerMode] = useState('none');
  const [dirBrowserOpen, setDirBrowserOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportResult, setExportResult] = useState(null);

  // === 导入状态 ===
  const [localZipPath, setLocalZipPath] = useState('');
  const [uploading, setUploading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [preview, setPreview] = useState(null); // { batchId, filename, archiveSize, agents, ... }
  const [workspaces, setWorkspaces] = useState([]);
  const [targetWorkspaceId, setTargetWorkspaceId] = useState('');
  const [importResult, setImportResult] = useState(null);

  // === 冲突弹窗状态 ===
  const [conflictModalOpen, setConflictModalOpen] = useState(false);
  const [conflictDiffs, setConflictDiffs] = useState({}); // uid -> diffReport
  const [loadingDiffs, setLoadingDiffs] = useState(false);
  const [decisions, setDecisions] = useState({}); // uid -> decision obj
  const [expandedDiffPath, setExpandedDiffPath] = useState('');

  const [localErr, setLocalErr] = useState('');

  useEffect(() => {
    if (preselectBodyId) {
      setSelectedBodyIds([preselectBodyId]);
      setSubMode('export');
    } else if (selectedBodyIds.length === 0 && bodies.length > 0) {
      setSelectedBodyIds(bodies.map((b) => b.id));
    }
  }, [preselectBodyId]);

  const loadEstimate = useCallback(async (ids) => {
    if (!ids || ids.length === 0) {
      setEstimate(null);
      return;
    }
    setEstimating(true);
    try {
      const res = await palimpsestRpc('backup:estimate', { bodyIds: ids });
      setEstimate(res);
      setPickerMode(res.directoryPickerMode || 'none');
      setOutputDir((prev) => prev || res.defaultExportDir || '');
    } catch (err) {
      setLocalErr(err.message);
    } finally {
      setEstimating(false);
    }
  }, []);

  useEffect(() => {
    loadEstimate(selectedBodyIds);
  }, [selectedBodyIds, loadEstimate]);

  useEffect(() => {
    palimpsestRpc('import:listWorkspaces')
      .then((res) => {
        const list = res?.workspaces || [];
        setWorkspaces(list);
        const firstValid = list.find((w) => w.exists) || list[0];
        if (firstValid) setTargetWorkspaceId((prev) => prev || firstValid.id);
      })
      .catch(() => {});
  }, []);

  const disposeCurrentBatch = useCallback(async (batchId) => {
    if (!batchId) return;
    try {
      await palimpsestRpc('backup:disposeBatch', { batchId });
    } catch { /* ignore */ }
  }, []);

  const estimatedTotalBytes = useMemo(() => {
    const t = estimate?.totals;
    if (!t) return 0;
    let sum = 0;
    if (selection.memoryFiles) sum += t.memoryFiles || 0;
    if (selection.memoryFiles && selection.gitHistory) sum += t.gitHistory || 0;
    if (selection.indexAndFacts) sum += t.indexAndFacts || 0;
    if (selection.metadataState) sum += t.metadataState || 0;
    if (selection.turns) sum += t.turns || 0;
    if (selection.repairBackups) sum += t.repairBackups || 0;
    if (selection.importPublications) sum += t.importPublications || 0;
    return sum;
  }, [estimate, selection]);

  const toggleBody = (id) => {
    setSelectedBodyIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleModule = (key) => {
    setSelection((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (key === 'memoryFiles' && !next.memoryFiles) next.gitHistory = false;
      return next;
    });
  };

  const handlePickExportDir = async () => {
    setLocalErr('');
    if (pickerMode === 'browse') {
      setDirBrowserOpen(true);
      return;
    }
    try {
      const res = await palimpsestRpc('import:pickDirectory', { prompt: '选择智能体备份导出文件夹' });
      if (res?.path) setOutputDir(res.path);
    } catch (err) {
      if (String(err.message || '').includes('远程浏览模式')) {
        setDirBrowserOpen(true);
      } else {
        setLocalErr(err.message);
      }
    }
  };

  const handleExport = async () => {
    if (selectedBodyIds.length === 0) {
      setLocalErr('请至少勾选一个要导出的智能体');
      return;
    }
    if (!outputDir.trim()) {
      setLocalErr('请选择或输入导出文件夹路径');
      return;
    }
    setExporting(true);
    setLocalErr('');
    setExportResult(null);
    try {
      const res = await palimpsestRpc('backup:export', {
        bodyIds: selectedBodyIds,
        selection,
        outputDir: outputDir.trim(),
        filename: customFilename.trim(),
      });
      setExportResult(res);
      setParentNotice?.(`备份导出完成：${res.filename}（${formatBytes(res.size)}）`);
    } catch (err) {
      setLocalErr(err.message);
      setParentError?.(err.message);
    } finally {
      setExporting(false);
    }
  };

  const initDecisionsForPreview = async (nextPreview) => {
    const nextDecisions = {};
    const sameUidAgents = [];
    for (const a of nextPreview.agents || []) {
      if (a.conflictType === 'same_name_diff_uid') {
        nextDecisions[a.agentUid] = {
          action: 'import',
          shouldRename: true,
          renameTo: a.suggestedName || `${a.name} (导入)`,
        };
      } else if (a.conflictType === 'same_uid') {
        sameUidAgents.push(a);
        nextDecisions[a.agentUid] = {
          action: 'merge',
          mergeMeta: false,
          replaceMemoryPaths: [],
          deleteLocalOnlyPaths: [],
          mergeFacts: true,
          factsStrategy: 'prefer_backup',
          mergeState: true,
          mergeSessions: true,
          sessionPolicy: 'skip',
        };
      } else {
        nextDecisions[a.agentUid] = { action: 'import' };
      }
    }
    setDecisions(nextDecisions);
    setConflictDiffs({});

    const hasConflict = (nextPreview.agents || []).some((a) => a.conflictType !== 'none');
    if (hasConflict) {
      setConflictModalOpen(true);
      if (sameUidAgents.length > 0) {
        setLoadingDiffs(true);
        try {
          const diffMap = {};
          for (const a of sameUidAgents) {
            const report = await palimpsestRpc('backup:analyzeConflict', {
              batchId: nextPreview.batchId,
              agentUid: a.agentUid,
              localBodyId: a.localMatch?.bodyId || '',
            });
            diffMap[a.agentUid] = report;
            // 默认勾选所有备份新增文件与更新的修改文件，由用户自由微调
            const defaultReplace = [
              ...(report.memoryFilesDiff?.added || []).map((f) => f.path),
              ...(report.memoryFilesDiff?.modified || []).filter((f) => f.backupNewer).map((f) => f.path),
            ];
            nextDecisions[a.agentUid] = {
              ...nextDecisions[a.agentUid],
              replaceMemoryPaths: defaultReplace,
            };
          }
          setConflictDiffs(diffMap);
          setDecisions({ ...nextDecisions });
        } catch (err) {
          setLocalErr(err.message);
        } finally {
          setLoadingDiffs(false);
        }
      }
    }
  };

  const handleUploadFile = async (file) => {
    if (!file) return;
    setUploading(true);
    setLocalErr('');
    setImportResult(null);
    try {
      if (preview?.batchId) await disposeCurrentBatch(preview.batchId);
      const res = await palimpsestUploadBackup(file);
      setPreview(res);
      await initDecisionsForPreview(res);
    } catch (err) {
      setLocalErr(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleInspectLocalPath = async () => {
    if (!localZipPath.trim()) {
      setLocalErr('请输入本地备份文件路径');
      return;
    }
    setUploading(true);
    setLocalErr('');
    setImportResult(null);
    try {
      if (preview?.batchId) await disposeCurrentBatch(preview.batchId);
      const res = await palimpsestRpc('backup:inspectLocal', { filePath: localZipPath.trim() });
      setPreview(res);
      await initDecisionsForPreview(res);
    } catch (err) {
      setLocalErr(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleExecuteImport = async (overrideDecisions = null) => {
    if (!preview?.batchId) return;
    const rawDecisions = overrideDecisions || decisions;
    const payloadDecisions = {};
    for (const a of preview.agents || []) {
      const d = rawDecisions[a.agentUid] || {};
      if (a.conflictType === 'same_name_diff_uid') {
        payloadDecisions[a.agentUid] = {
          action: d.action === 'skip' ? 'skip' : 'import',
          renameTo: d.shouldRename ? String(d.renameTo || '').trim() || a.suggestedName : '',
        };
      } else if (a.conflictType === 'same_uid') {
        payloadDecisions[a.agentUid] = d;
      } else {
        payloadDecisions[a.agentUid] = { action: d.action === 'skip' ? 'skip' : 'import' };
      }
    }

    setImporting(true);
    setLocalErr('');
    try {
      const res = await palimpsestRpc('backup:import', {
        batchId: preview.batchId,
        decisions: payloadDecisions,
        workspaceId: targetWorkspaceId || '',
      });
      setImportResult(res);
      setConflictModalOpen(false);
      setPreview(null);
      setConflictDiffs({});
      const firstBody = (res.results || []).find((r) => r.bodyId);
      await onImported?.(res, firstBody?.bodyId || '');
    } catch (err) {
      setLocalErr(err.message);
      setParentError?.(err.message);
    } finally {
      setImporting(false);
    }
  };

  const hasAnyConflict = (preview?.agents || []).some((a) => a.conflictType !== 'none');

  const updateDecision = (uid, patch) => {
    setDecisions((prev) => ({
      ...prev,
      [uid]: { ...(prev[uid] || {}), ...patch },
    }));
  };

  const togglePathInList = (uid, listKey, filePath) => {
    setDecisions((prev) => {
      const cur = prev[uid] || {};
      const arr = Array.isArray(cur[listKey]) ? cur[listKey] : [];
      const next = arr.includes(filePath) ? arr.filter((p) => p !== filePath) : [...arr, filePath];
      return { ...prev, [uid]: { ...cur, [listKey]: next } };
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 顶部模式切换 */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <button
          type="button"
          className={`plm-btn plm-btn-sm ${subMode === 'export' ? 'plm-btn-primary' : ''}`}
          onClick={() => { setSubMode('export'); setLocalErr(''); }}
        >
          导出备份
        </button>
        <button
          type="button"
          className={`plm-btn plm-btn-sm ${subMode === 'import' ? 'plm-btn-primary' : ''}`}
          onClick={() => { setSubMode('import'); setLocalErr(''); }}
        >
          导入备份
        </button>
      </div>

      {localErr && (
        <div className="plm-danger-box" style={{ padding: '10px 12px', fontSize: 12.5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span>{localErr}</span>
            <button type="button" className="plm-btn plm-btn-sm" onClick={() => setLocalErr('')}>关闭</button>
          </div>
        </div>
      )}

      {/* === 导出界面 === */}
      {subMode === 'export' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="plm-field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="plm-field-label">1. 选择要导出的智能体（{selectedBodyIds.length}/{bodies.length}）</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="plm-btn plm-btn-sm"
                  onClick={() => setSelectedBodyIds(bodies.map((b) => b.id))}
                >
                  全选
                </button>
                <button
                  type="button"
                  className="plm-btn plm-btn-sm"
                  onClick={() => setSelectedBodyIds([])}
                >
                  清空
                </button>
              </div>
            </div>
            <div className="plm-rule-list" style={{ marginTop: 6 }}>
              {bodies.map((b) => {
                const checked = selectedBodyIds.includes(b.id);
                const estAgent = estimate?.agents?.find((x) => x.bodyId === b.id);
                return (
                  <label
                    key={b.id}
                    className="plm-rule-item"
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '8px 12px' }}
                  >
                    <input type="checkbox" checked={checked} onChange={() => toggleBody(b.id)} />
                    <span className="plm-dsh-dot" style={{ background: b.color || '#2563eb' }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 600 }}>
                        <span>{b.name}</span>
                        <span
                          className="plm-pill"
                          title={`内置编号: ${b.agentUid || '待生成'}`}
                          style={{ fontFamily: 'var(--plm-mono)', fontSize: 10.5 }}
                        >
                          #{shortUid(b.agentUid)}
                        </span>
                      </div>
                      {estAgent && (
                        <div style={{ fontSize: 11.5, color: 'var(--plm-fg-3)', marginTop: 2 }}>
                          活跃会话 {estAgent.activeSessionsCount} 条
                          {estAgent.archivedSessionsSkipped > 0 ? `（已自动排除 ${estAgent.archivedSessionsSkipped} 条已归档会话）` : ''}
                        </div>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="plm-field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="plm-field-label">2. 自定义导出内容（不导出已归档会话）</span>
              <span style={{ fontSize: 12, color: 'var(--plm-fg-2)', fontVariantNumeric: 'tabular-nums' }}>
                {estimating ? '估算中…' : `预估未压缩体积：${formatBytes(estimatedTotalBytes)}`}
              </span>
            </div>
            <div className="plm-rule-list" style={{ marginTop: 6 }}>
              {MODULE_ITEMS.map((m) => {
                const disabled = Boolean(m.dependsOn && !selection[m.dependsOn]);
                const sizeVal = m.key === 'activeSessions' ? null : (estimate?.totals?.[m.key] ?? null);
                return (
                  <label
                    key={m.key}
                    className="plm-rule-item"
                    style={{
                      flexDirection: 'row',
                      alignItems: 'flex-start',
                      gap: 10,
                      cursor: disabled ? 'not-allowed' : 'pointer',
                      opacity: disabled ? 0.5 : 1,
                      padding: '8px 12px',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(selection[m.key])}
                      disabled={disabled}
                      onChange={() => toggleModule(m.key)}
                      style={{ marginTop: 3 }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <strong style={{ fontSize: 13 }}>{m.label}</strong>
                        <span style={{ fontSize: 11.5, color: 'var(--plm-fg-3)', fontFamily: 'var(--plm-mono)', whiteSpace: 'nowrap' }}>
                          {m.key === 'activeSessions'
                            ? `${estimate?.totals?.activeSessionsCount ?? 0} 条活跃`
                            : sizeVal !== null
                              ? formatBytes(sizeVal)
                              : '—'}
                        </span>
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--plm-fg-3)', marginTop: 2 }}>{m.desc}</div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="plm-field">
            <span className="plm-field-label">3. 导出文件夹</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="plm-input"
                style={{ flex: 1, fontFamily: 'var(--plm-mono)', fontSize: 12.5 }}
                placeholder="例如：~/Palimpsest-Backups"
                value={outputDir}
                onChange={(e) => setOutputDir(e.target.value)}
              />
              {pickerMode !== 'none' && (
                <button type="button" className="plm-btn plm-btn-subtle" onClick={handlePickExportDir}>
                  选择文件夹
                </button>
              )}
            </div>
            <input
              className="plm-input"
              style={{ marginTop: 6, fontSize: 12.5 }}
              placeholder="自定义文件名（可选，留空自动按智能体名称与时间命名）"
              value={customFilename}
              onChange={(e) => setCustomFilename(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button
              type="button"
              className="plm-btn plm-btn-primary"
              disabled={exporting || selectedBodyIds.length === 0 || !outputDir.trim()}
              onClick={handleExport}
            >
              {exporting ? '正在打包导出…' : `导出选中的 ${selectedBodyIds.length} 个智能体`}
            </button>
          </div>

          {exportResult && (
            <div style={{ padding: '12px 14px', borderRadius: 10, background: 'var(--plm-surface)', border: '1px solid var(--plm-hairline)', fontSize: 12.5, lineHeight: 1.7 }}>
              <div style={{ fontWeight: 600, color: 'var(--plm-success)' }}>
                导出成功 · {exportResult.filename}（{formatBytes(exportResult.size)}）
              </div>
              <div style={{ fontFamily: 'var(--plm-mono)', fontSize: 11.5, color: 'var(--plm-fg-2)', wordBreak: 'break-all' }}>
                {exportResult.outputPath}
              </div>
              <div style={{ color: 'var(--plm-fg-3)', marginTop: 4 }}>
                {(exportResult.agents || []).map((a) =>
                  `${a.name} (#${shortUid(a.agentUid)})：记忆文件 ${a.memoryFilesCount} 份、事实 ${a.factsCount} 条、活跃会话 ${a.activeSessionsCount} 条`
                ).join(' · ')}
              </div>
            </div>
          )}
        </div>
      )}

      {/* === 导入界面 === */}
      {subMode === 'import' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="plm-field">
            <span className="plm-field-label">1. 选择备份包文件（.palimpsest.zip / .zip）</span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".zip"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) handleUploadFile(file);
              }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="plm-btn plm-btn-subtle"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
              >
                {uploading ? '正在解析备份包…' : '选择本地备份包上传'}
              </button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
              <input
                className="plm-input"
                style={{ flex: 1, fontFamily: 'var(--plm-mono)', fontSize: 12.5 }}
                placeholder="或直接输入本地路径，例如：~/Palimpsest-Backups/xxx.palimpsest.zip"
                value={localZipPath}
                onChange={(e) => setLocalZipPath(e.target.value)}
              />
              <button type="button" className="plm-btn plm-btn-subtle" disabled={uploading || !localZipPath.trim()} onClick={handleInspectLocalPath}>
                读取预览
              </button>
            </div>
          </div>

          {workspaces.length > 0 && (
            <label className="plm-field">
              <span className="plm-field-label">2. 活跃会话恢复目标工作区</span>
              <select
                className="plm-input"
                value={targetWorkspaceId}
                onChange={(e) => setTargetWorkspaceId(e.target.value)}
              >
                {workspaces.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.title} — {w.path}
                  </option>
                ))}
              </select>
              <span className="plm-field-hint">
                若原会话所在目录在本机不存在，将自动挂载到所选工作区。
              </span>
            </label>
          )}

          {preview && (
            <div style={{ padding: '12px 14px', borderRadius: 10, background: 'var(--plm-surface)', border: '1px solid var(--plm-hairline)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <div>
                  <strong style={{ fontSize: 13.5 }}>{preview.filename}</strong>
                  <div style={{ fontSize: 11.5, color: 'var(--plm-fg-3)', marginTop: 2 }}>
                    导出于 {String(preview.createdAt || '').slice(0, 19).replace('T', ' ')} · 压缩包 {formatBytes(preview.archiveSize)} · {preview.filesCount} 个文件
                  </div>
                </div>
                <button
                  type="button"
                  className="plm-btn plm-btn-sm"
                  onClick={() => {
                    disposeCurrentBatch(preview.batchId);
                    setPreview(null);
                    setConflictModalOpen(false);
                  }}
                >
                  移除
                </button>
              </div>

              <div className="plm-rule-list">
                {(preview.agents || []).map((a) => (
                  <div key={a.agentUid} className="plm-rule-item" style={{ padding: '8px 12px', gap: 4 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span className="plm-dsh-dot" style={{ background: a.color || '#2563eb' }} />
                      <strong style={{ fontSize: 13.5 }}>{a.name}</strong>
                      <span className="plm-pill" title={`内置编号: ${a.agentUid}`} style={{ fontFamily: 'var(--plm-mono)', fontSize: 10.5 }}>
                        #{shortUid(a.agentUid)}
                      </span>
                      {a.conflictType === 'same_uid' && <span className="plm-pill" style={{ color: 'var(--plm-warning)', borderColor: 'var(--plm-warning)' }}>同编号冲突</span>}
                      {a.conflictType === 'same_name_diff_uid' && <span className="plm-pill" style={{ color: 'var(--plm-primary)' }}>同名不同编号</span>}
                      {a.conflictType === 'none' && <span className="plm-pill plm-pill-ok">无冲突</span>}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--plm-fg-3)' }}>
                      记忆文件 {a.memoryFilesCount || 0} 份 · 双时态事实 {a.factsCount || 0} 条 · 活跃会话 {a.activeSessionsCount || 0} 条
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                {hasAnyConflict ? (
                  <button
                    type="button"
                    className="plm-btn plm-btn-primary"
                    disabled={importing}
                    onClick={() => setConflictModalOpen(true)}
                  >
                    处理冲突并导入…
                  </button>
                ) : (
                  <button
                    type="button"
                    className="plm-btn plm-btn-primary"
                    disabled={importing}
                    onClick={() => handleExecuteImport()}
                  >
                    {importing ? '正在瞬间导入…' : '一键导入全部智能体'}
                  </button>
                )}
              </div>
            </div>
          )}

          {importResult && (
            <div style={{ padding: '12px 14px', borderRadius: 10, background: 'var(--plm-surface)', border: '1px solid var(--plm-hairline)', fontSize: 12.5, lineHeight: 1.7 }}>
              <div style={{ fontWeight: 600, color: 'var(--plm-success)' }}>
                导入完成 · 已处理 {importResult.importedCount} 个智能体
              </div>
              {(importResult.results || []).map((r, i) => (
                <div key={i} style={{ color: 'var(--plm-fg-2)' }}>
                  • <strong>{r.name}</strong>（#{shortUid(r.agentUid)}）—
                  {r.action === 'skipped' ? ' 已跳过' :
                    r.action === 'overwritten' ? ` 已完全覆盖（已自动留存回滚备份）` :
                    r.action === 'merged' ? ` 已合并（替换文件 ${r.filesReplaced || 0} 份、合并事实 ${r.factsMerged || 0} 条）` :
                    r.action === 'imported_renamed' ? ' 已改名并导入（保留原编号）' : ' 已导入（保留原编号）'}
                  {r.sessions && r.action !== 'skipped' ? ` · 活跃会话恢复 ${r.sessions.restored} 条${r.sessions.remapped ? `（重映射 ${r.sessions.remapped} 条）` : ''}` : ''}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* === 远程目录浏览器弹窗（复用 ImportWizardModal） === */}
      {dirBrowserOpen && (
        <DshPortal useDocumentPortal={useDocumentPortal}>
          <DirectoryBrowserModal
            title="选择智能体备份导出文件夹"
            initialPath={outputDir}
            darkMode={darkMode}
            onSelect={(p) => {
              if (p) setOutputDir(p);
              setDirBrowserOpen(false);
            }}
            onClose={() => setDirBrowserOpen(false)}
          />
        </DshPortal>
      )}

      {/* === 冲突决策弹窗 === */}
      {conflictModalOpen && preview && (
        <DshPortal useDocumentPortal={useDocumentPortal}>
          <div
            className="plm-modal-backdrop"
            data-plm-theme={darkMode ? 'dark' : 'light'}
            style={{ zIndex: 1300 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget && !importing) setConflictModalOpen(false);
            }}
          >
            <div className="plm-modal plm-modal-wide" style={{ maxHeight: '86vh', display: 'flex', flexDirection: 'column' }}>
              <div className="plm-modal-head">
                <div className="plm-modal-head-row">
                  <span className="plm-modal-title">导入冲突确认</span>
                  <button type="button" className="plm-btn plm-btn-sm" disabled={importing} onClick={() => setConflictModalOpen(false)}>
                    关闭
                  </button>
                </div>
              </div>

              <div className="plm-modal-body" style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
                {loadingDiffs && (
                  <div style={{ fontSize: 12.5, color: 'var(--plm-fg-3)' }}>正在分析本地与备份包的详细差异…</div>
                )}

                {(preview.agents || []).map((a) => {
                  const dec = decisions[a.agentUid] || {};
                  if (a.conflictType === 'none') {
                    return (
                      <div key={a.agentUid} className="plm-rule-item" style={{ padding: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <strong>{a.name}</strong>{' '}
                            <span className="plm-pill" style={{ fontFamily: 'var(--plm-mono)', fontSize: 10.5 }}>#{shortUid(a.agentUid)}</span>{' '}
                            <span className="plm-pill plm-pill-ok">无冲突 · 直接保留编号导入</span>
                          </div>
                          <label style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <input
                              type="checkbox"
                              checked={dec.action !== 'skip'}
                              onChange={(e) => updateDecision(a.agentUid, { action: e.target.checked ? 'import' : 'skip' })}
                            />
                            导入
                          </label>
                        </div>
                      </div>
                    );
                  }

                  if (a.conflictType === 'same_name_diff_uid') {
                    return (
                      <div key={a.agentUid} className="plm-rule-item" style={{ padding: 14, gap: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                          <div>
                            <strong style={{ fontSize: 14 }}>「{a.name}」同名但编号不同</strong>
                            <div style={{ fontSize: 12, color: 'var(--plm-fg-3)', marginTop: 2, fontFamily: 'var(--plm-mono)' }}>
                              本地编号：{a.localMatch?.agentUid} · 备份编号：{a.agentUid}
                            </div>
                          </div>
                          <button
                            type="button"
                            className={`plm-btn plm-btn-sm ${dec.action === 'skip' ? 'plm-btn-primary' : ''}`}
                            onClick={() => updateDecision(a.agentUid, { action: dec.action === 'skip' ? 'import' : 'skip' })}
                          >
                            {dec.action === 'skip' ? '已跳过（点击恢复导入）' : '跳过此项'}
                          </button>
                        </div>

                        {dec.action !== 'skip' && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 10, borderRadius: 8, background: 'var(--plm-surface)' }}>
                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                              <input
                                type="checkbox"
                                checked={Boolean(dec.shouldRename)}
                                onChange={(e) => updateDecision(a.agentUid, { shouldRename: e.target.checked })}
                              />
                              <span>帮导入的智能体改名以避免混淆（导入后会严格保留备份编号）</span>
                            </label>
                            {dec.shouldRename && (
                              <input
                                className="plm-input"
                                value={dec.renameTo || ''}
                                placeholder="输入新名称"
                                onChange={(e) => updateDecision(a.agentUid, { renameTo: e.target.value })}
                              />
                            )}
                          </div>
                        )}
                      </div>
                    );
                  }

                  // same_uid
                  const diff = conflictDiffs[a.agentUid];
                  const replaceSet = new Set(dec.replaceMemoryPaths || []);
                  const delSet = new Set(dec.deleteLocalOnlyPaths || []);
                  return (
                    <div key={a.agentUid} className="plm-rule-item" style={{ padding: 14, gap: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <strong style={{ fontSize: 14.5 }}>「{a.localMatch?.name}」同编号冲突</strong>
                            <span className="plm-pill" style={{ fontFamily: 'var(--plm-mono)', fontSize: 10.5 }}>#{shortUid(a.agentUid)}</span>
                          </div>
                          <div style={{ fontSize: 11.5, color: 'var(--plm-fg-3)', marginTop: 2, fontFamily: 'var(--plm-mono)' }}>
                            编号：{a.agentUid}
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: 6 }}>
                          {[['merge', '按差异合并'], ['overwrite', '完全覆盖'], ['skip', '跳过']].map(([modeKey, lbl]) => (
                            <button
                              key={modeKey}
                              type="button"
                              className={`plm-btn plm-btn-sm ${(dec.action || 'merge') === modeKey ? 'plm-btn-primary' : ''}`}
                              onClick={() => updateDecision(a.agentUid, { action: modeKey })}
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>
                      </div>

                      {dec.action === 'overwrite' && (
                        <div className="plm-danger-box" style={{ padding: '10px 12px', fontSize: 12.5 }}>
                          <div style={{ lineHeight: 1.65 }}>
                            完全覆盖前会自动将本地旧数据备份至 <code>~/.palimpsest/restore-backups/</code>。仅覆盖备份包内<strong>已包含的模块</strong>，未勾选导出的本地模块不会被误删。
                          </div>
                        </div>
                      )}

                      {dec.action !== 'skip' && dec.action !== 'overwrite' && diff && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                          {/* 元数据差异 */}
                          {diff.metaDiff?.length > 0 && (
                            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: 10, borderRadius: 8, background: 'var(--plm-surface)', fontSize: 12.5, cursor: 'pointer' }}>
                              <input
                                type="checkbox"
                                checked={Boolean(dec.mergeMeta)}
                                onChange={(e) => updateDecision(a.agentUid, { mergeMeta: e.target.checked })}
                              />
                              <div>
                                <strong>使用备份包的基础信息：</strong>
                                {diff.metaDiff.map((m) => `${m.label}（本地「${m.local || '空'}」→ 备份「${m.backup || '空'}」）`).join('，')}
                              </div>
                            </label>
                          )}

                          {/* 记忆文件差异 */}
                          {diff.memoryFilesDiff?.included && (
                            <div style={{ padding: 10, borderRadius: 8, background: 'var(--plm-surface)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                                <strong style={{ fontSize: 12.5 }}>
                                  记忆文件差异（新增 {diff.memoryFilesDiff.added.length} · 修改 {diff.memoryFilesDiff.modified.length} · 仅本地 {diff.memoryFilesDiff.localOnly.length} · 相同 {diff.memoryFilesDiff.identicalCount}）
                                </strong>
                                <div style={{ display: 'flex', gap: 4 }}>
                                  <button
                                    type="button"
                                    className="plm-btn plm-btn-sm"
                                    onClick={() => updateDecision(a.agentUid, {
                                      replaceMemoryPaths: [
                                        ...diff.memoryFilesDiff.added.map((x) => x.path),
                                        ...diff.memoryFilesDiff.modified.map((x) => x.path),
                                      ],
                                    })}
                                  >
                                    全选替换
                                  </button>
                                  <button
                                    type="button"
                                    className="plm-btn plm-btn-sm"
                                    onClick={() => updateDecision(a.agentUid, {
                                      replaceMemoryPaths: [
                                        ...diff.memoryFilesDiff.added.map((x) => x.path),
                                        ...diff.memoryFilesDiff.modified.filter((x) => x.backupNewer).map((x) => x.path),
                                      ],
                                    })}
                                  >
                                    仅替较新
                                  </button>
                                  <button
                                    type="button"
                                    className="plm-btn plm-btn-sm"
                                    onClick={() => updateDecision(a.agentUid, { replaceMemoryPaths: [] })}
                                  >
                                    保留本地
                                  </button>
                                </div>
                              </div>

                              {(diff.memoryFilesDiff.added.length > 0 || diff.memoryFilesDiff.modified.length > 0 || diff.memoryFilesDiff.localOnly.length > 0) && (
                                <div style={{ maxHeight: 220, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
                                  {diff.memoryFilesDiff.added.map((f) => (
                                    <label key={`add:${f.path}`} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                                      <input
                                        type="checkbox"
                                        checked={replaceSet.has(f.path)}
                                        onChange={() => togglePathInList(a.agentUid, 'replaceMemoryPaths', f.path)}
                                      />
                                      <span className="plm-pill plm-pill-ok" style={{ fontSize: 10 }}>新增</span>
                                      <span style={{ fontFamily: 'var(--plm-mono)', flex: 1 }}>{f.path}</span>
                                      <span style={{ color: 'var(--plm-fg-3)' }}>{formatBytes(f.backupSize)}</span>
                                    </label>
                                  ))}
                                  {diff.memoryFilesDiff.modified.map((f) => {
                                    const key = `${a.agentUid}:${f.path}`;
                                    const open = expandedDiffPath === key;
                                    return (
                                      <div key={`mod:${f.path}`} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                          <input
                                            type="checkbox"
                                            checked={replaceSet.has(f.path)}
                                            onChange={() => togglePathInList(a.agentUid, 'replaceMemoryPaths', f.path)}
                                          />
                                          <span className="plm-pill" style={{ fontSize: 10, color: 'var(--plm-warning)' }}>修改</span>
                                          <span style={{ fontFamily: 'var(--plm-mono)', flex: 1 }}>{f.path}</span>
                                          <span style={{ color: 'var(--plm-fg-3)', fontSize: 11 }}>
                                            {f.backupNewer ? '备份较新' : '本地较新'}
                                            {f.diffPreview ? ` (+${f.diffPreview.additions}/-${f.diffPreview.deletions})` : ''}
                                          </span>
                                          {f.diffPreview && (
                                            <button type="button" className="plm-btn plm-btn-sm" onClick={() => setExpandedDiffPath(open ? '' : key)}>
                                              {open ? '收起' : '差异'}
                                            </button>
                                          )}
                                        </div>
                                        {open && f.diffPreview && (
                                          <div style={{ marginLeft: 24, padding: 8, borderRadius: 6, background: 'var(--plm-bg)', fontFamily: 'var(--plm-mono)', fontSize: 11, maxHeight: 160, overflowY: 'auto' }}>
                                            {f.diffPreview.preview.map((ln, idx) => (
                                              <div
                                                key={idx}
                                                style={{
                                                  display: 'flex',
                                                  alignItems: 'baseline',
                                                  color: ln.type === 'add' ? 'var(--plm-diff-add-fg)' : 'var(--plm-diff-del-fg)',
                                                  background: ln.type === 'add' ? 'var(--plm-diff-add-bg)' : 'var(--plm-diff-del-bg)',
                                                  padding: '0 6px',
                                                  whiteSpace: 'pre-wrap',
                                                  wordBreak: 'break-word',
                                                }}
                                              >
                                                <span style={{ display: 'inline-block', width: 12, flexShrink: 0, opacity: 0.65, userSelect: 'none' }}>
                                                  {ln.type === 'add' ? '+' : '−'}
                                                </span>
                                                <span style={{ flex: 1 }}>{ln.text}</span>
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                  {diff.memoryFilesDiff.localOnly.map((f) => (
                                    <label key={`loc:${f.path}`} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', opacity: 0.85 }}>
                                      <input
                                        type="checkbox"
                                        checked={delSet.has(f.path)}
                                        onChange={() => togglePathInList(a.agentUid, 'deleteLocalOnlyPaths', f.path)}
                                      />
                                      <span className="plm-pill" style={{ fontSize: 10 }}>仅本地（勾选删除）</span>
                                      <span style={{ fontFamily: 'var(--plm-mono)', flex: 1 }}>{f.path}</span>
                                    </label>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}

                          {/* 事实与挂念差异 */}
                          {diff.sqliteDiff?.available && (
                            <div style={{ padding: 10, borderRadius: 8, background: 'var(--plm-surface)', fontSize: 12.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                              <div>
                                <strong>双时态事实与挂念：</strong>
                                事实 新增 {diff.sqliteDiff.facts.added} / 变更 {diff.sqliteDiff.facts.modified} / 仅本地 {diff.sqliteDiff.facts.localOnly}
                                · 挂念 新增 {diff.sqliteDiff.openLoops.added} / 变更 {diff.sqliteDiff.openLoops.modified}
                              </div>
                              <select
                                className="plm-input"
                                style={{ width: 'auto', fontSize: 12, padding: '4px 8px' }}
                                value={!dec.mergeFacts ? 'none' : (dec.factsStrategy || 'prefer_backup')}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  if (v === 'none') updateDecision(a.agentUid, { mergeFacts: false });
                                  else updateDecision(a.agentUid, { mergeFacts: true, factsStrategy: v });
                                }}
                              >
                                <option value="prefer_backup">合并（冲突以备份为准）</option>
                                <option value="add_only">仅追加新增事实</option>
                                <option value="none">不合并事实与挂念</option>
                              </select>
                            </div>
                          )}

                          {/* 活跃会话差异 */}
                          {diff.sessionsDiff?.included && (diff.sessionsDiff.added.length > 0 || diff.sessionsDiff.modified.length > 0) && (
                            <div style={{ padding: 10, borderRadius: 8, background: 'var(--plm-surface)', fontSize: 12.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                              <div>
                                <strong>活跃会话：</strong>
                                新增 {diff.sessionsDiff.added.length} 条 · 事件数不同 {diff.sessionsDiff.modified.length} 条 · 相同 {diff.sessionsDiff.identicalCount} 条
                              </div>
                              <select
                                className="plm-input"
                                style={{ width: 'auto', fontSize: 12, padding: '4px 8px' }}
                                value={dec.mergeSessions === false ? 'none' : (dec.sessionPolicy || 'skip')}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  if (v === 'none') updateDecision(a.agentUid, { mergeSessions: false });
                                  else updateDecision(a.agentUid, { mergeSessions: true, sessionPolicy: v });
                                }}
                              >
                                <option value="skip">导入新增，冲突保留本地</option>
                                <option value="overwrite">导入新增，冲突用备份替换</option>
                                <option value="none">不导入会话</option>
                              </select>
                            </div>
                          )}

                          {/* 状态记录 */}
                          {diff.stateDiff?.length > 0 && (
                            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, cursor: 'pointer' }}>
                              <input
                                type="checkbox"
                                checked={dec.mergeState !== false}
                                onChange={(e) => updateDecision(a.agentUid, { mergeState: e.target.checked })}
                              />
                              <span>
                                合并状态记录（{diff.stateDiff.map((s) => `${s.label} +${s.addedCount}`).join(' · ')}）
                              </span>
                            </label>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div style={{ padding: '12px 24px', borderTop: '1px solid var(--plm-hairline)', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="plm-btn" disabled={importing} onClick={() => setConflictModalOpen(false)}>
                  取消
                </button>
                <button type="button" className="plm-btn plm-btn-primary" disabled={importing || loadingDiffs} onClick={() => handleExecuteImport()}>
                  {importing ? '正在执行导入…' : '确认并执行导入'}
                </button>
              </div>
            </div>
          </div>
        </DshPortal>
      )}
    </div>
  );
}
