import React, { useEffect, useMemo, useRef, useState } from 'react';
import { palimpsestRpc } from './rpc.js';
import ImportWizardModal from './ImportWizardModal.jsx';
import {
  getActiveCenterBodyId,
  refreshBodies,
  setActiveCenterBodyId,
  subscribePalimpsestStore,
} from './store.js';

const GROUP_ORDER = ['ASSETS', 'HUMAN', 'MEMORY', 'PERSONA', 'SYSTEM', 'CORE', 'REFERENCE', 'PROJECTS', 'ARCHIVE', 'SKILLS'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function nodeRadius(chars = 0) {
  const c = Math.max(0, Number(chars) || 0);
  if (c >= 10000) return 15;
  if (c >= 5000) return 12.5;
  if (c >= 1500) return 10.5;
  return 8.5;
}

function nodeColor(tier) {
  if (tier === 'core') return 'var(--plm-primary)';
  if (tier === 'skill') return '#d97706';
  return 'var(--plm-fg-2)';
}

function computeGraphLayout(nodes = []) {
  const groupsMap = new Map();
  for (const n of nodes) {
    const g = n.group || 'OTHER';
    if (!groupsMap.has(g)) groupsMap.set(g, []);
    groupsMap.get(g).push(n);
  }
  const groupNames = [...groupsMap.keys()].sort((a, b) => {
    const ia = GROUP_ORDER.indexOf(a);
    const ib = GROUP_ORDER.indexOf(b);
    if (ia >= 0 && ib >= 0) return ia - ib;
    if (ia >= 0) return -1;
    if (ib >= 0) return 1;
    return a.localeCompare(b);
  });

  const anchors = {
    ASSETS: { cx: 180, cy: 70 },
    HUMAN: { cx: 150, cy: 235 },
    MEMORY: { cx: 360, cy: 215 },
    PERSONA: { cx: 70, cy: 455 },
    SYSTEM: { cx: 165, cy: 410 },
    CORE: { cx: 240, cy: 130 },
    REFERENCE: { cx: 365, cy: 415 },
    PROJECTS: { cx: 615, cy: 365 },
    ARCHIVE: { cx: 280, cy: 645 },
    SKILLS: { cx: 560, cy: 610 },
  };

  const nodeMap = new Map();
  const boxes = [];
  let extraIdx = 0;

  for (const gName of groupNames) {
    const list = groupsMap.get(gName);
    const anchor = anchors[gName] || { cx: 580 + (extraIdx % 2) * 190, cy: 160 + Math.floor(extraIdx++ / 2) * 210 };
    const count = list.length;
    const cols = count === 1 ? 1 : count <= 4 ? 2 : 3;
    const spacingX = count <= 2 ? 78 : 74;
    const spacingY = count <= 2 ? 68 : 66;
    const rows = Math.ceil(count / cols);
    const innerW = Math.max(1, cols - 1) * spacingX;
    const innerH = Math.max(1, rows - 1) * spacingY;

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    list.forEach((n, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const jitterX = count > 2 && row % 2 === 1 ? 14 : 0;
      const x = anchor.cx - innerW / 2 + col * spacingX + jitterX;
      const y = anchor.cy - innerH / 2 + row * spacingY;
      const r = nodeRadius(n.chars);
      nodeMap.set(n.id, { ...n, x, y, r });
      minX = Math.min(minX, x - r - 28);
      maxX = Math.max(maxX, x + r + 28);
      minY = Math.min(minY, y - r - 24);
      maxY = Math.max(maxY, y + r + 32);
    });

    boxes.push({ name: gName, x: minX, y: minY, w: Math.max(96, maxX - minX), h: Math.max(82, maxY - minY) });
  }

  let vbMinX = Infinity;
  let vbMinY = Infinity;
  let vbMaxX = -Infinity;
  let vbMaxY = -Infinity;
  for (const b of boxes) {
    vbMinX = Math.min(vbMinX, b.x);
    vbMinY = Math.min(vbMinY, b.y - 24);
    vbMaxX = Math.max(vbMaxX, b.x + b.w);
    vbMaxY = Math.max(vbMaxY, b.y + b.h);
  }
  if (!Number.isFinite(vbMinX)) {
    vbMinX = 0;
    vbMinY = 0;
    vbMaxX = 640;
    vbMaxY = 480;
  }
  const pad = 48;
  return {
    nodeMap,
    boxes,
    bounds: { x: vbMinX - pad, y: vbMinY - pad, w: Math.max(360, vbMaxX - vbMinX + pad * 2), h: Math.max(320, vbMaxY - vbMinY + pad * 2) },
  };
}

function GraphCanvas({ graph, onOpenFile }) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoveredId, setHoveredId] = useState(null);
  const dragRef = useRef(null);

  const layout = useMemo(() => computeGraphLayout(graph?.nodes || []), [graph]);
  const edges = graph?.edges || [];

  const connectedSet = useMemo(() => {
    if (!hoveredId) return null;
    const s = new Set([hoveredId]);
    for (const e of edges) {
      if (e.source === hoveredId) s.add(e.target);
      if (e.target === hoveredId) s.add(e.source);
    }
    return s;
  }, [hoveredId, edges]);

  const hovered = hoveredId ? layout.nodeMap.get(hoveredId) : null;
  const viewBox = useMemo(() => {
    const b = layout.bounds;
    const vw = b.w / zoom;
    const vh = b.h / zoom;
    const cx = b.x + b.w / 2 - pan.x;
    const cy = b.y + b.h / 2 - pan.y;
    return `${cx - vw / 2} ${cy - vh / 2} ${vw} ${vh}`;
  }, [layout.bounds, zoom, pan]);

  return (
    <div className="plm-graph-wrap">
      <svg
        className="plm-graph-svg"
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        onPointerDown={(e) => {
          if (e.target.closest('g[data-node]')) return;
          dragRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
        }}
        onPointerMove={(e) => {
          if (!dragRef.current) return;
          setPan({
            x: dragRef.current.panX + (e.clientX - dragRef.current.x) / zoom,
            y: dragRef.current.panY + (e.clientY - dragRef.current.y) / zoom,
          });
        }}
        onPointerUp={() => {
          dragRef.current = null;
        }}
        onPointerLeave={() => {
          dragRef.current = null;
        }}
        onWheel={(e) => {
          e.preventDefault();
          setZoom((z) => Math.max(0.45, Math.min(2.6, Number((z * (e.deltaY < 0 ? 1.12 : 0.89)).toFixed(3)))));
        }}
      >
        {layout.boxes.map((b) => (
          <g key={b.name}>
            <text x={b.x + 2} y={b.y - 8} fill="var(--plm-fg-3)" fontSize="10.5" fontWeight="600" letterSpacing="0.08em">
              {b.name}
            </text>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="4" fill="transparent" stroke="var(--plm-border)" strokeWidth="1" />
          </g>
        ))}

        {edges.map((e, i) => {
          const s = layout.nodeMap.get(e.source);
          const t = layout.nodeMap.get(e.target);
          if (!s || !t) return null;
          const hl = hoveredId && (e.source === hoveredId || e.target === hoveredId);
          const dim = hoveredId && !hl;
          return (
            <line
              key={i}
              x1={s.x}
              y1={s.y}
              x2={t.x}
              y2={t.y}
              stroke={hl ? 'var(--plm-primary)' : 'var(--plm-border-strong)'}
              strokeWidth={hl ? 1.8 : 1}
              strokeOpacity={dim ? 0.14 : hl ? 0.95 : 0.52}
              strokeDasharray={e.kind === 'index' ? '3 3' : undefined}
            />
          );
        })}

        {[...layout.nodeMap.values()].map((n) => {
          const dim = connectedSet && !connectedSet.has(n.id);
          const shortLabel = n.label.length > 14 ? `${n.label.slice(0, 12)}…` : n.label;
          return (
            <g
              key={n.id}
              data-node={n.id}
              transform={`translate(${n.x}, ${n.y})`}
              style={{ cursor: 'pointer', opacity: dim ? 0.25 : 1, transition: 'opacity 140ms ease' }}
              onMouseEnter={() => setHoveredId(n.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => n.isMarkdown && onOpenFile?.(n.path)}
            >
              <circle r={n.r} fill={nodeColor(n.tier)} stroke="var(--plm-bg)" strokeWidth="1.6" />
              <text y={n.r + 13} textAnchor="middle" fill="var(--plm-fg-2)" fontSize="9.8" fontFamily="var(--plm-mono)">
                {shortLabel}
              </text>
            </g>
          );
        })}
      </svg>

      {hovered && (
        <div className="plm-tooltip">
          <div style={{ fontWeight: 600, fontFamily: 'var(--plm-mono)' }}>{hovered.path}</div>
          {hovered.description && <div style={{ color: 'var(--plm-fg-2)', marginTop: 3 }}>{hovered.description}</div>}
          <div style={{ color: 'var(--plm-fg-3)', marginTop: 4, fontSize: 11 }}>
            {hovered.tier === 'core' ? '核心记忆' : hovered.tier === 'skill' ? '技能' : '外部记忆'} · {hovered.chars} 字符
          </div>
        </div>
      )}

      <div className="plm-legend">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ color: 'var(--plm-fg-3)', fontSize: 10 }}>层级</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--plm-primary)' }} />核心
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--plm-fg-2)' }} />外部
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ color: 'var(--plm-fg-3)', fontSize: 10 }}>篇幅</span>
          <span>大圆 ≥ 10k</span>
          <span>小圆 &lt; 2k</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ color: 'var(--plm-fg-3)', fontSize: 10 }}>连线</span>
          <span>实线 · 引用</span>
          <span>虚线 · 索引</span>
        </div>
      </div>

      <div className="plm-zoom-stack">
        <button className="plm-zoom-btn" onClick={() => setZoom((z) => Math.min(2.6, +(z * 1.2).toFixed(2)))}>+</button>
        <button className="plm-zoom-btn" onClick={() => setZoom((z) => Math.max(0.45, +(z / 1.2).toFixed(2)))}>−</button>
        <button className="plm-zoom-btn" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }} title="重置视野">⌖</button>
      </div>
    </div>
  );
}

