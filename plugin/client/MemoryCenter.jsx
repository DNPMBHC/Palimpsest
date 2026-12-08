import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { palimpsestRpc } from './rpc.js';
import ImportWizardModal from './ImportWizardModal.jsx';
import MemorySpace3D from './MemorySpace3D.jsx';
import {
  getActiveCenterBodyId,
  refreshBodies,
  setActiveCenterBodyId,
  subscribePalimpsestStore,
} from './store.js';

const GROUP_ORDER = ['ASSETS', 'ARCHIVE', 'PROJECTS', 'REFERENCE', 'HUMAN', 'PERSONA', 'MEMORY', 'SYSTEM', 'CORE', 'SKILLS'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CORE_Z_LIFT = 48;

function nodeRadius(chars = 0) {
  const c = Math.max(0, Number(chars) || 0);
  if (c >= 10000) return 17.5;
  if (c >= 5000) return 13.5;
  if (c >= 2000) return 11;
  return 8.5;
}

function nodeGradId(tier) {
  if (tier === 'core') return 'url(#plm-grad-core)';
  if (tier === 'skill') return 'url(#plm-grad-skill)';
  return 'url(#plm-grad-ext)';
}

function nodeAccentColor(tier) {
  if (tier === 'core') return 'var(--plm-primary)';
  if (tier === 'skill') return 'var(--plm-node-skill)';
  return 'var(--plm-node-ext)';
}

function projectPoint(x, y, z, pivot, spatial) {
  if (!spatial) return { x, y };
  const dx = x - pivot.x;
  const dy = y - pivot.y;
  // 克制的等轴测偏转（-13° 旋转 + 0.74 纵深压缩），保留可读性同时拉开空间层次
  const rad = (-13 * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const rx = dx * cos - dy * sin;
  const ry = (dx * sin + dy * cos) * 0.74;
  return {
    x: pivot.x + rx,
    y: pivot.y + ry - z,
  };
}

function computeGraphLayout(nodes = [], fileMetaMap = new Map(), spatial = true) {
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
    ASSETS: { cx: 160, cy: 70 },
    ARCHIVE: { cx: 210, cy: 170 },
    PROJECTS: { cx: 115, cy: 365 },
    REFERENCE: { cx: 315, cy: 405 },
    HUMAN: { cx: 235, cy: 565 },
    MEMORY: { cx: 470, cy: 325 },
    PERSONA: { cx: 500, cy: 175 },
    SYSTEM: { cx: 390, cy: 230 },
    CORE: { cx: 340, cy: 130 },
    SKILLS: { cx: 520, cy: 485 },
  };

  const rawNodes = [];
  const rawBoxes = [];
  let extraIdx = 0;

  for (const gName of groupNames) {
    const list = groupsMap.get(gName);
    const anchor = anchors[gName] || { cx: 540 + (extraIdx % 2) * 165, cy: 170 + Math.floor(extraIdx++ / 2) * 190 };
    const count = list.length;
    const cols = count === 1 ? 1 : count <= 4 ? 2 : 3;
    const spacingX = count <= 2 ? 84 : 78;
    const spacingY = count <= 2 ? 74 : 70;
    const rows = Math.ceil(count / cols);
    const innerW = Math.max(1, cols - 1) * spacingX;
    const innerH = Math.max(1, rows - 1) * spacingY;

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    let isCoreGroup = true;

    list.forEach((n, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const jitterX = count > 2 && row % 2 === 1 ? 14 : 0;
      const x = anchor.cx - innerW / 2 + col * spacingX + jitterX;
      const y = anchor.cy - innerH / 2 + row * spacingY;
      const r = nodeRadius(n.chars);
      const fileMeta = fileMetaMap.get(n.path);
      if (n.tier !== 'core') isCoreGroup = false;

      rawNodes.push({
        ...n,
        rawX: x,
        rawY: y,
        z: n.tier === 'core' ? CORE_Z_LIFT : 0,
        r,
        limit: fileMeta?.limit || null,
        bodyChars: fileMeta?.bodyChars ?? n.chars,
        limitUsageRatio: fileMeta?.limitUsageRatio ?? 0,
        overLimit: Boolean(fileMeta?.overLimit),
      });
      minX = Math.min(minX, x - r - 30);
      maxX = Math.max(maxX, x + r + 30);
      minY = Math.min(minY, y - r - 26);
      maxY = Math.max(maxY, y + r + 34);
    });

    rawBoxes.push({
      name: gName,
      isCoreGroup,
      z: isCoreGroup ? CORE_Z_LIFT : 0,
      minX,
      maxX,
      minY,
      maxY,
    });
  }

  // 计算基准中心，用于立体投影旋转锚点
  let rawMinX = Infinity;
  let rawMaxX = -Infinity;
  let rawMinY = Infinity;
  let rawMaxY = -Infinity;
  for (const b of rawBoxes) {
    rawMinX = Math.min(rawMinX, b.minX);
    rawMaxX = Math.max(rawMaxX, b.maxX);
    rawMinY = Math.min(rawMinY, b.minY);
    rawMaxY = Math.max(rawMaxY, b.maxY);
  }
  const pivot = Number.isFinite(rawMinX)
    ? { x: (rawMinX + rawMaxX) / 2, y: (rawMinY + rawMaxY) / 2 }
    : { x: 300, y: 260 };

  const nodeMap = new Map();
  let vbMinX = Infinity;
  let vbMinY = Infinity;
  let vbMaxX = -Infinity;
  let vbMaxY = -Infinity;

  const includePt = (p, margin = 0) => {
    vbMinX = Math.min(vbMinX, p.x - margin);
    vbMaxX = Math.max(vbMaxX, p.x + margin);
    vbMinY = Math.min(vbMinY, p.y - margin);
    vbMaxY = Math.max(vbMaxY, p.y + margin);
  };

  const boxes = rawBoxes.map((b) => {
    const corners = [
      projectPoint(b.minX, b.minY, b.z, pivot, spatial),
      projectPoint(b.maxX, b.minY, b.z, pivot, spatial),
      projectPoint(b.maxX, b.maxY, b.z, pivot, spatial),
      projectPoint(b.minX, b.maxY, b.z, pivot, spatial),
    ];
    const groundCorners = [
      projectPoint(b.minX, b.minY, 0, pivot, spatial),
      projectPoint(b.maxX, b.minY, 0, pivot, spatial),
      projectPoint(b.maxX, b.maxY, 0, pivot, spatial),
      projectPoint(b.minX, b.maxY, 0, pivot, spatial),
    ];
    corners.forEach((c) => includePt(c, 16));
    groundCorners.forEach((c) => includePt(c, 12));
    return {
      ...b,
      corners,
      groundCorners,
      points: corners.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' '),
      groundPoints: groundCorners.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' '),
      labelPos: { x: corners[0].x + 2, y: corners[0].y - 9 },
    };
  });

  for (const n of rawNodes) {
    const pos = projectPoint(n.rawX, n.rawY, n.z, pivot, spatial);
    const ground = projectPoint(n.rawX, n.rawY, 0, pivot, spatial);
    includePt(pos, n.r + 24);
    includePt(ground, n.r + 12);
    nodeMap.set(n.id, {
      ...n,
      x: pos.x,
      y: pos.y,
      gx: ground.x,
      gy: ground.y,
    });
  }

  if (!Number.isFinite(vbMinX)) {
    vbMinX = 0;
    vbMinY = 0;
    vbMaxX = 560;
    vbMaxY = 440;
  }
  const pad = 54;
  return {
    nodeMap,
    boxes,
    bounds: {
      x: vbMinX - pad,
      y: vbMinY - pad,
      w: Math.max(400, vbMaxX - vbMinX + pad * 2),
      h: Math.max(340, vbMaxY - vbMinY + pad * 2),
    },
  };
}

