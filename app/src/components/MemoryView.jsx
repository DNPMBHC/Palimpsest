import React, { useEffect, useMemo, useState } from 'react';
import {
  Network,
  FileText,
  Clock,
  Radar,
  Sparkles,
  ShieldCheck,
  Plus,
  Save,
  Trash2,
  GitCommit,
  Eye,
  Code2,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { rpc } from '../api/transport.js';
import MemoryGraph from './MemoryGraph.jsx';
import MemoryHistoryPane from './MemoryHistoryPane.jsx';
import TemporalFactsPane from './TemporalFactsPane.jsx';
import RecallInspectorPane from './RecallInspectorPane.jsx';
import DreamReviewModal from './DreamReviewModal.jsx';
import ModalDialog from './ModalDialog.jsx';
import Markdown from './Markdown.jsx';

export default function MemoryView({ bootstrap, onRefreshBootstrap, initialFileToOpen, onClearInitialFile }) {
  const [mode, setMode] = useState('graph'); // graph | files | facts | recall
  const [files, setFiles] = useState([]);
  const [graph, setGraph] = useState({ nodes: [], edges: [] });
  const [history, setHistory] = useState({ commits: [], heatmap: { cells: [] }, totalLast6Months: 0 });
  const [gitStatus, setGitStatus] = useState({ dirtyFiles: [], commitCount: 0, branch: 'main' });
  const [dreamRuns, setDreamRuns] = useState([]);

  // 文件编辑区状态
  const [fileFilterTier, setFileFilterTier] = useState('all'); // all | core | external | skill
  const [selectedPath, setSelectedPath] = useState('');
  const [editorContent, setEditorContent] = useState('');
  const [savedContent, setSavedContent] = useState('');
  const [previewMode, setPreviewMode] = useState(true);
  const [saving, setSaving] = useState(false);

  // 弹窗状态
  const [dreamOpen, setDreamOpen] = useState(false);
  const [limitsOpen, setLimitsOpen] = useState(false);
  const [lintReport, setLintReport] = useState(null);
  const [ctxBreakdown, setCtxBreakdown] = useState(null);
  const [newFileOpen, setNewFileOpen] = useState(false);
  const [newFilePath, setNewFilePath] = useState('reference/note.md');
  const [newFileDesc, setNewFileDesc] = useState('');

  const loadAll = async () => {
    const [fList, gData, hData, st, dreams] = await Promise.all([
      rpc('memory:list'),
      rpc('memory:graph'),
      rpc('memory:history', { limit: 80 }),
      rpc('memory:status'),
      rpc('dream:list'),
    ]);
    setFiles(fList);
    setGraph(gData);
    setHistory(hData);
    setGitStatus(st);
    setDreamRuns(dreams);
    if (!selectedPath && fList.length > 0) {
      const firstMd = fList.find((f) => f.isMarkdown);
      if (firstMd) openFileContent(firstMd.path, false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [bootstrap?.memoryDir]);

  useEffect(() => {
    if (initialFileToOpen) {
      openFileContent(initialFileToOpen, true);
      onClearInitialFile?.();
    }
  }, [initialFileToOpen]);

  const openFileContent = async (relPath, switchToFiles = false) => {
    setSelectedPath(relPath);
    if (switchToFiles) setMode('files');
    try {
      const data = await rpc('memory:read', { path: relPath });
      setEditorContent(data.raw);
      setSavedContent(data.raw);
    } catch {
      // ignore non-markdown asset
    }
  };

  const handleSaveFile = async () => {
    if (!selectedPath) return;
    setSaving(true);
    try {
      await rpc('memory:write', {
        path: selectedPath,
        content: editorContent,
        commitMessage: `memory: 更新 ${selectedPath}`,
      });
      setSavedContent(editorContent);
      await loadAll();
      onRefreshBootstrap?.();
    } finally {
      setSaving(false);
    }
  };

  const handleCreateFile = async (e) => {
    e.preventDefault();
    const p = newFilePath.trim().replace(/^\/+/, '');
    if (!p.endsWith('.md')) return;
    const stem = p.split('/').pop().replace(/\.md$/, '');
    const isIdx = /(^|\/)MEMORY\.md$/i.test(p);
    const content = isIdx
      ? `# ${stem}\n\n目录索引。\n`
      : `---\nname: ${JSON.stringify(stem)}\ndescription: ${JSON.stringify(newFileDesc.trim() || stem)}\n---\n\n# ${stem}\n\n`;
    await rpc('memory:write', { path: p, content, commitMessage: `memory: 新增 ${p}` });
    setNewFileOpen(false);
    setNewFileDesc('');
    await loadAll();
    openFileContent(p, true);
    setPreviewMode(false);
  };

  const openLimitsAndLint = async () => {
    setLimitsOpen(true);
    const [lint, ctx] = await Promise.all([rpc('memory:lint'), rpc('app:contextWindow', {})]);
    setLintReport(lint);
    setCtxBreakdown(ctx);
  };

  const handleAutoFix = async () => {
    const res = await rpc('memory:autoFixLint');
    setLintReport(res.after);
    await loadAll();
    onRefreshBootstrap?.();
  };

  const pendingDreams = useMemo(() => dreamRuns.filter((r) => r.status === 'pending_review'), [dreamRuns]);
  const filteredFiles = useMemo(
    () => files.filter((f) => f.isMarkdown && (fileFilterTier === 'all' || f.tier === fileFilterTier)),
    [files, fileFilterTier]
  );

  const isDirtyEditor = editorContent !== savedContent;
  const agentName = bootstrap?.config?.agent?.name || 'Palimpsest';

  return (
    <div className="memory-page">
      {/* 顶部控制栏（1:1 参考云端 Memory 顶部结构 + 新增时序事实 / 召回调试 / 梦境 PR） */}
      <div className="memory-subbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 620, fontSize: 15 }}>{agentName} 的记忆</span>
          <span className="tag" style={{ fontFamily: 'var(--font-mono)' }}>
            {files.filter((f) => f.isMarkdown).length} 文件 · {gitStatus.commitCount} 提交
          </span>
          {gitStatus.dirtyFiles?.length > 0 && (
            <button
              className="btn btn-sm"
              onClick={async () => {
                await rpc('memory:commitAll', { message: 'memory: 手动提交未保存变更' });
                loadAll();
              }}
            >
              <GitCommit size={13} />
              提交 {gitStatus.dirtyFiles.length} 处未保存变更
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            className={`btn btn-sm ${pendingDreams.length > 0 ? 'btn-primary' : ''}`}
            onClick={() => setDreamOpen(true)}
          >
            <Sparkles size={13} />
            {pendingDreams.length > 0 ? `梦境 PR 审核 (${pendingDreams.length})` : '梦境整理 / Dream'}
          </button>

          <button className="btn btn-sm" onClick={openLimitsAndLint}>
            <ShieldCheck size={13} />
            Memory limits
          </button>

          <div className="seg-control">
            <button className={`seg-btn ${mode === 'graph' ? 'active' : ''}`} onClick={() => setMode('graph')}>
              <Network size={13} /> 图谱
            </button>
            <button className={`seg-btn ${mode === 'files' ? 'active' : ''}`} onClick={() => setMode('files')}>
              <FileText size={13} /> 文件
            </button>
            <button className={`seg-btn ${mode === 'facts' ? 'active' : ''}`} onClick={() => setMode('facts')}>
              <Clock size={13} /> 时序事实
            </button>
            <button className={`seg-btn ${mode === 'recall' ? 'active' : ''}`} onClick={() => setMode('recall')}>
              <Radar size={13} /> 召回调试
            </button>
          </div>
        </div>
      </div>

      {/* 视图 ①：默认经典左右双栏（左图谱 + 右热力图/时间线/Diff） */}
      {mode === 'graph' && (
        <div className="memory-split">
          <div className="memory-pane-left">
            <MemoryGraph
              graph={graph}
              selectedPath={selectedPath}
              onSelectNode={(node) => {
                if (node.isMarkdown) openFileContent(node.path, true);
              }}
            />
          </div>
          <div className="memory-pane-right">
            <MemoryHistoryPane
              history={history}
              onRefresh={loadAll}
              onOpenFile={(p) => openFileContent(p, true)}
            />
          </div>
        </div>
      )}

      {/* 视图 ②：文件管理器与 Markdown 预览/编辑 */}
      {mode === 'files' && (
        <div className="memory-split">
          <div className="card" style={{ width: 290, flexShrink: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: 10, borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <div className="seg-control">
                {[
                  ['all', '全部'],
                  ['core', '核心'],
                  ['external', '外部'],
                ].map(([k, lbl]) => (
                  <button key={k} className={`seg-btn ${fileFilterTier === k ? 'active' : ''}`} onClick={() => setFileFilterTier(k)}>
                    {lbl}
                  </button>
                ))}
              </div>
              <button className="icon-btn" title="新建记忆文件" onClick={() => setNewFileOpen(true)}>
                <Plus size={15} />
              </button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: 8, display: 'flex', flexDirection: 'column', gap: 3 }}>
              {filteredFiles.map((f) => (
                <button
                  key={f.path}
                  onClick={() => openFileContent(f.path, false)}
                  className={`nav-item ${selectedPath === f.path ? 'active' : ''}`}
                  style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2, padding: '8px 10px' }}
                >
                  <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {f.path}
                    </span>
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        flexShrink: 0,
                        background: f.tier === 'core' ? 'var(--core-node)' : f.tier === 'skill' ? 'var(--skill-node)' : 'var(--text-muted)',
                      }}
                    />
                  </div>
                  {f.description && (
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%' }}>
                      {f.description}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="card" style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: 13 }}>{selectedPath || '未选择文件'}</span>
                {isDirtyEditor && <span className="tag tag-warning">未保存</span>}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div className="seg-control">
                  <button className={`seg-btn ${previewMode ? 'active' : ''}`} onClick={() => setPreviewMode(true)}>
                    <Eye size={12} /> 预览
                  </button>
                  <button className={`seg-btn ${!previewMode ? 'active' : ''}`} onClick={() => setPreviewMode(false)}>
                    <Code2 size={12} /> 编辑
                  </button>
                </div>
                <button className="btn btn-sm btn-primary" disabled={!isDirtyEditor || saving} onClick={handleSaveFile}>
                  <Save size={13} />
                  {saving ? '保存中...' : '保存并提交'}
                </button>
                {selectedPath && selectedPath !== 'MEMORY.md' && (
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={async () => {
                      if (!confirm(`确定删除记忆文件 ${selectedPath}？删除仍会保留在 Git 历史中。`)) return;
                      await rpc('memory:delete', { path: selectedPath });
                      setSelectedPath('');
                      setEditorContent('');
                      setSavedContent('');
                      loadAll();
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>

            <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: 18 }}>
              {previewMode ? (
                <Markdown
                  content={editorContent}
                  currentPath={selectedPath}
                  onOpenMemoryLink={(target) => openFileContent(target, true)}
                />
              ) : (
                <textarea
                  className="textarea"
                  style={{ height: '100%', minHeight: 460, border: 'none', background: 'transparent', padding: 0 }}
                  value={editorContent}
                  onChange={(e) => setEditorContent(e.target.value)}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* 视图 ③：双时态事实时间线 */}
      {mode === 'facts' && <TemporalFactsPane onOpenFile={(p) => openFileContent(p, true)} />}

      {/* 视图 ④：三路混合召回调试台 */}
      {mode === 'recall' && <RecallInspectorPane onOpenFile={(p) => openFileContent(p, true)} />}

      {/* 弹窗 1：梦境引擎与 PR 审核台 */}
      <DreamReviewModal
        open={dreamOpen}
        onClose={() => setDreamOpen(false)}
        runs={dreamRuns}
        hasDreamModel={bootstrap?.hasDreamModel}
        onUpdated={async () => {
          await loadAll();
          onRefreshBootstrap?.();
        }}
      />

      {/* 弹窗 2：Memory Limits & MemFS 健康体检 */}
      <ModalDialog
        open={limitsOpen}
        onClose={() => setLimitsOpen(false)}
        title="Memory Limits & MemFS v2 健康体检"
        subtitle="上下文窗口预算分配与记忆规范自动校验"
        width={680}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {ctxBreakdown && (
            <div className="card" style={{ padding: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                <span style={{ fontWeight: 600 }}>系统上下文静态占用（Prompt Cache 友好前缀）</span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>
                  {ctxBreakdown.usedTokens.toLocaleString()} / {ctxBreakdown.totalWindow.toLocaleString()} tokens
                </span>
              </div>
              <div className="ctx-bar-track">
                <div className="ctx-seg-sys" style={{ width: `${Math.max(1, (ctxBreakdown.segments.system / ctxBreakdown.totalWindow) * 100)}%` }} />
                <div className="ctx-seg-core" style={{ width: `${Math.max(2, (ctxBreakdown.segments.coreMemory / ctxBreakdown.totalWindow) * 100)}%` }} />
                <div className="ctx-seg-tree" style={{ width: `${Math.max(1, (ctxBreakdown.segments.indexTree / ctxBreakdown.totalWindow) * 100)}%` }} />
                <div className="ctx-seg-conv" style={{ width: `${(ctxBreakdown.segments.conversation / ctxBreakdown.totalWindow) * 100}%` }} />
              </div>
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 10, fontSize: 12, color: 'var(--text-secondary)' }}>
                <span>系统指令: {ctxBreakdown.segments.system} tok</span>
                <span>核心常驻记忆: {ctxBreakdown.segments.coreMemory} tok</span>
                <span>外部目录树: {ctxBreakdown.segments.indexTree} tok</span>
                <span>技能摘要: {ctxBreakdown.segments.skills} tok</span>
              </div>
            </div>
          )}

          {lintReport && (
            <div className="card" style={{ padding: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {lintReport.issues.length === 0 ? (
                    <CheckCircle2 size={16} style={{ color: 'var(--success)' }} />
                  ) : (
                    <AlertTriangle size={16} style={{ color: 'var(--warning)' }} />
                  )}
                  <span style={{ fontWeight: 600 }}>记忆库健康分：{lintReport.score} / 100</span>
                </div>
                {lintReport.issues.some((i) => i.fixable) && (
                  <button className="btn btn-sm btn-primary" onClick={handleAutoFix}>
                    一键自动修复规范项
                  </button>
                )}
              </div>
              {lintReport.issues.length === 0 ? (
                <div style={{ color: 'var(--success)', fontSize: 12.8 }}>所有文件均符合 MemFS v2 规范，无死链或未提交脏文件。</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {lintReport.issues.map((issue) => (
                    <div
                      key={issue.id}
                      style={{
                        padding: '8px 10px',
                        borderRadius: 8,
                        background: 'var(--bg-surface-2)',
                        fontSize: 12.2,
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 8,
                      }}
                    >
                      <span>{issue.message}</span>
                      <span className={`tag ${issue.severity === 'error' ? 'tag-danger' : 'tag-warning'}`}>{issue.code}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </ModalDialog>

      {/* 弹窗 3：新建记忆文件 */}
      <ModalDialog open={newFileOpen} onClose={() => setNewFileOpen(false)} title="新建记忆文件" width={480}>
        <form onSubmit={handleCreateFile} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label className="field-label">相对路径（核心放根目录，外部放 reference/、projects/、archive/）</label>
            <input className="input" value={newFilePath} onChange={(e) => setNewFilePath(e.target.value)} required />
          </div>
          <div>
            <label className="field-label">简短描述（写入 YAML frontmatter，供外部索引树与预取参考）</label>
            <input className="input" value={newFileDesc} onChange={(e) => setNewFileDesc(e.target.value)} placeholder="例如：核心设计决策与架构演进" />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="btn" onClick={() => setNewFileOpen(false)}>
              取消
            </button>
            <button type="submit" className="btn btn-primary">
              创建文件
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
