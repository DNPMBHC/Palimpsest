import React, { useMemo, useRef, useState } from 'react';
import { Plus, Minus, Maximize2 } from 'lucide-react';

const GROUP_ORDER = ['ASSETS', 'HUMAN', 'MEMORY', 'PERSONA', 'SYSTEM', 'CORE', 'REFERENCE', 'PROJECTS', 'ARCHIVE', 'SKILLS'];

function nodeRadius(chars = 0) {
  const c = Math.max(0, Number(chars) || 0);
  if (c >= 10000) return 15;
  if (c >= 5000) return 12.5;
  if (c >= 1500) return 10.5;
  return 8.5;
}

function nodeColor(tier) {
  if (tier === 'core') return 'var(--core-node)';
  if (tier === 'skill') return 'var(--skill-node)';
  return 'var(--ext-node)';
}

/**
 * 确定性分组布局：模拟云端图谱的点阵 + 大写分组框 + 自适应 Bounding Box
 */
function computeLayout(nodes = []) {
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

  // 预设常见分组在画布上的经典空间落位（视觉参考云端图谱结构）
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

  const positionedNodes = new Map();
  const boxes = [];
  let extraIdx = 0;

  for (const gName of groupNames) {
    const list = groupsMap.get(gName);
    const anchor =
      anchors[gName] || {
        cx: 580 + (extraIdx % 2) * 190,
        cy: 160 + Math.floor(extraIdx++ / 2) * 210,
      };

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
      positionedNodes.set(n.id, { ...n, x, y, r });
      minX = Math.min(minX, x - r - 28);
      maxX = Math.max(maxX, x + r + 28);
      minY = Math.min(minY, y - r - 24);
      maxY = Math.max(maxY, y + r + 32);
    });

    boxes.push({
      name: gName,
      x: minX,
      y: minY,
      w: Math.max(96, maxX - minX),
      h: Math.max(82, maxY - minY),
    });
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
  const pad = 52;
  return {
    nodeMap: positionedNodes,
    boxes,
    bounds: {
      x: vbMinX - pad,
      y: vbMinY - pad,
      w: Math.max(360, vbMaxX - vbMinX + pad * 2),
      h: Math.max(320, vbMaxY - vbMinY + pad * 2),
    },
  };
}