function GraphCanvas({ graph, files = [], factsCount = 0, highlightedPaths = [], onOpenFile, onSwitchTo3D }) {
  const [viewMode, setViewMode] = useState('flat'); // flat (2D 平面蓝图) | spatial (2.5D)
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [hoveredId, setHoveredId] = useState(null);
  const dragRef = useRef(null);
  const wrapRef = useRef(null);

  const spatial = viewMode === 'spatial';

  const fileMetaMap = useMemo(() => {
    const m = new Map();
    for (const f of files) m.set(f.path, f);
    return m;
  }, [files]);

  const highlightSet = useMemo(() => new Set(highlightedPaths || []), [highlightedPaths]);
  const layout = useMemo(() => computeGraphLayout(graph?.nodes || [], fileMetaMap, spatial), [graph, fileMetaMap, spatial]);
  const edges = graph?.edges || [];

  const stats = useMemo(() => {
    const all = [...layout.nodeMap.values()];
    const coreNodes = all.filter((n) => n.tier === 'core');
    const extNodes = all.filter((n) => n.tier !== 'core');
    const touched = all.filter((n) => highlightSet.has(n.path)).length;
    return { core: coreNodes.length, ext: extNodes.length, edges: edges.length, touched };
  }, [layout.nodeMap, edges, highlightSet]);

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

  const externalBoxes = useMemo(() => layout.boxes.filter((b) => !b.isCoreGroup), [layout.boxes]);
  const coreBoxes = useMemo(() => layout.boxes.filter((b) => b.isCoreGroup), [layout.boxes]);
  const sortedNodes = useMemo(() => {
    // 底层外部节点先绘制，顶层悬浮核心节点后绘制（自然遮挡深度顺序）
    return [...layout.nodeMap.values()].sort((a, b) => (a.z - b.z) || (a.y - b.y));
  }, [layout.nodeMap]);

  const handleParallaxMove = (e) => {
    if (!spatial || dragRef.current || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTilt({
      rx: Number((-ny * 4.2).toFixed(2)),
      ry: Number((nx * 5.2).toFixed(2)),
    });
  };

  return (
    <div
      ref={wrapRef}
      className="plm-graph-wrap"
      onMouseMove={handleParallaxMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
    >
      {/* 左上角极简架构状态微条（全部为真实实时指标） */}
      <div className="plm-arch-hud">
        <span className="plm-arch-hud-dot" />
        <span className="plm-arch-hud-tag">{spatial ? '2.5D 叠书空间' : '2D 平面蓝图'}</span>
        <span>·</span>
        <span>核心 {stats.core}</span>
        <span>外部 {stats.ext}</span>
        <span>引用 {stats.edges}</span>
        <span>事实 {factsCount}</span>
        {stats.touched > 0 && (
          <>
            <span>·</span>
            <span style={{ color: 'var(--plm-primary)' }}>联动 {stats.touched}</span>
          </>
        )}
      </div>

      <div
        className="plm-graph-stage"
        style={{
          transform: spatial ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` : 'none',
        }}
      >
        <svg
          className="plm-graph-svg"
          viewBox={viewBox}
          preserveAspectRatio="xMidYMid meet"
          onPointerDown={(e) => {
            if (e.target.closest('g[data-node]')) return;
            dragRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
            setTilt({ rx: 0, ry: 0 });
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
          <defs>
            {/* 球体微高光材质：让节点在空间中呈现精密瓷质立体感 */}
            <radialGradient id="plm-grad-core" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="var(--plm-node-core-hi)" />
              <stop offset="100%" stopColor="var(--plm-primary)" />
            </radialGradient>
            <radialGradient id="plm-grad-ext" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="var(--plm-node-ext-hi)" />
              <stop offset="100%" stopColor="var(--plm-node-ext)" />
            </radialGradient>
            <radialGradient id="plm-grad-skill" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="var(--plm-node-skill-hi)" />
              <stop offset="100%" stopColor="var(--plm-node-skill)" />
            </radialGradient>
          </defs>

          {/* 1. 底层（Z = 0）外部知识平面分组地坪框 */}
          {externalBoxes.map((b) => (
            <g key={`ext-${b.name}`}>
              <polygon
                points={b.points}
                fill="var(--plm-group-tint)"
                stroke="var(--plm-group-stroke)"
                strokeWidth="1"
              />
              <text
                x={b.labelPos.x}
                y={b.labelPos.y}
                fill="var(--plm-fg-3)"
                fontSize="10.5"
                fontWeight="600"
                letterSpacing="0.08em"
              >
                {b.name}
              </text>
            </g>
          ))}

          {/* 2. 核心层在底层地面（Z = 0）的投影虚框（仅 2.5D 模式显示空间高度差） */}
          {spatial &&
            coreBoxes.map((b) => (
              <g key={`core-ground-${b.name}`} opacity="0.55">
                <polygon
                  points={b.groundPoints}
                  fill="none"
                  stroke="var(--plm-group-stroke)"
                  strokeWidth="0.9"
                  strokeDasharray="3 4"
                />
                {/* 四角极细垂直空间支撑线 */}
                {[0, 1, 2, 3].map((ci) => (
                  <line
                    key={ci}
                    x1={b.groundCorners[ci].x}
                    y1={b.groundCorners[ci].y}
                    x2={b.corners[ci].x}
                    y2={b.corners[ci].y}
                    stroke="var(--plm-core-plate-stroke)"
                    strokeWidth="0.7"
                    strokeDasharray="2 3"
                    opacity="0.45"
                  />
                ))}
              </g>
            ))}

          {/* 3. 核心层悬浮玻璃托板（Z = +48px） */}
          {coreBoxes.map((b) => (
            <g key={`core-plate-${b.name}`}>
              <polygon
                points={b.points}
                fill={spatial ? 'var(--plm-core-plate-fill)' : 'var(--plm-group-tint)'}
                stroke={spatial ? 'var(--plm-core-plate-stroke)' : 'var(--plm-group-stroke)'}
                strokeWidth="1"
              />
              <text
                x={b.labelPos.x}
                y={b.labelPos.y}
                fill={spatial ? 'var(--plm-primary)' : 'var(--plm-fg-3)'}
                fontSize="10.5"
                fontWeight="600"
                letterSpacing="0.08em"
                opacity={spatial ? 0.9 : 1}
              >
                {b.name}
              </text>
            </g>
          ))}

          {/* 4. 节点间连线（立体模式下为空间拱形飞线 + 悬停激活 HippoRAG 扩散流光） */}
          {edges.map((e, i) => {
            const s = layout.nodeMap.get(e.source);
            const t = layout.nodeMap.get(e.target);
            if (!s || !t) return null;
            const hl = hoveredId && (e.source === hoveredId || e.target === hoveredId);
            const dim = hoveredId && !hl;
            const crossLayer = s.z !== t.z;
            const mx = (s.x + t.x) / 2;
            const my = (s.y + t.y) / 2;
            const dist = Math.hypot(t.x - s.x, t.y - s.y);
            const arcLift = spatial ? Math.min(44, (crossLayer ? 26 : 12) + dist * 0.06) : 0;
            const d = spatial
              ? `M ${s.x.toFixed(1)} ${s.y.toFixed(1)} Q ${mx.toFixed(1)} ${(my - arcLift).toFixed(1)} ${t.x.toFixed(1)} ${t.y.toFixed(1)}`
              : `M ${s.x.toFixed(1)} ${s.y.toFixed(1)} L ${t.x.toFixed(1)} ${t.y.toFixed(1)}`;

            return (
              <g key={i}>
                <path
                  d={d}
                  fill="none"
                  stroke={hl ? 'var(--plm-primary)' : 'var(--plm-border-strong)'}
                  strokeWidth={hl ? 1.7 : 1}
                  strokeOpacity={dim ? 0.1 : hl ? 0.72 : 0.42}
                  strokeDasharray={e.kind === 'index' ? '3 3' : undefined}
                />
                {hl && (
                  <path
                    d={d}
                    fill="none"
                    stroke="var(--plm-primary)"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    className="plm-edge-pulse"
                  />
                )}
              </g>
            );
          })}

          {/* 5. 立体落地投影与垂直锚柱（仅 2.5D 模式） */}
          {spatial &&
            sortedNodes.map((n) => {
              const dim = connectedSet && !connectedSet.has(n.id);
              return (
                <g key={`shadow-${n.id}`} style={{ opacity: dim ? 0.14 : 1, transition: 'opacity 160ms ease' }}>
                  <ellipse
                    cx={n.gx}
                    cy={n.gy + (n.z === 0 ? n.r * 0.65 : 2)}
                    rx={n.r * (n.z > 0 ? 0.86 : 0.92)}
                    ry={n.r * 0.36}
                    fill="var(--plm-ground-shadow)"
                  />
                  {n.z > 0 && (
                    <line
                      x1={n.gx}
                      y1={n.gy}
                      x2={n.x}
                      y2={n.y + n.r}
                      stroke="var(--plm-primary)"
                      strokeWidth="0.9"
                      strokeDasharray="2 3"
                      opacity="0.38"
                    />
                  )}
                </g>
              );
            })}

          {/* 6. 记忆节点球体 + 容量弧环 + 演化联动雷达波纹 */}
          {sortedNodes.map((n) => {
            const isHovered = hoveredId === n.id;
            const isCommitHit = highlightSet.has(n.path);
            const dim = connectedSet && !connectedSet.has(n.id);
            const shortLabel = n.label.length > 14 ? `${n.label.slice(0, 12)}…` : n.label;

            // 核心节点真实容量弧环参数
            const hasCap = Boolean(n.limit && n.limit > 0);
            const capR = n.r + 4.5;
            const capCirc = 2 * Math.PI * capR;
            const capRatio = Math.max(0.03, Math.min(1, n.limitUsageRatio || 0));
            const capColor = n.overLimit
              ? 'var(--plm-danger)'
              : capRatio >= 0.85
                ? 'var(--plm-warning)'
                : 'var(--plm-primary)';

            return (
              <g
                key={n.id}
                data-node={n.id}
                transform={`translate(${n.x.toFixed(1)}, ${n.y.toFixed(1)})`}
                style={{ cursor: 'pointer', opacity: dim ? 0.18 : 1, transition: 'opacity 160ms ease' }}
                onMouseEnter={() => setHoveredId(n.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => n.isMarkdown && onOpenFile?.(n.path)}
              >
                <g className={spatial && n.tier === 'core' ? 'plm-core-bob' : undefined}>
                  {/* 右侧时间线联动脉冲波纹 */}
                  {isCommitHit && (
                    <circle
                      r={n.r + 2}
                      fill="none"
                      stroke="var(--plm-primary)"
                      strokeWidth="1.5"
                      className="plm-node-ping-ring"
                    />
                  )}

                  {/* 悬停或联动柔和光晕 */}
                  {(isHovered || isCommitHit) && (
                    <circle
                      r={n.r + (isHovered ? 7 : 5)}
                      fill={nodeAccentColor(n.tier)}
                      opacity={isHovered ? 0.18 : 0.11}
                    />
                  )}

                  {/* 核心记忆真实容量弧环（Capacity Gauge Ring） */}
                  {hasCap && (
                    <g transform="rotate(-90)">
                      <circle
                        r={capR}
                        fill="none"
                        stroke="var(--plm-group-stroke)"
                        strokeWidth="1.4"
                        opacity="0.55"
                      />
                      <circle
                        r={capR}
                        fill="none"
                        stroke={capColor}
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeDasharray={`${(capCirc * capRatio).toFixed(1)} ${capCirc.toFixed(1)}`}
                        opacity="0.88"
                      />
                    </g>
                  )}

                  {/* 精密立体球体节点 */}
                  <circle
                    r={n.r}
                    fill={nodeGradId(n.tier)}
                    stroke="var(--plm-node-ring)"
                    strokeWidth="1.4"
                  />

                  <text
                    y={n.r + (hasCap ? 17 : 14)}
                    textAnchor="middle"
                    fill={isHovered || isCommitHit ? 'var(--plm-fg)' : 'var(--plm-fg-2)'}
                    fontWeight={isHovered || isCommitHit ? '600' : '400'}
                    fontSize="10"
                    fontFamily="var(--plm-mono)"
                  >
                    {shortLabel}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {hovered && (
        <div className="plm-tooltip">
          <div style={{ fontWeight: 600, fontFamily: 'var(--plm-mono)', fontSize: 12 }}>{hovered.path}</div>
          {hovered.description && <div style={{ color: 'var(--plm-fg-2)', marginTop: 3 }}>{hovered.description}</div>}
          <div style={{ color: 'var(--plm-fg-3)', marginTop: 5, fontSize: 11, fontVariantNumeric: 'tabular-nums' }}>
            {hovered.tier === 'core' ? '核心常驻层 (Z+)' : hovered.tier === 'skill' ? '技能模块' : '外部知识层'}
            {' · '}
            {hovered.bodyChars ?? hovered.chars} 字
            {hovered.limit ? ` / ${hovered.limit} 上限 (${Math.round((hovered.limitUsageRatio || 0) * 100)}%)` : ''}
          </div>
        </div>
      )}

      {/* 参考图级三列图形化毛玻璃图例卡（带真实尺寸递减圆、连线与分组框图示） */}
      <div className="plm-legend-glass">
        <div className="plm-legend-col">
          <span className="plm-legend-head">节点</span>
          <span className="plm-legend-item">
            <svg width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="4.5" fill="var(--plm-primary)" /><circle cx="7" cy="7" r="6.3" fill="none" stroke="var(--plm-primary)" strokeWidth="1" opacity="0.55" /></svg>
            核心
          </span>
          <span className="plm-legend-item">
            <svg width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="4.5" fill="var(--plm-node-ext)" /></svg>
            外部
          </span>
          <span className="plm-legend-item">
            <svg width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="4.5" fill="var(--plm-node-skill)" /></svg>
            技能
          </span>
        </div>

        <div className="plm-legend-col">
          <span className="plm-legend-head">文件长度</span>
          <span className="plm-legend-item">
            <svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="var(--plm-node-ext)" opacity="0.85" /></svg>
            10k
          </span>
          <span className="plm-legend-item">
            <svg width="16" height="14" viewBox="0 0 16 14"><circle cx="8" cy="7" r="5" fill="var(--plm-node-ext)" opacity="0.85" /></svg>
            5k
          </span>
          <span className="plm-legend-item">
            <svg width="16" height="12" viewBox="0 0 16 12"><circle cx="8" cy="6" r="3.2" fill="var(--plm-node-ext)" opacity="0.85" /></svg>
            0k
          </span>
        </div>

        <div className="plm-legend-col">
          <span className="plm-legend-head">地图</span>
          <span className="plm-legend-item">
            <svg width="18" height="10" viewBox="0 0 18 10"><path d="M1 7 Q9 1 17 7" fill="none" stroke="var(--plm-fg-2)" strokeWidth="1.2" /></svg>
            引用
          </span>
          <span className="plm-legend-item">
            <svg width="18" height="10" viewBox="0 0 18 10"><line x1="1" y1="5" x2="17" y2="5" stroke="var(--plm-fg-3)" strokeWidth="1.2" strokeDasharray="3 2.5" /></svg>
            索引
          </span>
          <span className="plm-legend-item">
            <svg width="18" height="12" viewBox="0 0 18 12"><rect x="1.5" y="1.5" width="15" height="9" fill="none" stroke="var(--plm-group-stroke)" strokeWidth="1.2" /></svg>
            分组
          </span>
        </div>
      </div>

      {/* 右下角毛玻璃视角 & 缩放控制胶囊 */}
      <div className="plm-zoom-stack">
        {onSwitchTo3D && (
          <button
            type="button"
            className="plm-zoom-btn is-mode"
            onClick={() => onSwitchTo3D()}
            title="切换回 3D 星辰空间视图"
          >
            2D
          </button>
        )}
        <button className="plm-zoom-btn" onClick={() => setZoom((z) => Math.min(2.6, +(z * 1.2).toFixed(2)))} title="放大">+</button>
        <button className="plm-zoom-btn" onClick={() => setZoom((z) => Math.max(0.45, +(z / 1.2).toFixed(2)))} title="缩小">−</button>
        <button className="plm-zoom-btn" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); setTilt({ rx: 0, ry: 0 }); }} title="重置视野">⌖</button>
      </div>
    </div>
  );
}

function HistoryPanel({ bodyId, history, onRefresh, onOpenFile, onRollbackFile, onCommitFilesChange }) {
  const commits = history?.commits || [];
  const [selectedHash, setSelectedHash] = useState(commits[0]?.hash || '');
  const [diff, setDiff] = useState(null);
  const [expandedFiles, setExpandedFiles] = useState(() => new Set());
  const [rollingBack, setRollingBack] = useState('');
  const [copiedHash, setCopiedHash] = useState(false);

  useEffect(() => {
    if (commits.length > 0 && (!selectedHash || !commits.some((c) => c.hash === selectedHash))) {
      setSelectedHash(commits[0].hash);
    } else if (commits.length === 0) {
      setSelectedHash('');
      setDiff(null);
      onCommitFilesChange?.([]);
    }
  }, [commits, selectedHash]);

  useEffect(() => {
    if (!selectedHash) return;
    palimpsestRpc('memory:commitDiff', { bodyId, hash: selectedHash })
      .then((res) => {
        setDiff(res);
        setCopiedHash(false);
        const changedPaths = (res?.files || []).map((f) => f.path);
        onCommitFilesChange?.(changedPaths);
        // 默认只展开第 1 个变动文件，避免多个文件同时摊开显得杂乱
        const firstPath = changedPaths[0];
        setExpandedFiles(firstPath ? new Set([firstPath]) : new Set());
      })
      .catch(() => {
        setDiff(null);
        setExpandedFiles(new Set());
        onCommitFilesChange?.([]);
      });
  }, [bodyId, selectedHash]);

  const toggleFileExpand = (filePath) => {
    setExpandedFiles((prev) => {
      const next = new Set(prev);
      if (next.has(filePath)) next.delete(filePath);
      else next.add(filePath);
      return next;
    });
  };

  const copyHash = () => {
    const val = diff?.hash || diff?.shortHash;
    if (!val) return;
    try {
      navigator.clipboard?.writeText(val);
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 1600);
    } catch {
      // ignore
    }
  };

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
    <div className="plm-history-root">
      <div className="plm-heatmap-section">
        <div className="plm-stat-row">
          <div className="plm-stat-group">
            <span className="plm-stat-big">{history?.totalLast6Months ?? commits.length}</span>
            <span className="plm-stat-caption">近 6 个月记忆演化</span>
          </div>
          <button className="plm-btn plm-btn-sm" onClick={onRefresh}>刷新</button>
        </div>
        <div className="plm-heatmap-grid">
          {/* 左侧 Mon / Wed / Fri 星期坐标轴 */}
          <div className="plm-heatmap-days" aria-hidden="true">
            {['', 'Mon', '', 'Wed', '', 'Fri', ''].map((day, idx) => (
              <span key={idx} className="plm-heatmap-day-label">{day}</span>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 3 }}>
            {weeks.map((w, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <span style={{ height: 14, fontSize: 10, color: 'var(--plm-fg-3)', fontFamily: 'var(--plm-mono)', whiteSpace: 'nowrap' }}>{w.label}</span>
                {w.cells.map((c) => (
                  <div key={c.date} className={`plm-heatmap-cell l${c.level}`} title={`${c.date}：${c.count} 次演化`} />
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="plm-heatmap-foot">
          <span>活跃分布</span>
          <span className="plm-heatmap-scale">
            <span>少</span>
            <span className="plm-heatmap-cell" />
            <span className="plm-heatmap-cell l1" />
            <span className="plm-heatmap-cell l2" />
            <span className="plm-heatmap-cell l3" />
            <span className="plm-heatmap-cell l4" />
            <span>多</span>
          </span>
        </div>
      </div>

      <div className="plm-history-split">
        <div className="plm-commits">
          {commits.length === 0 ? (
            <div style={{ fontSize: 12.5, color: 'var(--plm-fg-3)', padding: '12px 4px' }}>暂无历史记录</div>
          ) : (
            commits.map((c) => (
              <button
                key={c.hash}
                className={`plm-commit-row ${selectedHash === c.hash ? 'active' : ''}`}
                onClick={() => setSelectedHash(c.hash)}
              >
                <div style={{ fontSize: 12.5, fontWeight: selectedHash === c.hash ? 600 : 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {c.message}
                </div>
                <div style={{ fontSize: 11, color: 'var(--plm-fg-3)' }}>{c.relativeTime}</div>
              </button>
            ))
          )}
        </div>

        <div className="plm-diff-pane">
          {diff ? (
            <>
              <div className="plm-diff-meta">
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13.5, lineHeight: 1.4 }}>{diff.message}</div>
                  <div style={{ fontSize: 11.8, color: 'var(--plm-fg-3)', marginTop: 2 }}>
                    {diff.author} · {diff.relativeTime} · {(diff.files || []).length} 个文件
                  </div>
                </div>
                <button
                  type="button"
                  className="plm-copy-hash-btn"
                  onClick={copyHash}
                  title="复制提交版本号"
                >
                  <span>{copiedHash ? '已复制' : diff.shortHash}</span>
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                    {copiedHash ? (
                      <path d="M3.5 8.5L6.5 11.5L12.5 4.5" />
                    ) : (
                      <>
                        <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
                        <path d="M10.5 5.5V3.5a1 1 0 00-1-1h-6a1 1 0 00-1 1v6a1 1 0 001 1h2" />
                      </>
                    )}
                  </svg>
                </button>
              </div>

              {(diff.files || []).map((f) => {
                const open = expandedFiles.has(f.path);
                return (
                  <div key={f.path} className="plm-diff-item">
                    <div className="plm-diff-item-head" onClick={() => toggleFileExpand(f.path)}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                        <span style={{ fontSize: 10, color: 'var(--plm-fg-3)', width: 10, flexShrink: 0 }}>
                          {open ? '▾' : '▸'}
                        </span>
                        <span className="plm-diff-path">{f.path}</span>
                      </div>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexShrink: 0, fontSize: 11.5, fontVariantNumeric: 'tabular-nums' }}>
                        {f.additions > 0 && <span style={{ color: 'var(--plm-success)' }}>+{f.additions}</span>}
                        {f.deletions > 0 && <span style={{ color: 'var(--plm-danger)' }}>−{f.deletions}</span>}
                        <button
                          type="button"
                          className="plm-btn plm-btn-sm"
                          style={{ padding: '2px 6px', fontSize: 11 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenFile?.(f.path);
                          }}
                        >
                          查看
                        </button>
                        {f.status !== 'deleted' && onRollbackFile && (
                          <button
                            type="button"
                            className="plm-btn plm-btn-sm"
                            style={{ padding: '2px 6px', fontSize: 11 }}
                            disabled={rollingBack === f.path}
                            onClick={async (e) => {
                              e.stopPropagation();
                              setRollingBack(f.path);
                              try {
                                await onRollbackFile(f.path, diff.hash);
                              } finally {
                                setRollingBack('');
                              }
                            }}
                          >
                            {rollingBack === f.path ? '恢复中…' : '恢复'}
                          </button>
                        )}
                      </div>
                    </div>

                    {open && (
                      <div className="plm-diff-body">
                        {f.lines.slice(0, 160).map((ln, idx) => (
                          <div key={idx} className={`plm-diff-line ${ln.type}`}>
                            {ln.type === 'hunk' ? (
                              <span>{ln.text}</span>
                            ) : (
                              <>
                                <span className="plm-ln">{ln.oldNum ?? ''}</span>
                                <span className="plm-ln">{ln.newNum ?? ''}</span>
                                <span style={{ width: 14, textAlign: 'center', flexShrink: 0 }}>
                                  {ln.type === 'add' ? '+' : ln.type === 'del' ? '−' : ' '}
                                </span>
                                <span style={{ flex: 1, minWidth: 0 }}>{ln.text}</span>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          ) : (
            <div style={{ fontSize: 12.5, color: 'var(--plm-fg-3)', padding: '20px 0' }}>
              选择左侧任意一条记录查看变动明细
            </div>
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

/**
 * 顶部大标题旁极简 Portal 下拉菜单：切换独立记忆 AI 或直达管理/新建
 */
function BodySwitcherPopover({ anchorEl, bodies, activeBodyId, onSelect, onOpenManage, onClose }) {
  const [pos, setPos] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!anchorEl) return;
    const rect = anchorEl.getBoundingClientRect();
    setPos({ top: rect.bottom + 8, left: Math.max(12, rect.left) });
  }, [anchorEl]);

  useEffect(() => {
    const onDown = (e) => {
      if (anchorEl && anchorEl.contains(e.target)) return;
      if (e.target.closest('.plm-dsh-popover')) return;
      onClose?.();
    };
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [anchorEl, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="plm-dsh-popover" style={{ top: pos.top, left: pos.left, width: 280 }}>
      <div className="plm-dsh-pop-section">切换记忆 AI（各自记忆完全独立）</div>
      <div className="plm-dsh-pop-list">
        {bodies.map((b) => {
          const active = b.id === activeBodyId;
          return (
            <button
              key={b.id}
              type="button"
              className={`plm-dsh-pop-item ${active ? 'active' : ''}`}
              onClick={() => {
                onSelect(b.id);
                onClose();
              }}
            >
              <span className="plm-dsh-dot" style={{ background: b.color || '#2563eb' }} />
              <span className="plm-dsh-pop-item-main">
                <span className="plm-dsh-pop-item-title">
                  <span>{b.name}</span>
                  {b.isDefault && <span className="plm-dsh-mini-badge">默认</span>}
                </span>
                {typeof b.filesCount === 'number' && (
                  <span className="plm-dsh-pop-item-desc">{b.filesCount} 篇记忆</span>
                )}
              </span>
              {active && <span className="plm-dsh-check">✓</span>}
            </button>
          );
        })}
      </div>
      <div className="plm-dsh-pop-divider" />
      <button
        type="button"
        className="plm-dsh-pop-footer-btn"
        onClick={() => {
          onClose();
          onOpenManage('create');
        }}
      >
        + 新建记忆 AI
      </button>
      <button
        type="button"
        className="plm-dsh-pop-footer-btn"
        onClick={() => {
          onClose();
          onOpenManage('list');
        }}
      >
        管理所有记忆 AI…
      </button>
    </div>,
    document.body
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

  // 页头记忆 AI 下拉切换器 & 3D 星辰空间 / 2D 蓝图切换 + 实时调用活动信号
  const switcherRef = useRef(null);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [spaceView, setSpaceView] = useState('3d'); // 3d | 2d
  const [activeCommitPaths, setActiveCommitPaths] = useState([]);
  const [recentActivity, setRecentActivity] = useState({ paths: [], kind: 'idle', at: 0 });

  // 文件编辑状态
  const [selectedPath, setSelectedPath] = useState('');
  const [content, setContent] = useState('');
  const [savedContent, setSavedContent] = useState('');
  const [fileFilter, setFileFilter] = useState('');
  const [fileView, setFileView] = useState('preview'); // preview | edit
  const [newFileName, setNewFileName] = useState('');
  const [creatingFile, setCreatingFile] = useState(false);

  // 搜索记忆状态
  const [recallQuery, setRecallQuery] = useState('');
  const [recallRes, setRecallRes] = useState(null);

  // 弹窗：import | organize | bodies
  const [modal, setModal] = useState('');
  const [bodiesTab, setBodiesTab] = useState('list'); // list | create | mount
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
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteStep, setDeleteStep] = useState(0); // 0 | 1 | 2
  const [deleteFilesFlag, setDeleteFilesFlag] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState('');

  const [newBodyName, setNewBodyName] = useState('');
  const [newBodyTagline, setNewBodyTagline] = useState('');
  const [newBodyPersona, setNewBodyPersona] = useState('');
  const [mountPath, setMountPath] = useState('');
  const [mountName, setMountName] = useState('');
  const [busy, setBusy] = useState(false);

  // 自动淡出 Toast
  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(''), 4200);
    return () => clearTimeout(t);
  }, [notice]);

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
    setActiveCommitPaths([]);
    setRecentActivity({ paths: [], kind: 'idle', at: 0 });
    loadAll(activeBodyId);
  }, [activeBodyId]);

  // 实时感知当前记忆 AI 最近被对话调用/检索/写入的记忆节点（驱动 3D 星辰空间克制动效）
  useEffect(() => {
    if (!activeBodyId || mode !== 'graph') return undefined;
    let alive = true;
    const pull = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      palimpsestRpc('memory:activity', { bodyId: activeBodyId })
        .then((act) => {
          if (alive && act) setRecentActivity(act);
        })
        .catch(() => {});
    };
    pull();
    const timer = setInterval(pull, 3500);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [activeBodyId, mode]);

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

  const openManageModal = (initialTab = 'list') => {
    resetDeleteFlow();
    setEditingBodyId('');
    setBodiesTab(initialTab);
    setModal('bodies');
  };

  const pendingDreams = dreams.filter((d) => d.status === 'pending_review');
  const currentBodyColor = status?.color || '#2563eb';
  const isEmpty = Boolean(status?.empty || (status && bodies.length === 0));

  return (
    <div className="plm-root">
      {isEmpty ? (
        <div className="plm-empty-hero">
          <h2>还没有记忆 AI</h2>
          <p>
            每个记忆 AI 拥有独立的记忆文件夹与演化历史。创建一个新的记忆 AI，或直接接入本地已有的记忆目录。
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="plm-btn plm-btn-primary" onClick={() => openManageModal('create')}>
              创建第一个记忆 AI
            </button>
            <button className="plm-btn plm-btn-subtle" onClick={() => openManageModal('mount')}>
              接入本地目录
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* 单层极简页头 + 无框下划线 Tab */}
          <header className="plm-page-header">
            <div className="plm-page-top">
              <div className="plm-identity">
                <div>
                  <button
                    ref={switcherRef}
                    type="button"
                    className="plm-body-switcher"
                    onClick={() => setSwitcherOpen((v) => !v)}
                    title="切换或管理记忆 AI"
                  >
                    <span className="plm-dsh-dot" style={{ width: 9, height: 9, background: currentBodyColor }} />
                    <h1 className="plm-page-title">{status?.agentName || '默认记忆助手'}</h1>
                    <svg
                      className="plm-switcher-caret"
                      width="14"
                      height="14"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4.5 6.5L8 10l3.5-3.5" />
                    </svg>
                  </button>
                </div>

                <div className="plm-page-meta">
                  <span>{status?.filesCount || 0} 篇记忆</span>
                  <span>·</span>
                  <span>{status?.factsStats?.active || 0} 条事实</span>
                  {status?.overLimitCount > 0 && (
                    <>
                      <span>·</span>
                      <span style={{ color: 'var(--plm-warning)' }}>{status.overLimitCount} 篇待精简</span>
                    </>
                  )}
                  {status?.tagline && (
                    <>
                      <span>·</span>
                      <span style={{ color: 'var(--plm-fg-2)' }}>{status.tagline}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="plm-page-actions">
                <button
                  className="plm-btn"
                  onClick={() => openManageModal('list')}
                >
                  管理 AI
                </button>
                <button
                  className="plm-btn"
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
                  {(feedbackList.length > 0 || pendingDreams.length > 0) && <span className="plm-badge-dot" />}
                  <span>整理</span>
                </button>
                <button className="plm-btn plm-btn-primary" onClick={() => setModal('import')}>
                  导入聊天记录
                </button>
              </div>
            </div>

            <nav className="plm-tabs" aria-label="记忆视图">
              {[
                ['graph', '总览'],
                ['files', '记忆文件'],
                ['facts', '关键事实'],
                ['recall', '搜索'],
              ].map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  className={`plm-tab ${mode === k ? 'active' : ''}`}
                  onClick={() => setMode(k)}
                >
                  {label}
                </button>
              ))}
            </nav>
          </header>

          {switcherOpen && (
            <BodySwitcherPopover
              anchorEl={switcherRef.current}
              bodies={bodies}
              activeBodyId={activeBodyId}
              onSelect={(id) => {
                setActiveBodyId(id);
                setActiveCenterBodyId(id);
              }}
              onOpenManage={(tab) => openManageModal(tab)}
              onClose={() => setSwitcherOpen(false)}
            />
          )}

          {/* 主工作区 */}
          <main className="plm-stage">
            {mode === 'graph' && (
              <div className="plm-overview-grid">
                <div className="plm-pane">
                  {spaceView === '3d' ? (
                    <MemorySpace3D
                      bodyId={activeBodyId}
                      graph={graph}
                      files={files}
                      factsCount={status?.factsStats?.active || 0}
                      highlightedPaths={activeCommitPaths}
                      activityPaths={recentActivity?.paths || []}
                      activityKind={recentActivity?.kind || 'idle'}
                      onOpenFile={(p) => openFile(p, true)}
                      onSwitchTo2D={() => setSpaceView('2d')}
                    />
                  ) : (
                    <GraphCanvas
                      graph={graph}
                      files={files}
                      factsCount={status?.factsStats?.active || 0}
                      highlightedPaths={activeCommitPaths}
                      onOpenFile={(p) => openFile(p, true)}
                      onSwitchTo3D={() => setSpaceView('3d')}
                    />
                  )}
                </div>
                <div className="plm-pane">
                  <HistoryPanel
                    bodyId={activeBodyId}
                    history={history}
                    onRefresh={() => loadAll(activeBodyId)}
                    onOpenFile={(p) => openFile(p, true)}
                    onCommitFilesChange={setActiveCommitPaths}
                    onRollbackFile={async (filePath, hash) => {
                      const res = await palimpsestRpc('memory:rollbackFile', { bodyId: activeBodyId, path: filePath, hash });
                      setNotice(`已恢复 ${filePath} 至版本 ${res.restoredFrom}`);
                      await loadAll(activeBodyId);
                    }}
                  />
                </div>
              </div>
            )}

            {mode === 'files' && (
              <div className="plm-files-layout">
                <div className="plm-files-sidebar">
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      className="plm-input"
                      style={{ padding: '7px 10px', fontSize: 12.5 }}
                      placeholder="筛选文件…"
                      value={fileFilter}
                      onChange={(e) => setFileFilter(e.target.value)}
                    />
                    <button
                      className="plm-btn plm-btn-subtle"
                      style={{ padding: '0 11px', flexShrink: 0 }}
                      onClick={() => setCreatingFile((v) => !v)}
                      title="新建记忆文件"
                    >
                      +
                    </button>
                  </div>

                  {creatingFile && (
                    <form
                      style={{ display: 'flex', gap: 6 }}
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
                        style={{ padding: '6px 9px', fontSize: 12.2 }}
                        placeholder="如 reference/notes.md"
                        value={newFileName}
                        onChange={(e) => setNewFileName(e.target.value)}
                        autoFocus
                      />
                      <button className="plm-btn plm-btn-primary plm-btn-sm" type="submit" disabled={busy}>
                        创建
                      </button>
                    </form>
                  )}

                  <div className="plm-file-list">
                    {files
                      .filter((f) => f.isMarkdown)
                      .filter(
                        (f) =>
                          !fileFilter.trim() ||
                          f.path.toLowerCase().includes(fileFilter.toLowerCase()) ||
                          (f.description || '').toLowerCase().includes(fileFilter.toLowerCase())
                      )
                      .map((f) => (
                        <button
                          key={f.path}
                          type="button"
                          className={`plm-file-row ${selectedPath === f.path ? 'active' : ''}`}
                          onClick={() => openFile(f.path, false)}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                            <span style={{ fontFamily: 'var(--plm-mono)', fontSize: 12.2, fontWeight: selectedPath === f.path ? 600 : 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {f.path}
                            </span>
                            {f.tier === 'core' && <span className="plm-pill plm-pill-info">核心</span>}
                          </div>
                          {f.description && (
                            <div style={{ fontSize: 11.5, color: 'var(--plm-fg-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 2 }}>
                              {f.description}
                            </div>
                          )}
                          {f.limit && (
                            <div style={{ marginTop: 5 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: f.overLimit ? 'var(--plm-danger)' : 'var(--plm-fg-3)', fontVariantNumeric: 'tabular-nums' }}>
                                <span>字数</span>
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

                <div className="plm-file-reader">
                  <div className="plm-file-toolbar">
                    <span style={{ fontFamily: 'var(--plm-mono)', fontWeight: 600, fontSize: 13 }}>
                      {selectedPath || '未选择文件'}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button
                        className={`plm-btn plm-btn-sm ${fileView === 'preview' ? 'plm-btn-subtle' : ''}`}
                        onClick={() => setFileView('preview')}
                      >
                        阅读
                      </button>
                      <button
                        className={`plm-btn plm-btn-sm ${fileView === 'edit' ? 'plm-btn-subtle' : ''}`}
                        onClick={() => setFileView('edit')}
                      >
                        编辑
                      </button>
                      {fileView === 'edit' && (
                        <button
                          className="plm-btn plm-btn-primary plm-btn-sm"
                          disabled={content === savedContent || busy}
                          onClick={async () => {
                            setBusy(true);
                            try {
                              await palimpsestRpc('memory:write', { bodyId: activeBodyId, path: selectedPath, content, commitMessage: `memory: 更新 ${selectedPath}` });
                              setSavedContent(content);
                              setNotice(`已保存 ${selectedPath}`);
                              await loadAll(activeBodyId);
                            } finally {
                              setBusy(false);
                            }
                          }}
                        >
                          {busy ? '保存中…' : '保存'}
                        </button>
                      )}
                    </div>
                  </div>
                  {fileView === 'preview' ? (
                    <SimpleMarkdownPreview text={content} />
                  ) : (
                    <textarea
                      className="plm-textarea plm-textarea-mono"
                      style={{ flex: 1, borderRadius: 0, padding: '18px 4px', resize: 'none' }}
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                    />
                  )}
                </div>
              </div>
            )}

            {mode === 'facts' && (
              <div className="plm-reading-col">
                <div className="plm-section-head" style={{ paddingBottom: 14, borderBottom: '1px solid var(--plm-hairline)', marginBottom: 4 }}>
                  <div>
                    <div className="plm-section-title">关键事实与时间演进</div>
                    <div className="plm-section-meta" style={{ marginTop: 2 }}>
                      随着对话与导入自动积累，旧事实被新事实更新时保留历史脉络
                    </div>
                  </div>
                  <button
                    className="plm-btn plm-btn-subtle plm-btn-sm"
                    onClick={async () => {
                      await palimpsestRpc('facts:extractHeuristic', { bodyId: activeBodyId });
                      setNotice('已重新扫描并整理关键事实');
                      loadAll(activeBodyId);
                    }}
                  >
                    从现有文件整理
                  </button>
                </div>

                {facts.length === 0 ? (
                  <div style={{ color: 'var(--plm-fg-3)', padding: '56px 0', fontSize: 13.5 }}>
                    暂无关键事实。开始对话或导入聊天记录后，重要信息会自动沉淀在这里。
                  </div>
                ) : (
                  <div className="plm-rule-list">
                    {facts.map((f) => (
                      <div key={f.id} className="plm-rule-item" style={{ opacity: f.status === 'superseded' ? 0.5 : 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <span style={{ fontSize: 11.5, color: f.status === 'active' ? 'var(--plm-success)' : 'var(--plm-fg-3)' }}>
                              {f.status === 'active' ? '●' : '○'}
                            </span>
                            <strong style={{ fontSize: 14 }}>{f.subject}</strong>
                            <span style={{ color: 'var(--plm-fg-3)' }}>·</span>
                            <span style={{ color: 'var(--plm-fg-2)', fontSize: 13.5 }}>{f.predicate}</span>
                          </div>
                          <span style={{ fontSize: 11.5, color: 'var(--plm-fg-3)', fontFamily: 'var(--plm-mono)' }}>
                            {f.valid_from || f.recorded_at?.slice(0, 10)}{f.valid_to ? ` → ${f.valid_to}` : ' → 至今'}
                          </span>
                        </div>
                        <div style={{ fontSize: 13.5, lineHeight: 1.7, paddingLeft: 18, textDecoration: f.status === 'superseded' ? 'line-through' : 'none' }}>
                          {f.object}
                        </div>
                        <div style={{ fontSize: 11.8, paddingLeft: 18 }}>
                          <button
                            type="button"
                            className="plm-btn plm-btn-sm"
                            style={{ padding: '0 2px', color: 'var(--plm-fg-3)', fontFamily: 'var(--plm-mono)', fontSize: 11.5 }}
                            onClick={() => openFile(f.source_path, true)}
                          >
                            来源：{f.source_path}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {mode === 'recall' && (
              <div className="plm-reading-col" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <form
                  style={{ display: 'flex', gap: 10, flexShrink: 0 }}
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

                {!recallRes ? (
                  <div style={{ color: 'var(--plm-fg-3)', padding: '44px 0', fontSize: 13.5 }}>
                    输入关键词或问题，检索当前记忆 AI 记得的相关片段。
                  </div>
                ) : (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 12, borderBottom: '1px solid var(--plm-hairline)', fontSize: 12.2, color: 'var(--plm-fg-3)', fontVariantNumeric: 'tabular-nums' }}>
                      <span>找到 {recallRes.results?.length || 0} 条相关片段</span>
                      <span style={{ fontFamily: 'var(--plm-mono)' }}>{recallRes.debug?.elapsedMs} ms</span>
                    </div>
                    <div className="plm-rule-list">
                      {(recallRes.results || []).map((r, idx) => (
                        <div key={idx} className="plm-rule-item">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                              <span style={{ fontFamily: 'var(--plm-mono)', fontSize: 11.5, color: 'var(--plm-fg-3)' }}>
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <strong style={{ fontFamily: 'var(--plm-mono)', fontSize: 12.8 }}>{r.path}</strong>
                              <span style={{ fontSize: 11.5, color: 'var(--plm-fg-3)', fontFamily: 'var(--plm-mono)' }}>
                                L{r.lineStart}–{r.lineEnd}
                              </span>
                              <span style={{ fontSize: 11.5, color: 'var(--plm-fg-3)' }}>
                                {[r.ftsRank && '关键词', r.vecRank && '语义', r.pprRank && '关联'].filter(Boolean).join(' · ')}
                              </span>
                            </div>
                            <button className="plm-btn plm-btn-sm" onClick={() => openFile(r.path, true)}>
                              查看原文
                            </button>
                          </div>
                          <div style={{ fontSize: 13.2, lineHeight: 1.7, color: 'var(--plm-fg-2)', whiteSpace: 'pre-wrap', paddingLeft: 26 }}>
                            {r.snippet}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </main>
        </>
      )}

      {/* 右下角极简浮动 Toast（替代原全宽绿框横幅） */}
      {(notice || error) && (
        <div className={`plm-toast ${error ? 'is-error' : ''}`} role="status">
          <span style={{ flex: 1 }}>{error || notice}</span>
          <button
            type="button"
            className="plm-toast-close"
            onClick={() => {
              setNotice('');
              setError('');
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* 三阶段选择性导入向导 */}
      {modal === 'import' && (
        <ImportWizardModal
          initialBodyId={activeBodyId}
          onClose={() => setModal('')}
          onCompleted={() => loadAll(activeBodyId)}
        />
      )}

      {/* 弹窗：整理记忆 / 管理记忆 AI（宽裕留白 + 顶部无框 Tab） */}
      {(modal === 'organize' || modal === 'bodies') && (
        <div className="plm-modal-backdrop" onClick={() => setModal('')}>
          <div className={`plm-modal ${modal === 'organize' ? 'plm-modal-wide' : ''}`} onClick={(e) => e.stopPropagation()}>
            <div className="plm-modal-head">
              <div className="plm-modal-head-row">
                <span className="plm-modal-title">
                  {modal === 'organize' ? '整理记忆' : '管理记忆 AI'}
                </span>
                <button className="plm-btn plm-btn-sm" onClick={() => setModal('')}>关闭</button>
              </div>

              {modal === 'organize' && (
                <div className="plm-tabs">
                  {[
                    ['audit', `人设松绑${feedbackList.length > 0 ? ` (${feedbackList.length})` : ''}`],
                    ['lint', '格式检查'],
                    ['history', '整理历史'],
                  ].map(([k, lbl]) => (
                    <button key={k} className={`plm-tab ${organizeTab === k ? 'active' : ''}`} onClick={() => setOrganizeTab(k)}>
                      {lbl}
                    </button>
                  ))}
                </div>
              )}

              {modal === 'bodies' && (
                <div className="plm-tabs">
                  {[
                    ['list', `已有 AI (${bodies.length})`],
                    ['create', '新建 AI'],
                    ['mount', '接入本地目录'],
                  ].map(([k, lbl]) => (
                    <button
                      key={k}
                      className={`plm-tab ${bodiesTab === k ? 'active' : ''}`}
                      onClick={() => {
                        resetDeleteFlow();
                        setEditingBodyId('');
                        setBodiesTab(k);
                      }}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="plm-modal-body">
              {/* === 整理记忆：人设松绑 === */}
              {modal === 'organize' && organizeTab === 'audit' && (
                <>
                  <div className="plm-surface-block" style={{ fontSize: 13, color: 'var(--plm-fg-2)', lineHeight: 1.7 }}>
                    由无记忆的客观工作模型检查当前人设与记忆：不只是记下“你不喜欢什么”，而是反向排查<strong>为什么 TA 会那样说话</strong>，移除或软化过时、僵硬的规则。
                  </div>

                  {feedbackList.length > 0 && (
                    <div className="plm-field">
                      <span className="plm-field-label">待处理的反馈线索（{feedbackList.length}）</span>
                      <div className="plm-rule-list">
                        {feedbackList.map((fb) => (
                          <div key={fb.id} className="plm-rule-item" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: '10px 0' }}>
                            <div style={{ fontSize: 13 }}>
                              <div>{fb.issue}</div>
                              {fb.context && <div style={{ fontSize: 12, color: 'var(--plm-fg-3)', marginTop: 2 }}>语境：{fb.context}</div>}
                            </div>
                            <button
                              className="plm-btn plm-btn-sm"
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
                    </div>
                  )}

                  <label className="plm-field">
                    <span className="plm-field-label">觉得 TA 最近哪里说话别扭或不舒服？（可选，留空也会主动排查僵硬规则）</span>
                    <textarea
                      className="plm-textarea"
                      rows={3}
                      placeholder="例如：最近聊日常时太爱给建议和说教了，或者语气太端着不够自然…"
                      value={auditNote}
                      onChange={(e) => setAuditNote(e.target.value)}
                    />
                  </label>

                  {dshSessions.length > 0 && (
                    <details style={{ fontSize: 12.5, color: 'var(--plm-fg-2)' }}>
                      <summary style={{ cursor: 'pointer' }}>
                        附加最近对话供对照分析（已选 {auditSessionIds.size} 条，最多 3 条）
                      </summary>
                      <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 150, overflowY: 'auto' }}>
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

                  <div style={{ display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', paddingTop: 4 }}>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: 'var(--plm-fg-2)' }}>
                      <span>工作模型</span>
                      <select
                        className="plm-select"
                        style={{ width: 'auto', padding: '6px 10px' }}
                        value={auditModelKey}
                        onChange={(e) => setAuditModelKey(e.target.value)}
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

                    <button
                      className="plm-btn plm-btn-primary"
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
                          setNotice(`整理完成：${rep.summary}`);
                          await loadAll(activeBodyId);
                        } catch (err) {
                          setError(err.message);
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      {busy ? '正在排查根因…' : '分析根因并优化'}
                    </button>
                  </div>

                  {auditReports.length > 0 && (
                    <div style={{ borderTop: '1px solid var(--plm-hairline)', paddingTop: 16 }}>
                      <div className="plm-field-label" style={{ marginBottom: 8 }}>最近诊断报告</div>
                      <div className="plm-rule-list">
                        {auditReports.slice(0, 6).map((rep) => (
                          <div key={rep.id} className="plm-rule-item">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
                              <strong style={{ fontSize: 13.5 }}>{rep.summary}</strong>
                              <span style={{ fontSize: 11.5, color: 'var(--plm-fg-3)', fontFamily: 'var(--plm-mono)', flexShrink: 0 }}>
                                {rep.createdAt?.slice(0, 10)}
                              </span>
                            </div>
                            {(rep.rootCauses || []).map((rc, i) => (
                              <div key={i} style={{ fontSize: 12.5, color: 'var(--plm-fg-2)', padding: '6px 10px', borderRadius: 8, background: 'var(--plm-surface)' }}>
                                <span style={{ fontFamily: 'var(--plm-mono)', fontSize: 11.5, color: 'var(--plm-fg-3)' }}>{rc.file}</span>{' '}
                                {rc.quote && <span>「{rc.quote}」— </span>}
                                <span>{rc.reason}</span>
                              </div>
                            ))}
                            {(rep.changes || []).length > 0 && (
                              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
                                {rep.changes.map((ch, i) => (
                                  <span key={i} className="plm-pill">
                                    {ch.type === 'remove' ? '移除' : ch.type === 'soften' ? '软化' : '重组'} · {ch.file}：{ch.explanation}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* === 整理记忆：格式检查 === */}
              {modal === 'organize' && organizeTab === 'lint' && (
                <>
                  {lintReport ? (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 14.5, fontWeight: 600 }}>健康评分：{lintReport.score} / 100</span>
                        {lintReport.issues.some((i) => i.fixable) && (
                          <button
                            className="plm-btn plm-btn-primary plm-btn-sm"
                            onClick={async () => {
                              const res = await palimpsestRpc('memory:autoFixLint', { bodyId: activeBodyId });
                              setLintReport(res.after);
                              setNotice('已自动修复格式问题');
                              loadAll(activeBodyId);
                            }}
                          >
                            一键自动修复
                          </button>
                        )}
                      </div>
                      {lintReport.issues.length === 0 ? (
                        <div style={{ color: 'var(--plm-success)', fontSize: 13.5, padding: '12px 0' }}>
                          全部记忆文件格式良好，无需修复。
                        </div>
                      ) : (
                        <div className="plm-rule-list">
                          {lintReport.issues.map((iss) => (
                            <div key={iss.id} className="plm-rule-item" style={{ fontSize: 13, padding: '10px 0' }}>
                              {iss.message}
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <div style={{ color: 'var(--plm-fg-3)', padding: '20px 0' }}>正在检查记忆格式…</div>
                  )}
                </>
              )}

              {/* === 整理记忆：整理历史 === */}
              {modal === 'organize' && organizeTab === 'history' && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                    <span style={{ color: 'var(--plm-fg-2)', fontSize: 13 }}>
                      离线格式规范整理，所有改动保存在历史中可随时恢复
                    </span>
                    <button
                      className="plm-btn plm-btn-subtle plm-btn-sm"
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
                      {busy ? '整理中…' : '运行一次整理'}
                    </button>
                  </div>
                  {dreams.length === 0 ? (
                    <div style={{ color: 'var(--plm-fg-3)', padding: '28px 0', fontSize: 13 }}>暂无整理记录。</div>
                  ) : (
                    <div className="plm-rule-list">
                      {dreams.map((d) => (
                        <div key={d.id} className="plm-rule-item">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <strong style={{ fontSize: 13.5 }}>{d.summary || d.id}</strong>
                              <span className="plm-pill">
                                {d.status === 'merged' ? '已整理' : d.status === 'pending_review' ? '待确认' : d.status === 'no_changes' ? '无需变更' : d.status}
                              </span>
                            </div>
                            {d.status === 'pending_review' && (
                              <div style={{ display: 'flex', gap: 6 }}>
                                <button className="plm-btn plm-btn-danger plm-btn-sm" onClick={async () => { await palimpsestRpc('dream:reject', { bodyId: activeBodyId, runId: d.id }); loadAll(activeBodyId); }}>放弃</button>
                                <button className="plm-btn plm-btn-primary plm-btn-sm" onClick={async () => { await palimpsestRpc('dream:approve', { bodyId: activeBodyId, runId: d.id }); loadAll(activeBodyId); }}>应用</button>
                              </div>
                            )}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--plm-fg-3)' }}>更新 {d.files?.length || 0} 篇记忆</div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* === 管理记忆 AI：Tab 1 已有列表 === */}
              {modal === 'bodies' && bodiesTab === 'list' && (
                <>
                  {/* 二次确认删除面板 */}
                  {deleteTarget && deleteStep > 0 && (
                    <div className="plm-danger-box">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ fontSize: 14.5, color: 'var(--plm-danger)' }}>
                          {deleteStep === 1
                            ? `确认删除「${deleteTarget.name}」？（第 1/2 步）`
                            : `最终确认：输入名称以删除「${deleteTarget.name}」（第 2/2 步）`}
                        </strong>
                        <button className="plm-btn plm-btn-sm" onClick={resetDeleteFlow}>取消</button>
                      </div>

                      {deleteStep === 1 ? (
                        <>
                          <div style={{ fontSize: 12.5, color: 'var(--plm-fg-2)', fontFamily: 'var(--plm-mono)', wordBreak: 'break-all' }}>
                            {deleteTarget.memoryDir}
                          </div>
                          {!deleteTarget.mounted ? (
                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                              <input
                                type="checkbox"
                                checked={deleteFilesFlag}
                                onChange={(e) => setDeleteFilesFlag(e.target.checked)}
                              />
                              <span>同时永久删除磁盘上的记忆文件与历史（不可恢复）</span>
                            </label>
                          ) : (
                            <div style={{ fontSize: 12.2, color: 'var(--plm-fg-2)' }}>
                              该目录为外部接入，仅从列表移除，不会删除磁盘上的原始文件夹。
                            </div>
                          )}
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                            <button className="plm-btn plm-btn-sm" onClick={resetDeleteFlow}>保留</button>
                            <button className="plm-btn plm-btn-danger-solid plm-btn-sm" onClick={() => setDeleteStep(2)}>
                              下一步确认
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <div style={{ fontSize: 13, color: 'var(--plm-fg)', lineHeight: 1.6 }}>
                            请输入完整的名称 <strong>{deleteTarget.name}</strong> 完成删除
                            {deleteFilesFlag ? '（将同时删除本地文件）' : '（保留本地文件）'}：
                          </div>
                          <input
                            className="plm-input"
                            style={{ background: 'var(--plm-bg)' }}
                            placeholder={`输入：${deleteTarget.name}`}
                            value={deleteConfirmInput}
                            onChange={(e) => setDeleteConfirmInput(e.target.value)}
                            autoFocus
                          />
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                            <button className="plm-btn plm-btn-sm" onClick={() => setDeleteStep(1)}>上一步</button>
                            <button
                              className="plm-btn plm-btn-danger-solid plm-btn-sm"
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
                                  setNotice(`已删除「${removedName}」${res.filesDeleted ? '（已清理磁盘文件）' : '（已保留本地文件）'}`);
                                  await loadAll(nextId);
                                } catch (err) {
                                  setError(err.message);
                                } finally {
                                  setBusy(false);
                                }
                              }}
                            >
                              {busy ? '删除中…' : '永久删除'}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {bodies.length === 0 ? (
                    <div style={{ padding: '32px 0', color: 'var(--plm-fg-3)', fontSize: 13.5 }}>
                      暂无记忆 AI，切换到「新建 AI」创建一个。
                    </div>
                  ) : (
                    <div className="plm-rule-list">
                      {bodies.map((b) => {
                        const isEditing = editingBodyId === b.id;
                        const isCurrent = b.id === activeBodyId;
                        return (
                          <div key={b.id} className="plm-rule-item">
                            {isEditing ? (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                  <input
                                    className="plm-input"
                                    placeholder="名称（如：梓清、工作搭档）"
                                    value={editBodyName}
                                    onChange={(e) => setEditBodyName(e.target.value)}
                                    autoFocus
                                  />
                                  <input
                                    className="plm-input"
                                    placeholder="一句话简介（可选）"
                                    value={editBodyTagline}
                                    onChange={(e) => setEditBodyTagline(e.target.value)}
                                  />
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                                  <button className="plm-btn plm-btn-sm" onClick={() => setEditingBodyId('')}>取消</button>
                                  <button
                                    className="plm-btn plm-btn-primary plm-btn-sm"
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
                                    保存
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                                <div style={{ minWidth: 0 }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: 14 }}>
                                    <span className="plm-dsh-dot" style={{ background: b.color || '#2563eb' }} />
                                    <span>{b.name}</span>
                                    {b.isDefault && <span className="plm-pill plm-pill-ok">默认</span>}
                                    {b.mounted && <span className="plm-pill">外部目录</span>}
                                  </div>
                                  {b.tagline && (
                                    <div style={{ fontSize: 12.5, color: 'var(--plm-fg-2)', marginTop: 3 }}>{b.tagline}</div>
                                  )}
                                  <div style={{ fontSize: 11.5, color: 'var(--plm-fg-3)', fontFamily: 'var(--plm-mono)', marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {b.memoryDir}
                                  </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
                                  {!isCurrent && (
                                    <button
                                      className="plm-btn plm-btn-sm"
                                      onClick={() => {
                                        setActiveBodyId(b.id);
                                        setActiveCenterBodyId(b.id);
                                        setModal('');
                                      }}
                                    >
                                      切换
                                    </button>
                                  )}
                                  <button
                                    className="plm-btn plm-btn-sm"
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
                                      className="plm-btn plm-btn-sm"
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
                                    className="plm-btn plm-btn-danger plm-btn-sm"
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
                      })}
                    </div>
                  )}
                </>
              )}

              {/* === 管理记忆 AI：Tab 2 新建 AI === */}
              {modal === 'bodies' && bodiesTab === 'create' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <label className="plm-field">
                    <span className="plm-field-label">名称</span>
                    <input
                      className="plm-input"
                      placeholder="给 TA 起个名字，如：梓清、工作搭档"
                      value={newBodyName}
                      onChange={(e) => setNewBodyName(e.target.value)}
                      autoFocus
                    />
                  </label>

                  <label className="plm-field">
                    <span className="plm-field-label">一句话简介（可选）</span>
                    <input
                      className="plm-input"
                      placeholder="仅用于展示区分，可留空"
                      value={newBodyTagline}
                      onChange={(e) => setNewBodyTagline(e.target.value)}
                    />
                  </label>

                  <label className="plm-field">
                    <span className="plm-field-label">性格与沟通风格（可选）</span>
                    <textarea
                      className="plm-textarea"
                      rows={4}
                      placeholder="留空则不预设任何性格限制，完全从日常对话中自然形成"
                      value={newBodyPersona}
                      onChange={(e) => setNewBodyPersona(e.target.value)}
                    />
                    <span className="plm-field-hint">
                      创建后会初始化干净的目录框架（MEMORY.md、空白 persona.md 与 human.md），初始事实为 0 条。
                    </span>
                  </label>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 4 }}>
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
                          setNotice(`已创建「${created.agentName}」`);
                        } catch (err) {
                          setError(err.message);
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      {busy ? '创建中…' : '创建记忆 AI'}
                    </button>
                  </div>
                </div>
              )}

              {/* === 管理记忆 AI：Tab 3 接入本地目录 === */}
              {modal === 'bodies' && bodiesTab === 'mount' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <label className="plm-field">
                    <span className="plm-field-label">本地记忆目录路径</span>
                    <input
                      className="plm-input"
                      placeholder="例如：~/Desktop/my-memory"
                      value={mountPath}
                      onChange={(e) => setMountPath(e.target.value)}
                      autoFocus
                    />
                    <span className="plm-field-hint">
                      直接接入本地已有的记忆文件夹，保留原有的 Markdown 文件与全部 Git 演化历史。
                    </span>
                  </label>

                  <label className="plm-field">
                    <span className="plm-field-label">显示名称（可选）</span>
                    <input
                      className="plm-input"
                      placeholder="留空则自动从 persona.md 识别"
                      value={mountName}
                      onChange={(e) => setMountName(e.target.value)}
                    />
                  </label>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 4 }}>
                    <button
                      className="plm-btn plm-btn-primary"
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
                          setNotice(`已接入本地记忆库「${mounted.agentName}」`);
                        } catch (err) {
                          setError(err.message);
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      {busy ? '接入中…' : '接入目录'}
                    </button>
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
