import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DshPortal, isWindowsTitlebarNow, useDshDarkMode, useDshMobile } from './dsh-compat.jsx';
import { createImportJobPoller } from './import-job-poller.mjs';
import ImportAnalysisPreview from './ImportAnalysisPreview.jsx';
import ImportHistoryPanel from './ImportHistoryPanel.jsx';
import { useAsyncSafe } from './useAsyncSafe.js';
import { requestRpc } from './rpc.js';
import { palimpsestRpc, palimpsestUpload } from './rpc.js';
import { getActiveCenterBodyId, getBodiesSnapshot, refreshBadgeSummary, refreshBodies } from './store.js';

/**
 * 远程 Web / Linux 无桌面环境内置目录浏览器（基于 DSH 0.2.3+ directoryPicker browse 原语）
 */
export function DirectoryBrowserModal({
  title = '选择文件夹',
  initialPath = '',
  darkMode = false,
  onSelect,
  onClose,
}) {
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showHidden, setShowHidden] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');

  const loadDir = useCallback(async (targetPath = '', { fallbackHome = false } = {}) => {
    setLoading(true);
    setError('');
    try {
      const data = await palimpsestRpc('directory:list', { path: targetPath || undefined });
      setListing(data);
    } catch (err) {
      if (fallbackHome && targetPath) {
        try {
          const homeData = await palimpsestRpc('directory:list', {});
          setListing(homeData);
          setError(`未找到默认目录「${targetPath}」，已切换至主目录`);
          return;
        } catch {
          // 继续显示原始错误
        }
      }
      setError(err?.message || '读取目录列表失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const startPath = initialPath && !initialPath.startsWith('~') ? initialPath : '';
    loadDir(startPath, { fallbackHome: Boolean(startPath) });
  }, [initialPath, loadDir]);

  const handleCreateDir = async (e) => {
    e?.preventDefault?.();
    const clean = newName.trim();
    if (!clean || !listing?.path || creating) return;
    if (clean === '.' || clean === '..' || /[/\\]/.test(clean)) {
      setError('文件夹名称只能是单个目录名，不能包含 / 或 \\ 或为 . / ..');
      return;
    }
    setCreating(true);
    setError('');
    try {
      const res = await palimpsestRpc('directory:create', { path: listing.path, name: clean });
      setNewName('');
      await loadDir(res?.path || listing.path);
    } catch (err) {
      setError(err?.message || '创建文件夹失败');
    } finally {
      setCreating(false);
    }
  };

  const visibleEntries = useMemo(() => {
    const list = listing?.entries || [];
    return showHidden ? list : list.filter((e) => !e.hidden);
  }, [listing, showHidden]);

  return (
    <div
      className="plm-modal-backdrop plm-dir-backdrop"
      data-plm-theme={darkMode ? 'dark' : 'light'}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="plm-modal plm-dir-browser" role="dialog" aria-modal="true" aria-label={title}>
        <div className="plm-modal-head">
          <div className="plm-modal-head-row">
            <span className="plm-modal-title">{title}</span>
            <button type="button" className="plm-btn plm-btn-sm" onClick={onClose}>
              取消
            </button>
          </div>
          {listing?.crumbs?.length > 0 && (
            <div className="plm-dir-crumbs">
              {listing.home && (
                <button
                  type="button"
                  className="plm-dir-crumb"
                  onClick={() => loadDir(listing.home)}
                >
                  主目录
                </button>
              )}
              {listing.crumbs.map((c, idx) => (
                <React.Fragment key={c.path}>
                  <span className="plm-dir-sep">/</span>
                  <button
                    type="button"
                    className={`plm-dir-crumb ${idx === listing.crumbs.length - 1 ? 'active' : ''}`}
                    onClick={() => loadDir(c.path)}
                  >
                    {c.name}
                  </button>
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        <div className="plm-dir-body">
          {error && <div className="plm-danger-box">{error}</div>}
          {loading ? (
            <div className="plm-dir-empty">正在读取目录…</div>
          ) : visibleEntries.length === 0 ? (
            <div className="plm-dir-empty">当前目录下没有子文件夹</div>
          ) : (
            <div className="plm-dir-list">
              {visibleEntries.map((entry) => (
                <button
                  key={entry.path}
                  type="button"
                  className="plm-dir-row"
                  onClick={() => loadDir(entry.path)}
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                    <path d="M2.2 4.2a1 1 0 011-1h3.2l1.2 1.4h5.2a1 1 0 011 1v6.2a1 1 0 01-1 1H3.2a1 1 0 01-1-1V4.2z" />
                  </svg>
                  <span className="plm-dir-row-name">{entry.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <form className="plm-dir-new" onSubmit={handleCreateDir}>
          <input
            className="plm-input"
            style={{ flex: 1 }}
            placeholder="新建子文件夹名称…"
            value={newName}
            disabled={creating || !listing?.path}
            onChange={(e) => setNewName(e.target.value)}
          />
          <button type="submit" className="plm-btn plm-btn-sm" disabled={creating || !newName.trim() || !listing?.path}>
            {creating ? '创建中…' : '新建'}
          </button>
        </form>

        <div className="plm-dir-foot">
          <label className="plm-dir-toggle">
            <input
              type="checkbox"
              checked={showHidden}
              onChange={(e) => setShowHidden(e.target.checked)}
            />
            <span>显示隐藏文件夹</span>
          </label>
          <button
            type="button"
            className="plm-btn plm-btn-primary plm-btn-sm"
            disabled={!listing?.path}
            onClick={() => listing?.path && onSelect?.(listing.path)}
          >
            选择当前目录
          </button>
        </div>
      </div>
    </div>
  );
}

function formatDateShort(iso) {
  if (!iso) return '未知时间';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '未知时间';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatArchiveLabel(fmt) {
  if (fmt === 'deepseek-v3-zip') return 'DeepSeek 官方导出 v3';
  if (fmt === 'archive-zip') return 'ZIP 导出包';
  if (fmt === 'json') return 'JSON 导出';
  if (fmt === 'text') return '文本聊天记录';
  return '';
}

export default function ImportWizardModal({
  initialBodyId = '',
  useDocumentPortal,
  useTheme,
  useMobile,
  useMediaQuery,
  onClose,
  onCompleted,
}) {
  const darkMode = useDshDarkMode(useTheme);
  const isMobile = useDshMobile(useMobile, useMediaQuery);
  const [step, setStep] = useState(1); // 1: 选择来源 | 2: 挑选对话 | 3: 导入与提取
  const [bodies, setBodies] = useState(() => getBodiesSnapshot().bodies || []);
  const [targetBodyId, setTargetBodyId] = useState(() => initialBodyId || getActiveCenterBodyId());
  const [workspaces, setWorkspaces] = useState([]);
  const [defaultImportDir, setDefaultImportDir] = useState('~/Palimpsest-Imports');
  const [defaultArchiveDir, setDefaultArchiveDir] = useState('~/Palimpsest-Imports/memory-archive');
  const [archiveDir, setArchiveDir] = useState('~/Palimpsest-Imports/memory-archive');
  const [archiveInspect, setArchiveInspect] = useState(null);
  const [archiveMode, setArchiveMode] = useState(false);
  const [canPickDirectory, setCanPickDirectory] = useState(false);
  const [directoryPickerMode, setDirectoryPickerMode] = useState('none'); // native | browse | none
  const [dirBrowserState, setDirBrowserState] = useState(null); // { target: 'workspace' | 'archive', title, initialPath, autoInspect }
  const [pickingDir, setPickingDir] = useState(false);
  const [workspaceMode, setWorkspaceMode] = useState('existing'); // existing | custom
  const [workspaceId, setWorkspaceId] = useState('');
  const [workspaceCwd, setWorkspaceCwd] = useState('');
  const [customWorkspaceDir, setCustomWorkspaceDir] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [pausing, setPausing] = useState(false);
  const backdropMouseDownRef = useRef(false);
  const previewReqIdRef = useRef(0);
  const onCloseRef = useRef(onClose);
  const onCompletedRef = useRef(onCompleted);
  onCloseRef.current = onClose;
  onCompletedRef.current = onCompleted;

  // 步骤 1：解析结果与次级来源折叠状态
  const [altSourceTab, setAltSourceTab] = useState(''); // '' | 'local' | 'archive'
  const [batchId, setBatchId] = useState('');
  const [uploadName, setUploadName] = useState('');
  const [archiveFormat, setArchiveFormat] = useState('');
  const [localPath, setLocalPath] = useState('');
  const [conversations, setConversations] = useState([]);
  const [parsing, setParsing] = useState(false);

  // 步骤 2：筛选、勾选与预览
  const [search, setSearch] = useState('');
  const [hideImported, setHideImported] = useState(false);
  const [pinnedOnly, setPinnedOnly] = useState(false);
  const [sortBy, setSortBy] = useState('default'); // default | recent | messages
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [previewId, setPreviewId] = useState('');
  const [previewData, setPreviewData] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  // 步骤 3：逐条会话独立方案（提取记忆 / 导入左侧对话 / 独立于记忆体）
  const [sessionPlans, setSessionPlans] = useState({}); // id -> { extractMemory, saveToDsh, bindToBody }
  const [modelsInfo, setModelsInfo] = useState({ available: true, options: [], defaultSelection: null });
  const [selectedModelKey, setSelectedModelKey] = useState('__default__');
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');
  const [connectionError, setConnectionError] = useState('');
  const [showAnalysisPreview, setShowAnalysisPreview] = useState(true);
  const [recentAnalyses, setRecentAnalyses] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');
  const [openingAnalysis, setOpeningAnalysis] = useState('');
  const [recoveredAnalysisId, setRecoveredAnalysisId] = useState('');
  const pollerRef = useRef(null);
  const runAsyncSafe = useAsyncSafe();
  const previousJobStatusRef = useRef('');
  const resumeJobIdRef = useRef('');
  const [closePrompt, setClosePrompt] = useState('');

  const requestClose = useCallback(() => {
    if (job?.status === 'running' || job?.status === 'paused') {
      setClosePrompt(job.status === 'paused' ? '任务已暂停。关闭窗口后仍可从最近分析继续处理。' : '任务会在后台继续运行。');
      return;
    }
    if (parsing || pickingDir || submitting) {
      setClosePrompt(parsing ? '正在读取来源。关闭窗口会停止本次读取。' : '当前操作仍在进行，关闭窗口会中止未完成的请求。');
      return;
    }
    onCloseRef.current?.();
  }, [job?.status, parsing, pickingDir, submitting]);

  const loadRecentAnalyses = () => runAsyncSafe('history', async ({ signal, isCurrent }) => {
    setHistoryLoading(true); setHistoryError('');
    try {
      const result = await requestRpc('import:listAnalyses', {}, { signal, timeoutMs: 20000 });
      if (isCurrent()) setRecentAnalyses(result.analyses || []);
    } catch (err) { if (isCurrent()) setHistoryError(err.message || '读取最近分析失败'); }
    finally { if (isCurrent()) setHistoryLoading(false); }
  });
  useEffect(() => { loadRecentAnalyses(); }, []);

  useEffect(() => { setError(''); }, [step]);

  const openRecentAnalysis = (record) => runAsyncSafe(`history-open:${record.id}`, async ({ signal, isCurrent }) => {
    if (openingAnalysis || submitting) return;
    setOpeningAnalysis(record.id); setError(''); setConnectionError('');
    try {
      const restored = await requestRpc('import:openAnalysis', { analysisId: record.id }, { signal, timeoutMs: 20000 });
      if (!isCurrent()) return;
      if (restored.bodyId) setTargetBodyId(restored.bodyId);
      if (restored.archiveDir) setArchiveDir(restored.archiveDir);
      setSelectedModelKey(restored.modelOverride?.provider && restored.modelOverride?.model
        ? `${restored.modelOverride.provider}::${restored.modelOverride.model}` : '__default__');
      setRecoveredAnalysisId(record.id); setArchiveMode(true); setJob(restored); setShowAnalysisPreview(true); setStep(3);
      if (restored.status === 'done') onCompletedRef.current?.(restored.result);
    } catch (err) { if (isCurrent()) setError(err.message || '打开分析记录失败'); }
    finally { if (isCurrent()) setOpeningAnalysis(''); }
  });

  const deleteRecentAnalyses = (analysisIds, { purge = false, force = false } = {}) => runAsyncSafe('history-delete', async ({ signal, isCurrent }) => {
    if (!analysisIds.length || openingAnalysis || submitting) return;
    setOpeningAnalysis(analysisIds[0]);
    setHistoryError('');
    try {
      await requestRpc('import:deleteAnalysis', { analysisIds, purge, force }, { signal, timeoutMs: 30000 });
      if (!isCurrent()) return;
      setRecentAnalyses((items) => items.filter((item) => !analysisIds.includes(item.id)));
      if (analysisIds.includes(recoveredAnalysisId)) {
        resumeJobIdRef.current = '';
        setRecoveredAnalysisId('');
        setArchiveMode(false);
        setJob(null);
        setStep(1);
      }
      loadRecentAnalyses();
    } catch (err) {
      if (isCurrent()) setHistoryError(err?.message || '删除分析记录失败');
    } finally {
      if (isCurrent()) setOpeningAnalysis('');
    }
  });

  useEffect(() => {
    runAsyncSafe('initial-load', async ({ signal, isCurrent }) => {
      const [bodyResult, modelResult, workspaceResult] = await Promise.allSettled([
        refreshBodies({ signal }),
        palimpsestRpc('curator:listModels', {}, { signal }),
        palimpsestRpc('import:listWorkspaces', {}, { signal }),
      ]);
      if (!isCurrent()) return;
      if (bodyResult.status === 'fulfilled') {
        const snap = bodyResult.value;
        const list = snap.bodies || [];
        setBodies(list);
        if (list.length > 0 && (!targetBodyId || !list.some((b) => b.id === targetBodyId))) {
          setTargetBodyId(snap.defaultBodyId || list[0].id);
        }
      }
      if (modelResult.status === 'fulfilled') setModelsInfo(modelResult.value);
      if (workspaceResult.status === 'fulfilled') {
        const res = workspaceResult.value;
        const ws = res?.workspaces || [];
        const fallbackDir = res?.defaultImportDir || '~/Palimpsest-Imports';
        const fallbackArch = res?.defaultArchiveDir || `${fallbackDir}/memory-archive`;
        setWorkspaces(ws);
        setDefaultImportDir(fallbackDir);
        setDefaultArchiveDir(fallbackArch);
        setArchiveDir(fallbackArch);
        setCustomWorkspaceDir(fallbackDir);
        setCanPickDirectory(Boolean(res?.canPickDirectory));
        setDirectoryPickerMode(res?.directoryPickerMode || (res?.canPickDirectory ? 'native' : 'none'));
        if (fallbackArch) {
          const info = await palimpsestRpc('import:inspectArchive', { archiveDir: fallbackArch }, { signal }).catch(() => null);
          if (isCurrent() && info?.exists && info?.completedSegments > 0) setArchiveInspect(info);
        }
        const normDir = (p) => String(p || '').trim().replace(/\/+$/, '');
        let savedCwd = '';
        let savedWsId = '';
        try {
          savedCwd = normDir(window.localStorage?.getItem('palimpsest:lastWorkspaceCwd') || '');
          savedWsId = String(window.localStorage?.getItem('palimpsest:lastWorkspaceId') || '').trim();
        } catch { /* ignore */ }
        const matchedSaved =
          (savedWsId ? ws.find((w) => w.id === savedWsId) : null) ||
          (savedCwd ? ws.find((w) => normDir(w.path) === savedCwd) : null);
        const firstValid = matchedSaved || ws.find((w) => w.exists !== false) || ws[0];
        if (matchedSaved?.path) {
          setWorkspaceMode('existing');
          setWorkspaceId(matchedSaved.id || '');
          setWorkspaceCwd(matchedSaved.path);
        } else if (savedCwd) {
          setWorkspaceMode('custom');
          setWorkspaceId('');
          setCustomWorkspaceDir(savedCwd);
        } else if (firstValid?.path) {
          setWorkspaceMode('existing');
          setWorkspaceId(firstValid.id || '');
          setWorkspaceCwd(firstValid.path);
        } else {
          setWorkspaceMode('custom');
          setWorkspaceId('');
          setWorkspaceCwd(fallbackDir);
        }
      } else {
        setWorkspaceMode('custom');
        setWorkspaceCwd('~/Palimpsest-Imports');
        setCustomWorkspaceDir('~/Palimpsest-Imports');
      }
    });
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      // 子目录浏览器打开时优先只关闭子弹窗，不连带关闭整个导入向导
      if (dirBrowserState) {
        setDirBrowserState(null);
        return;
      }
      requestClose();
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [dirBrowserState, requestClose]);

  const jobId = job?.id || '';
  const jobStatus = job?.status || '';
  useEffect(() => { if (jobId) resumeJobIdRef.current = jobId; }, [jobId]);
  useEffect(() => {
    if (!jobId || !['running', 'paused'].includes(jobStatus)) return undefined;
    const poller = createImportJobPoller({
      jobId,
      request: (id, signal) => palimpsestRpc('import:getJob', { jobId: id }, { signal, timeoutMs: 15000 }),
      onUpdate: (latest) => {
        const previousStatus = previousJobStatusRef.current;
        previousJobStatusRef.current = latest.status;
        setJob(latest);
        if (latest.status !== 'running' || !latest.pauseRequested) setPausing(false);
        if (!['running', 'paused'].includes(latest.status)) setCancelling(false);
        if (latest.status === 'done') onCompletedRef.current?.(latest.result);
        if (['done', 'error', 'cancelled'].includes(latest.status) && ['running', 'paused'].includes(previousStatus)) {
          loadRecentAnalyses();
          refreshBadgeSummary().catch(() => {});
        } else if (latest.status === 'paused' && previousStatus !== 'paused') {
          refreshBadgeSummary().catch(() => {});
        }
      },
      onConnectionChange: ({ connected, error }) => setConnectionError(connected ? '' : error?.message || '连接暂时中断'),
      onMissing: () => {
        setConnectionError('');
        setError('后台任务已重启，已存档的分析成果仍保留；可继续处理或重新读取存档。');
        setJob((previous) => previous ? { ...previous, status: 'error', error: '后台任务已重启' } : previous);
        setCancelling(false); setPausing(false);
      },
    });
    pollerRef.current = poller;
    return () => { poller.stop(); if (pollerRef.current === poller) pollerRef.current = null; };
  }, [jobId, jobStatus]);

  const loadDshSessions = () => runAsyncSafe('parse', async ({ signal, isCurrent }) => {
    if (parsing) return;
    setError('');
    setParsing(true);
    try {
      const res = await palimpsestRpc('import:listDshSessions', { bodyId: targetBodyId || undefined }, { signal });
      if (!isCurrent()) return;
      const list = res.sessions || [];
      if (list.length === 0) {
        setError('当前软件里还没有可读取的历史对话，可以直接上传聊天记录压缩包。');
        return;
      }
      setBatchId('');
      setArchiveMode(false);
      setRecoveredAnalysisId(''); resumeJobIdRef.current = ''; setJob(null);
      setUploadName('本机已有历史对话');
      setConversations(list);
      setSelectedIds(new Set());
      setSessionPlans({});
      setPreviewId('');
      setPreviewData(null);
      setStep(2);
    } catch (err) {
      if (isCurrent()) setError(err.message);
    } finally {
      if (isCurrent()) setParsing(false);
    }
  });

  const applyParsedBatch = (res) => {
    resumeJobIdRef.current = '';
    setArchiveMode(false);
    setRecoveredAnalysisId('');
    setBatchId(res.batchId);
    setUploadName(res.filename);
    setArchiveFormat(res.format || '');
    setConversations(res.conversations || []);
    setSelectedIds(new Set());
    setSessionPlans({});
    setSearch('');
    setHideImported(false);
    setJob(null);
    setPreviewId('');
    setPreviewData(null);
    setPinnedOnly(false);
    setSortBy('default');
    setStep(2);
  };

  const handleFilePick = (file) => runAsyncSafe('parse', async ({ signal, isCurrent }) => {
    if (parsing) return;
    if (!file) return;
    if (file.size > 1024 * 1024 * 1024) {
      setError('所选文件超过 1GB 上限，请检查文件后重试');
      return;
    }
    setError('');
    setParsing(true);
    try {
      const res = await palimpsestUpload(file, { bodyId: targetBodyId || '', signal });
      if (!isCurrent()) return;
      applyParsedBatch(res);
    } catch (err) {
      if (isCurrent()) setError(err.message);
    } finally {
      if (isCurrent()) setParsing(false);
    }
  });

  const handleLocalPathOpen = () => runAsyncSafe('parse', async ({ signal, isCurrent }) => {
    if (parsing) return;
    const trimmed = localPath.trim();
    if (!trimmed) return;
    setError('');
    setParsing(true);
    try {
      const res = await palimpsestRpc('import:parseLocalPath', {
        bodyId: targetBodyId || undefined,
        filePath: trimmed,
      }, { signal });
      if (!isCurrent()) return;
      applyParsedBatch(res);
    } catch (err) {
      if (isCurrent()) setError(err.message);
    } finally {
      if (isCurrent()) setParsing(false);
    }
  });

  const openPreview = (conv) => {
    const reqId = ++previewReqIdRef.current;
    setPreviewId(conv.id);
    setPreviewLoading(true);
    setPreviewData(null);
    setError('');
    return runAsyncSafe(`preview:${reqId}`, async ({ signal, isCurrent }) => {
    try {
      const data = await palimpsestRpc('import:previewConversation', {
        batchId: batchId || undefined,
        conversationId: batchId ? conv.id : undefined,
        sessionId: batchId ? undefined : conv.id,
      }, { signal });
      if (!isCurrent() || reqId !== previewReqIdRef.current) return;
      setPreviewData(data);
      // 懒加载条目预览后回填精确字符数与分段数
      if (data && conv.lazy) {
        setConversations((prev) =>
          prev.map((item) =>
            item.id === conv.id
              ? {
                  ...item,
                  title: data.title || item.title,
                  messageCount: data.messageCount ?? item.messageCount,
                  totalChars: data.totalChars ?? item.totalChars,
                  estimatedChunks: data.estimatedChunks ?? item.estimatedChunks,
                  attachmentCount: data.attachmentCount ?? item.attachmentCount,
                  isLong: data.isLong ?? item.isLong,
                  preview: data.preview || item.preview,
                  lazy: false,
                }
              : item
          )
        );
      }
    } catch (err) {
      if (!isCurrent() || reqId !== previewReqIdRef.current) return;
      setError(err.message);
    } finally {
      if (isCurrent() && reqId === previewReqIdRef.current) {
        setPreviewLoading(false);
      }
    }
    });
  };

  const hasPinned = useMemo(() => conversations.some((c) => c.pinned), [conversations]);

  const filteredConversations = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = conversations.filter((c) => {
      if (hideImported && c.alreadyImported) return false;
      if (pinnedOnly && !c.pinned) return false;
      if (!q) return true;
      return (
        String(c.title || '').toLowerCase().includes(q) ||
        String(c.preview || '').toLowerCase().includes(q)
      );
    });
    if (sortBy === 'recent') {
      return [...list].sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));
    }
    if (sortBy === 'messages') {
      return [...list].sort((a, b) => (b.messageCount || 0) - (a.messageCount || 0));
    }
    return list;
  }, [conversations, search, hideImported, pinnedOnly, sortBy]);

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

  const effectiveWorkspaceCwd =
    workspaceMode === 'custom'
      ? (customWorkspaceDir.trim() || defaultImportDir)
      : (workspaceCwd || workspaces[0]?.path || defaultImportDir);

  const defaultPlanFor = (hasArchive) => ({
    extractMemory: bodies.length > 0,
    saveToDsh: Boolean(hasArchive),
    bindToBody: bodies.length > 0,
  });

  const getPlanFor = (id) => sessionPlans[id] || defaultPlanFor(Boolean(batchId));

  const updatePlan = (id, patch) => {
    setSessionPlans((prev) => {
      const cur = prev[id] || defaultPlanFor(Boolean(batchId));
      return { ...prev, [id]: { ...cur, ...patch } };
    });
  };

  const applyBulkPlan = (patchOrFn) => {
    setSessionPlans((prev) => {
      const next = { ...prev };
      for (const c of selectedList) {
        const cur = next[c.id] || defaultPlanFor(Boolean(batchId));
        next[c.id] = typeof patchOrFn === 'function' ? { ...cur, ...patchOrFn(cur) } : { ...cur, ...patchOrFn };
      }
      return next;
    });
  };

  const planStats = useMemo(() => {
    let extractCount = 0;
    let extractSegments = 0;
    let hasKnownExtractSegments = false;
    let saveDshCount = 0;
    let statelessCount = 0;
    let bindBodyCount = 0;
    for (const c of selectedList) {
      const p = sessionPlans[c.id] || defaultPlanFor(Boolean(batchId));
      if (p.extractMemory && !c.archived && bodies.length > 0) {
        extractCount += 1;
        if (Number(c.estimatedChunks) > 0) {
          extractSegments += Number(c.estimatedChunks);
          hasKnownExtractSegments = true;
        }
      }
      if (batchId && p.saveToDsh) {
        saveDshCount += 1;
        if (p.bindToBody && bodies.length > 0) bindBodyCount += 1;
        else statelessCount += 1;
      }
    }
    return { extractCount, extractSegments, hasKnownExtractSegments, saveDshCount, statelessCount, bindBodyCount };
  }, [selectedList, sessionPlans, batchId, bodies.length]);

  const totalEstimatedSegments = useMemo(
    () => selectedList.reduce((acc, c) => acc + (Number(c.estimatedChunks) > 0 ? Number(c.estimatedChunks) : 0), 0),
    [selectedList]
  );

  const removeFromSelected = (id) => {
    if (job?.status === 'running' || submitting) return;
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      if (next.size === 0) setStep(2);
      return next;
    });
  };

  const isJobActive = job?.status === 'running' || job?.status === 'paused';

  const resolveModelOverride = () => {
    if (selectedModelKey === '__default__') return null;
    const [provider, model] = selectedModelKey.split('::');
    return provider && model ? { provider, model } : null;
  };

  const startExtract = (resumeAfterCancel = false) => runAsyncSafe('job-start', async ({ signal, isCurrent }) => {
    if (submitting || (isJobActive && !resumeAfterCancel)) return;
    setError('');
    setSubmitting(true);
    setCancelling(false);
    setPausing(false);
    const modelOverride = resolveModelOverride();
    const plansPayload = selectedList.map((c) => {
      const p = getPlanFor(c.id);
      return {
        id: c.id,
        extractMemory: Boolean(p.extractMemory && bodies.length > 0),
        saveToDsh: Boolean(batchId && p.saveToDsh),
        bindToBody: Boolean(p.bindToBody && bodies.length > 0),
      };
    });
    try {
      if (effectiveWorkspaceCwd) {
        try {
          window.localStorage?.setItem('palimpsest:lastWorkspaceCwd', String(effectiveWorkspaceCwd).replace(/\/+$/, ''));
          window.localStorage?.setItem('palimpsest:lastWorkspaceId', workspaceMode === 'existing' ? workspaceId : '');
        } catch { /* ignore */ }
      }
      const started = await palimpsestRpc('import:startExtract', {
        bodyId: targetBodyId || undefined,
        resumeJobId: job?.id || resumeJobIdRef.current || undefined,
        batchId: batchId || undefined,
        conversationIds: batchId ? [...selectedIds] : undefined,
        dshSessionIds: batchId ? undefined : [...selectedIds],
        sessionPlans: plansPayload,
        extractToMemory: planStats.extractCount > 0,
        saveToDshSessions: planStats.saveDshCount > 0,
        workspaceId: workspaceMode === 'existing' ? (workspaceId || undefined) : undefined,
        workspaceCwd: effectiveWorkspaceCwd || undefined,
        archiveDir: archiveDir.trim() || defaultArchiveDir,
        modelOverride,
      }, { signal });
      if (!isCurrent()) return;
      setConnectionError('');
      setJob(started);
      refreshBadgeSummary().catch(() => {});
      if (started.status === 'done') {
        onCompletedRef.current?.(started.result);
        loadRecentAnalyses();
      }
    } catch (err) {
      if (isCurrent()) setError(err.message);
    } finally {
      if (isCurrent()) setSubmitting(false);
    }
  });

  const pauseExtract = () => runAsyncSafe('job-pause', async ({ signal, isCurrent }) => {
    if (!job?.id || job.status !== 'running' || pausing || job.pauseRequested) return;
    setPausing(true);
    try {
      const latest = await palimpsestRpc('import:pauseJob', { jobId: job.id }, { signal });
      if (!isCurrent()) return;
      setJob(latest);
      refreshBadgeSummary().catch(() => {});
      if (['done', 'error', 'cancelled'].includes(latest.status)) loadRecentAnalyses();
    } catch (err) {
      if (isCurrent()) { setError(err?.message || '暂停任务失败'); setPausing(false); }
    }
  });

  const resumeExtract = () => runAsyncSafe('job-resume', async ({ signal, isCurrent }) => {
    if (!job?.id || job.status !== 'paused' || pausing) return;
    setPausing(true);
    try {
      const latest = await palimpsestRpc('import:resumeJob', { jobId: job.id }, { signal });
      if (!isCurrent()) return;
      setJob(latest);
      refreshBadgeSummary().catch(() => {});
    } catch (err) {
      if (!isCurrent()) return;
      setError(err?.message || '恢复任务失败');
      if (err?.code === 'IMPORT_JOB_LOST' || err?.code === 'IMPORT_JOB_NOT_FOUND') {
        setJob((previous) => previous ? { ...previous, status: 'error', error: err.message } : previous);
      }
    } finally {
      if (isCurrent()) setPausing(false);
    }
  });

  const cancelExtract = () => runAsyncSafe('job-cancel', async ({ signal, isCurrent }) => {
    if (!job?.id || !isJobActive || cancelling) return;
    setCancelling(true);
    try {
      const latest = await palimpsestRpc('import:cancelJob', { jobId: job.id }, { signal });
      if (!isCurrent()) return;
      setJob(latest);
      refreshBadgeSummary().catch(() => {});
      if (['done', 'error', 'cancelled'].includes(latest.status)) loadRecentAnalyses();
    } catch (err) {
      if (isCurrent()) { setError(err?.message || '取消任务失败'); setCancelling(false); }
    }
  });

  const retryStalledStep = () => runAsyncSafe('job-retry-stalled', async ({ signal, isCurrent }) => {
    if (!job?.id || !job.stalled || cancelling || submitting) return;
    setCancelling(true);
    setError('');
    try {
      const cancelled = await palimpsestRpc('import:cancelJob', { jobId: job.id }, { signal });
      if (!isCurrent()) return;
      setJob(cancelled);
      setCancelling(false);
      if (recoveredAnalysisId) {
        setSubmitting(true);
        const restarted = await palimpsestRpc('import:continueAnalysis', {
          analysisId: recoveredAnalysisId,
          bodyId: targetBodyId || undefined,
          modelOverride: resolveModelOverride(),
        }, { signal });
        if (!isCurrent()) return;
        setJob(restarted);
        refreshBadgeSummary().catch(() => {});
        if (restarted.status === 'done') loadRecentAnalyses();
      } else if (archiveMode) {
        setSubmitting(true);
        const restarted = await palimpsestRpc('import:commitArchive', {
          bodyId: targetBodyId || undefined,
          archiveDir: job.archiveDir || archiveDir || defaultArchiveDir,
          resumeJobId: job.id,
          modelOverride: resolveModelOverride(),
        }, { signal });
        if (!isCurrent()) return;
        setJob(restarted);
        refreshBadgeSummary().catch(() => {});
        if (restarted.status === 'done') loadRecentAnalyses();
      } else {
        return await startExtract(true);
      }
    } catch (err) {
      if (isCurrent()) setError(err?.message || '重试当前步骤失败');
    } finally {
      if (isCurrent()) { setCancelling(false); setSubmitting(false); }
    }
  });

  const handleInspectArchive = (dirOverride = '') => runAsyncSafe('archive-inspect', async ({ signal, isCurrent }) => {
    const dir = String(dirOverride || archiveDir || defaultArchiveDir).trim();
    if (!dir) return;
    setError('');
    try {
      const info = await palimpsestRpc('import:inspectArchive', { archiveDir: dir }, { signal });
      if (!isCurrent()) return;
      setArchiveInspect(info);
      if (!info?.exists || !info?.completedSegments) {
        setError('该文件夹中尚未找到已存档的分段分析数据（segments/seg-*.json）');
      }
    } catch (err) {
      if (isCurrent()) setError(err?.message || '扫描存档目录失败');
    }
  });

  const continueRecoveredAnalysis = () => runAsyncSafe('analysis-continue', async ({ signal, isCurrent }) => {
    if (!recoveredAnalysisId || submitting || isJobActive) return;
    setSubmitting(true); setError(''); setConnectionError('');
    try {
      const started = await requestRpc('import:continueAnalysis', { analysisId: recoveredAnalysisId,
        bodyId: targetBodyId || undefined, modelOverride: resolveModelOverride() }, { signal });
      if (!isCurrent()) return;
      setJob(started);
      refreshBadgeSummary().catch(() => {});
      if (started.status === 'done') { onCompletedRef.current?.(started.result); loadRecentAnalyses(); }
    } catch (err) { if (isCurrent()) setError(err.message || '恢复分析失败'); }
    finally { if (isCurrent()) setSubmitting(false); }
  });

  const handleCommitArchive = (dirOverride = '') => runAsyncSafe('archive-commit', async ({ signal, isCurrent }) => {
    if (recoveredAnalysisId && archiveMode) return continueRecoveredAnalysis();
    const dir = String(dirOverride || job?.archiveDir || archiveDir || defaultArchiveDir).trim();
    if (!dir || submitting) return;
    setError('');
    setSubmitting(true);
    try {
      // 若当前有暂停中的任务，先安全取消再直接归并已存档分段
      if (job?.id && job.status === 'paused') {
        await palimpsestRpc('import:cancelJob', { jobId: job.id }, { signal }).catch(() => {});
        if (!isCurrent()) return;
      }
      setArchiveMode(true);
      setStep(3);
      const started = await palimpsestRpc('import:commitArchive', {
        bodyId: targetBodyId || undefined,
        archiveDir: dir,
        resumeJobId: archiveMode ? job?.id || undefined : undefined,
        modelOverride: resolveModelOverride(),
      }, { signal });
      if (!isCurrent()) return;
      setConnectionError('');
      setJob(started);
      refreshBadgeSummary().catch(() => {});
      if (started.status === 'done') {
        onCompletedRef.current?.(started.result);
        loadRecentAnalyses();
      }
    } catch (err) {
      if (isCurrent()) setError(err?.message || '从存档导入记忆失败');
    } finally {
      if (isCurrent()) setSubmitting(false);
    }
  });

  const applyPickedWorkspacePath = (rawPath) => {
    const picked = String(rawPath || '').trim().replace(/\/+$/, '') || '/';
    try { window.localStorage?.setItem('palimpsest:lastWorkspaceCwd', picked); } catch { /* ignore */ }
    const matched = workspaces.find((w) => String(w.path || '').trim().replace(/\/+$/, '') === picked);
    if (matched) {
      setWorkspaceMode('existing');
      setWorkspaceId(matched.id || '');
      setWorkspaceCwd(matched.path);
      try { window.localStorage?.setItem('palimpsest:lastWorkspaceId', matched.id || ''); } catch { /* ignore */ }
    } else {
      setWorkspaceMode('custom');
      setWorkspaceId('');
      setCustomWorkspaceDir(picked);
      try { window.localStorage?.setItem('palimpsest:lastWorkspaceId', ''); } catch { /* ignore */ }
    }
  };

  const handlePickArchiveDirectory = (autoInspect = false) => {
    if (directoryPickerMode === 'browse') {
      if (isJobActive) return;
      setDirBrowserState({
        target: 'archive',
        title: '选择记忆分析实时存档文件夹',
        initialPath: archiveDir || defaultArchiveDir,
        autoInspect,
      });
      return;
    }
    return runAsyncSafe('directory-pick-archive', async ({ signal, isCurrent }) => {
      if (pickingDir || isJobActive) return;
      setError('');
      setPickingDir(true);
      try {
        const res = await palimpsestRpc('import:pickDirectory', {
          prompt: '选择记忆分析实时存档文件夹',
        }, { signal });
        if (!isCurrent()) return;
        if (res?.path) {
          const picked = String(res.path);
          setArchiveDir(picked);
          if (autoInspect) {
            await handleInspectArchive(picked);
          }
        }
      } catch (err) {
        if (isCurrent()) setError(err?.message || '无法打开系统文件夹选择窗口，请直接输入文件夹路径');
      } finally {
        if (isCurrent()) setPickingDir(false);
      }
    });
  };

  const handlePickDirectory = () => {
    if (directoryPickerMode === 'browse') {
      if (isJobActive) return;
      setDirBrowserState({
        target: 'workspace',
        title: '选择导入对话的目标文件夹',
        initialPath: effectiveWorkspaceCwd || defaultImportDir,
        autoInspect: false,
      });
      return;
    }
    return runAsyncSafe('directory-pick-workspace', async ({ signal, isCurrent }) => {
      if (pickingDir || isJobActive) return;
      setError('');
      setPickingDir(true);
      try {
        const res = await palimpsestRpc('import:pickDirectory', {
          prompt: '选择导入对话的目标文件夹',
        }, { signal });
        if (!isCurrent()) return;
        if (res?.path) {
          applyPickedWorkspacePath(res.path);
        }
      } catch (err) {
        if (isCurrent()) setError(err?.message || '无法打开系统文件夹选择窗口，请直接输入文件夹路径');
      } finally {
        if (isCurrent()) setPickingDir(false);
      }
    });
  };

  const pct = job && Number.isFinite(job.current) && job.total > 0 ? Math.max(0, Math.min(job.status === 'done' ? 100 : 99, Math.round((job.current / job.total) * 100))) : 0;

  if (typeof document === 'undefined') return null;

  return (
    <DshPortal useDocumentPortal={useDocumentPortal}>
    <div
      className={`plm-modal-backdrop ${isMobile ? 'is-mobile' : ''}`}
      data-plm-theme={darkMode ? 'dark' : 'light'}
      onMouseDown={(e) => {
        backdropMouseDownRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        const allowBackdropClose = step === 1;
        if (allowBackdropClose && backdropMouseDownRef.current && e.target === e.currentTarget) {
          requestClose();
        }
        backdropMouseDownRef.current = false;
      }}
    >
        <div
        className={`plm-modal plm-modal-wide plm-imp ${isMobile ? 'is-mobile' : ''} ${step === 3 && job && showAnalysisPreview ? 'plm-modal-analysis' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="plm-import-modal-title"
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="plm-modal-head">
          <div className="plm-modal-head-row">
            <span className="plm-modal-title" id="plm-import-modal-title">导入聊天记录</span>
            <button className="plm-btn plm-btn-sm" onClick={requestClose}>
              关闭
            </button>
          </div>
          <div className="plm-steps">
            {[
              [1, '选择来源'],
              [2, '挑选对话'],
              [3, '分析与导入'],
            ].map(([n, label]) => (
              <span key={n} className={`plm-step-item ${step === n ? 'active' : step > n ? 'done' : ''}`}>
                <span className="plm-step-num">{String(n).padStart(2, '0')}</span>
                <span>{label}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="plm-modal-body" style={{ minHeight: 420 }}>
          {closePrompt && <div className="plm-imp-close-prompt" role="alertdialog" aria-live="polite">
            <span>{closePrompt}</span>
            <div><button type="button" className="plm-btn plm-btn-sm" onClick={() => setClosePrompt('')}>继续留在窗口</button>
              <button type="button" className="plm-btn plm-btn-sm plm-btn-primary" onClick={() => { setClosePrompt(''); onCloseRef.current?.(); }}>关闭窗口</button></div>
          </div>}
          {error && (
            <div className="plm-danger-box plm-imp-error" role="alert">
              {error}
              <button type="button" aria-label="关闭错误提示" onClick={() => setError('')}>关闭</button>
            </div>
          )}

          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, flex: 1 }}>
              {/* 1. 视觉第一落点：核心拖拽/点击上传 Hero */}
              <label
                className={`plm-dropzone ${dragActive ? 'drag-active' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!parsing) setDragActive(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDragActive(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDragActive(false);
                  if (parsing) return;
                  const dropped = e.dataTransfer?.files?.[0];
                  if (dropped) handleFilePick(dropped);
                }}
              >
                <input
                  type="file"
                  accept=".zip,.json,.md,.txt"
                  disabled={parsing}
                  onChange={(e) => {
                    const picked = e.target.files?.[0];
                    e.target.value = '';
                    handleFilePick(picked);
                  }}
                />
                <span className="plm-imp-drop-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                </span>
                <div className="plm-imp-drop-title">
                  {parsing ? '正在读取并建立会话索引…' : dragActive ? '松开鼠标开始读取' : '拖拽或点击选择聊天记录文件'}
                </div>
                <div className="plm-imp-drop-formats">
                  <span className="plm-imp-format-chip">DeepSeek .zip</span>
                  <span className="plm-imp-format-chip">ChatGPT .json</span>
                  <span className="plm-imp-format-chip">Markdown</span>
                  <span className="plm-imp-format-chip">TXT</span>
                </div>
                <div className="plm-imp-drop-hint">
                  仅建立目录索引，下一步可逐条预览并按需勾选，不会直接全量写入
                </div>
              </label>

              {/* 2. 视觉第二落点：次级来源轻量折叠切换栏（渐进披露，减少压迫感） */}
              <div className="plm-imp-alt-sources">
                <div className="plm-imp-alt-bar">
                  <button
                    type="button"
                    className="plm-imp-alt-btn"
                    disabled={parsing}
                    onClick={loadDshSessions}
                  >
                    <strong>从本机已有对话挑选</strong>
                    <span>{parsing ? '正在读取…' : '浏览历史会话补充提取'}</span>
                  </button>
                  <button
                    type="button"
                    className={`plm-imp-alt-btn ${altSourceTab === 'local' ? 'is-active' : ''}`}
                    onClick={() => setAltSourceTab((t) => (t === 'local' ? '' : 'local'))}
                  >
                    <strong>读取本机文件路径</strong>
                    <span>100MB+ 大包零拷贝直读</span>
                  </button>
                  {bodies.length > 0 && (
                    <button
                      type="button"
                      className={`plm-imp-alt-btn ${altSourceTab === 'archive' ? 'is-active' : ''}`}
                      onClick={() => setAltSourceTab((t) => (t === 'archive' ? '' : 'archive'))}
                    >
                      <strong>从存档文件夹恢复</strong>
                      <span>直接归并已分析的分段成果</span>
                    </button>
                  )}
                </div>

                {altSourceTab === 'local' && (
                  <div className="plm-imp-alt-drawer">
                    <div className="plm-imp-h2">输入本机导出文件路径</div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input
                        className="plm-input"
                        style={{ flex: 1 }}
                        placeholder="例如 ~/Desktop/deepseek_data-2026-12-09.zip"
                        disabled={parsing}
                        value={localPath}
                        onChange={(e) => setLocalPath(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && localPath.trim() && !parsing) handleLocalPathOpen();
                        }}
                        autoFocus
                      />
                      <button
                        type="button"
                        className="plm-btn plm-btn-primary plm-btn-sm"
                        style={{ flexShrink: 0 }}
                        disabled={parsing || !localPath.trim()}
                        onClick={handleLocalPathOpen}
                      >
                        {parsing ? '读取中…' : '读取目录'}
                      </button>
                    </div>
                  </div>
                )}

                {altSourceTab === 'archive' && bodies.length > 0 && (
                  <div className="plm-imp-alt-drawer">
                    <div>
                      <div className="plm-imp-h2">从实时分析存档文件夹恢复导入</div>
                      <div className="plm-imp-meta" style={{ marginTop: 2 }}>
                        若上次分析中途暂停或退出，可直接扫描存档并将已完成分段一键归并写入记忆库。
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <input
                        className="plm-input"
                        style={{ flex: 1 }}
                        placeholder={defaultArchiveDir}
                        disabled={parsing || pickingDir || submitting}
                        value={archiveDir}
                        onChange={(e) => {
                          setArchiveDir(e.target.value);
                          setArchiveInspect(null);
                        }}
                      />
                      {canPickDirectory && (
                        <button
                          type="button"
                          className="plm-btn plm-btn-sm"
                          style={{ flexShrink: 0 }}
                          disabled={parsing || pickingDir || submitting}
                          onClick={() => handlePickArchiveDirectory(true)}
                        >
                          {pickingDir ? '等待选择…' : '选择目录…'}
                        </button>
                      )}
                      <button
                        type="button"
                        className="plm-btn plm-btn-primary plm-btn-sm"
                        style={{ flexShrink: 0 }}
                        disabled={parsing || submitting || !archiveDir.trim()}
                        onClick={() => handleInspectArchive()}
                      >
                        扫描存档
                      </button>
                    </div>
                    {archiveInspect?.exists && archiveInspect.completedSegments > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingTop: 6, borderTop: '1px solid var(--plm-hairline)', flexWrap: 'wrap' }}>
                        <div className="plm-imp-body">
                          已发现 <strong>{archiveInspect.completedSegments}</strong> 个已完成分段（{archiveInspect.conversationsCount} 条对话）
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <select
                            className="plm-input"
                            style={{ width: 'auto', minWidth: 110, padding: '4px 8px', fontSize: 12 }}
                            value={targetBodyId}
                            disabled={submitting}
                            onChange={(e) => setTargetBodyId(e.target.value)}
                          >
                            {bodies.map((b) => (
                              <option key={b.id} value={b.id}>{b.name}</option>
                            ))}
                          </select>
                          <button
                            type="button"
                            className="plm-btn plm-btn-primary plm-btn-sm"
                            disabled={submitting}
                            onClick={() => handleCommitArchive(archiveInspect.archiveDir)}
                          >
                            直接导入记忆
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 3. 视觉第三落点：最近分析记录 */}
              <ImportHistoryPanel
                records={recentAnalyses}
                loading={historyLoading}
                error={historyError}
                busyId={openingAnalysis || (submitting ? 'submitting' : '')}
                onRefresh={loadRecentAnalyses}
                onOpen={openRecentAnalysis}
                onDelete={deleteRecentAnalyses}
              />
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, flex: 1, minHeight: 0 }}>
              <div className="plm-imp-filter-bar">
                <div className="plm-imp-filter-left">
                  <input
                    className="plm-input"
                    style={{ flex: 1, minWidth: 180 }}
                    placeholder={`在「${uploadName}」共 ${conversations.length} 条对话中搜索…`}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  {formatArchiveLabel(archiveFormat) && (
                    <span className="plm-pill plm-pill-info">{formatArchiveLabel(archiveFormat)}</span>
                  )}
                </div>
                <div className="plm-imp-filter-right">
                  <label className="plm-imp-meta" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--plm-fg-2)', whiteSpace: 'nowrap', cursor: 'pointer' }}>
                    <input type="checkbox" checked={hideImported} onChange={(e) => setHideImported(e.target.checked)} />
                    隐藏已提取
                  </label>
                  {hasPinned && (
                    <label className="plm-imp-meta" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--plm-fg-2)', whiteSpace: 'nowrap', cursor: 'pointer' }}>
                      <input type="checkbox" checked={pinnedOnly} onChange={(e) => setPinnedOnly(e.target.checked)} />
                      仅看置顶
                    </label>
                  )}
                  <select
                    className="plm-select"
                    style={{ width: 'auto', fontSize: 12, padding: '4px 8px' }}
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="default">默认排序</option>
                    <option value="recent">最近更新</option>
                    <option value="messages">消息最多</option>
                  </select>
                  <button type="button" className="plm-btn plm-btn-sm" onClick={() => setSelectedIds(new Set(filteredConversations.map((c) => c.id)))}>
                    全选
                  </button>
                  <button type="button" className="plm-btn plm-btn-sm" onClick={() => setSelectedIds(new Set())}>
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
                              {c.pinned && <span className="plm-pill">置顶</span>}
                              {c.archived && <span className="plm-pill">已归档</span>}
                              {c.alreadyImported && <span className="plm-pill">已提取</span>}
                              {c.isLong && Number(c.estimatedChunks) > 0 && <span className="plm-pill plm-pill-info">约 {c.estimatedChunks} 段</span>}
                            </div>
                            <div style={{ fontSize: 11.8, color: 'var(--plm-fg-3)', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
                              {formatDateShort(c.updatedAt || c.createdAt)}
                              {Number(c.messageCount) > 0 ? ` · ${c.messageCount} 条消息` : ''}
                              {c.totalChars ? ` · 约 ${Math.max(1, Math.round(c.totalChars / 1000))}k 字` : ''}
                              {c.attachmentCount > 0 ? ` · ${c.attachmentCount} 个附件` : ''}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="plm-imp-src-preview">
                  {!previewId ? (
                    <div style={{ color: 'var(--plm-fg-3)', padding: 40, textAlign: 'center', fontSize: 12.8, lineHeight: 1.75 }}>
                      点击左侧对话即可按需解压预览内容
                    </div>
                  ) : previewLoading ? (
                    <div style={{ color: 'var(--plm-fg-3)', padding: 40, textAlign: 'center', fontSize: 13 }}>加载预览中…</div>
                  ) : previewData ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div style={{ paddingBottom: 10, borderBottom: '1px solid var(--plm-hairline)' }}>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{previewData.title}</div>
                        <div style={{ fontSize: 11.8, color: 'var(--plm-fg-3)', marginTop: 3 }}>
                          共 {previewData.messageCount} 条有效消息 · {formatDateShort(previewData.createdAt)} — {formatDateShort(previewData.updatedAt)}
                          {previewData.totalChars ? ` · 约 ${Math.max(1, Math.round(previewData.totalChars / 1000))}k 字` : ''}
                          {previewData.attachmentCount > 0 ? ` · ${previewData.attachmentCount} 个附件` : ''}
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
                    已选 <strong>{selectedIds.size}</strong> / {conversations.length} 条
                    {selectedIds.size > 0 && totalEstimatedSegments > 0 && ` · 约 ${totalEstimatedSegments} 段`}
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
            <div className="plm-import-analysis-layout">
            <div className="plm-import-analysis-main" style={{ display: 'flex', flexDirection: 'column', gap: 14, flex: 1, minHeight: 0 }}>
              <details className="plm-import-configuration" open={!job}>
                <summary hidden={!job}>处理配置与所选记录</summary>
                <div className="plm-import-configuration-content">
              {!archiveMode && (
                <div className="plm-surface-block" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontSize: 13.8, fontWeight: 600 }}>
                        逐条分配处理方式（共 {selectedList.length} 条）
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--plm-fg-3)', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
                        提取记忆 {planStats.extractCount} 条{planStats.extractCount > 0 && planStats.hasKnownExtractSegments ? `（约 ${planStats.extractSegments} 段）` : ''}
                        {batchId ? ` · 导入左侧对话 ${planStats.saveDshCount} 条` : ''}
                        {planStats.statelessCount > 0 ? ` · 其中独立无记忆 ${planStats.statelessCount} 条` : ''}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {bodies.length > 0 && (
                        <button
                          type="button"
                          className="plm-btn plm-btn-sm"
                          disabled={isJobActive}
                          onClick={() => applyBulkPlan({ extractMemory: true, bindToBody: true })}
                        >
                          全部提取记忆
                        </button>
                      )}
                      {batchId && (
                        <>
                          <button
                            type="button"
                            className="plm-btn plm-btn-sm"
                            disabled={isJobActive}
                            onClick={() => applyBulkPlan({ extractMemory: false, saveToDsh: true, bindToBody: false })}
                          >
                            全部仅导入（不提取 · 独立无记忆）
                          </button>
                          <button
                            type="button"
                            className="plm-btn plm-btn-sm"
                            disabled={isJobActive}
                            onClick={() => applyBulkPlan({ saveToDsh: true, bindToBody: false })}
                          >
                            全部独立于记忆体
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="plm-plan-list">
                    {selectedList.map((c) => {
                      const p = getPlanFor(c.id);
                      const disabled = isJobActive || submitting;
                    return (
                      <div key={c.id} className="plm-plan-row">
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: 12.8, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {c.title}
                          </div>
                          {(Number(c.messageCount) > 0 || Number(c.estimatedChunks) > 0 || c.archived) && (
                            <div style={{ fontSize: 11.4, color: 'var(--plm-fg-3)', fontVariantNumeric: 'tabular-nums' }}>
                              {[
                                Number(c.messageCount) > 0 ? `${c.messageCount} 条消息` : '',
                                Number(c.estimatedChunks) > 0 ? `约 ${c.estimatedChunks} 段` : '',
                                c.archived ? '已归档（不参与提取）' : '',
                              ].filter(Boolean).join(' · ')}
                            </div>
                          )}
                        </div>
                        <div className="plm-plan-toggles">
                          <label className="plm-plan-toggle" title={c.archived ? '已归档会话不参与记忆分析提取' : '关闭则不调用整理 AI 分析提取记忆'}>
                            <input
                              type="checkbox"
                              checked={Boolean(p.extractMemory && !c.archived && bodies.length > 0)}
                              disabled={disabled || bodies.length === 0 || Boolean(c.archived)}
                              onChange={(e) => updatePlan(c.id, { extractMemory: e.target.checked })}
                            />
                            <span>提取记忆</span>
                          </label>
                          {batchId && (
                            <label className="plm-plan-toggle" title="写入左侧工作区历史对话列表">
                              <input
                                type="checkbox"
                                checked={Boolean(p.saveToDsh)}
                                disabled={disabled}
                                onChange={(e) => updatePlan(c.id, { saveToDsh: e.target.checked })}
                              />
                              <span>导入左侧对话</span>
                            </label>
                          )}
                          {batchId && p.saveToDsh && (
                            <label className="plm-plan-toggle" title="勾选后该左侧会话将处于无记忆工作模式，完全独立于任何记忆体">
                              <input
                                type="checkbox"
                                checked={!p.bindToBody || bodies.length === 0}
                                disabled={disabled || bodies.length === 0}
                                onChange={(e) => updatePlan(c.id, { bindToBody: !e.target.checked })}
                              />
                              <span>独立于记忆体</span>
                            </label>
                          )}
                          <button
                            type="button"
                            className="plm-btn plm-btn-sm"
                            style={{ padding: '2px 6px', minWidth: 0, lineHeight: 1.2 }}
                            title="从本次导入列表移除"
                            disabled={disabled}
                            onClick={() => removeFromSelected(c.id)}
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  </div>
                </div>
              )}

              {(planStats.extractCount > 0 || planStats.bindBodyCount > 0 || archiveMode) && bodies.length > 0 && (
                <div className="plm-surface-block" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: planStats.extractCount > 0 || archiveMode ? '1fr 1fr' : '1fr', gap: 14 }}>
                    <label className="plm-field">
                      <span className="plm-field-label">目标记忆 AI</span>
                      <select
                        className="plm-select"
                        style={{ background: 'var(--plm-elevated)' }}
                        disabled={isJobActive || submitting}
                        value={targetBodyId}
                        onChange={(e) => setTargetBodyId(e.target.value)}
                      >
                        {bodies.map((b) => (
                          <option key={b.id} value={b.id}>{b.name}{b.isDefault ? '（默认）' : ''}</option>
                        ))}
                      </select>
                    </label>

                    {(planStats.extractCount > 0 || archiveMode) && (
                      <label className="plm-field">
                        <span className="plm-field-label">整理模型（无记忆）</span>
                        <select
                          className="plm-select"
                          style={{ background: 'var(--plm-elevated)' }}
                          disabled={isJobActive || submitting}
                          value={selectedModelKey}
                          onChange={(e) => setSelectedModelKey(e.target.value)}
                        >
                          <option value="__default__">
                            {modelsInfo.defaultSelection ? `默认（${modelsInfo.defaultSelection.model}）` : '当前默认模型'}
                          </option>
                          {selectedModelKey !== '__default__' && !(modelsInfo.options || []).some((option) => `${option.provider}::${option.model}` === selectedModelKey) && (
                            <option value={selectedModelKey}>上次使用的模型（当前未列出）</option>
                          )}
                          {(modelsInfo.options || [])
                            .filter((o) => !o.isDefault || `${o.provider}::${o.model}` === selectedModelKey)
                            .map((o) => (
                              <option key={`${o.provider}::${o.model}`} value={`${o.provider}::${o.model}`}>
                                {o.label}
                              </option>
                            ))}
                        </select>
                      </label>
                    )}
                  </div>
                  {planStats.extractCount > 0 && modelsInfo.available === false && (
                    <div style={{ fontSize: 12, color: 'var(--plm-danger)' }}>
                      当前未检测到可用整理模型，请先在 DeepSeek Harness 设置中配置模型，或取消「提取记忆」仅导入为左侧对话。
                    </div>
                  )}
                  {(planStats.extractCount > 0 || archiveMode) && (
                    <div className="plm-field" style={{ paddingTop: 4 }}>
                      <span className="plm-field-label">实时分析存档文件夹（每完成 1 段即落盘，防失败丢失 · 下次自动续传）</span>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <input
                          className="plm-input"
                          style={{ flex: 1, background: 'var(--plm-elevated)' }}
                          disabled={isJobActive || pickingDir || submitting}
                          placeholder={defaultArchiveDir}
                          value={archiveDir}
                          onChange={(e) => setArchiveDir(e.target.value)}
                        />
                        {canPickDirectory && (
                          <button
                            type="button"
                            className="plm-btn plm-btn-sm"
                            style={{ flexShrink: 0 }}
                            disabled={isJobActive || pickingDir || submitting}
                            onClick={() => handlePickArchiveDirectory(false)}
                          >
                            {pickingDir ? '等待选择…' : '选择文件夹…'}
                          </button>
                        )}
                      </div>
                      <div className="plm-field-hint">
                        分析过程会实时在该目录生成可读记录 <code>live-analysis.md</code> 与分段数据 <code>segments/</code>；随时可暂停、继续或直接导入已完成的进度。
                      </div>
                    </div>
                  )}
                </div>
              )}

              {batchId && planStats.saveDshCount > 0 && (
                <div className="plm-surface-block" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="plm-field">
                    <span className="plm-field-label">左侧历史对话保存到的文件夹（工作区）</span>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <select
                        className="plm-select"
                        style={{ flex: 1, background: 'var(--plm-elevated)' }}
                        disabled={job?.status === 'running' || pickingDir}
                        value={
                          workspaceMode === 'custom'
                            ? '__custom__'
                            : workspaceId
                              ? `ws:${workspaceId}`
                              : `path:${workspaceCwd}`
                        }
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === '__custom__') {
                            setWorkspaceMode('custom');
                            setWorkspaceId('');
                          } else {
                            setWorkspaceMode('existing');
                            const matched = val.startsWith('ws:')
                              ? workspaces.find((w) => w.id === val.slice(3))
                              : workspaces.find((w) => w.path === val.slice(5));
                            const nextPath = matched?.path || (val.startsWith('path:') ? val.slice(5) : workspaceCwd);
                            const nextId = matched?.id || '';
                            setWorkspaceId(nextId);
                            setWorkspaceCwd(nextPath);
                            try {
                              window.localStorage?.setItem('palimpsest:lastWorkspaceCwd', String(nextPath).replace(/\/+$/, ''));
                              window.localStorage?.setItem('palimpsest:lastWorkspaceId', nextId);
                            } catch { /* ignore */ }
                          }
                        }}
                      >
                        {workspaces.map((w) => (
                          <option key={w.id || w.path} value={w.id ? `ws:${w.id}` : `path:${w.path}`}>
                            {w.title} ({w.path})
                            {w.directoryCount > 1 ? ` · ${w.directoryCount} 个目录` : ''}
                            {w.exists === false ? ' [文件夹已移动，将自动重建]' : ''}
                          </option>
                        ))}
                        <option value="__custom__">+ 自定义文件夹路径（不存在时自动创建并注册工作区）</option>
                      </select>
                      {canPickDirectory && (
                        <button
                          type="button"
                          className="plm-btn plm-btn-subtle"
                          style={{ flexShrink: 0, background: 'var(--plm-elevated)' }}
                          disabled={job?.status === 'running' || pickingDir}
                          onClick={handlePickDirectory}
                        >
                          {pickingDir ? '等待选择…' : '选择文件夹…'}
                        </button>
                      )}
                    </div>
                  </div>

                  {workspaceMode === 'custom' && (
                    <div className="plm-field">
                      <span className="plm-field-label">自定义目标文件夹路径</span>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <input
                          className="plm-input"
                          style={{ flex: 1, background: 'var(--plm-elevated)' }}
                          disabled={job?.status === 'running' || pickingDir}
                          placeholder={defaultImportDir}
                          value={customWorkspaceDir}
                          onChange={(e) => setCustomWorkspaceDir(e.target.value)}
                        />
                        {canPickDirectory && (
                          <button
                            type="button"
                            className="plm-btn plm-btn-sm"
                            style={{ flexShrink: 0 }}
                            disabled={job?.status === 'running' || pickingDir}
                            onClick={handlePickDirectory}
                          >
                            浏览…
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="plm-field-hint">
                    目标文件夹不存在时会自动创建，并自动注册为左侧工作区以便立即查看导入的历史对话。
                  </div>
                </div>
              )}

                </div>
              </details>
              {job && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 4 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 13 }}>
                    <span style={{ fontWeight: 600 }}>
                      {job.status === 'running'
                        ? job.stalled ? '疑似卡住' : job.pauseRequested
                          ? '正在完成当前步骤后暂停…'
                          : '正在处理'
                        : job.status === 'paused'
                          ? '已暂停（成果已实时存档）'
                          : job.status === 'done'
                            ? '处理完成'
                            : job.status === 'cancelled'
                              ? '已取消'
                              : '处理中断'}
                    </span>
                    <span style={{ fontSize: 12, color: 'var(--plm-fg-3)', fontVariantNumeric: 'tabular-nums' }}>
                      {job.archivedSegments > 0 ? `已实时存档 ${job.archivedSegments} 段 · ` : ''}{pct}%
                    </span>
                  </div>
                  <progress className="plm-imp-progress" max="100" value={pct} aria-label="导入任务进度" />
                  <div style={{ fontSize: 12.5, color: job.status === 'error' ? 'var(--plm-danger)' : 'var(--plm-fg-2)' }}>
                    {job.message}
                  </div>
                  {job.status === 'error' && job.failureDetails && (
                    <div className="plm-import-phase-count" role="note">
                      {job.failureDetails.code && <span>诊断码 {job.failureDetails.code}</span>}
                      {job.failureDetails.stage && <span>阶段 {job.failureDetails.stage}</span>}
                      {job.failureDetails.failedWindowCount > 0 && <span>待重试窗口 {job.failureDetails.failedWindowCount}</span>}
                      {job.failureDetails.extraction && <span>
                        窗口 {job.failureDetails.extraction.segmentIndex}/{job.failureDetails.extraction.totalSegments}
                        {job.failureDetails.extraction.splitPath ? ` · 子窗口 ${job.failureDetails.extraction.splitPath}` : ''}
                        {' · '}模型请求 {job.failureDetails.extraction.requests}/{job.failureDetails.extraction.maxRequests}
                        {' · '}已读 {Number(job.failureDetails.extraction.completedChars).toLocaleString()}/{Number(job.failureDetails.extraction.totalChars).toLocaleString()} 字符
                      </span>}
                      {job.failureDetails.audit && <span>
                        证据核对 {job.failureDetails.audit.completedPages} 页 · 请求 {job.failureDetails.audit.requests}/{job.failureDetails.audit.maxRequests}
                        {job.failureDetails.audit.splitPath ? ` · 分页 ${job.failureDetails.audit.splitPath}` : ''}
                      </span>}
                      {job.failureDetails.identity && <span>
                        身份归并 {job.failureDetails.identity.uniqueMentions} 个提及 · 候选 {job.failureDetails.identity.candidatePairs} 对 · 请求 {job.failureDetails.identity.modelRequests} 次
                      </span>}
                    </div>
                  )}
                  {Number.isFinite(job.phaseTotal) && job.phaseTotal > 0 && (
                    <div className="plm-import-phase-count">本阶段 {job.phaseCurrent || 0} / {job.phaseTotal}</div>
                  )}
                  {job.status === 'running' && job.extraction && (
                    <div className="plm-import-phase-count" role="status">主窗口 {job.extraction.segmentIndex || 1}/{job.extraction.totalSegments || 1}{job.extraction.splitPath ? ` · 子窗口 ${job.extraction.splitPath}` : ''} · 已完成 {Number(job.extraction.completedChars || 0).toLocaleString()}/{Number(job.extraction.totalChars || 0).toLocaleString()} 个原文字符 · 模型请求 {job.extraction.requests}/{job.extraction.maxRequests}{job.extraction.reason ? ` · ${job.extraction.reason}` : ''}</div>
                  )}
                  {job.windowReview && <div className="plm-import-phase-count" role="status">窗口初审 · 已分类 {job.windowReview.classifiedEntities} 个对象 · 共享候选 {job.windowReview.sharedCandidates} 个</div>}
                  {job.documentReview && <div className="plm-import-phase-count" role="status">文档终审 · 文档 {job.documentReview.checkedDocuments} 份 · 链接 {job.documentReview.checkedLinks} 条 · 已修复 {job.documentReview.repairedLinks} 处</div>}
                  {job.identity?.grounding && (
                    <div className="plm-import-phase-count" role="status">原文定位 {job.identity.grounding.sourceWindows} 个窗口 · 请求 {job.identity.grounding.requests} 次 · 补回 {job.identity.grounding.repairedObservations} 条依据</div>
                  )}
                  {job.identity && Number.isFinite(job.identity.uniqueMentions) && (
                    <div className="plm-import-phase-count" role="status">提及 {job.identity.uniqueMentions ?? job.identity.originalObservations ?? '—'} · 证据候选 {job.identity.candidatePairs || 0} · 待补原文 {job.identity.pendingSources || 0} · 已复用 {job.identity.cachedPairs || 0} · 模型请求 {job.identity.modelRequests || 0}{job.identity.directoryBatches > 0 ? ` · 全局补漏 ${job.identity.directoryBatches} 批` : ''}</div>
                  )}
                  {job.status === 'running' && job.audit && (
                    <div className="plm-import-phase-count" role="status">{job.audit.reason || '正在核对证据页'}{job.audit.splitPath ? ` · 补充分页 ${job.audit.splitPath}` : ''} · 已完成 {job.audit.completedPages} 页 · 模型请求 {job.audit.requests}/{job.audit.maxRequests}</div>
                  )}
                  {job.status === 'running' && job.activity?.startedAt && (
                    <div className="plm-import-phase-count">当前模型请求已进行 {Math.max(0, Math.floor((Date.now() - job.activity.startedAt) / 1000))} 秒 · 已接收 {Number(job.activity.receivedChars || 0).toLocaleString()} 字符</div>
                  )}
                  {connectionError && (
                    <div className="plm-import-connection" role="status">
                      <span>连接暂时中断，正在重新获取同一任务的进度。已完成成果保留。</span>
                      <button type="button" className="plm-btn plm-btn-sm" onClick={() => pollerRef.current?.refresh()}>重新连接</button>
                    </div>
                  )}
                  {!showAnalysisPreview && (
                    <button type="button" className="plm-btn plm-btn-sm plm-btn-subtle" aria-expanded="false" onClick={() => setShowAnalysisPreview(true)}>显示分析原文</button>
                  )}
                  {job.archiveDir && (
                    <div style={{ fontSize: 11.5, color: 'var(--plm-fg-3)', wordBreak: 'break-all' }}>
                      实时存档目录：{job.archiveDir}
                    </div>
                  )}
                  {(job.status === 'paused' || job.status === 'error' || job.status === 'cancelled') &&
                    job.archivedSegments > 0 &&
                    bodies.length > 0 && (
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', paddingTop: 2 }}>
                        <button
                          type="button"
                          className="plm-btn plm-btn-sm plm-btn-subtle"
                          disabled={submitting}
                          onClick={() => handleCommitArchive(job.archiveDir)}
                        >
                          直接将已存档的 {job.archivedSegments} 段成果导入记忆
                        </button>
                      </div>
                    )}
                  {job.status === 'done' && job.result && (
                    <div style={{ paddingTop: 10, borderTop: '1px solid var(--plm-hairline)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ fontSize: 13.5, lineHeight: 1.65 }}>{job.result.summary}</div>
                      <div style={{ fontSize: 12, color: 'var(--plm-fg-3)', display: 'flex', gap: 16, flexWrap: 'wrap', fontVariantNumeric: 'tabular-nums' }}>
                        {job.result.importedDshCount > 0 && (
                          <span>
                            已导入左侧对话 {job.result.importedDshCount} 条
                            {job.result.importedStatelessCount > 0 ? `（独立无记忆 ${job.result.importedStatelessCount} 条）` : ''}
                          </span>
                        )}
                        {job.result.reusedDshCount > 0 && <span>已复用左侧对话 {job.result.reusedDshCount} 条</span>}
                        {job.result.targetWorkspaceCwd && (
                          <span>目标文件夹：{job.result.targetWorkspaceCwd}</span>
                        )}
                        {job.result.episodesWritten > 0 && <span>客观情景 {job.result.episodesWritten} 条</span>}
                        {job.result.timelineUpdated && <span>已更新完整时间轴</span>}
                        {job.result.classifiedFilesWritten > 0 && <span>分类检索档 {job.result.classifiedFilesWritten} 篇</span>}
                        {job.result.writtenFiles?.length > 0 && <span>更新记忆 {job.result.writtenFiles.length} 篇</span>}
                        {job.result.factsWritten > 0 && <span>整合事实 {job.result.factsWritten} 条</span>}
                        {job.result.openLoopsWritten > 0 && <span>未完挂念 {job.result.openLoopsWritten} 条</span>}
                        {job.result.momentsExtracted > 0 && <span>相处默契 {job.result.momentsExtracted} 条</span>}
                        {job.result.initialPersonaWritten && <span>已初始化初期性格</span>}
                        {job.result.archivedSnapshots?.length > 0 && (
                          <span>旧核心/人设归档 {job.result.archivedSnapshots.length} 份</span>
                        )}
                        {job.result.resumedSegments > 0 && <span>断点续传 {job.result.resumedSegments} 段</span>}
                        {job.result.concurrencyUsed > 1 && <span>静默并发 ×{job.result.concurrencyUsed}</span>}
                        {job.result.auditedWindows > 0 && <span>原文核对 {job.result.auditedWindows} 窗口</span>}
                        {job.result.documentReview && <span>终审 {job.result.documentReview.checkedDocuments} 份文档 · 修复 {job.result.documentReview.repairedLinks} 处链接</span>}
                        {job.result.identityStats && <span>身份核对 {job.result.identityStats.modelRequests} 次 · 复用 {job.result.identityStats.cachedPairs} 对</span>}
                        {job.result.unresolvedCount > 0 && <span>待确认 {job.result.unresolvedCount} 项</span>}
                        {job.result.legacyWindows > 0 && <span>旧存档缺少原文 {job.result.legacyWindows} 窗口</span>}
                        {job.result.skippedSegments > 0 && <span>跳过异常分段 {job.result.skippedSegments} 段</span>}
                        {job.result.unattachedCount > 0 && (
                          <span style={{ color: 'var(--plm-danger)' }}>
                            {job.result.unattachedCount} 条未能挂载到工作区（请检查目录权限）
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 14, borderTop: '1px solid var(--plm-hairline)' }}>
                <button
                  className="plm-btn"
                  disabled={isJobActive || submitting}
                  onClick={() => {
                    if (archiveMode) {
                      setArchiveMode(false);
                      setRecoveredAnalysisId('');
                      setJob(null);
                      setStep(1);
                    } else {
                      setStep(2);
                    }
                  }}
                >
                  {archiveMode ? '← 返回第一步' : '← 返回修改'}
                </button>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  {job?.status === 'running' && (
                    <button
                      type="button"
                      className="plm-btn"
                      disabled={pausing || job.pauseRequested || cancelling}
                      onClick={pauseExtract}
                    >
                      {job.pauseRequested || pausing ? '等待当前步骤完成…' : '暂停分析'}
                    </button>
                  )}
                  {job?.status === 'paused' && (
                    <button
                      type="button"
                      className="plm-btn plm-btn-primary"
                      disabled={pausing || cancelling}
                      onClick={resumeExtract}
                    >
                      {pausing ? '正在恢复…' : '继续分析'}
                    </button>
                  )}
                  {isJobActive && (
                    <button
                      type="button"
                      className="plm-btn"
                      disabled={cancelling}
                      onClick={job.stalled ? retryStalledStep : cancelExtract}
                    >
                      {cancelling ? '正在取消…' : job.stalled ? '取消并重试当前步骤' : '取消任务'}
                    </button>
                  )}
                  {job?.status === 'done' ? (
                    <button className="plm-btn plm-btn-primary" onClick={onClose}>
                      完成
                    </button>
                  ) : job?.status === 'paused' ? null : (
                    archiveMode ? (
                      <button type="button" className="plm-btn plm-btn-primary" disabled={isJobActive || submitting || pickingDir} onClick={() => handleCommitArchive(job?.archiveDir || archiveDir)}>
                        {isJobActive || submitting ? '正在处理…' : '继续处理（自动续传）'}
                      </button>
                    ) : (
                      <button
                        className="plm-btn plm-btn-primary"
                        disabled={
                          isJobActive ||
                          submitting ||
                          pickingDir ||
                          (planStats.extractCount === 0 && planStats.saveDshCount === 0)
                        }
                        onClick={startExtract}
                      >
                        {job?.status === 'running' || submitting
                          ? '正在处理…'
                          : job?.status === 'error' || job?.status === 'cancelled'
                            ? '继续处理（自动续传）'
                            : '开始处理'}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
            {job && showAnalysisPreview && <ImportAnalysisPreview job={job} onHide={() => setShowAnalysisPreview(false)} />}
            </div>
          )}
        </div>
      </div>
      {dirBrowserState && (
        <DirectoryBrowserModal
          title={dirBrowserState.title}
          initialPath={dirBrowserState.initialPath}
          darkMode={darkMode}
          onClose={() => setDirBrowserState(null)}
          onSelect={(picked) => {
            const target = dirBrowserState.target;
            const autoInspect = dirBrowserState.autoInspect;
            setDirBrowserState(null);
            if (target === 'archive') {
              setArchiveDir(picked);
              if (autoInspect) handleInspectArchive(picked);
            } else {
              applyPickedWorkspacePath(picked);
            }
          }}
        />
      )}
    </div>
    </DshPortal>
  );
}

/**
 * 侧边栏新建对话行（sidebar.session.action）HOC 层：
 * - 完整透传原生 `children`（新建对话按钮），绝不替换或挤压原生交互
 * - 展开态（wide=true）：38×38 圆角图标按钮紧贴新建对话右侧
 * - 折叠态（wide=false）：36×36 图标按钮竖向对齐在新建对话下方（Windows 标题栏折叠态自动避让）
 */
export function SidebarImportAction({ children, wide = true, useDocumentPortal, useTheme, useMobile, useMediaQuery } = {}) {
  const [open, setOpen] = useState(false);
  const hideInWinCollapsed = !wide && isWindowsTitlebarNow();

  return (
    <>
      {children}
      {!hideInWinCollapsed && (
        <button
          type="button"
          className={`plm-dsh-sidebar-action ${wide ? 'is-wide' : 'is-collapsed'}`}
          onClick={() => setOpen(true)}
          title="导入聊天记录（支持挑选对话并提取为记忆）"
          aria-label="导入聊天记录"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M8 2.5v7.5" />
            <path d="M5.2 7.2L8 10l2.8-2.8" />
            <path d="M2.5 11.5v1a1 1 0 001 1h9a1 1 0 001-1v-1" />
          </svg>
        </button>
      )}
      {open && (
        <ImportWizardModal
          useDocumentPortal={useDocumentPortal}
          useTheme={useTheme}
          useMobile={useMobile}
          useMediaQuery={useMediaQuery}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