export default function MemoryGraph({ graph, selectedPath, onSelectNode }) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoveredId, setHoveredId] = useState(null);
  const dragRef = useRef(null);

  const layout = useMemo(() => computeLayout(graph?.nodes || []), [graph]);
  const edges = graph?.edges || [];

  const connectedSet = useMemo(() => {
    // 仅在鼠标悬停节点时淡化非关联节点，默认状态全图饱满展示
    if (!hoveredId) return null;
    const s = new Set([hoveredId]);
    for (const e of edges) {
      if (e.source === hoveredId) s.add(e.target);
      if (e.target === hoveredId) s.add(e.source);
    }
    return s;
  }, [hoveredId, edges]);

  const hoveredNode = hoveredId ? layout.nodeMap.get(hoveredId) : null;

  const viewBox = useMemo(() => {
    const b = layout.bounds;
    const vw = b.w / zoom;
    const vh = b.h / zoom;
    const cx = b.x + b.w / 2 - pan.x;
    const cy = b.y + b.h / 2 - pan.y;
    return `${cx - vw / 2} ${cy - vh / 2} ${vw} ${vh}`;
  }, [layout.bounds, zoom, pan]);

  const onPointerDown = (e) => {
    if (e.target.closest('g[data-node]')) return;
    dragRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };
  const onPointerMove = (e) => {
    if (!dragRef.current) return;
    const dx = (e.clientX - dragRef.current.x) / zoom;
    const dy = (e.clientY - dragRef.current.y) / zoom;
    setPan({ x: dragRef.current.panX + dx, y: dragRef.current.panY + dy });
  };
  const onPointerUp = () => {
    dragRef.current = null;
  };
  const onWheel = (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    setZoom((z) => Math.max(0.45, Math.min(2.8, Number((z * factor).toFixed(3)))));
  };

  return (
    <div className="graph-canvas-wrap">
      <svg
        className="graph-svg"
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        onWheel={onWheel}
      >
        {/* 分组矩形框 + 大写分组标题 */}
        {layout.boxes.map((b) => (
          <g key={b.name}>
            <text
              x={b.x + 2}
              y={b.y - 8}
              fill="var(--text-muted)"
              fontSize="11"
              fontWeight="600"
              letterSpacing="0.08em"
            >
              {b.name}
            </text>
            <rect
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              rx="4"
              fill="rgba(255,255,255,0.012)"
              stroke="var(--border)"
              strokeWidth="1"
            />
          </g>
        ))}

        {/* 引用关系连线 */}
        {edges.map((e, i) => {
          const s = layout.nodeMap.get(e.source);
          const t = layout.nodeMap.get(e.target);
          if (!s || !t) return null;
          const highlighted = hoveredId && (e.source === hoveredId || e.target === hoveredId);
          const dimmed = hoveredId && !highlighted;
          return (
            <line
              key={`${e.source}-${e.target}-${i}`}
              x1={s.x}
              y1={s.y}
              x2={t.x}
              y2={t.y}
              stroke={highlighted ? 'var(--accent)' : 'var(--border-strong)'}
              strokeWidth={highlighted ? 1.8 : 1.0}
              strokeOpacity={dimmed ? 0.14 : highlighted ? 0.95 : 0.55}
              strokeDasharray={e.kind === 'index' ? '3 3' : undefined}
            />
          );
        })}

        {/* 记忆文件节点 */}
        {[...layout.nodeMap.values()].map((n) => {
          const active = n.id === selectedPath;
          const dimmed = connectedSet && !connectedSet.has(n.id);
          const shortLabel = n.label.length > 14 ? `${n.label.slice(0, 12)}…` : n.label;
          return (
            <g
              key={n.id}
              data-node={n.id}
              transform={`translate(${n.x}, ${n.y})`}
              style={{ cursor: 'pointer', opacity: dimmed ? 0.25 : 1, transition: 'opacity 0.15s' }}
              onMouseEnter={() => setHoveredId(n.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => onSelectNode?.(n)}
            >
              {active && (
                <circle r={n.r + 5} fill="none" stroke="var(--accent)" strokeWidth="2" strokeOpacity="0.85" />
              )}
              <circle
                r={n.r}
                fill={nodeColor(n.tier)}
                stroke={active ? '#ffffff' : 'rgba(255,255,255,0.28)'}
                strokeWidth={active ? 2 : 1.2}
              />
              <text
                y={n.r + 13}
                textAnchor="middle"
                fill="var(--text-secondary)"
                fontSize="9.8"
                fontFamily="var(--font-mono)"
              >
                {shortLabel}
              </text>
            </g>
          );
        })}
      </svg>

      {/* 悬停节点信息卡片 */}
      {hoveredNode && (
        <div className="graph-tooltip">
          <div style={{ fontWeight: 620, fontFamily: 'var(--font-mono)', fontSize: 12 }}>{hoveredNode.path}</div>
          {hoveredNode.description && (
            <div style={{ color: 'var(--text-secondary)', marginTop: 3 }}>{hoveredNode.description}</div>
          )}
          <div style={{ color: 'var(--text-muted)', marginTop: 4, fontSize: 11 }}>
            {hoveredNode.tier === 'core' ? '核心常驻' : hoveredNode.tier === 'skill' ? '技能记忆' : '外部按需'} ·{' '}
            {hoveredNode.chars.toLocaleString()} 字符 · 出链 {hoveredNode.outDegree} / 入链 {hoveredNode.inDegree}
          </div>
        </div>
      )}

      {/* 左下角三列图例（1:1 参考云端） */}
      <div className="graph-legend">
        <div className="graph-legend-col">
          <div className="graph-legend-title">节点</div>
          <div className="graph-legend-row">
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--core-node)' }} />
            <span>核心</span>
          </div>
          <div className="graph-legend-row">
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--ext-node)' }} />
            <span>外部</span>
          </div>
          <div className="graph-legend-row">
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--skill-node)' }} />
            <span>技能</span>
          </div>
        </div>
        <div className="graph-legend-col">
          <div className="graph-legend-title">文件长度</div>
          <div className="graph-legend-row">
            <span style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--ext-node)' }} />
            <span>10k</span>
          </div>
          <div className="graph-legend-row">
            <span style={{ width: 9, height: 9, borderRadius: '50%', background: 'var(--ext-node)' }} />
            <span>5k</span>
          </div>
          <div className="graph-legend-row">
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--ext-node)' }} />
            <span>0k</span>
          </div>
        </div>
        <div className="graph-legend-col">
          <div className="graph-legend-title">关系</div>
          <div className="graph-legend-row">
            <span style={{ width: 14, height: 1.5, background: 'var(--text-secondary)' }} />
            <span>引用</span>
          </div>
          <div className="graph-legend-row">
            <span style={{ width: 12, height: 9, border: '1px solid var(--border-strong)', borderRadius: 2 }} />
            <span>分组</span>
          </div>
        </div>
      </div>

      {/* 右下角垂直缩放栈 */}
      <div className="graph-zoom-stack">
        <button className="graph-zoom-btn" onClick={() => setZoom((z) => Math.min(2.8, +(z * 1.2).toFixed(2)))} title="放大">
          <Plus size={14} />
        </button>
        <button className="graph-zoom-btn" onClick={() => setZoom((z) => Math.max(0.45, +(z / 1.2).toFixed(2)))} title="缩小">
          <Minus size={14} />
        </button>
        <button
          className="graph-zoom-btn"
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
          title="复位视野"
        >
          <Maximize2 size={12} />
        </button>
      </div>
    </div>
  );
}
