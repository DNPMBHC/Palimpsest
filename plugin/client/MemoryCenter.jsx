import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { palimpsestRpc } from './rpc.js';
import ImportWizardModal from './ImportWizardModal.jsx';
import MemorySpace3D from './MemorySpace3D.jsx';
import { GROUP_ORDER, computeGraphLayout } from './graph-layout.mjs';
import { buildGraphHierarchy, createGraphSceneView } from './graph-hierarchy.mjs';
import {
  getActiveCenterBodyId,
  refreshBodies,
  setActiveCenterBodyId,
  subscribePalimpsestStore,
} from './store.js';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function nodeAccentColor(tier) {
  if (tier === 'core') return 'var(--memory-scene-core-accent)';
  if (tier === 'skill') return 'var(--memory-scene-skill-accent)';
  return 'var(--memory-scene-external-accent)';
}

function nodeFillColor(tier, isAggregate = false) {
  if (isAggregate) return 'var(--memory-scene-aggregate-fill)';
  if (tier === 'core') return 'var(--memory-scene-core-fill)';
  if (tier === 'skill') return 'var(--memory-scene-skill-fill)';
  return 'var(--memory-scene-external-fill)';
}

function formatAggregateCount(value = 0) {
  const count = Math.max(0, Number(value) || 0);
  if (count >= 10000) return `${(count / 1000).toFixed(0)}k`;
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
  return String(count);
}