function HistoryPanel({ bodyId, history, onRefresh, onOpenFile, onRollbackFile }) {
  const commits = history?.commits || [];
  const [selectedHash, setSelectedHash] = useState(commits[0]?.hash || '');
  const [diff, setDiff] = useState(null);
  const [rollingBack, setRollingBack] = useState('');

  useEffect(() => {
    if (commits.length > 0 && (!selectedHash || !commits.some((c) => c.hash === selectedHash))) {
      setSelectedHash(commits[0].hash);
    }
  }, [commits, selectedHash]);

  useEffect(() => {
    if (!selectedHash) return;
    palimpsestRpc('memory:commitDiff', { bodyId, hash: selectedHash }).then(setDiff).catch(() => setDiff(null));
  }, [bodyId, selectedHash]);

  const weeks = useMemo(() => {
    const cells = history?.heatmap?.cells || [];
    const cols = [];
    let cur = [];
    for (const c of cells) {
      if (c.dow === 0 && cur.length > 0) {
        cols.push(cur);
        cur = [];
      }
      cur.push(c);
    }
    if (cur.length > 0) cols.push(cur);
    let lastM = -1;
    return cols.map((col) => {
      const m = col[0]?.month;
      const show = m !== undefined && m !== lastM;
      if (show) lastM = m;
      return { cells: col, label: show ? MONTH_NAMES[m] : '' };
    });
  }, [history]);

  return (
    <div className="plm-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="plm-heatmap-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span style={{ fontWeight: 600 }}>最近记忆演化</span>
          <button className="plm-btn plm-btn-ghost" style={{ padding: '3px 8px' }} onClick={onRefresh}>刷新</button>
        </div>
        <div style={{ display: 'flex', gap: 3, overflowX: 'auto' }}>
          {weeks.map((w, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <span style={{ height: 13, fontSize: 10, color: 'var(--plm-fg-3)' }}>{w.label}</span>
              {w.cells.map((c) => (
                <div key={c.date} className={`plm-heatmap-cell l${c.level}`} title={`${c.date}：${c.count} 次演化`} />
              ))}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 8, fontSize: 11.5, color: 'var(--plm-fg-3)', display: 'flex', justifyContent: 'space-between' }}>
          <span>过去 6 个月共 {history?.totalLast6Months ?? commits.length} 次演化</span>
          <span>少 · · · 多</span>
        </div>
      </div>

      <div className="plm-history-body">
        <div className="plm-commits">
          {commits.map((c) => (
            <button key={c.hash} className={`plm-commit-row ${selectedHash === c.hash ? 'active' : ''}`} onClick={() => setSelectedHash(c.hash)}>
              <div style={{ fontSize: 12.2, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.message}</div>
              <div style={{ fontSize: 11, color: 'var(--plm-fg-3)', marginTop: 2 }}>{c.relativeTime}</div>
            </button>
          ))}
        </div>
        <div className="plm-diff-pane">
          {diff && (
            <>
              <div style={{ paddingBottom: 8, borderBottom: '1px solid var(--plm-border)', display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{diff.message}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--plm-fg-3)', marginTop: 2 }}>{diff.author} · {diff.relativeTime}</div>
                </div>
                <span className="plm-tag" style={{ fontFamily: 'var(--plm-mono)', height: 'fit-content' }}>{diff.shortHash}</span>
              </div>
              {(diff.files || []).map((f) => (
                <div key={f.path} className="plm-diff-card">
                  <div className="plm-diff-head">
                    <span style={{ cursor: 'pointer' }} onClick={() => onOpenFile?.(f.path)}>{f.path}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ color: 'var(--plm-success)' }}>+{f.additions}</span>
                      <span style={{ color: 'var(--plm-danger)' }}>-{f.deletions}</span>
                      {f.status !== 'deleted' && onRollbackFile && (
                        <button
                          className="plm-btn"
                          style={{ padding: '1px 7px', fontSize: 11 }}
                          disabled={rollingBack === f.path}
                          onClick={async () => {
                            setRollingBack(f.path);
                            try {
                              await onRollbackFile(f.path, diff.hash);
                            } finally {
                              setRollingBack('');
                            }
                          }}
                        >
                          {rollingBack === f.path ? '恢复中…' : '恢复此版本'}
                        </button>
                      )}
                    </span>
                  </div>
                  <div>
                    {f.lines.slice(0, 200).map((ln, idx) => (
                      <div key={idx} className={`plm-diff-line ${ln.type}`}>
                        {ln.type === 'hunk' ? (
                          <span>{ln.text}</span>
                        ) : (
                          <>
                            <span className="plm-ln">{ln.oldNum ?? ''}</span>
                            <span className="plm-ln">{ln.newNum ?? ''}</span>
                            <span style={{ width: 14, textAlign: 'center', flexShrink: 0 }}>
                              {ln.type === 'add' ? '+' : ln.type === 'del' ? '-' : ' '}
                            </span>
                            <span>{ln.text}</span>
                          </>
                        )}
                      </div>
                    ))}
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

function renderInlineMd(text) {
  const parts = [];
  const regex = /(`[^`]+`|\*\*[^*]+\*\*)/g;
  let last = 0;
  let m;
  let k = 0;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith('`')) parts.push(<code key={k++}>{tok.slice(1, -1)}</code>);
    else if (tok.startsWith('**')) parts.push(<strong key={k++}>{tok.slice(2, -2)}</strong>);
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

function SimpleMarkdownPreview({ text }) {
  const blocks = useMemo(() => {
    let raw = String(text || '');
    let frontmatter = '';
    const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
    if (fmMatch) {
      frontmatter = fmMatch[1].trim();
      raw = raw.slice(fmMatch[0].length);
    }

    const lines = raw.split(/\r?\n/);
    const out = [];
    if (frontmatter) out.push({ type: 'fm', text: frontmatter });

    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (line.trim().startsWith('```')) {
        const codeLines = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i]);
          i++;
        }
        i++;
        out.push({ type: 'code', text: codeLines.join('\n') });
        continue;
      }
      if (!line.trim()) {
        i++;
        continue;
      }
      const h = line.match(/^(#{1,3})\s+(.*)$/);
      if (h) {
        out.push({ type: `h${h[1].length}`, text: h[2] });
        i++;
        continue;
      }
      if (line.trim().startsWith('> ')) {
        const qLines = [];
        while (i < lines.length && lines[i].trim().startsWith('> ')) {
          qLines.push(lines[i].trim().slice(2));
          i++;
        }
        out.push({ type: 'quote', text: qLines.join('\n') });
        continue;
      }
      if (/^\s*[-*]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*[-*]\s+/, ''));
          i++;
        }
        out.push({ type: 'ul', items });
        continue;
      }
      const pLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,3})\s+/.test(lines[i]) &&
        !lines[i].trim().startsWith('```') &&
        !lines[i].trim().startsWith('> ') &&
        !/^\s*[-*]\s+/.test(lines[i])
      ) {
        pLines.push(lines[i]);
        i++;
      }
      out.push({ type: 'p', text: pLines.join(' ') });
    }
    return out;
  }, [text]);

  return (
    <div className="plm-md-preview">
      {blocks.map((b, idx) => {
        if (b.type === 'fm') return <div key={idx} className="plm-fm-box">{b.text}</div>;
        if (b.type === 'h1') return <h1 key={idx}>{renderInlineMd(b.text)}</h1>;
        if (b.type === 'h2') return <h2 key={idx}>{renderInlineMd(b.text)}</h2>;
        if (b.type === 'h3') return <h3 key={idx}>{renderInlineMd(b.text)}</h3>;
        if (b.type === 'code') return <pre key={idx}><code>{b.text}</code></pre>;
        if (b.type === 'quote') return <blockquote key={idx}>{renderInlineMd(b.text)}</blockquote>;
        if (b.type === 'ul') return <ul key={idx}>{b.items.map((it, j) => <li key={j}>{renderInlineMd(it)}</li>)}</ul>;
        return <p key={idx}>{renderInlineMd(b.text)}</p>;
      })}
    </div>
  );
}

export default function MemoryCenter() {
  const [activeBodyId, setActiveBodyId] = useState(() => getActiveCenterBodyId());
  const [status, setStatus] = useState(null);
  const [bodies, setBodies] = useState([]);
  const [mode, setMode] = useState('graph'); // graph | files | facts | recall
  const [files, setFiles] = useState([]);
  const [graph, setGraph] = useState({ nodes: [], edges: [] });
  const [history, setHistory] = useState({ commits: [], heatmap: { cells: [] } });
  const [facts, setFacts] = useState([]);
  const [dreams, setDreams] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // 文件编辑状态
  const [selectedPath, setSelectedPath] = useState('');
  const [content, setContent] = useState('');
  const [savedContent, setSavedContent] = useState('');
  const [fileFilter, setFileFilter] = useState('');
  const [fileView, setFileView] = useState('preview'); // preview | edit
  const [newFileName, setNewFileName] = useState('');
  const [creatingFile, setCreatingFile] = useState(false);

  // 召回调试状态
  const [recallQuery, setRecallQuery] = useState('');
  const [recallRes, setRecallRes] = useState(null);

  // 弹窗：import | organize | bodies
  const [modal, setModal] = useState('');
  const [organizeTab, setOrganizeTab] = useState('audit'); // audit | lint | history
  const [lintReport, setLintReport] = useState(null);
  const [feedbackList, setFeedbackList] = useState([]);
  const [auditReports, setAuditReports] = useState([]);
  const [auditNote, setAuditNote] = useState('');
  const [auditModelKey, setAuditModelKey] = useState('__default__');
  const [modelsInfo, setModelsInfo] = useState({ available: true, options: [], defaultSelection: null });
  const [dshSessions, setDshSessions] = useState([]);
  const [auditSessionIds, setAuditSessionIds] = useState(() => new Set());
  const [editingBodyId, setEditingBodyId] = useState('');
  const [editBodyName, setEditBodyName] = useState('');
  const [editBodyTagline, setEditBodyTagline] = useState('');
  // 两次确认删除状态：step 1（选择范围）-> step 2（输入 AI 名称最终确认）
  const [deleteTarget, setDeleteTarget] = useState(null); // body meta
  const [deleteStep, setDeleteStep] = useState(0); // 0 | 1 | 2
  const [deleteFilesFlag, setDeleteFilesFlag] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState('');
  const [newBodyName, setNewBodyName] = useState('');
  const [newBodyTagline, setNewBodyTagline] = useState('');
  const [newBodyPersona, setNewBodyPersona] = useState('');
  const [mountPath, setMountPath] = useState('');
  const [mountName, setMountName] = useState('');
  const [busy, setBusy] = useState(false);

  // 同步外部切换的目标记忆体
  useEffect(() => {
    return subscribePalimpsestStore(() => {
      const target = getActiveCenterBodyId();
      if (target && target !== activeBodyId) {
        setActiveBodyId(target);
      }
    });
  }, [activeBodyId]);

  const loadAll = async (targetBodyId = activeBodyId) => {
    setError('');
    try {
      const bid = targetBodyId || undefined;
      const st = await palimpsestRpc('status', { bodyId: bid });
      setStatus(st);
      setBodies(st.bodies || []);
      if (st.empty || !st.bodyId) {
        setFiles([]);
        setGraph({ nodes: [], edges: [] });
        setHistory({ commits: [], heatmap: { cells: [] } });
        setFacts([]);
        setDreams([]);
        setFeedbackList([]);
        setAuditReports([]);
        setSelectedPath('');
        setContent('');
        setSavedContent('');
        return;
      }

      if (st.bodyId !== activeBodyId) {
        setActiveBodyId(st.bodyId);
        setActiveCenterBodyId(st.bodyId);
      }

      const [fl, gr, hi, fa, dr, fb, rep] = await Promise.all([
        palimpsestRpc('memory:list', { bodyId: st.bodyId }),
        palimpsestRpc('memory:graph', { bodyId: st.bodyId }),
        palimpsestRpc('memory:history', { bodyId: st.bodyId, limit: 80 }),
        palimpsestRpc('facts:list', { bodyId: st.bodyId, status: 'all', limit: 150 }),
        palimpsestRpc('dream:list', { bodyId: st.bodyId }),
        palimpsestRpc('curator:listFeedback', { bodyId: st.bodyId }).catch(() => []),
        palimpsestRpc('curator:listReports', { bodyId: st.bodyId }).catch(() => []),
      ]);
      setFiles(fl);
      setGraph(gr);
      setHistory(hi);
      setFacts(fa);
      setDreams(dr);
      setFeedbackList(fb || []);
      setAuditReports(rep || []);
      const keepSelected = selectedPath && fl.some((f) => f.path === selectedPath && f.isMarkdown);
      if (!keepSelected && fl.length > 0) {
        const first = fl.find((f) => f.isMarkdown);
        if (first) openFile(first.path, false, st.bodyId);
      } else if (keepSelected) {
        openFile(selectedPath, false, st.bodyId);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    setSelectedPath('');
    setRecallRes(null);
    loadAll(activeBodyId);
  }, [activeBodyId]);

  const openFile = async (relPath, switchTab = true, bid = activeBodyId) => {
    setSelectedPath(relPath);
    if (switchTab) setMode('files');
    try {
      const data = await palimpsestRpc('memory:read', { bodyId: bid, path: relPath });
      setContent(data.raw);
      setSavedContent(data.raw);
    } catch {
      // ignore non-markdown
    }
  };

  const resetDeleteFlow = () => {
    setDeleteTarget(null);
    setDeleteStep(0);
    setDeleteFilesFlag(false);
    setDeleteConfirmInput('');
  };

  const pendingDreams = dreams.filter((d) => d.status === 'pending_review');
  const currentBodyColor = status?.color || '#2563eb';
  const isEmpty = Boolean(status?.empty || (status && bodies.length === 0));

  return (
    <div className="plm-root">
      {/* 顶部独立记忆 AI 切换条（清晰传达不同记忆 AI 各自独立拥有记忆） */}
      <nav className="plm-body-strip" aria-label="切换记忆 AI">
        <span className="plm-body-strip-label">记忆 AI</span>
        {bodies.map((b) => {
          const active = b.id === activeBodyId && !isEmpty;
          return (
            <button
              key={b.id}
              type="button"
              className={`plm-body-tab ${active ? 'active' : ''}`}
              onClick={() => {
                setActiveBodyId(b.id);
                setActiveCenterBodyId(b.id);
              }}
            >
              <span className="plm-dsh-dot" style={{ background: b.color || '#2563eb' }} />
              <span>{b.name}</span>
              {b.isDefault && <span className="plm-body-tab-count">默认</span>}
              {typeof b.filesCount === 'number' && (
                <span className="plm-body-tab-count">· {b.filesCount}</span>
              )}
            </button>
          );
        })}
        <button
          type="button"
          className="plm-body-tab"
          style={{ marginLeft: 'auto', color: 'var(--plm-fg-3)' }}
          onClick={() => {
            resetDeleteFlow();
            setModal('bodies');
          }}
        >
          + 新建 / 管理 AI
        </button>
      </nav>

      {isEmpty ? (
        <div className="plm-empty-hero">
          <div className="plm-ed-kicker">00 / MEMORY SPACE</div>
          <h2>还没有记忆 AI</h2>
          <p>
            每个记忆 AI 都拥有自己独立的人格、关系记忆和历史时间线。你可以创建一个新的记忆 AI，或直接导入本地已有的记忆目录。
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              className="plm-btn plm-btn-primary"
              onClick={() => {
                resetDeleteFlow();
                setModal('bodies');
              }}
            >
              创建或导入第一个记忆 AI
            </button>
            <button className="plm-btn" onClick={() => setModal('import')}>
              导入聊天记录
            </button>
          </div>
        </div>
      ) : (
        <>
          <header className="plm-ed-head">
            <div>
              <div className="plm-ed-kicker" style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <span className="plm-dsh-dot" style={{ background: currentBodyColor }} />
                <span>{status?.mounted ? 'MOUNTED MEMORY' : 'MEMORY PROFILE'}</span>
                <span>·</span>
                <span style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {status?.filesCount || 0} 篇记忆 · {status?.factsStats?.active || 0} 条事实
                  {status?.overLimitCount > 0 ? ` · ${status.overLimitCount} 篇超长` : ''}
                </span>
              </div>
              <h1 className="plm-ed-h1">{status?.agentName || '默认记忆助手'}</h1>
              {status?.tagline && <div className="plm-ed-lead">{status.tagline}</div>}
            </div>

            <div className="plm-actions">
              <div className="plm-seg">
                {[
                  ['graph', '关系图'],
                  ['files', '记忆文件'],
                  ['facts', '关键事实'],
                  ['recall', '搜索记忆'],
                ].map(([k, label]) => (
                  <button key={k} className={`plm-seg-btn ${mode === k ? 'active' : ''}`} onClick={() => setMode(k)}>
                    {label}
                  </button>
                ))}
              </div>

              <button className="plm-btn" onClick={() => setModal('import')}>
                导入记忆
              </button>
              <button
                className={`plm-btn ${feedbackList.length > 0 || pendingDreams.length > 0 ? 'plm-btn-primary' : ''}`}
                onClick={async () => {
                  setOrganizeTab('audit');
                  setModal('organize');
                  palimpsestRpc('curator:listModels').then(setModelsInfo).catch(() => {});
                  palimpsestRpc('import:listDshSessions', { bodyId: activeBodyId })
                    .then((r) => setDshSessions((r.sessions || []).slice(0, 12)))
                    .catch(() => {});
                  palimpsestRpc('memory:lint', { bodyId: activeBodyId }).then(setLintReport).catch(() => {});
                }}
              >
                {feedbackList.length > 0 ? `整理记忆 (${feedbackList.length})` : '整理记忆'}
              </button>
              <button
                className="plm-btn"
                onClick={() => {
                  resetDeleteFlow();
                  setModal('bodies');
                }}
              >
                管理 AI
              </button>
            </div>
          </header>

      <div className="plm-body">
        {error && (
          <div className="plm-card" style={{ padding: '10px 14px', borderColor: 'var(--plm-danger)', color: 'var(--plm-danger)' }}>
            {error}
          </div>
        )}
        {notice && (
          <div className="plm-card" style={{ padding: '8px 14px', borderColor: 'var(--plm-success)', color: 'var(--plm-success)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{notice}</span>
            <button className="plm-btn plm-btn-ghost" style={{ padding: '2px 6px' }} onClick={() => setNotice('')}>知道了</button>
          </div>
        )}

        {mode === 'graph' && (
          <div className="plm-split">
            <div className="plm-col">
              <GraphCanvas graph={graph} onOpenFile={(p) => openFile(p, true)} />
            </div>
            <div className="plm-col">
              <HistoryPanel
                bodyId={activeBodyId}
                history={history}
                onRefresh={() => loadAll(activeBodyId)}
                onOpenFile={(p) => openFile(p, true)}
                onRollbackFile={async (filePath, hash) => {
                  const res = await palimpsestRpc('memory:rollbackFile', { bodyId: activeBodyId, path: filePath, hash });
                  setNotice(`已将 ${filePath} 安全回滚至版本 ${res.restoredFrom}（提交 ${res.commitHash || '完成'}）`);
                  await loadAll(activeBodyId);
                }}
              />
            </div>
          </div>
        )}

        {mode === 'files' && (
          <div className="plm-split">
            <div className="plm-card" style={{ width: 280, flexShrink: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--plm-border)', display: 'flex', gap: 6 }}>
                <input
                  className="plm-input"
                  style={{ padding: '5px 8px', fontSize: 12.2 }}
                  placeholder="筛选记忆文件…"
                  value={fileFilter}
                  onChange={(e) => setFileFilter(e.target.value)}
                />
                <button
                  className="plm-btn"
                  style={{ padding: '5px 9px', flexShrink: 0 }}
                  onClick={() => setCreatingFile((v) => !v)}
                  title="新建记忆文件"
                >
                  +
                </button>
              </div>
              {creatingFile && (
                <form
                  style={{ padding: '8px 10px', borderBottom: '1px solid var(--plm-border)', display: 'flex', gap: 6, background: 'var(--plm-subtle)' }}
                  onSubmit={async (e) => {
                    e.preventDefault();
                    let rel = newFileName.trim().replace(/^\/+/, '');
                    if (!rel) return;
                    if (!rel.endsWith('.md')) rel += '.md';
                    const title = rel.split('/').pop().replace(/\.md$/, '');
                    const tpl = `---\ndescription: ${title}\n---\n\n# ${title}\n\n`;
                    setBusy(true);
                    try {
                      await palimpsestRpc('memory:write', { bodyId: activeBodyId, path: rel, content: tpl, commitMessage: `memory: 新建 ${rel}` });
                      setNewFileName('');
                      setCreatingFile(false);
                      setFileView('edit');
                      await loadAll(activeBodyId);
                      await openFile(rel, false, activeBodyId);
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  <input
                    className="plm-input"
                    style={{ padding: '4px 8px', fontSize: 12 }}
                    placeholder="如 reference/notes.md"
                    value={newFileName}
                    onChange={(e) => setNewFileName(e.target.value)}
                    autoFocus
                  />
                  <button className="plm-btn plm-btn-primary" style={{ padding: '4px 9px' }} type="submit" disabled={busy}>
                    建
                  </button>
                </form>
              )}
              <div style={{ flex: 1, overflowY: 'auto', padding: 8, display: 'flex', flexDirection: 'column', gap: 3 }}>
                {files
                  .filter((f) => f.isMarkdown)
                  .filter((f) => !fileFilter.trim() || f.path.toLowerCase().includes(fileFilter.toLowerCase()) || (f.description || '').toLowerCase().includes(fileFilter.toLowerCase()))
                  .map((f) => (
                    <button
                      key={f.path}
                      onClick={() => openFile(f.path, false)}
                      style={{
                        textAlign: 'left',
                        border: 'none',
                        borderRadius: 8,
                        padding: '8px 10px',
                        cursor: 'pointer',
                        background: selectedPath === f.path ? 'var(--plm-subtle)' : 'transparent',
                        color: 'var(--plm-fg)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontFamily: 'var(--plm-mono)', fontSize: 12.2, fontWeight: selectedPath === f.path ? 600 : 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {f.path}
                        </span>
                        {f.tier === 'core' && <span className="plm-tag" style={{ fontSize: 10, padding: '0 5px' }}>核心</span>}
                      </div>
                      {f.description && (
                        <div style={{ fontSize: 11.2, color: 'var(--plm-fg-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 2 }}>
                          {f.description}
                        </div>
                      )}
                      {f.limit && (
                        <div style={{ marginTop: 4 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: f.overLimit ? 'var(--plm-danger)' : 'var(--plm-fg-3)', fontVariantNumeric: 'tabular-nums' }}>
                            <span>容量</span>
                            <span>{f.bodyChars ?? f.chars} / {f.limit}</span>
                          </div>
                          <div className="plm-cap-bar">
                            <div
                              className={`plm-cap-fill ${f.overLimit ? 'over' : (f.limitUsageRatio || 0) >= 0.85 ? 'warn' : ''}`}
                              style={{ width: `${Math.min(100, Math.round((f.limitUsageRatio || 0) * 100))}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </button>
                  ))}
              </div>
            </div>

            <div className="plm-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--plm-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <span style={{ fontFamily: 'var(--plm-mono)', fontWeight: 600 }}>{selectedPath || '未选择文件'}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div className="plm-seg">
                    <button className={`plm-seg-btn ${fileView === 'preview' ? 'active' : ''}`} onClick={() => setFileView('preview')}>
                      阅读
                    </button>
                    <button className={`plm-seg-btn ${fileView === 'edit' ? 'active' : ''}`} onClick={() => setFileView('edit')}>
                      编辑
                    </button>
                  </div>
                  {fileView === 'edit' && (
                    <button
                      className="plm-btn plm-btn-primary"
                      disabled={content === savedContent || busy}
                      onClick={async () => {
                        setBusy(true);
                        try {
                          await palimpsestRpc('memory:write', { bodyId: activeBodyId, path: selectedPath, content, commitMessage: `memory: 更新 ${selectedPath}` });
                          setSavedContent(content);
                          await loadAll(activeBodyId);
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      {busy ? '保存中…' : '保存并提交'}
                    </button>
                  )}
                </div>
              </div>
              {fileView === 'preview' ? (
                <SimpleMarkdownPreview text={content} />
              ) : (
                <textarea
                  className="plm-textarea"
                  style={{ flex: 1, border: 'none', borderRadius: 0, padding: 16 }}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              )}
            </div>
          </div>
        )}

        {mode === 'facts' && (
          <div className="plm-card" style={{ flex: 1, overflowY: 'auto', padding: '18px 24px', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', paddingBottom: 14, borderBottom: '1px solid var(--plm-border)' }}>
              <div>
                <div className="plm-ed-kicker">TEMPORAL FACTS</div>
                <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: '-0.015em' }}>关键事实与变化记录</div>
              </div>
              <button
                className="plm-btn"
                onClick={async () => {
                  await palimpsestRpc('facts:extractHeuristic', { bodyId: activeBodyId });
                  loadAll(activeBodyId);
                }}
              >
                自动整理事实
              </button>
            </div>
            {facts.length === 0 ? (
              <div style={{ color: 'var(--plm-fg-3)', padding: 36, textAlign: 'center' }}>暂无记录的关键事实。</div>
            ) : (
              <div className="plm-rule-list">
                {facts.map((f) => (
                  <div
                    key={f.id}
                    className="plm-rule-item"
                    style={{ opacity: f.status === 'superseded' ? 0.55 : 1 }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <span style={{ fontSize: 11, fontFamily: 'var(--plm-mono)', color: f.status === 'active' ? 'var(--plm-success)' : 'var(--plm-fg-3)' }}>
                          {f.status === 'active' ? '● 最新' : '○ 已更新'}
                        </span>
                        <strong style={{ fontSize: 14 }}>{f.subject}</strong>
                        <span style={{ color: 'var(--plm-fg-3)' }}>·</span>
                        <span style={{ color: 'var(--plm-fg-2)' }}>{f.predicate}</span>
                      </div>
                      <span style={{ fontSize: 11.5, color: 'var(--plm-fg-3)', fontFamily: 'var(--plm-mono)' }}>
                        {f.valid_from || f.recorded_at?.slice(0, 10)}{f.valid_to ? ` → ${f.valid_to}` : ' → 至今'}
                      </span>
                    </div>
                    <div style={{ fontSize: 13.5, lineHeight: 1.65, textDecoration: f.status === 'superseded' ? 'line-through' : 'none' }}>
                      {f.object}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--plm-fg-3)' }}>
                      <span style={{ cursor: 'pointer', color: 'var(--plm-primary)', fontFamily: 'var(--plm-mono)' }} onClick={() => openFile(f.source_path, true)}>
                        来源：{f.source_path}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {mode === 'recall' && (
          <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <form
              className="plm-card"
              style={{ padding: '12px 16px', display: 'flex', gap: 10 }}
              onSubmit={async (e) => {
                e.preventDefault();
                if (!recallQuery.trim()) return;
                setRecallRes(await palimpsestRpc('memory:search', { bodyId: activeBodyId, query: recallQuery, topK: 8 }));
              }}
            >
              <input
                className="plm-input"
                placeholder={`搜索「${status?.agentName || '当前记忆 AI'}」记得的内容…`}
                value={recallQuery}
                onChange={(e) => setRecallQuery(e.target.value)}
              />
              <button className="plm-btn plm-btn-primary" type="submit">搜索</button>
            </form>

            <div className="plm-card" style={{ flex: 1, overflowY: 'auto', padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {!recallRes && <div style={{ color: 'var(--plm-fg-3)', textAlign: 'center', padding: 40 }}>输入关键词或问题，立刻检索 TA 记得的片段。</div>}
              {recallRes && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 12, borderBottom: '1px solid var(--plm-border)', fontSize: 12, color: 'var(--plm-fg-2)', fontVariantNumeric: 'tabular-nums' }}>
                    <span>找到 <strong>{recallRes.results?.length || 0}</strong> 条相关记忆</span>
                    <span style={{ fontFamily: 'var(--plm-mono)', color: 'var(--plm-fg-3)' }}>{recallRes.debug?.elapsedMs} ms</span>
                  </div>
                  <div className="plm-rule-list">
                    {(recallRes.results || []).map((r, idx) => (
                      <div key={idx} className="plm-rule-item">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <span style={{ fontFamily: 'var(--plm-mono)', fontSize: 11.5, color: 'var(--plm-fg-3)' }}>
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <strong style={{ fontFamily: 'var(--plm-mono)', fontSize: 12.8 }}>
                              {r.path}
                            </strong>
                            <span style={{ fontSize: 11.5, color: 'var(--plm-fg-3)', fontFamily: 'var(--plm-mono)' }}>
                              L{r.lineStart}–{r.lineEnd}
                            </span>
                            <span style={{ fontSize: 11.5, color: 'var(--plm-fg-3)' }}>
                              {[r.ftsRank && '关键词', r.vecRank && '语义', r.pprRank && '关联'].filter(Boolean).join(' · ')}
                            </span>
                          </div>
                          <button className="plm-btn" style={{ padding: '3px 9px' }} onClick={() => openFile(r.path, true)}>查看原文</button>
                        </div>
                        <div style={{ fontSize: 13, lineHeight: 1.65, color: 'var(--plm-fg-2)', whiteSpace: 'pre-wrap', paddingLeft: 24 }}>
                          {r.snippet}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
        </>
      )}

      {/* 三阶段选择性导入向导 */}
      {modal === 'import' && (
        <ImportWizardModal
          initialBodyId={activeBodyId}
          onClose={() => setModal('')}
          onCompleted={() => loadAll(activeBodyId)}
        />
      )}

      {/* 弹窗：整理记忆（根因松绑 / 格式检查 / 整理历史） / 管理 AI */}
      {(modal === 'organize' || modal === 'bodies') && (
        <div className="plm-modal-backdrop" onClick={() => setModal('')}>
          <div className={`plm-modal ${modal === 'organize' ? 'plm-modal-wide' : ''}`} onClick={(e) => e.stopPropagation()}>
            <div className="plm-modal-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <strong style={{ fontSize: 15 }}>
                  {modal === 'organize' ? '整理记忆' : '管理记忆 AI'}
                </strong>
                {modal === 'organize' && (
                  <div className="plm-seg">
                    {[
                      ['audit', `根因与人设松绑${feedbackList.length > 0 ? ` (${feedbackList.length})` : ''}`],
                      ['lint', '格式检查'],
                      ['history', '整理历史'],
                    ].map(([k, lbl]) => (
                      <button key={k} className={`plm-seg-btn ${organizeTab === k ? 'active' : ''}`} onClick={() => setOrganizeTab(k)}>
                        {lbl}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button className="plm-btn plm-btn-ghost" onClick={() => setModal('')}>关闭</button>
            </div>
            <div className="plm-modal-body">
              {modal === 'organize' && organizeTab === 'audit' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ fontSize: 12.5, color: 'var(--plm-fg-2)', lineHeight: 1.6, background: 'var(--plm-subtle)', padding: '10px 12px', borderRadius: 9 }}>
                    由<strong>无记忆的客观工作 AI</strong>来检查当前人设与记忆：不只是记下“你不喜欢什么”，而是反向找出<strong>为什么 TA 会那样说话</strong>，删除过时或冲突的死板规则，为人设松绑。
                  </div>

                  {feedbackList.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>待处理的风格反馈线索（{feedbackList.length}）</div>
                      {feedbackList.map((fb) => (
                        <div key={fb.id} style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid var(--plm-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                          <div style={{ fontSize: 12.5 }}>
                            <div>{fb.issue}</div>
                            {fb.context && <div style={{ fontSize: 11.5, color: 'var(--plm-fg-3)', marginTop: 2 }}>语境：{fb.context}</div>}
                          </div>
                          <button
                            className="plm-btn plm-btn-ghost"
                            style={{ padding: '2px 7px', fontSize: 11.5 }}
                            onClick={async () => {
                              await palimpsestRpc('curator:deleteFeedback', { bodyId: activeBodyId, id: fb.id });
                              loadAll(activeBodyId);
                            }}
                          >
                            移除
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <span style={{ fontSize: 12.5, fontWeight: 500 }}>觉得 TA 最近哪里说话别扭或不舒服？（可选，留空也会主动排查僵硬规则）</span>
                      <textarea
                        className="plm-textarea"
                        rows={2}
                        placeholder="例如：最近聊日常时太爱给建议和说教了，或者语气太端着不够自然…"
                        value={auditNote}
                        onChange={(e) => setAuditNote(e.target.value)}
                      />
                    </label>

                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.2, color: 'var(--plm-fg-2)' }}>
                        <span>工作模型：</span>
                        <select
                          className="plm-select"
                          style={{ width: 'auto', padding: '5px 9px' }}
                          value={auditModelKey}
                          onChange={(e) => setAuditModelKey(e.target.value)}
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

                      <button
                        className="plm-btn plm-btn-primary"
                        style={{ marginLeft: 'auto' }}
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          setError('');
                          try {
                            let modelOverride = null;
                            if (auditModelKey !== '__default__') {
                              const [provider, model] = auditModelKey.split('::');
                              if (provider && model) modelOverride = { provider, model };
                            }
                            const rep = await palimpsestRpc('curator:runAudit', {
                              bodyId: activeBodyId,
                              userNote: auditNote,
                              dshSessionIds: [...auditSessionIds],
                              modelOverride,
                            });
                            setAuditNote('');
                            setAuditSessionIds(new Set());
                            setNotice(`根因整理完成：${rep.summary}`);
                            await loadAll(activeBodyId);
                          } catch (err) {
                            setError(err.message);
                          } finally {
                            setBusy(false);
                          }
                        }}
                      >
                        {busy ? '正在分析根因并松绑人设…' : '用无记忆 AI 分析根因并优化'}
                      </button>
                    </div>

                    {dshSessions.length > 0 && (
                      <details style={{ fontSize: 12, color: 'var(--plm-fg-2)' }}>
                        <summary style={{ cursor: 'pointer' }}>
                          附加最近觉得别扭的对话片段供对照分析（已选 {auditSessionIds.size} 条，最多 3 条）
                        </summary>
                        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 150, overflowY: 'auto' }}>
                          {dshSessions.map((s) => {
                            const checked = auditSessionIds.has(s.id);
                            return (
                              <label key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 6px', cursor: 'pointer' }}>
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  disabled={!checked && auditSessionIds.size >= 3}
                                  onChange={() => {
                                    setAuditSessionIds((prev) => {
                                      const next = new Set(prev);
                                      if (next.has(s.id)) next.delete(s.id);
                                      else if (next.size < 3) next.add(s.id);
                                      return next;
                                    });
                                  }}
                                />
                                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.title}</span>
                              </label>
                            );
                          })}
                        </div>
                      </details>
                    )}
                  </div>

                  {auditReports.length > 0 && (
                    <div style={{ borderTop: '1px solid var(--plm-border)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>最近根因诊断报告</div>
                      {auditReports.slice(0, 6).map((rep) => (
                        <div key={rep.id} className="plm-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                            <strong>{rep.summary}</strong>
                            <span style={{ fontSize: 11, color: 'var(--plm-fg-3)', whiteSpace: 'nowrap' }}>
                              {rep.createdAt?.slice(0, 10)}
                            </span>
                          </div>
                          {(rep.rootCauses || []).length > 0 && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                              <div style={{ fontSize: 11.5, color: 'var(--plm-fg-3)' }}>找到的根因：</div>
                              {rep.rootCauses.map((rc, i) => (
                                <div key={i} style={{ fontSize: 12.2, padding: '6px 9px', borderRadius: 7, background: 'var(--plm-subtle)' }}>
                                  <span style={{ fontFamily: 'var(--plm-mono)', fontSize: 11, color: 'var(--plm-fg-2)' }}>[{rc.file}]</span>{' '}
                                  {rc.quote && <span>「{rc.quote}」— </span>}
                                  <span>{rc.reason}</span>
                                </div>
                              ))}
                            </div>
                          )}
                          {(rep.changes || []).length > 0 && (
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                              {rep.changes.map((ch, i) => (
                                <span key={i} className="plm-tag">
                                  {ch.type === 'remove' ? '删除' : ch.type === 'soften' ? '软化' : '重组'} · {ch.file}：{ch.explanation}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {modal === 'organize' && organizeTab === 'lint' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {lintReport ? (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong>健康评分：{lintReport.score} / 100</strong>
                        {lintReport.issues.some((i) => i.fixable) && (
                          <button
                            className="plm-btn plm-btn-primary"
                            onClick={async () => {
                              const res = await palimpsestRpc('memory:autoFixLint', { bodyId: activeBodyId });
                              setLintReport(res.after);
                              loadAll(activeBodyId);
                            }}
                          >
                            一键自动修复
                          </button>
                        )}
                      </div>
                      {lintReport.issues.length === 0 ? (
                        <div style={{ color: 'var(--plm-success)' }}>全部记忆文件格式良好，无需修复。</div>
                      ) : (
                        lintReport.issues.map((iss) => (
                          <div key={iss.id} style={{ padding: '8px 10px', borderRadius: 8, background: 'var(--plm-subtle)', fontSize: 12.5 }}>
                            {iss.message}
                          </div>
                        ))
                      )}
                    </>
                  ) : (
                    <div style={{ color: 'var(--plm-fg-3)' }}>正在检查记忆格式…</div>
                  )}
                </div>
              )}

              {modal === 'organize' && organizeTab === 'history' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span style={{ color: 'var(--plm-fg-2)', fontSize: 12.5 }}>
                      离线快速规范整理（不消耗模型额度），改动均保存在版本历史中可随时恢复
                    </span>
                    <button
                      className="plm-btn"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        try {
                          await palimpsestRpc('dream:run', { bodyId: activeBodyId, forceLintOnly: true, mergePolicy: 'auto' });
                          await loadAll(activeBodyId);
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      {busy ? '整理中…' : '运行一次格式整理'}
                    </button>
                  </div>
                  {dreams.length === 0 && <div style={{ color: 'var(--plm-fg-3)', padding: 16 }}>暂无整理记录。</div>}
                  {dreams.map((d) => (
                    <div key={d.id} className="plm-card" style={{ padding: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>
                          <strong>{d.summary || d.id}</strong>{' '}
                          <span className="plm-tag">
                            {d.status === 'merged' ? '已整理' : d.status === 'pending_review' ? '待确认' : d.status === 'no_changes' ? '无需变更' : d.status}
                          </span>
                        </span>
                        {d.status === 'pending_review' && (
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="plm-btn plm-btn-danger" onClick={async () => { await palimpsestRpc('dream:reject', { bodyId: activeBodyId, runId: d.id }); loadAll(activeBodyId); }}>放弃</button>
                            <button className="plm-btn plm-btn-primary" onClick={async () => { await palimpsestRpc('dream:approve', { bodyId: activeBodyId, runId: d.id }); loadAll(activeBodyId); }}>应用更改</button>
                          </div>
                        )}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--plm-fg-3)', marginTop: 4 }}>
                        更新 {d.files?.length || 0} 篇记忆
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {modal === 'bodies' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {/* 两次确认删除面板（Step 1: 选删除范围 -> Step 2: 手动输入名称最终确认） */}
                  {deleteTarget && deleteStep > 0 && (
                    <div className="plm-danger-box" style={{ marginBottom: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div className="plm-ed-kicker" style={{ color: 'var(--plm-danger)' }}>
                            {deleteStep === 1 ? 'CONFIRM 1 / 2' : 'FINAL CONFIRM 2 / 2'}
                          </div>
                          <strong style={{ fontSize: 15, color: 'var(--plm-danger)' }}>
                            {deleteStep === 1
                              ? `准备删除记忆 AI「${deleteTarget.name}」`
                              : `最终确认：即将删除「${deleteTarget.name}」`}
                          </strong>
                        </div>
                        <button className="plm-btn" onClick={resetDeleteFlow}>取消</button>
                      </div>

                      {deleteStep === 1 ? (
                        <>
                          <div style={{ fontSize: 12.8, color: 'var(--plm-fg)', lineHeight: 1.6 }}>
                            目录：<code style={{ fontFamily: 'var(--plm-mono)', fontSize: 11.8 }}>{deleteTarget.memoryDir}</code>
                          </div>
                          {!deleteTarget.mounted ? (
                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12.8, cursor: 'pointer' }}>
                              <input
                                type="checkbox"
                                checked={deleteFilesFlag}
                                onChange={(e) => setDeleteFilesFlag(e.target.checked)}
                              />
                              <span>同时永久删除磁盘上的记忆文件与历史（不可恢复）</span>
                            </label>
                          ) : (
                            <div style={{ fontSize: 12, color: 'var(--plm-fg-2)' }}>
                              这是外部导入的本地目录，出于安全保护仅从列表移除，不会删除你磁盘上的原始文件夹。
                            </div>
                          )}
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                            <button className="plm-btn" onClick={resetDeleteFlow}>先不删</button>
                            <button className="plm-btn plm-btn-danger" onClick={() => setDeleteStep(2)}>
                              下一步：输入名称确认 →
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <div style={{ fontSize: 12.8, color: 'var(--plm-fg)', lineHeight: 1.6 }}>
                            请输入完整的记忆 AI 名称 <strong>{deleteTarget.name}</strong> 以完成二次确认
                            {deleteFilesFlag ? '（将同时删除磁盘记忆文件）' : '（仅从列表移除，保留本地文件）'}：
                          </div>
                          <input
                            className="plm-input"
                            placeholder={`请输入：${deleteTarget.name}`}
                            value={deleteConfirmInput}
                            onChange={(e) => setDeleteConfirmInput(e.target.value)}
                            autoFocus
                          />
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                            <button className="plm-btn" onClick={() => setDeleteStep(1)}>← 返回上一步</button>
                            <button
                              className="plm-btn plm-btn-danger"
                              disabled={busy || deleteConfirmInput.trim() !== deleteTarget.name}
                              onClick={async () => {
                                setBusy(true);
                                try {
                                  const res = await palimpsestRpc('bodies:delete', {
                                    bodyId: deleteTarget.id,
                                    deleteFiles: deleteFilesFlag,
                                  });
                                  const removedName = deleteTarget.name;
                                  resetDeleteFlow();
                                  await refreshBodies();
                                  const nextId = deleteTarget.id === activeBodyId ? (res.defaultBodyId || '') : activeBodyId;
                                  setActiveBodyId(nextId);
                                  setActiveCenterBodyId(nextId);
                                  setNotice(`已删除记忆 AI「${removedName}」${res.filesDeleted ? '（已清理磁盘文件）' : '（已保留本地文件）'}`);
                                  await loadAll(nextId);
                                } catch (err) {
                                  setError(err.message);
                                } finally {
                                  setBusy(false);
                                }
                              }}
                            >
                              {busy ? '删除中…' : '永久确认删除'}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  <div className="plm-ed-grid">
                    <div>
                      <div className="plm-ed-anchor-num">01 / PROFILES</div>
                      <div className="plm-ed-anchor-title">已有记忆 AI</div>
                      <div className="plm-ed-anchor-desc">
                        每个记忆 AI 拥有独立的记忆库。新建对话默认使用标记「默认」的 AI。
                      </div>
                    </div>
                    <div className="plm-rule-list">
                      {bodies.length === 0 ? (
                        <div style={{ color: 'var(--plm-fg-3)', padding: '12px 0' }}>暂无记忆 AI，请在下方新建或导入。</div>
                      ) : (
                        bodies.map((b) => {
                          const isEditing = editingBodyId === b.id;
                          return (
                            <div key={b.id} className="plm-rule-item">
                              {isEditing ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                  <div style={{ display: 'flex', gap: 8 }}>
                                    <input
                                      className="plm-input"
                                      placeholder="自定义名称（如：梓清、工作搭档）"
                                      value={editBodyName}
                                      onChange={(e) => setEditBodyName(e.target.value)}
                                      autoFocus
                                    />
                                    <input
                                      className="plm-input"
                                      placeholder="一句话介绍（可选）"
                                      value={editBodyTagline}
                                      onChange={(e) => setEditBodyTagline(e.target.value)}
                                    />
                                  </div>
                                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                                    <button className="plm-btn" onClick={() => setEditingBodyId('')}>取消</button>
                                    <button
                                      className="plm-btn plm-btn-primary"
                                      disabled={busy || !editBodyName.trim()}
                                      onClick={async () => {
                                        setBusy(true);
                                        try {
                                          await palimpsestRpc('bodies:update', {
                                            bodyId: b.id,
                                            name: editBodyName.trim(),
                                            tagline: editBodyTagline.trim(),
                                          });
                                          setEditingBodyId('');
                                          await refreshBodies();
                                          await loadAll(activeBodyId);
                                        } finally {
                                          setBusy(false);
                                        }
                                      }}
                                    >
                                      保存名称
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                                  <div style={{ minWidth: 0 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: 14 }}>
                                      <span className="plm-dsh-dot" style={{ background: b.color || '#2563eb' }} />
                                      <span>{b.name}</span>
                                      {b.isDefault && <span className="plm-tag plm-tag-ok">默认</span>}
                                      {b.mounted && <span className="plm-tag">本地导入</span>}
                                    </div>
                                    {b.tagline && (
                                      <div style={{ fontSize: 12.2, color: 'var(--plm-fg-2)', marginTop: 2 }}>{b.tagline}</div>
                                    )}
                                    <div style={{ fontSize: 11, color: 'var(--plm-fg-3)', fontFamily: 'var(--plm-mono)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                      {b.memoryDir}
                                    </div>
                                  </div>
                                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                                    <button
                                      className="plm-btn"
                                      onClick={() => {
                                        setEditingBodyId(b.id);
                                        setEditBodyName(b.name || '');
                                        setEditBodyTagline(b.tagline || '');
                                      }}
                                    >
                                      改名
                                    </button>
                                    {!b.isDefault && (
                                      <button
                                        className="plm-btn"
                                        disabled={busy}
                                        onClick={async () => {
                                          setBusy(true);
                                          try {
                                            await palimpsestRpc('bodies:update', { bodyId: b.id, setAsDefault: true });
                                            await refreshBodies();
                                            await loadAll(activeBodyId);
                                          } finally {
                                            setBusy(false);
                                          }
                                        }}
                                      >
                                        设为默认
                                      </button>
                                    )}
                                    <button
                                      className="plm-btn"
                                      onClick={() => {
                                        setActiveBodyId(b.id);
                                        setActiveCenterBodyId(b.id);
                                        setModal('');
                                      }}
                                    >
                                      切换
                                    </button>
                                    <button
                                      className="plm-btn plm-btn-danger"
                                      disabled={busy}
                                      onClick={() => {
                                        setDeleteTarget(b);
                                        setDeleteStep(1);
                                        setDeleteFilesFlag(false);
                                        setDeleteConfirmInput('');
                                      }}
                                    >
                                      删除
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  <div className="plm-ed-grid">
                    <div>
                      <div className="plm-ed-anchor-num">02 / CREATE</div>
                      <div className="plm-ed-anchor-title">新建记忆 AI</div>
                      <div className="plm-ed-anchor-desc">
                        从零创建一个独立人格与专属记忆库。
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <input className="plm-input" placeholder="给 TA 起个名字（如：梓清、工作搭档）" value={newBodyName} onChange={(e) => setNewBodyName(e.target.value)} />
                        <input className="plm-input" placeholder="一句话介绍（可选）" value={newBodyTagline} onChange={(e) => setNewBodyTagline(e.target.value)} />
                      </div>
                      <textarea
                        className="plm-textarea"
                        rows={3}
                        placeholder="性格与沟通风格说明（可选）"
                        value={newBodyPersona}
                        onChange={(e) => setNewBodyPersona(e.target.value)}
                      />
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                          className="plm-btn plm-btn-primary"
                          disabled={busy || !newBodyName.trim()}
                          onClick={async () => {
                            setBusy(true);
                            try {
                              const created = await palimpsestRpc('bodies:create', {
                                name: newBodyName.trim(),
                                tagline: newBodyTagline.trim(),
                                personaPrompt: newBodyPersona.trim(),
                              });
                              setNewBodyName('');
                              setNewBodyTagline('');
                              setNewBodyPersona('');
                              await refreshBodies();
                              setActiveBodyId(created.bodyId);
                              setActiveCenterBodyId(created.bodyId);
                              setModal('');
                            } catch (err) {
                              setError(err.message);
                            } finally {
                              setBusy(false);
                            }
                          }}
                        >
                          {busy ? '创建中…' : '创建'}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="plm-ed-grid">
                    <div>
                      <div className="plm-ed-anchor-num">03 / MOUNT</div>
                      <div className="plm-ed-anchor-title">导入本地记忆库</div>
                      <div className="plm-ed-anchor-desc">
                        直接接入本地已有的记忆文件夹，保留原有全部历史记录。
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <input className="plm-input" placeholder="本地路径，如 ~/Desktop/my-memory" value={mountPath} onChange={(e) => setMountPath(e.target.value)} />
                        <input className="plm-input" style={{ width: 170, flexShrink: 0 }} placeholder="自定义名字（可选）" value={mountName} onChange={(e) => setMountName(e.target.value)} />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                          className="plm-btn"
                          disabled={busy || !mountPath.trim()}
                          onClick={async () => {
                            setBusy(true);
                            try {
                              const mounted = await palimpsestRpc('bodies:mount', {
                                path: mountPath.trim(),
                                name: mountName.trim(),
                              });
                              setMountPath('');
                              setMountName('');
                              await refreshBodies();
                              setActiveBodyId(mounted.bodyId);
                              setActiveCenterBodyId(mounted.bodyId);
                              setModal('');
                            } catch (err) {
                              setError(err.message);
                            } finally {
                              setBusy(false);
                            }
                          }}
                        >
                          {busy ? '导入中…' : '导入目录'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