function GraphCanvas({
  graph,
  layout,
  highlightedPaths = [],
  selectedNodeId = '',
  matchingNodeIds = new Set(),
  onSelectNode,
  graphControlsRef,
}) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoveredId, setHoveredId] = useState(null);
  const dragRef = useRef(null);

  const highlightSet = useMemo(() => new Set(highlightedPaths || []), [highlightedPaths]);
  const edges = graph?.edges || [];
  const connectedSet = useMemo(() => {
    const focusId = hoveredId || selectedNodeId;
    if (!focusId) return null;
    const s = new Set([focusId]);
    for (const e of edges) {
      if (e.source === focusId) s.add(e.target);
      if (e.target === focusId) s.add(e.source);
    }
    return s;
  }, [hoveredId, selectedNodeId, edges]);

  const hovered = hoveredId ? layout.nodeMap.get(hoveredId) : null;
  const viewBox = useMemo(() => {
    const b = layout.bounds;
    const vw = b.w / zoom;
    const vh = b.h / zoom;
    const cx = b.x + b.w / 2 - pan.x;
    const cy = b.y + b.h / 2 - pan.y;
    return `${cx - vw / 2} ${cy - vh / 2} ${vw} ${vh}`;
  }, [layout.bounds, zoom, pan]);

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [layout]);

  useEffect(() => {
    const node = selectedNodeId ? layout.nodeMap.get(selectedNodeId) : null;
    if (!node) return;

    setPan({
      x: layout.bounds.x + layout.bounds.w / 2 - node.x,
      y: layout.bounds.y + layout.bounds.h / 2 - node.y,
    });
  }, [selectedNodeId, layout]);

  useEffect(() => {
    if (!graphControlsRef) return undefined;

    graphControlsRef.current = {
      fit: () => {
        setZoom(1);
        setPan({ x: 0, y: 0 });
      },
      zoomIn: () => setZoom((current) => Math.min(2.6, +(current * 1.2).toFixed(2))),
      zoomOut: () => setZoom((current) => Math.max(0.45, +(current / 1.2).toFixed(2))),
      reset: () => {
        setZoom(1);
        setPan({ x: 0, y: 0 });
      },
    };

    return () => {
      graphControlsRef.current = null;
    };
  }, [graphControlsRef]);

  const externalBoxes = useMemo(() => layout.boxes.filter((b) => !b.isCoreGroup), [layout.boxes]);
  const coreBoxes = useMemo(() => layout.boxes.filter((b) => b.isCoreGroup), [layout.boxes]);
  const orbitGuides = useMemo(() => {
    const median = (values) => {
      if (!values.length) return 0;
      const ordered = [...values].sort((a, b) => a - b);
      return ordered[Math.floor(ordered.length / 2)];
    };
    return ['core', 'skill', 'external'].flatMap((tier) => {
      const boxes = layout.boxes.filter((box) => box.tier === tier);
      if (boxes.length === 0) return [];
      const radii = boxes.map((box) => {
        if (tier !== 'core') return Math.hypot((box.minX + box.maxX) / 2, (box.minY + box.maxY) / 2);
        return Math.max(
          Math.hypot(box.minX, box.minY),
          Math.hypot(box.minX, box.maxY),
          Math.hypot(box.maxX, box.minY),
          Math.hypot(box.maxX, box.maxY),
        ) + 28;
      });
      const radius = median(radii);
      return radius > 24 ? [{ tier, radius }] : [];
    });
  }, [layout.boxes]);
  return (
    <div
      className="plm-graph-wrap memory-graph-renderer"
    >
      <div
        className="plm-graph-stage"
      >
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
          <g className="memory-graph-orbit-guides" aria-hidden="true" pointerEvents="none">
            {orbitGuides.map(({ tier, radius }) => (
              <circle
                key={`orbit-${tier}`}
                className={`memory-graph-orbit is-${tier}`}
                cx="0"
                cy="0"
                r={radius.toFixed(1)}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>

          {/* 1. 底层（Z = 0）外部知识平面分组地坪框 */}
          {externalBoxes.map((b) => (
            <g key={`ext-${b.name}`}>
              <polygon
                className="memory-graph-region"
                points={b.points}
                fill="var(--memory-scene-fill)"
                stroke="var(--memory-scene-boundary)"
                strokeWidth="1"
                strokeDasharray="2 7"
              />
              <text
                x={b.labelPos.x}
                y={b.labelPos.y}
                fill="var(--memory-scene-fg-dim)"
                fontSize="10.5"
                fontWeight="600"
                letterSpacing="0.08em"
              >
                {b.name}
              </text>
            </g>
          ))}

          {/* 核心分类使用同样的分组框，节点位置由共享布局计算。 */}
          {coreBoxes.map((b) => (
            <g key={`core-plate-${b.name}`}>
              <polygon
                className="memory-graph-region"
                points={b.points}
                fill="var(--memory-scene-fill)"
                stroke="var(--memory-scene-boundary)"
                strokeWidth="1"
                strokeDasharray="2 7"
              />
              <text
                x={b.labelPos.x}
                y={b.labelPos.y}
                fill="var(--memory-scene-fg-dim)"
                fontSize="10.5"
                fontWeight="600"
                letterSpacing="0.08em"
              >
                {b.name}
              </text>
            </g>
          ))}

          {/* 关联线保持低对比，焦点关系再加强显示。 */}
          {edges.map((e, i) => {
            const s = layout.nodeMap.get(e.source);
            const t = layout.nodeMap.get(e.target);
            if (!s || !t) return null;
            const hl = hoveredId && (e.source === hoveredId || e.target === hoveredId);
            const dim = hoveredId && !hl;
            const d = `M ${s.x.toFixed(1)} ${s.y.toFixed(1)} L ${t.x.toFixed(1)} ${t.y.toFixed(1)}`;

            return (
              <g key={i}>
                <title>{e.count > 1 ? `${e.count} 条关联` : '关联'}</title>
                <path
                  d={d}
                  fill="none"
                  stroke={hl ? 'var(--memory-scene-accent)' : 'var(--memory-scene-boundary)'}
                  strokeWidth={hl ? 1.7 : Math.min(1.8, 1 + Math.log2(e.count || 1) * 0.12)}
                  strokeOpacity={dim ? 0.08 : hl ? 0.58 : Math.min(0.34, 0.18 + Math.log2(e.count || 1) * 0.025)}
                  strokeDasharray={e.kind === 'index' ? '3 3' : undefined}
                />
                {hl && (
                  <path
                    d={d}
                    fill="none"
                    stroke="var(--memory-scene-accent)"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    className="plm-edge-pulse"
                  />
                )}
              </g>
            );
          })}

          {/* 记忆节点和容量标记 */}
          {[...layout.nodeMap.values()].map((n) => {
            const isHovered = hoveredId === n.id;
            const isCommitHit = highlightSet.has(n.path);
            const isSelected = selectedNodeId === n.id;
            const isSearchHit = matchingNodeIds.has(n.id);
            const dim = connectedSet && !connectedSet.has(n.id) && !isSearchHit;
            const label = String(n.label || n.path || '未命名记忆');
            const isAggregate = n.kind === 'aggregate';
            const shortLabel = isAggregate
              ? (label.length > 9 ? `${label.slice(0, 8)}…` : label)
              : label.length > 5 ? `${label.slice(0, 4)}…` : label;
            const showLabel = isAggregate || isHovered || isSelected
              || (zoom >= 1.28 && layout.nodeMap.size <= 18);

            // 核心节点真实容量弧环参数
            const hasCap = Boolean(n.limit && n.limit > 0);
            const capR = n.r + 4.5;
            const capCirc = 2 * Math.PI * capR;
            const capRatio = Math.max(0.03, Math.min(1, n.limitUsageRatio || 0));
            const capColor = n.overLimit
              ? 'var(--memory-scene-danger)'
              : capRatio >= 0.85
                ? 'var(--memory-scene-warning)'
                : 'var(--memory-scene-accent)';

            const frameHalf = Math.max(18, n.r + 9);
            const frameArm = Math.min(9, frameHalf * 0.38);
            const framePath = [
              `M ${-frameHalf} ${-frameHalf + frameArm} V ${-frameHalf} H ${-frameHalf + frameArm}`,
              `M ${frameHalf - frameArm} ${-frameHalf} H ${frameHalf} V ${-frameHalf + frameArm}`,
              `M ${frameHalf} ${frameHalf - frameArm} V ${frameHalf} H ${frameHalf - frameArm}`,
              `M ${-frameHalf + frameArm} ${frameHalf} H ${-frameHalf} V ${frameHalf - frameArm}`,
            ].join(' ');

            return (
              <g
                key={n.id}
                data-node={n.id}
                data-selection-state={isSelected ? 'selected' : isHovered ? 'hover' : 'idle'}
                transform={`translate(${n.x.toFixed(1)}, ${n.y.toFixed(1)})`}
                role="button"
                tabIndex={0}
                aria-label={isAggregate ? `${label}，包含 ${n.aggregateCount} 条记忆，展开此区域` : `${label}，${n.path || ''}`}
                aria-pressed={isSelected}
                style={{ cursor: 'pointer', opacity: dim ? 0.24 : 1, transition: 'opacity 160ms ease' }}
                onMouseEnter={() => setHoveredId(n.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(n.id)}
                onBlur={() => setHoveredId(null)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelectNode?.(n.id);
                  }
                }}
                onClick={() => onSelectNode?.(n.id)}
              >
                <g>
                  <title>{isAggregate ? `${label} · ${n.aggregateCount} 条记忆 · 选择展开` : `${label} · ${n.path || ''}`}</title>
                  <circle r={Math.max(n.r, 13)} fill="transparent" pointerEvents="all" />
                  {/* 右侧时间线联动脉冲波纹 */}
                  {isCommitHit && (
                    <circle
                      r={n.r + 2}
                      fill="none"
                      stroke="var(--memory-scene-accent)"
                      strokeWidth="1.5"
                      className="plm-node-ping-ring"
                    />
                  )}

                  {/* 悬停与联动状态使用细线环，不叠加发光色面 */}
                  {(isHovered || isCommitHit) && (
                    <circle
                      r={n.r + (isHovered ? 7 : 5)}
                      fill="none"
                      stroke={nodeAccentColor(n.tier)}
                      strokeWidth="1"
                      strokeDasharray={isHovered ? undefined : '2 4'}
                      opacity={isHovered ? 0.72 : 0.38}
                    />
                  )}

                  {/* 核心记忆真实容量弧环（Capacity Gauge Ring） */}
                  {hasCap && (
                    <g transform="rotate(-90)">
                      <circle
                        r={capR}
                        fill="none"
                        stroke="var(--memory-scene-boundary)"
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

                  {/* 平面节点以轮廓、轨道与尺寸区分层级 */}
                  {isAggregate && (
                    <circle
                      r={n.r + 4}
                      fill="none"
                      stroke="var(--memory-scene-ring)"
                      strokeWidth="1"
                      strokeDasharray="2 3"
                      opacity="0.82"
                    />
                  )}
                  <circle
                    r={n.r}
                    fill={nodeFillColor(n.tier, isAggregate)}
                    stroke={isSelected || isSearchHit ? 'var(--memory-scene-accent)' : 'var(--memory-scene-ring)'}
                    strokeWidth={isSelected ? 2.4 : isSearchHit ? 2 : 1.4}
                  />
                  {isAggregate && (
                    <text
                      y="3.5"
                      textAnchor="middle"
                      fill="var(--memory-scene-fg)"
                      fontSize="8"
                      fontWeight="700"
                      fontFamily="var(--plm-mono)"
                      pointerEvents="none"
                    >
                      {formatAggregateCount(n.aggregateCount)}
                    </text>
                  )}

                  {(isHovered || isSelected) && (
                    <path
                      d={framePath}
                      className="memory-graph-selection-frame-svg"
                      vectorEffect="non-scaling-stroke"
                      aria-hidden="true"
                    />
                  )}

                  {showLabel && (
                    <text
                      y={n.r + (hasCap ? 17 : 14)}
                      textAnchor="middle"
                      fill={isHovered || isCommitHit || isSelected || isSearchHit ? 'var(--memory-scene-fg)' : 'var(--memory-scene-fg-muted)'}
                      fontWeight={isHovered || isCommitHit || isSelected || isSearchHit ? '600' : '400'}
                      fontSize="9.5"
                      fontFamily="var(--plm-mono)"
                    >
                      {shortLabel}
                    </text>
                  )}
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {hovered && (
        <div className="plm-tooltip memory-graph-legacy-tooltip">
          <div style={{ fontWeight: 600, fontFamily: 'var(--plm-mono)', fontSize: 12 }}>{hovered.label || hovered.path || '记忆区域'}</div>
          {hovered.description && <div style={{ color: 'var(--memory-scene-fg-muted)', marginTop: 3 }}>{hovered.description}</div>}
          <div style={{ color: 'var(--memory-scene-fg-dim)', marginTop: 5, fontSize: 11, fontVariantNumeric: 'tabular-nums' }}>
            {hovered.kind === 'aggregate'
              ? `${formatAggregateCount(hovered.aggregateCount)} 条记忆 · ${formatAggregateCount(hovered.aggregateChars)} 字`
              : `${hovered.tier === 'core' ? '核心常驻层 (Z+)' : hovered.tier === 'skill' ? '技能模块' : '外部知识层'} · ${hovered.bodyChars ?? hovered.chars} 字`}
            {hovered.limit ? ` / ${hovered.limit} 上限 (${Math.round((hovered.limitUsageRatio || 0) * 100)}%)` : ''}
          </div>
        </div>
      )}

    </div>
  );
}

function GraphWorkspace({ bodyId, graph, files, factsCount, highlightedPaths, activityPaths, loadError, loading, onRetry, onOpenFile, onWebglFallback }) {
  const [spaceView, setSpaceView] = useState('3d');
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState('all');
  const [expandedPath, setExpandedPath] = useState([]);
  const [focusedBranchId, setFocusedBranchId] = useState('');
  const [selectedNodeId, setSelectedNodeId] = useState('');
  const [autoRotate, setAutoRotate] = useState(false);
  const graphControlsRef = useRef(null);

  const groups = useMemo(() => {
    const names = [...new Set((graph?.nodes || []).map((node) => node.group || 'OTHER'))];
    return names.sort((a, b) => {
      const aIndex = GROUP_ORDER.indexOf(a);
      const bIndex = GROUP_ORDER.indexOf(b);
      if (aIndex >= 0 && bIndex >= 0) return aIndex - bIndex;
      if (aIndex >= 0) return -1;
      if (bIndex >= 0) return 1;
      return a.localeCompare(b);
    });
  }, [graph]);

  const visibleGraph = useMemo(() => {
    const nodes = (graph?.nodes || []).filter((node) => groupFilter === 'all' || (node.group || 'OTHER') === groupFilter);
    const nodeIds = new Set(nodes.map((node) => node.id));
    const edges = (graph?.edges || []).filter((edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target));
    return { nodes, edges };
  }, [graph, groupFilter]);

  const hierarchy = useMemo(() => buildGraphHierarchy(visibleGraph), [visibleGraph]);
  const sceneGraph = useMemo(
    () => createGraphSceneView(visibleGraph, hierarchy, expandedPath),
    [visibleGraph, hierarchy, expandedPath],
  );
  const sceneGraph3D = useMemo(() => {
    if (!focusedBranchId) return sceneGraph;
    const childIds = new Set(hierarchy.childrenById.get(focusedBranchId) || []);
    const nodes = sceneGraph.nodes.filter((node) => childIds.has(node.id));
    const nodeIds = new Set(nodes.map((node) => node.id));
    return {
      ...sceneGraph,
      nodes,
      edges: sceneGraph.edges.filter((edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target)),
      branchFocus: hierarchy.itemById.get(focusedBranchId) || null,
    };
  }, [focusedBranchId, hierarchy, sceneGraph]);
  const fileMetaMap = useMemo(() => new Map(files.map((file) => [file.path, file])), [files]);
  const graphLayout = useMemo(
    () => computeGraphLayout(sceneGraph.nodes, fileMetaMap),
    [sceneGraph, fileMetaMap],
  );

  const query = searchQuery.trim().toLocaleLowerCase();
  const matchingNodes = useMemo(() => {
    if (!query) return [];
    return visibleGraph.nodes.filter((node) => [node.label, node.path, node.description]
      .some((value) => String(value || '').toLocaleLowerCase().includes(query)));
  }, [query, visibleGraph]);
  const matchingNodeIds = useMemo(() => new Set(matchingNodes.map((node) => node.id)), [matchingNodes]);
  const selectedNode = visibleGraph.nodes.find((node) => node.id === selectedNodeId) || null;
  const currentAggregate = sceneGraph.expandedPath.length
    ? hierarchy.itemById.get(sceneGraph.expandedPath.at(-1))
    : null;

  useEffect(() => {
    const normalized = sceneGraph.expandedPath;
    if (normalized.length !== expandedPath.length || normalized.some((id, index) => id !== expandedPath[index])) {
      setExpandedPath(normalized);
    }
  }, [expandedPath, sceneGraph]);

  useEffect(() => {
    if (selectedNodeId && !visibleGraph.nodes.some((node) => node.id === selectedNodeId)) {
      setSelectedNodeId('');
    }
  }, [selectedNodeId, visibleGraph]);

  useEffect(() => {
    if (focusedBranchId && !hierarchy.aggregateIds.has(focusedBranchId)) setFocusedBranchId('');
  }, [focusedBranchId, hierarchy]);

  const revealNode = (node) => {
    if (!node) return;
    setExpandedPath(hierarchy.pathByNodeId.get(node.id)?.slice(0, -1) || []);
    setFocusedBranchId('');
    setSelectedNodeId(node.id);
  };

  const activateSceneNode = (nodeId) => {
    if (hierarchy.aggregateIds.has(nodeId)) {
      setExpandedPath([...sceneGraph.expandedPath, nodeId]);
      setFocusedBranchId(spaceView === '3d' ? nodeId : '');
      setSelectedNodeId('');
      return;
    }
    setSelectedNodeId(nodeId);
  };

  const updateSearch = (value) => {
    setSearchQuery(value);
    const normalized = value.trim().toLocaleLowerCase();
    if (!normalized) {
      setSelectedNodeId('');
      setExpandedPath([]);
      setFocusedBranchId('');
      return;
    }
    const firstMatch = visibleGraph.nodes.find((node) => [node.label, node.path, node.description]
      .some((field) => String(field || '').toLocaleLowerCase().includes(normalized)));
    if (firstMatch) revealNode(firstMatch);
    else {
      setSelectedNodeId('');
      setExpandedPath([]);
      setFocusedBranchId('');
    }
  };

  const returnToBreadcrumb = (index) => {
    setExpandedPath(sceneGraph.expandedPath.slice(0, index));
    setFocusedBranchId(index > 0 ? sceneGraph.expandedPath[index - 1] || '' : '');
    setSelectedNodeId('');
  };

  const resetScene = () => {
    setExpandedPath([]);
    setFocusedBranchId('');
    setSelectedNodeId('');
    graphControlsRef.current?.reset?.();
  };

  return (
    <div className="plm-pane memory-graph-pane" data-visualization="graph-console">
      <div className="memory-graph-toolbar" role="toolbar" aria-label="记忆图谱操作">
        <div className="memory-graph-toolbar-main">
          <label className="memory-graph-search">
            <span className="memory-graph-visually-hidden">搜索记忆节点</span>
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => updateSearch(event.target.value)}
              placeholder="搜索记忆…"
              aria-label="搜索记忆节点"
            />
          </label>
          <select
            className="memory-graph-filter"
            value={groupFilter}
            onChange={(event) => {
              setGroupFilter(event.target.value);
              setExpandedPath([]);
              setFocusedBranchId('');
              setSelectedNodeId('');
            }}
            aria-label="按分类筛选图谱"
          >
            <option value="all">全部分类</option>
            {groups.map((group) => <option key={group} value={group}>{group}</option>)}
          </select>
          {spaceView === '2d' && (
            <div className="memory-graph-view-switch" aria-label="图谱视图">
              <button type="button" onClick={() => setSpaceView('3d')}>3D</button>
              <button type="button" className="is-active" aria-pressed="true">2D</button>
            </div>
          )}
        </div>
        {spaceView === '2d' && (
          <>
            <div className="memory-graph-toolbar-actions">
              <button type="button" className="memory-graph-icon-button" onClick={() => graphControlsRef.current?.zoomOut?.()} aria-label="缩小图谱" title="缩小">−</button>
              <button type="button" className="memory-graph-icon-button" onClick={() => graphControlsRef.current?.zoomIn?.()} aria-label="放大图谱" title="放大">+</button>
              <button type="button" className="memory-graph-tool-button" onClick={() => graphControlsRef.current?.fit?.()} title="显示当前层级">适配画布</button>
              <button type="button" className="memory-graph-tool-button" onClick={resetScene} title="返回总览并清除选中">返回总览</button>
            </div>
            <div className="memory-graph-legend" role="list" aria-label="节点类型图例">
              <span role="listitem"><i className="is-core" aria-hidden="true" />核心</span>
              <span role="listitem"><i className="is-skill" aria-hidden="true" />技能</span>
              <span role="listitem"><i className="is-external" aria-hidden="true" />外部</span>
              <span role="listitem"><i className="is-aggregate" aria-hidden="true" />聚合星域</span>
            </div>
          </>
        )}
        <nav className={`memory-graph-breadcrumbs ${spaceView === '3d' && sceneGraph.breadcrumbs.length === 1 ? 'is-overview' : ''}`} aria-label="星图层级">
          {sceneGraph.breadcrumbs.map((crumb, index) => (
            <React.Fragment key={crumb.id || 'overview'}>
              {index > 0 && <span className="memory-graph-breadcrumb-separator" aria-hidden="true">/</span>}
              <button
                type="button"
                className={index === sceneGraph.breadcrumbs.length - 1 ? 'is-current' : ''}
                aria-current={index === sceneGraph.breadcrumbs.length - 1 ? 'location' : undefined}
                onClick={() => returnToBreadcrumb(index)}
              >
                {crumb.label}
              </button>
            </React.Fragment>
          ))}
        </nav>
        <div className={`memory-graph-selection ${spaceView === '3d' && !selectedNode && !currentAggregate && !query ? 'is-quiet' : ''}`} aria-live="polite">
          <div className="memory-graph-selection-copy">
            {selectedNode ? (
              <>
                <strong>{selectedNode.label || selectedNode.path}</strong>
                <span>{selectedNode.path} · {selectedNode.chars || 0} 字</span>
              </>
            ) : currentAggregate ? (
              <>
                <strong>{currentAggregate.label}</strong>
                <span>{formatAggregateCount(currentAggregate.aggregateCount)} 条记忆 · 当前显示 {sceneGraph.nodes.length} 个节点 / {sceneGraph.edges.length} 条聚合关联</span>
              </>
            ) : query ? (
              <span>{matchingNodes.length ? `找到 ${matchingNodes.length} 条匹配记忆` : '没有匹配的记忆'}</span>
            ) : (
              <span>{visibleGraph.nodes.length} 个节点 · {visibleGraph.edges.length} 条关联 · {factsCount} 条事实</span>
            )}
          </div>
          {selectedNode && (
            <div className="memory-graph-selection-actions">
              <button type="button" className="plm-btn plm-btn-sm" onClick={() => onOpenFile(selectedNode.path)}>打开文件</button>
              {spaceView === '3d' && selectedNode.isMarkdown && (
                <button type="button" className="plm-btn plm-btn-sm" onClick={() => graphControlsRef.current?.focus?.(selectedNode.id)}>展开阅读</button>
              )}
            </div>
          )}
          {matchingNodes.length > 1 && (
            <select
              className="memory-graph-search-result"
              value={selectedNodeId}
              onChange={(event) => revealNode(matchingNodes.find((node) => node.id === event.target.value))}
              aria-label="选择搜索匹配项"
            >
              {matchingNodes.map((node) => (
                <option key={node.id} value={node.id}>{node.label || node.path}</option>
              ))}
            </select>
          )}
        </div>
      </div>
      <div className="memory-graph-surface" data-visualization="view-stage">
        {visibleGraph.nodes.length === 0 ? (
          <div className="memory-graph-empty" role={loadError ? 'alert' : 'status'}>
            <strong>{loading ? '正在加载记忆图谱' : loadError ? '图谱加载失败' : '还没有可展示的记忆'}</strong>
            <span>{loading ? '正在整理节点与最近更改…' : loadError || '添加或导入记忆后，分类图谱会显示在这里。'}</span>
            {!loading && loadError && <button type="button" className="plm-btn plm-btn-sm" onClick={onRetry}>重试</button>}
          </div>
        ) : spaceView === '3d' ? (
          <MemorySpace3D
            bodyId={bodyId}
            graph={sceneGraph3D}
            graphLayout={graphLayout}
            files={files}
            factsCount={factsCount}
            highlightedPaths={highlightedPaths}
            matchingNodeIds={matchingNodeIds}
            selectedNodeId={selectedNodeId}
            autoRotate={autoRotate}
            graphControlsRef={graphControlsRef}
            onSelectNode={activateSceneNode}
            onOpenFile={onOpenFile}
            onSwitchTo2D={() => setSpaceView('2d')}
            onToggleAutoRotate={() => setAutoRotate((current) => !current)}
            activityPaths={activityPaths}
            onWebglFallback={() => {
              setSpaceView('2d');
              onWebglFallback?.();
            }}
          />
        ) : (
          <GraphCanvas
            graph={sceneGraph}
            layout={graphLayout}
            highlightedPaths={highlightedPaths}
            matchingNodeIds={matchingNodeIds}
            selectedNodeId={selectedNodeId}
            onSelectNode={activateSceneNode}
            graphControlsRef={graphControlsRef}
          />
        )}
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
  const [diffRequest, setDiffRequest] = useState(0);
  const [diffState, setDiffState] = useState('idle');

  useEffect(() => {
    if (commits.length > 0 && (!selectedHash || !commits.some((c) => c.hash === selectedHash))) {
      setSelectedHash(commits[0].hash);
    } else if (commits.length === 0) {
      setSelectedHash('');
      setDiff(null);
      setDiffState('idle');
      onCommitFilesChange?.([]);
    }
  }, [commits, selectedHash]);

  useEffect(() => {
    if (!selectedHash) return;
    let active = true;
    setDiff(null);
    setDiffState('loading');
    onCommitFilesChange?.([]);
    palimpsestRpc('memory:commitDiff', { bodyId, hash: selectedHash })
      .then((res) => {
        if (!active) return;
        setDiff(res);
        setDiffState('ready');
        setCopiedHash(false);
        const changedPaths = (res?.files || []).map((f) => f.path);
        onCommitFilesChange?.(changedPaths);
        // 默认只展开第 1 个变动文件，避免多个文件同时摊开显得杂乱
        const firstPath = changedPaths[0];
        setExpandedFiles(firstPath ? new Set([firstPath]) : new Set());
      })
      .catch(() => {
        if (!active) return;
        setDiff(null);
        setDiffState('error');
        setExpandedFiles(new Set());
        onCommitFilesChange?.([]);
      });
    return () => {
      active = false;
    };
  }, [bodyId, selectedHash, diffRequest]);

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
      <div className="plm-heatmap-section memory-history-activity">
        <div className="memory-history-activity-heading">活动概览</div>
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
          <div className="memory-history-commit-heading">提交记录</div>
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
          <div className="memory-history-diff-heading">差异详情</div>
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
          ) : diffState === 'loading' ? (
            <div className="memory-history-message" role="status">正在读取所选提交的差异…</div>
          ) : diffState === 'error' ? (
            <div className="memory-history-message" role="alert">
              <span>差异读取失败。</span>
              <button type="button" className="plm-btn plm-btn-sm" onClick={() => setDiffRequest((current) => current + 1)}>重试</button>
            </div>
          ) : (
            <div className="memory-history-message">选择一条提交查看文件差异。</div>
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
  const [graphLoading, setGraphLoading] = useState(true);
  const [history, setHistory] = useState({ commits: [], heatmap: { cells: [] } });
  const [facts, setFacts] = useState([]);
  const [openLoops, setOpenLoops] = useState([]);
  const [dreams, setDreams] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // 页头记忆 AI 下拉切换器 & 3D 星辰空间 / 2D 蓝图切换 + 实时调用活动信号
  const switcherRef = useRef(null);
  const [switcherOpen, setSwitcherOpen] = useState(false);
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
  const modalBackdropDownRef = useRef(false);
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
    setGraphLoading(true);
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
        setOpenLoops([]);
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

      const [fl, gr, hi, fa, loops, dr, fb, rep] = await Promise.all([
        palimpsestRpc('memory:list', { bodyId: st.bodyId }),
        palimpsestRpc('memory:graph', { bodyId: st.bodyId }),
        palimpsestRpc('memory:history', { bodyId: st.bodyId, limit: 80 }),
        palimpsestRpc('facts:list', { bodyId: st.bodyId, status: 'all', limit: 150 }),
        palimpsestRpc('openLoops:list', { bodyId: st.bodyId, status: 'open', limit: 10 }).catch(() => []),
        palimpsestRpc('dream:list', { bodyId: st.bodyId }),
        palimpsestRpc('curator:listFeedback', { bodyId: st.bodyId }).catch(() => []),
        palimpsestRpc('curator:listReports', { bodyId: st.bodyId }).catch(() => []),
      ]);
      setFiles(fl);
      setGraph(gr);
      setHistory(hi);
      setFacts(fa);
      setOpenLoops(loops || []);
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
    } finally {
      setGraphLoading(false);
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
              <div className="plm-overview-grid" data-visualization-layout="primary">
                <GraphWorkspace
                  bodyId={activeBodyId}
                  graph={graph}
                  files={files}
                  factsCount={status?.factsStats?.active || 0}
                  highlightedPaths={activeCommitPaths}
                  activityPaths={recentActivity?.paths || []}
                  loadError={error}
                  loading={graphLoading}
                  onRetry={() => loadAll(activeBodyId)}
                  onOpenFile={(p) => openFile(p, true)}
                  onWebglFallback={() => {
                    setNotice('当前设备无法启动 3D 渲染器，已切换到 2D 图谱。');
                  }}
                />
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

                {openLoops.length > 0 && (
                  <div style={{ marginBottom: 18, paddingBottom: 14, borderBottom: '1px solid var(--plm-hairline)' }}>
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: 'var(--plm-fg-1)' }}>
                      近期未完挂念（{openLoops.length}）
                    </div>
                    <div className="plm-rule-list">
                      {openLoops.map((loop) => (
                        <div key={loop.id} className="plm-rule-item" style={{ padding: '8px 0' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                            <div style={{ fontSize: 13.5, fontWeight: 500 }}>
                              {loop.topic}
                              {loop.tone ? <span style={{ color: 'var(--plm-fg-3)', fontWeight: 400 }}> · {loop.tone}</span> : null}
                            </div>
                            <button
                              type="button"
                              className="plm-btn plm-btn-subtle plm-btn-sm"
                              onClick={async () => {
                                await palimpsestRpc('openLoops:close', { bodyId: activeBodyId, id: loop.id, status: 'closed' });
                                setNotice(`已闭环挂念：${loop.topic}`);
                                loadAll(activeBodyId);
                              }}
                            >
                              标记已结束
                            </button>
                          </div>
                          <div style={{ fontSize: 12.8, color: 'var(--plm-fg-2)', lineHeight: 1.6 }}>{loop.context}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {status?.lastScribe?.deltaSummary && (
                  <div style={{ fontSize: 12.2, color: 'var(--plm-fg-3)', marginBottom: 12 }}>
                    最近潜意识沉淀：{status.lastScribe.deltaSummary}
                  </div>
                )}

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
                            onClick={() => openFile(String(f.source_path || '').split('#')[0], true)}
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
        <div
          className="plm-modal-backdrop"
          onMouseDown={(e) => {
            modalBackdropDownRef.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (modalBackdropDownRef.current && e.target === e.currentTarget) {
              setModal('');
            }
            modalBackdropDownRef.current = false;
          }}
        >
          <div
            className={`plm-modal ${modal === 'organize' ? 'plm-modal-wide' : ''}`}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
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
