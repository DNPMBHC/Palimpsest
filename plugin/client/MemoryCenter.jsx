import CharacterCard from './CharacterCard.jsx';
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { DshPortal, useDshDarkMode, useDshMobile } from './dsh-compat.jsx';
import { palimpsestRpc } from './rpc.js';
import ImportWizardModal from './ImportWizardModal.jsx';
import BackupPanel from './BackupPanel.jsx';
import { GROUP_ORDER, computeGraphLayout } from './graph-layout.mjs';
import { wheelZoomFactor } from './scene-interaction.mjs';
import { buildGraphHierarchy, createGraphSceneView } from './graph-hierarchy.mjs';
import { createSynapticEngine } from './synaptic-engine.mjs';
import {
  getActiveCenterBodyId,
  refreshBodies,
  setActiveCenterBodyId,
  subscribePalimpsestStore,
} from './store.js';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const EMPTY_COMMITS = [];
const EMPTY_HISTORY = { bodyId: '', commits: EMPTY_COMMITS, heatmap: { cells: [] } };

let cachedRadialLensMapUrl = null;
function getRadialLensMapUrl() {
  if (cachedRadialLensMapUrl !== null) return cachedRadialLensMapUrl;
  if (typeof document === 'undefined') {
    cachedRadialLensMapUrl = '';
    return '';
  }
  try {
    // 256x256 高精度环形凸透镜法线位移贴图：模拟真实液态玻璃环的内外双坡折射扭曲
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    if (!ctx) {
      cachedRadialLensMapUrl = '';
      return '';
    }
    const img = ctx.createImageData(size, size);
    const data = img.data;
    const half = size * 0.5;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = (x + 0.5 - half) / half;
        const dy = (y + 0.5 - half) / half;
        const r = Math.hypot(dx, dy);
        let rVal = 128;
        let gVal = 128;
        // 0.42 ~ 0.96 宽柔凸面玻璃环剖面：波峰两侧产生平滑的内聚/外推水波放大扭曲，内外边缘平滑归 128
        if (r > 0.42 && r < 0.96) {
          const u = (r - 0.42) / 0.54;
          const env = Math.sin(u * Math.PI);
          const slope = Math.sin(u * Math.PI * 2) * env * Math.sqrt(env);
          const ux = dx / r;
          const uy = dy / r;
          rVal = Math.max(0, Math.min(255, Math.round(128 + ux * slope * 126)));
          gVal = Math.max(0, Math.min(255, Math.round(128 + uy * slope * 126)));
        }
        const idx = (y * size + x) * 4;
        data[idx] = rVal;
        data[idx + 1] = gVal;
        data[idx + 2] = 128;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    cachedRadialLensMapUrl = c.toDataURL('image/png');
    return cachedRadialLensMapUrl;
  } catch {
    cachedRadialLensMapUrl = '';
    return '';
  }
}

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
  bloomKey = 'root',
  onSelectNode,
  onOpenFile,
  onBackgroundClick,
  graphControlsRef,
}) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoveredId, setHoveredId] = useState(null);
  const dragRef = useRef(null);
  const graphWrapRef = useRef(null);
  const svgRef = useRef(null);
  const fxCanvasRef = useRef(null);
  const fxEngineRef = useRef(null);
  const hoveredIdRef = useRef(null);
  const nodeDomRefs = useRef(new Map());
  const arrivalOverlayRef = useRef(null);
  const beamArrivalRef = useRef(null);
  const lensPoolRef = useRef([]);
  const distortedNodesRef = useRef(new Set());
  const springActiveRef = useRef(false);
  const lensMapUrl = useMemo(() => getRadialLensMapUrl(), []);
  const edgeDomRefs = useRef(new Map());
  const livePosMapRef = useRef(new Map());
  const expandOriginRef = useRef(null);
  const fxDataRef = useRef({ edges: [], layout: null, highlightSet: new Set(), adjacency: new Map() });

  const highlightSet = useMemo(() => new Set(highlightedPaths || []), [highlightedPaths]);
  const edges = graph?.edges || [];
  // 稳定结构指纹：仅当层级或可见节点集合真正变化时才触发展开弹簧与视野重置，避免 AI 标签/静默刷新引发闪跳
  const layoutStructureKey = useMemo(
    () => `${bloomKey}::${[...layout.nodeMap.keys()].sort().join(',')}`,
    [bloomKey, layout],
  );
  const latestLayoutRef = useRef(layout);
  latestLayoutRef.current = layout;

  const adjacency = useMemo(() => {
    const map = new Map();
    for (const e of edges) {
      if (!map.has(e.source)) map.set(e.source, []);
      if (!map.has(e.target)) map.set(e.target, []);
      map.get(e.source).push(e.target);
      map.get(e.target).push(e.source);
    }
    return map;
  }, [edges]);

  const resolveNodeScreenPos = useMemo(() => (nodeId) => {
    const svgEl = svgRef.current;
    const canvas = fxCanvasRef.current;
    const latestLayout = fxDataRef.current.layout;
    if (!svgEl || !canvas || !latestLayout?.nodeMap) return null;
    const base = latestLayout.nodeMap.get(nodeId);
    const node = livePosMapRef.current.get(nodeId) || base;
    if (!node) return null;
    const ctm = svgEl.getScreenCTM();
    const rect = canvas.getBoundingClientRect();
    if (!ctm || !rect.width || !rect.height) return null;
    // k：1 个 SVG 单位对应的屏幕像素；r：记忆球外缘（含描边）屏幕半径，用于让光避开球体
    return {
      x: node.x * ctm.a + ctm.e - rect.left,
      y: node.y * ctm.d + ctm.f - rect.top,
      k: ctm.a,
      r: ((node?.r || base?.r || 6) + 1) * ctm.a,
    };
  }, []);

  useEffect(() => {
    hoveredIdRef.current = hoveredId;
  }, [hoveredId]);

  useEffect(() => {
    fxDataRef.current = { edges, layout, highlightSet, adjacency };
  }, [edges, layout, highlightSet, adjacency]);

  // 悬停节点：暂停其他全局光束，仅保留当前悬停球体与关联边的微光折射及同色系暗房环境光
  useEffect(() => {
    const engine = fxEngineRef.current;
    if (!engine) return;
    if (!hoveredId) {
      engine.setFocusNode('', 'external', null);
      engine.setHoverEdges('', [], resolveNodeScreenPos);
      return;
    }
    const neighbors = adjacency.get(hoveredId) || [];
    const node = layout.nodeMap.get(hoveredId);
    engine.setFocusNode(hoveredId, node?.tier || 'external', resolveNodeScreenPos);
    engine.setHoverEdges(hoveredId, neighbors, resolveNodeScreenPos);
  }, [hoveredId, adjacency, layout, resolveNodeScreenPos]);

  // JS 二阶阻尼弹簧物理引擎：使用 useLayoutEffect 在首帧绘制前同步归位，彻底消除闪跳
  useLayoutEffect(() => {
    const activeLayout = latestLayoutRef.current;
    const reducedMotion = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const nodes = [...activeLayout.nodeMap.values()];
    if (nodes.length === 0) return undefined;

    if (reducedMotion) {
      livePosMapRef.current.clear();
      nodes.forEach((n) => livePosMapRef.current.set(n.id, { x: n.x, y: n.y, scale: 1 }));
      expandOriginRef.current = null;
      springActiveRef.current = false;
      return undefined;
    }

    const centerX = activeLayout.bounds.x + activeLayout.bounds.w / 2;
    const centerY = activeLayout.bounds.y + activeLayout.bounds.h / 2;
    const origin = expandOriginRef.current || { x: centerX, y: centerY };
    expandOriginRef.current = null;

    const maxDist = Math.max(120, Math.hypot(activeLayout.bounds.w, activeLayout.bounds.h) * 0.5);
    const startTime = performance.now();

    // 每个节点初始化物理状态（由核心/父簇中心偏移 14%~36% 处平滑舒展到位）
    const states = nodes.map((n) => {
      const pull = n.tier === 'core' ? 0.14 : 0.36;
      const sx = n.x + (origin.x - n.x) * pull;
      const sy = n.y + (origin.y - n.y) * pull;
      const distRatio = n.tier === 'core'
        ? 0
        : Math.min(1, Math.hypot(n.x - origin.x, n.y - origin.y) / maxDist);
      return {
        id: n.id,
        tx: n.x,
        ty: n.y,
        x: sx,
        y: sy,
        vx: 0,
        vy: 0,
        scale: n.tier === 'core' ? 0.88 : 0.72,
        vScale: 0,
        delayMs: Math.round(distRatio * 135),
      };
    });

    const stateById = new Map(states.map((s) => [s.id, s]));
    const stiffness = 185;
    const damping = 23;
    let rafId = 0;
    let prevNow = startTime;
    springActiveRef.current = true;

    const applyStatesToDom = (allDone = false) => {
      for (let i = 0; i < states.length; i++) {
        const s = states[i];
        livePosMapRef.current.set(s.id, { x: s.x, y: s.y, scale: s.scale });
        const el = nodeDomRefs.current.get(s.id);
        if (el) {
          el.setAttribute(
            'transform',
            allDone || s.scale === 1 && s.x === s.tx && s.y === s.ty
              ? `translate(${s.tx.toFixed(1)}, ${s.ty.toFixed(1)})`
              : `translate(${s.x.toFixed(2)}, ${s.y.toFixed(2)}) scale(${s.scale.toFixed(3)})`,
          );
        }
      }
      const curEdges = fxDataRef.current.edges || [];
      for (let i = 0; i < curEdges.length; i++) {
        const lineEl = edgeDomRefs.current.get(i);
        if (!lineEl) continue;
        const ps = stateById.get(curEdges[i].source);
        const pt = stateById.get(curEdges[i].target);
        if (ps && pt) {
          lineEl.setAttribute('x1', ps.x.toFixed(1));
          lineEl.setAttribute('y1', ps.y.toFixed(1));
          lineEl.setAttribute('x2', pt.x.toFixed(1));
          lineEl.setAttribute('y2', pt.y.toFixed(1));
        }
      }
    };

    // 在浏览器绘制第 1 帧之前同步将所有节点与连线设到初始位置，彻底杜绝终点闪现一帧
    applyStatesToDom(false);

    const step = (now) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - prevNow) / 1000));
      prevNow = now;
      let anyMoving = false;

      for (let i = 0; i < states.length; i++) {
        const s = states[i];
        if (now - startTime < s.delayMs) {
          anyMoving = true;
          continue;
        }
        const ax = (s.tx - s.x) * stiffness - s.vx * damping;
        const ay = (s.ty - s.y) * stiffness - s.vy * damping;
        const aScale = (1 - s.scale) * (stiffness * 1.1) - s.vScale * (damping * 0.95);

        s.vx += ax * dt;
        s.vy += ay * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        s.vScale += aScale * dt;
        s.scale += s.vScale * dt;

        const done =
          Math.abs(s.tx - s.x) < 0.2 &&
          Math.abs(s.ty - s.y) < 0.2 &&
          Math.abs(s.vx) < 0.5 &&
          Math.abs(s.vy) < 0.5 &&
          Math.abs(1 - s.scale) < 0.004;

        if (done) {
          s.x = s.tx;
          s.y = s.ty;
          s.scale = 1;
        } else {
          anyMoving = true;
        }
      }

      applyStatesToDom(!anyMoving);

      if (anyMoving) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = 0;
        springActiveRef.current = false;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      springActiveRef.current = false;
    };
  }, [layoutStructureKey]);

  // 原生 WebGL2 沿线极速脉冲 + 圆形棱镜液态玻璃光波 + 附近图案真实透镜扭曲与色差
  useEffect(() => {
    const canvas = fxCanvasRef.current;
    const wrap = graphWrapRef.current;
    if (!canvas || !wrap) return undefined;

    const reducedMotion = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    const resetDistortedNodes = () => {
      const latestLayout = fxDataRef.current.layout;
      for (const nodeId of distortedNodesRef.current) {
        const el = nodeDomRefs.current.get(nodeId);
        if (!el) continue;
        el.style.filter = '';
        if (!springActiveRef.current) {
          const base = livePosMapRef.current.get(nodeId) || latestLayout?.nodeMap?.get(nodeId);
          if (base) {
            el.setAttribute('transform', `translate(${base.x.toFixed(1)}, ${base.y.toFixed(1)})`);
          }
        }
      }
      distortedNodesRef.current.clear();
    };

    const syncLensOverlay = (activeWaves) => {
      const overlay = arrivalOverlayRef.current;
      if (!overlay || reducedMotion) return;
      const maxLens = 2;
      while (lensPoolRef.current.length < maxLens && typeof overlay.ownerDocument?.createElement === 'function') {
        const el = overlay.ownerDocument.createElement('span');
        el.className = 'plm-lens-ring';
        el.setAttribute('aria-hidden', 'true');
        el.style.opacity = '0';
        overlay.appendChild(el);
        lensPoolRef.current.push(el);
      }
      const activeShockwaves = (activeWaves || []).filter((w) => w && w.r > 0.5 && w.strength > 0.03);
      for (let i = 0; i < lensPoolRef.current.length; i++) {
        const el = lensPoolRef.current[i];
        const w = activeShockwaves[i];
        if (!w) {
          if (el.style.opacity !== '0') {
            el.style.opacity = '0';
            el.style.width = '0px';
            el.style.height = '0px';
          }
          continue;
        }
        // 纯净正圆液态玻璃透镜遮罩：平滑过渡无硬断层，让波峰经过文字与球体时产生通透的水波放大扭曲
        const thickness = Math.max(8, (w.thickness || w.baseR * 0.38) * 1.35);
        const outerR = Math.max(10, w.r + thickness * 0.58);
        const innerR = Math.max(0, w.r - thickness * 0.65);
        const diameter = outerR * 2;

        let mask;
        if (innerR <= 1.2) {
          mask = 'radial-gradient(circle, #000 0%, #000 58%, transparent 100%)';
        } else {
          const inPct = Math.max(0, Math.min(88, (innerR / outerR) * 100)).toFixed(1);
          const midPct = Math.max(Number(inPct) + 3, Math.min(94, ((innerR + outerR) * 0.5 / outerR) * 100)).toFixed(1);
          mask = `radial-gradient(circle, transparent ${inPct}%, #000 ${midPct}%, transparent 100%)`;
        }

        el.style.left = `${w.x.toFixed(1)}px`;
        el.style.top = `${w.y.toFixed(1)}px`;
        el.style.width = `${diameter.toFixed(1)}px`;
        el.style.height = `${diameter.toFixed(1)}px`;
        el.style.maskImage = mask;
        el.style.webkitMaskImage = mask;
        el.style.opacity = `${Math.min(1, w.strength * 1.15).toFixed(3)}`;
      }
    };

    const onWavesFrame = (activeWaves) => {
      syncLensOverlay(activeWaves);
      if (reducedMotion || !activeWaves || activeWaves.length === 0) {
        if (distortedNodesRef.current.size > 0) resetDistortedNodes();
        return;
      }
      const latestLayout = fxDataRef.current.layout;
      if (!latestLayout?.nodeMap) return;

      const nextDistorted = new Set();
      for (const [nodeId, baseNode] of latestLayout.nodeMap.entries()) {
        const el = nodeDomRefs.current.get(nodeId);
        if (!el) continue;
        const pt = resolveNodeScreenPos(nodeId);
        if (!pt) continue;

        let pushX = 0;
        let pushY = 0;
        let maxWeight = 0;
        let domAngle = 0;
        let originScale = 1;
        let originHighlight = 0;
        let hasOriginAnim = false;

        for (let i = 0; i < activeWaves.length; i++) {
          const w = activeWaves[i];
          if (w.originNodeId === nodeId) {
            if (w.t === 0 && w.chargeT > 0) {
              // 第 1 拍：球心向心压缩蓄能（1 -> 0.915）
              const c = Math.sin(w.chargeT * Math.PI * 0.5);
              originScale = 1 - 0.085 * c;
              originHighlight = c * 0.32;
              hasOriginAnim = true;
            } else if (w.t > 0 && w.t < 0.38) {
              // 第 2 拍：冲击波起爆释放，球体带重量感阻尼鼓胀回弹（0.915 -> 1.10 -> 1.0）
              const u = w.t / 0.38;
              const recoil = Math.sin(u * Math.PI * 1.12) * Math.pow(1 - u, 1.2);
              originScale = 1 + 0.10 * recoil - 0.085 * Math.pow(1 - Math.min(1, u * 4.0), 2);
              originHighlight = Math.pow(1 - u, 1.6) * 0.42;
              hasOriginAnim = true;
            }
            continue;
          }
          if (w.r <= 0.5) continue;
          const dx = pt.x - w.x;
          const dy = pt.y - w.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 4) continue;
          const band = Math.max(12, 12.5 * w.k);
          const diff = dist - w.r;
          if (Math.abs(diff) > band * 2.3) continue;
          const weight = Math.exp(-((diff / band) ** 2)) * w.strength;
          if (weight > 0.03) {
            const ux = dx / dist;
            const uy = dy / dist;
            // 增强液态玻璃波峰经过时的径向折射推拉感
            const pushSvg = (4.2 * weight) / Math.max(0.6, pt.k || 1);
            pushX += ux * pushSvg;
            pushY += uy * pushSvg;
            if (weight > maxWeight) {
              maxWeight = weight;
              domAngle = (Math.atan2(uy, ux) * 180) / Math.PI;
            }
          }
        }

        if (maxWeight > 0.03 || hasOriginAnim) {
          nextDistorted.add(nodeId);
          const pos = livePosMapRef.current.get(nodeId) || baseNode;
          if (!springActiveRef.current) {
            if (maxWeight > 0.03) {
              const sx = 1 + 0.11 * maxWeight;
              const sy = 1 - 0.06 * maxWeight;
              el.setAttribute(
                'transform',
                `translate(${(pos.x + pushX).toFixed(2)}, ${(pos.y + pushY).toFixed(2)}) rotate(${domAngle.toFixed(1)}) scale(${sx.toFixed(3)}, ${sy.toFixed(3)}) rotate(${(-domAngle).toFixed(1)})`,
              );
            } else {
              el.setAttribute(
                'transform',
                `translate(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)}) scale(${originScale.toFixed(3)})`,
              );
            }
          }
          if (maxWeight > 0.12) {
            const ca = (1.4 * maxWeight).toFixed(2);
            const alpha = Math.min(0.45, maxWeight * 0.52).toFixed(2);
            el.style.filter = `drop-shadow(${-ca}px 0 0.9px rgba(226, 218, 206, ${alpha})) drop-shadow(${ca}px 0 0.9px rgba(154, 190, 236, ${alpha}))`;
          } else if (originHighlight > 0.04) {
            el.style.filter = `brightness(${(1 + originHighlight * 0.75).toFixed(2)})`;
          } else if (el.style.filter) {
            el.style.filter = '';
          }
        }
      }

      // 立刻复位本帧已脱离波峰的节点
      for (const prevId of distortedNodesRef.current) {
        if (nextDistorted.has(prevId)) continue;
        const el = nodeDomRefs.current.get(prevId);
        if (!el) continue;
        el.style.filter = '';
        if (!springActiveRef.current) {
          const base = livePosMapRef.current.get(prevId) || latestLayout.nodeMap.get(prevId);
          if (base) {
            el.setAttribute('transform', `translate(${base.x.toFixed(1)}, ${base.y.toFixed(1)})`);
          }
        }
      }
      distortedNodesRef.current = nextDistorted;
    };

    const engine = createSynapticEngine(canvas, { onWavesFrame });
    fxEngineRef.current = engine;
    beamArrivalRef.current = null;

    const syncSize = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        engine.resize(rect.width, rect.height);
      }
    };
    syncSize();

    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(syncSize);
      ro.observe(wrap);
    }

    let timerId = 0;
    const recentEdgeKeys = [];

    const fireCascadeOnce = () => {
      if (reducedMotion || document.visibilityState === 'hidden') return;
      // 鼠标悬停在单独一个球体时，彻底暂停其他全局随机光束
      if (dragRef.current || hoveredIdRef.current) return;
      const { edges: curEdges, layout: curLayout, highlightSet: curHighlights, adjacency: curAdj } = fxDataRef.current;
      if (!curEdges || curEdges.length === 0 || !curLayout?.nodeMap) return;

      const validEdges = curEdges.filter((e) => curLayout.nodeMap.has(e.source) && curLayout.nodeMap.has(e.target));
      if (validEdges.length === 0) return;

      // 尽量避开最近 5 条已闪过的边，让传递覆盖全图谱更加随机自然
      const freshEdges = validEdges.filter((e) => {
        const k1 = `${e.source}->${e.target}`;
        const k2 = `${e.target}->${e.source}`;
        return !recentEdgeKeys.includes(k1) && !recentEdgeKeys.includes(k2);
      });
      const basePool = freshEdges.length > 0 ? freshEdges : validEdges;
      const priority = basePool.filter((e) => {
        const sn = curLayout.nodeMap.get(e.source);
        const tn = curLayout.nodeMap.get(e.target);
        return sn?.tier === 'core' || tn?.tier === 'core' || curHighlights.has(sn?.path) || curHighlights.has(tn?.path);
      });
      // 仅保留 22% 核心微偏置，78% 在全图谱真实连线中完全随机抽取
      const pool = (priority.length > 0 && Math.random() < 0.22) ? priority : basePool;
      const picked = pool[Math.floor(Math.random() * pool.length)];

      const reverse = Math.random() < 0.5;
      const srcId = reverse ? picked.target : picked.source;
      const dstId = reverse ? picked.source : picked.target;
      recentEdgeKeys.push(`${srcId}->${dstId}`);
      if (recentEdgeKeys.length > 5) recentEdgeKeys.shift();

      // 随机跳数（有时 1 跳轻点，有时 2~3 跳随机接力）
      const hopRoll = Math.random();
      const maxHops = validEdges.length < 5
        ? (hopRoll < 0.5 ? 0 : 1)
        : hopRoll < 0.35
          ? 0
          : hopRoll < 0.80
            ? 1
            : 2;

      engine.spawnCascade({
        srcId,
        dstId,
        resolveNode: resolveNodeScreenPos,
        maxHops,
        intensity: 0.82 + Math.random() * 0.14,
        onArrive: beamArrivalRef.current,
        nextHopPicker: (currentId, prevId) => {
          const nexts = (curAdj.get(currentId) || []).filter(
            (id) => id !== prevId && curLayout.nodeMap.has(id),
          );
          if (nexts.length <= 1) return nexts;
          const copy = [...nexts];
          for (let k = copy.length - 1; k > 0; k--) {
            const j = Math.floor(Math.random() * (k + 1));
            [copy[k], copy[j]] = [copy[j], copy[k]];
          }
          return copy.slice(0, Math.random() < 0.38 ? 2 : 1);
        },
      });
    };

    const scheduleNext = (delayMs) => {
      timerId = window.setTimeout(() => {
        fireCascadeOnce();
        // 有机不规则随机间隔：有时短促接力（1.1~1.9s），有时静谧呼吸（2.7~4.4s）
        const nextDelay = Math.random() < 0.34
          ? 1100 + Math.round(Math.random() * 850)
          : 2700 + Math.round(Math.random() * 1700);
        scheduleNext(nextDelay);
      }, delayMs);
    };

    if (!reducedMotion) {
      // 打开界面后 480ms 即可感受到一轮克制的初始化神经级联微光
      scheduleNext(480);
    }

    return () => {
      window.clearTimeout(timerId);
      ro?.disconnect();
      engine.dispose();
      resetDistortedNodes();
      lensPoolRef.current.forEach((el) => el.remove());
      lensPoolRef.current = [];
      fxEngineRef.current = null;
      beamArrivalRef.current = null;
    };
  }, [resolveNodeScreenPos]);

  useEffect(() => {
    fxEngineRef.current?.clear?.();
  }, [bloomKey]);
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
  }, [layoutStructureKey]);

  useEffect(() => {
    const surface = graphWrapRef.current;
    if (!surface) return undefined;
    const onWheel = (event) => {
      event.preventDefault();
      event.stopPropagation();
      const factor = wheelZoomFactor(event.deltaY, event.deltaMode, surface.clientHeight);
      setZoom((current) => Math.max(0.45, Math.min(2.6, Number((current * factor).toFixed(3)))));
    };
    surface.addEventListener('wheel', onWheel, { capture: true, passive: false });
    return () => surface.removeEventListener('wheel', onWheel, true);
  }, []);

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
      ref={graphWrapRef}
      className="plm-graph-wrap memory-graph-renderer"
    >
      <div
        className="plm-graph-stage"
      >
        <svg
          ref={svgRef}
          className="plm-graph-svg"
          viewBox={viewBox}
          preserveAspectRatio="xMidYMid meet"
          onPointerDown={(e) => {
            if (e.target.closest('g[data-node]')) return;
            const scale = e.currentTarget.getScreenCTM()?.a || 1;
            dragRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y, scale, moved: false };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!dragRef.current) return;
            const dx = e.clientX - dragRef.current.x;
            const dy = e.clientY - dragRef.current.y;
            if (!dragRef.current.moved && Math.hypot(dx, dy) > 5) {
              dragRef.current.moved = true;
            }
            if (dragRef.current.moved) {
              setPan({
                x: dragRef.current.panX + dx / dragRef.current.scale,
                y: dragRef.current.panY + dy / dragRef.current.scale,
              });
            }
          }}
          onPointerUp={(e) => {
            const wasDrag = dragRef.current?.moved;
            dragRef.current = null;
            if (!wasDrag && !e.target.closest('g[data-node]')) {
              onBackgroundClick?.();
            }
          }}
          onPointerLeave={() => {
            dragRef.current = null;
          }}
          onPointerCancel={() => { dragRef.current = null; }}
        >
          {lensMapUrl && (
            <defs>
              <filter id="plm-wave-lens" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
                <feImage href={lensMapUrl} result="lensMap" preserveAspectRatio="none" />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="lensMap"
                  scale="20"
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </filter>
            </defs>
          )}
          <g key={bloomKey}>
          {/* 1. 语义分区框（Letta 风格：极细 1px 实线矩形 + 外侧左上角全大写标题；点阵背景由外层容器静止承载） */}
          {[...externalBoxes, ...coreBoxes].map((b, bIdx) => (
            <g
              key={`plate-${b.name}`}
              className="plm-graph-region-group"
              style={{ animationDelay: `${Math.min(bIdx * 28, 120)}ms` }}
            >
              <rect
                className="memory-graph-region"
                x={b.minX}
                y={b.minY}
                width={Math.max(24, b.maxX - b.minX)}
                height={Math.max(24, b.maxY - b.minY)}
                rx="2"
                fill="none"
                stroke={b.isCoreGroup ? 'var(--memory-scene-boundary)' : 'var(--memory-scene-boundary)'}
                strokeWidth="1"
              />
              <text
                x={b.minX + 6}
                y={b.minY - 8}
                fill="var(--memory-scene-fg-dim)"
                fontSize="11.5"
                fontWeight="700"
                letterSpacing="0.06em"
              >
                {b.name}
              </text>
            </g>
          ))}

          {/* 2. 关联引用线（0.85px 极轻连线，悬停节点时丝滑亮起并跟随 JS 弹簧舒展） */}
          <g className="plm-graph-edges-layer">
          {edges.map((e, i) => {
            const s = layout.nodeMap.get(e.source);
            const t = layout.nodeMap.get(e.target);
            if (!s || !t) return null;
            const focusId = hoveredId || selectedNodeId;
            const hl = Boolean(focusId && (e.source === focusId || e.target === focusId));
            const dim = Boolean(focusId && !hl);
            const ls = springActiveRef.current ? livePosMapRef.current.get(e.source) : null;
            const lt = springActiveRef.current ? livePosMapRef.current.get(e.target) : null;
            return (
              <line
                key={i}
                ref={(el) => {
                  if (el) edgeDomRefs.current.set(i, el);
                  else edgeDomRefs.current.delete(i);
                }}
                x1={(ls ? ls.x : s.x).toFixed(1)}
                y1={(ls ? ls.y : s.y).toFixed(1)}
                x2={(lt ? lt.x : t.x).toFixed(1)}
                y2={(lt ? lt.y : t.y).toFixed(1)}
                stroke={hl ? 'var(--memory-scene-accent)' : 'var(--memory-scene-fg-dim)'}
                strokeWidth={hl ? 1.2 : 0.85}
                strokeOpacity={dim ? 0.05 : hl ? 0.45 : 0.2}
                strokeLinecap="round"
                pointerEvents="none"
                style={{ transition: 'stroke 260ms cubic-bezier(0.22, 1, 0.36, 1), stroke-opacity 260ms cubic-bezier(0.22, 1, 0.36, 1), stroke-width 260ms cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
            );
          })}
          </g>

          {/* 3. 前景记忆节点（JS 二阶阻尼弹簧物理展开 + 点击突触共振） */}
          {[...layout.nodeMap.values()].map((n) => {
            const isHovered = hoveredId === n.id;
            const isCommitHit = highlightSet.has(n.path);
            const isSelected = selectedNodeId === n.id;
            const isSearchHit = matchingNodeIds.has(n.id);
            const dim = connectedSet && !connectedSet.has(n.id) && !isSearchHit && !isCommitHit;
            const label = String(n.label || n.path || '未命名');
            const isAggregate = n.kind === 'aggregate';
            const shortLabel = label.length > 10 ? `${label.slice(0, 9)}…` : label;

            const triggerNodeSelect = () => {
              if (isAggregate) {
                expandOriginRef.current = { x: n.x, y: n.y };
              }
              onSelectNode?.(n.id);
            };

            const liveNode = springActiveRef.current ? livePosMapRef.current.get(n.id) : null;
            const nodeTransform = liveNode
              ? `translate(${liveNode.x.toFixed(2)}, ${liveNode.y.toFixed(2)}) scale(${(liveNode.scale ?? 1).toFixed(3)})`
              : `translate(${n.x.toFixed(1)}, ${n.y.toFixed(1)})`;

            return (
              <g
                key={n.id}
                ref={(el) => {
                  if (el) nodeDomRefs.current.set(n.id, el);
                  else nodeDomRefs.current.delete(n.id);
                }}
                data-node={n.id}
                data-selection-state={isSelected ? 'selected' : isHovered ? 'hover' : 'idle'}
                transform={nodeTransform}
                role="button"
                tabIndex={0}
                aria-label={isAggregate ? `${label}，包含 ${n.aggregateCount} 条记忆` : `${label}，${n.path || ''}`}
                aria-pressed={isSelected}
                style={{
                  cursor: 'pointer',
                  opacity: dim ? 0.22 : 1,
                  transition: 'opacity 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                onMouseEnter={() => setHoveredId(n.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(n.id)}
                onBlur={() => setHoveredId(null)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    triggerNodeSelect();
                  }
                }}
                onClick={triggerNodeSelect}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  if (!isAggregate && n.path) onOpenFile?.(n.path);
                }}
              >
                <title>{isAggregate ? `${label} · ${n.aggregateCount} 条记忆（点击展开）` : `${label} · ${n.path || ''}（双击打开）`}</title>
                <circle r={Math.max(n.r + 6, 16)} fill="transparent" pointerEvents="all" />
                {isCommitHit && (
                  <circle
                    r={n.r + 4.5}
                    fill="none"
                    stroke="var(--memory-scene-accent)"
                    strokeWidth="1.25"
                    opacity="0.78"
                  />
                )}
                {(isHovered || isSelected) && (
                  <circle
                    r={n.r + (isAggregate ? 6 : 4)}
                    fill="none"
                    stroke={nodeAccentColor(n.tier)}
                    strokeWidth="1.15"
                    opacity="0.72"
                  />
                )}
                {isAggregate ? (
                  <g className="plm-agg-capsule">
                    {/* 方案 A：同心双环星核（极细实线外轨道环 + 3 颗微卫星点 + 深邃实心内核） */}
                    <circle
                      r={n.r + 3.4}
                      fill="none"
                      stroke={isSelected || isHovered || isSearchHit ? 'var(--memory-scene-accent)' : 'var(--memory-scene-ring)'}
                      strokeWidth="0.9"
                      strokeOpacity={isSelected || isHovered || isSearchHit ? 0.78 : 0.42}
                      style={{ transition: 'stroke 220ms ease, stroke-opacity 220ms ease' }}
                    />
                    {[0, 120, 240].map((deg) => {
                      const rad = ((deg - 45) * Math.PI) / 180;
                      const orbitR = n.r + 3.4;
                      return (
                        <circle
                          key={deg}
                          cx={(Math.cos(rad) * orbitR).toFixed(2)}
                          cy={(Math.sin(rad) * orbitR).toFixed(2)}
                          r="1.35"
                          fill={isSelected || isHovered || isSearchHit ? 'var(--memory-scene-accent)' : 'var(--memory-scene-fg-muted)'}
                          opacity={isSelected || isHovered || isSearchHit ? 0.95 : 0.72}
                          pointerEvents="none"
                        />
                      );
                    })}
                    <circle
                      r={n.r}
                      fill={nodeFillColor(n.tier, true)}
                      stroke={isSelected || isSearchHit ? 'var(--memory-scene-accent)' : 'var(--memory-scene-ring)'}
                      strokeWidth={isSelected || isSearchHit ? 1.8 : 1.15}
                      style={{ transition: 'stroke 220ms ease, stroke-width 220ms ease' }}
                    />
                    <text
                      y="3.3"
                      textAnchor="middle"
                      fill="var(--memory-scene-fg)"
                      fontSize="8.5"
                      fontWeight="700"
                      fontFamily="var(--plm-mono)"
                      pointerEvents="none"
                    >
                      {formatAggregateCount(n.aggregateCount)}
                    </text>
                  </g>
                ) : (
                  <circle
                    r={n.r}
                    fill={nodeFillColor(n.tier, false)}
                    stroke={isSelected || isSearchHit ? 'var(--memory-scene-accent)' : 'var(--memory-scene-ring)'}
                    strokeWidth={isSelected || isSearchHit ? 2 : 1}
                    style={{ transition: 'stroke 220ms ease, stroke-width 220ms ease' }}
                  />
                )}
                <text
                  y={n.r + (isAggregate ? 14.5 : 12)}
                  textAnchor="middle"
                  fill={isHovered || isCommitHit || isSelected || isSearchHit ? 'var(--memory-scene-fg)' : 'var(--memory-scene-fg-muted)'}
                  fontWeight={isHovered || isCommitHit || isSelected ? '600' : '400'}
                  fontSize="9"
                  pointerEvents="none"
                >
                  {shortLabel}
                </text>
              </g>
            );
          })}
          </g>
        </svg>
        {/* 正确光学叠层：先由中层反色扭曲底层 SVG 文字/球体，再由顶层 WebGL2 纯净叠加红橙/暖白/冰青蓝棱镜色散光环 */}
        <div ref={arrivalOverlayRef} className="plm-arrival-overlay" aria-hidden="true" />
        <canvas ref={fxCanvasRef} className="plm-prismatic-canvas" aria-hidden="true" />
      </div>

      {hovered && (
        <div className="plm-hover-card" data-visualization="hover-readout">
          <div className="plm-hover-card-path">{hovered.path || hovered.group}</div>
          <div className="plm-hover-card-title">{hovered.label || hovered.path || '记忆区域'}</div>
          {hovered.description && (
            <div style={{ color: 'var(--plm-topo-ink-2)', fontSize: 11, marginBottom: 3 }}>{hovered.description}</div>
          )}
          <div className="plm-hover-card-meta">
            {hovered.kind === 'aggregate'
              ? `${formatAggregateCount(hovered.aggregateCount)} 篇记忆 · 点击下钻`
              : `${hovered.tier === 'core' ? '核心记忆' : hovered.tier === 'skill' ? '技能' : '外部记忆'} · ${hovered.bodyChars ?? hovered.chars} 字${hovered.limit ? ` / ${hovered.limit}` : ''} · 双击打开`}
          </div>
        </div>
      )}

      {/* 左下角 Letta 同款三列比例图例 */}
      <div className="plm-letta-legend" aria-label="图谱图例">
        <div className="plm-letta-legend-col">
          <div className="plm-letta-legend-head">节点</div>
          <div className="plm-letta-legend-row">
            <span className="plm-letta-dot-slot"><i className="plm-letta-dot" style={{ width: 10, height: 10, background: 'var(--memory-scene-core-fill)' }} /></span>
            <span>核心</span>
          </div>
          <div className="plm-letta-legend-row">
            <span className="plm-letta-dot-slot"><i className="plm-letta-dot" style={{ width: 10, height: 10, background: 'var(--memory-scene-external-fill)' }} /></span>
            <span>外部</span>
          </div>
          <div className="plm-letta-legend-row">
            <span className="plm-letta-dot-slot"><i className="plm-letta-dot" style={{ width: 10, height: 10, background: 'var(--memory-scene-skill-fill)' }} /></span>
            <span>技能</span>
          </div>
        </div>
        <div className="plm-letta-legend-col">
          <div className="plm-letta-legend-head">文件长度</div>
          <div className="plm-letta-legend-row">
            <span className="plm-letta-dot-slot"><i className="plm-letta-dot" style={{ width: 18, height: 18, background: 'var(--memory-scene-external-fill)' }} /></span>
            <span>10k</span>
          </div>
          <div className="plm-letta-legend-row">
            <span className="plm-letta-dot-slot"><i className="plm-letta-dot" style={{ width: 14, height: 14, background: 'var(--memory-scene-external-fill)' }} /></span>
            <span>5k</span>
          </div>
          <div className="plm-letta-legend-row">
            <span className="plm-letta-dot-slot"><i className="plm-letta-dot" style={{ width: 10, height: 10, background: 'var(--memory-scene-external-fill)' }} /></span>
            <span>0k</span>
          </div>
        </div>
        <div className="plm-letta-legend-col">
          <div className="plm-letta-legend-head">地图</div>
          <div className="plm-letta-legend-row">
            <span className="plm-letta-line-sample" />
            <span>引用</span>
          </div>
          <div className="plm-letta-legend-row">
            <span className="plm-letta-box-sample" />
            <span>分组</span>
          </div>
        </div>
      </div>

      {/* 右下角 Letta 极简缩放按钮 */}
      <div className="plm-letta-zoom" role="group" aria-label="图谱缩放">
        <button type="button" title="放大" onClick={() => graphControlsRef?.current?.zoomIn?.()}>+</button>
        <button type="button" title="缩小" onClick={() => graphControlsRef?.current?.zoomOut?.()}>−</button>
        <button type="button" className="is-small-txt" title="适配画布" onClick={() => graphControlsRef?.current?.fit?.()}>FIT</button>
      </div>
    </div>
  );
}

function GraphWorkspace({ bodyId, graph, files, highlightedPaths, externalFocusPath = '', loadError, loading, onRetry, onOpenFile }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState('all');
  const [expandedPath, setExpandedPath] = useState([]);
  const [selectedNodeId, setSelectedNodeId] = useState('');
  const [clusterSummaries, setClusterSummaries] = useState({});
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
  const rawSceneGraph = useMemo(
    () => createGraphSceneView(visibleGraph, hierarchy, expandedPath),
    [visibleGraph, hierarchy, expandedPath],
  );

  // 为当前可见的零散碎片收纳簇异步请求 AI 简短分类总结（4~8字），命中本地缓存毫秒级返回
  const visibleClustersKey = useMemo(() => {
    const aggs = rawSceneGraph.nodes.filter((n) => n.kind === 'aggregate' && Array.isArray(n.memberItems) && n.memberItems.length > 0);
    return aggs.map((n) => `${n.id}:${n.clusterHash || ''}`).join('|');
  }, [rawSceneGraph.nodes]);

  useEffect(() => {
    if (!bodyId || !visibleClustersKey) return undefined;
    const clusters = rawSceneGraph.nodes
      .filter((n) => n.kind === 'aggregate' && Array.isArray(n.memberItems) && n.memberItems.length > 0)
      .filter((n) => !clusterSummaries[n.clusterHash || n.id])
      .map((n) => ({
        id: n.id,
        hash: n.clusterHash || n.id,
        group: n.group,
        items: n.memberItems,
      }));
    if (clusters.length === 0) return undefined;
    let alive = true;
    palimpsestRpc('memory:summarizeClusters', { bodyId, clusters })
      .then((res) => {
        if (!alive || !res?.summaries) return;
        setClusterSummaries((prev) => {
          const next = { ...prev };
          for (const cl of clusters) {
            const sum = res.summaries[cl.id];
            if (sum?.label) next[cl.hash] = sum;
          }
          return next;
        });
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [bodyId, visibleClustersKey]);

  const sceneGraph = useMemo(() => ({
    ...rawSceneGraph,
    nodes: rawSceneGraph.nodes.map((node) => {
      if (node.kind !== 'aggregate') return node;
      const aiSum = clusterSummaries[node.clusterHash || node.id];
      if (!aiSum) return node;
      return {
        ...node,
        label: aiSum.label || node.label,
        description: aiSum.summary || node.description,
      };
    }),
  }), [rawSceneGraph, clusterSummaries]);

  const fileMetaMap = useMemo(() => new Map(files.map((file) => [file.path, file])), [files]);
  const graphLayout = useMemo(
    () => computeGraphLayout(sceneGraph.nodes, fileMetaMap),
    [sceneGraph, fileMetaMap],
  );
  const effectiveHighlightedPaths = useMemo(() => {
    if (!externalFocusPath) return highlightedPaths;
    return [...new Set([...(highlightedPaths || []), externalFocusPath])];
  }, [highlightedPaths, externalFocusPath]);

  const query = searchQuery.trim().toLocaleLowerCase();
  const matchingNodes = useMemo(() => {
    if (!query) return [];
    return visibleGraph.nodes.filter((node) => [node.label, node.path, node.description]
      .some((value) => String(value || '').toLocaleLowerCase().includes(query)));
  }, [query, visibleGraph]);
  const matchingNodeIds = useMemo(() => new Set(matchingNodes.map((node) => node.id)), [matchingNodes]);
  const selectedNode = visibleGraph.nodes.find((node) => node.id === selectedNodeId) || null;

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

  const revealNode = (node) => {
    if (!node) return;
    setExpandedPath(hierarchy.pathByNodeId.get(node.id)?.slice(0, -1) || []);
    setSelectedNodeId(node.id);
  };

  const activateSceneNode = (nodeId) => {
    if (hierarchy.aggregateIds.has(nodeId)) {
      setExpandedPath([...sceneGraph.expandedPath, nodeId]);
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
      return;
    }
    const firstMatch = visibleGraph.nodes.find((node) => [node.label, node.path, node.description]
      .some((field) => String(field || '').toLocaleLowerCase().includes(normalized)));
    if (firstMatch) revealNode(firstMatch);
    else {
      setSelectedNodeId('');
      setExpandedPath([]);
    }
  };

  const returnToBreadcrumb = (index) => {
    setExpandedPath(sceneGraph.expandedPath.slice(0, index));
    setSelectedNodeId('');
  };

  return (
    <div className="plm-pane memory-graph-pane" data-visualization="graph-console">
      <div className="memory-graph-surface" data-visualization="view-stage">
        {/* 画布顶部轻量悬浮搜索 / 分组筛选微条 */}
        <div className="plm-canvas-float-top">
          <div className="plm-canvas-float-group">
            <input
              type="search"
              className="plm-float-input"
              value={searchQuery}
              onChange={(event) => updateSearch(event.target.value)}
              placeholder="搜索记忆节点…"
              aria-label="搜索记忆节点"
            />
            <select
              className="plm-float-select"
              value={groupFilter}
              onChange={(event) => {
                setGroupFilter(event.target.value);
                setExpandedPath([]);
                setSelectedNodeId('');
              }}
              aria-label="按分类筛选图谱"
            >
              <option value="all">全部分类</option>
              {groups.map((group) => <option key={group} value={group}>{group}</option>)}
            </select>
            {selectedNode && (
              <button
                type="button"
                className="plm-btn plm-btn-sm"
                style={{ height: 28, background: 'color-mix(in srgb, var(--memory-scene-canvas) 92%, transparent)' }}
                onClick={() => onOpenFile(selectedNode.path)}
              >
                打开 {selectedNode.label || selectedNode.path}
              </button>
            )}
          </div>
        </div>

        {/* 下钻面包屑（仅下钻时浮现） */}
        {sceneGraph.breadcrumbs.length > 1 && (
          <nav className="plm-float-crumb-bar" aria-label="图谱层级">
            {sceneGraph.breadcrumbs.map((crumb, index) => (
              <React.Fragment key={crumb.id || 'overview'}>
                {index > 0 && <span aria-hidden="true">/</span>}
                <button
                  type="button"
                  className={index === sceneGraph.breadcrumbs.length - 1 ? 'is-current' : ''}
                  onClick={() => returnToBreadcrumb(index)}
                >
                  {crumb.label}
                </button>
              </React.Fragment>
            ))}
          </nav>
        )}

        {visibleGraph.nodes.length === 0 ? (
          <div className="memory-graph-empty" role={loadError ? 'alert' : 'status'}>
            <strong>{loading ? '正在加载记忆图谱' : loadError ? '图谱加载失败' : '还没有可展示的记忆'}</strong>
            <span>{loading ? '正在整理节点与最近更改…' : loadError || '添加或导入记忆后，分类图谱会显示在这里。'}</span>
            {!loading && loadError && <button type="button" className="plm-btn plm-btn-sm" onClick={onRetry}>重试</button>}
          </div>
        ) : (
          <GraphCanvas
            graph={sceneGraph}
            layout={graphLayout}
            highlightedPaths={effectiveHighlightedPaths}
            matchingNodeIds={matchingNodeIds}
            selectedNodeId={selectedNodeId}
            bloomKey={`${groupFilter}:${sceneGraph.expandedPath.join('/') || 'root'}`}
            onSelectNode={activateSceneNode}
            onOpenFile={onOpenFile}
            onBackgroundClick={() => {
              if (sceneGraph.expandedPath.length > 0) {
                returnToBreadcrumb(sceneGraph.expandedPath.length - 1);
              } else if (selectedNodeId) {
                setSelectedNodeId('');
              }
            }}
            graphControlsRef={graphControlsRef}
          />
        )}
      </div>
    </div>
  );
}

function normalizePosixPath(rawPath = '') {
  const parts = String(rawPath || '').replace(/\\/g, '/').split('/');
  const out = [];
  for (const part of parts) {
    if (!part || part === '.') continue;
    if (part === '..') {
      if (out.length > 0) out.pop();
    } else {
      out.push(part);
    }
  }
  return out.join('/');
}

function resolveMemoryLinkTarget(rawHref = '', fromPath = '', fileMetaMap = null) {
  const trimmed = String(rawHref || '').trim();
  const hashIdx = trimmed.indexOf('#');
  const rawTarget = (hashIdx >= 0 ? trimmed.slice(0, hashIdx) : trimmed).trim();
  const anchor = hashIdx >= 0 ? trimmed.slice(hashIdx + 1) : '';
  if (!rawTarget) return { resolved: '', exists: false, tier: 'external', anchor };

  const fromNorm = normalizePosixPath(fromPath);
  const fromDir = fromNorm.includes('/') ? fromNorm.slice(0, fromNorm.lastIndexOf('/')) : '';
  const combined = rawTarget.startsWith('/')
    ? normalizePosixPath(rawTarget.slice(1))
    : normalizePosixPath(fromDir ? `${fromDir}/${rawTarget}` : rawTarget);
  const rootFallback = normalizePosixPath(rawTarget.replace(/^\.?\//, ''));

  const candidates = [combined];
  if (!combined.endsWith('.md')) candidates.push(`${combined}.md`);
  if (rootFallback && rootFallback !== combined) {
    candidates.push(rootFallback);
    if (!rootFallback.endsWith('.md')) candidates.push(`${rootFallback}.md`);
  }

  if (fileMetaMap && fileMetaMap.size > 0) {
    for (const c of candidates) {
      const hit = fileMetaMap.get(c);
      if (hit) {
        return { resolved: hit.path, exists: true, tier: hit.tier || 'external', anchor };
      }
    }
  }
  return { resolved: combined || rootFallback, exists: false, tier: 'external', anchor };
}

function formatDiffHunkLabel(hunkText = '') {
  const m = String(hunkText || '').match(/@@\s+-\d+(?:,\d+)?\s+\+(\d+)(?:,\d+)?\s+@@/);
  if (!m) return String(hunkText || '').trim();
  const startLine = Number(m[1] || 1);
  if (startLine <= 1) return 'File start';
  return `${startLine - 1} unmodified lines`;
}

function renderDiffLineText(text, currentFilePath, fileMetaMap, onOpenFile) {
  const str = String(text ?? '');
  const regex = /(\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|\[\[([^\]]+)\]\]|\*\*[^*]+\*\*)/g;
  const parts = [];
  let last = 0;
  let m;
  let k = 0;
  while ((m = regex.exec(str)) !== null) {
    if (m.index > last) parts.push(str.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith('**')) {
      parts.push(<span key={k++} className="plm-diff-bold">{tok}</span>);
    } else if (m[4]) {
      const [rawT] = m[4].split('|');
      const info = resolveMemoryLinkTarget(rawT, currentFilePath, fileMetaMap);
      const cls = `plm-diff-link ${info.exists ? (info.tier === 'core' ? 'is-core' : '') : 'is-missing'}`;
      parts.push(
        <button
          key={k++}
          type="button"
          className={cls}
          title={info.exists ? `跳转到 ${info.resolved}` : `未找到记忆文件：${info.resolved}`}
          onClick={(e) => {
            e.stopPropagation();
            if (info.resolved) onOpenFile?.(info.resolved);
          }}
        >
          {tok}
        </button>,
      );
    } else {
      const href = m[3];
      if (/^(https?:|mailto:)/i.test(href)) {
        parts.push(tok);
      } else {
        const info = resolveMemoryLinkTarget(href, currentFilePath, fileMetaMap);
        const cls = `plm-diff-link ${info.exists ? (info.tier === 'core' ? 'is-core' : '') : 'is-missing'}`;
        parts.push(
          <button
            key={k++}
            type="button"
            className={cls}
            title={info.exists ? `跳转到 ${info.resolved}` : `未找到记忆文件：${info.resolved}`}
            onClick={(e) => {
              e.stopPropagation();
              if (info.resolved) onOpenFile?.(info.resolved);
            }}
          >
            {tok}
          </button>,
        );
      }
    }
    last = m.index + tok.length;
  }
  if (last === 0) return str;
  if (last < str.length) parts.push(str.slice(last));
  return parts;
}

function classifyCommitSource(commit = {}) {
  const msg = String(commit.message || '').toLowerCase();
  if (msg.startsWith('dream') || msg.includes('reflection') || msg.includes('梦境')) {
    return { key: 'dream', label: 'Dreaming', cls: 'is-dream' };
  }
  if (msg.startsWith('scribe') || msg.includes('潜意识') || msg.includes('微沉淀')) {
    return { key: 'scribe', label: 'Scribe', cls: 'is-scribe' };
  }
  if (msg.startsWith('import') || msg.includes('导入') || msg.includes('归并')) {
    return { key: 'import', label: 'Import', cls: 'is-import' };
  }
  if (msg.startsWith('rollback') || msg.includes('恢复') || msg.includes('回滚')) {
    return { key: 'rollback', label: 'Rollback', cls: 'is-rollback' };
  }
  return { key: 'manual', label: 'Manual', cls: '' };
}

function renderDiffFilesList({
  files = [],
  fileMetaMap = null,
  expandedFiles,
  toggleFileExpand,
  onOpenFile,
  onRollbackFile,
  rollbackHash,
  rollingBack,
  setRollingBack,
  onQuickFeedback,
}) {
  const [correctingPath, setCorrectingPath] = useState('');
  const [correctNote, setCorrectNote] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);

  return (files || []).map((f) => {
    const open = expandedFiles.has(f.path);
    const isCorrecting = correctingPath === f.path;
    return (
      <div key={f.path} className="plm-diff-item">
        <div className="plm-diff-item-head" onClick={() => toggleFileExpand(f.path)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0, flex: 1 }}>
            <span style={{ fontSize: 10, color: 'var(--plm-topo-ink-3)', width: 10, flexShrink: 0 }}>
              {open ? '▾' : '▸'}
            </span>
            <span className="plm-diff-path" title={f.path}>{f.path}</span>
          </div>
          <div className="plm-diff-head-actions">
            <span style={{ display: 'inline-flex', gap: 5, marginRight: 4, fontSize: 11, fontFamily: 'var(--plm-mono)', fontVariantNumeric: 'tabular-nums' }}>
              {f.additions > 0 && <span style={{ color: 'var(--plm-topo-ok)' }}>+{f.additions}</span>}
              {f.deletions > 0 && <span style={{ color: 'var(--plm-topo-alert)' }}>−{f.deletions}</span>}
            </span>
            {onOpenFile && (
              <button
                type="button"
                className="plm-diff-act-btn"
                title="打开并编辑此文件"
                aria-label="编辑文件"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenFile(f.path);
                }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
              </button>
            )}
            {f.status !== 'deleted' && onRollbackFile && rollbackHash && (
              <button
                type="button"
                className="plm-diff-act-btn"
                title={rollingBack === f.path ? '正在恢复…' : '回滚此文件到当前版本'}
                aria-label="回滚此文件"
                disabled={rollingBack === f.path}
                onClick={async (e) => {
                  e.stopPropagation();
                  setRollingBack(f.path);
                  try {
                    await onRollbackFile(f.path, rollbackHash);
                  } finally {
                    setRollingBack('');
                  }
                }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 7v6h6" />
                  <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
                </svg>
              </button>
            )}
            {onQuickFeedback && (
              <button
                type="button"
                className={`plm-diff-act-btn ${isCorrecting ? 'is-active' : ''}`}
                title="针对此改动记录一条矫正规则"
                aria-label="记录矫正规则"
                onClick={(e) => {
                  e.stopPropagation();
                  setCorrectingPath(isCorrecting ? '' : f.path);
                  setCorrectNote('');
                }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {isCorrecting && (
          <form
            className="plm-inline-correct"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!correctNote.trim()) return;
              setSubmittingNote(true);
              try {
                await onQuickFeedback(correctNote.trim(), `文件 ${f.path}`);
                setCorrectNote('');
                setCorrectingPath('');
              } finally {
                setSubmittingNote(false);
              }
            }}
          >
            <input
              placeholder={`指出 ${f.path} 哪里写偏了，沉淀为矫正规则…`}
              value={correctNote}
              onChange={(e) => setCorrectNote(e.target.value)}
              autoFocus
            />
            <button type="submit" className="plm-btn plm-btn-primary plm-btn-sm" disabled={submittingNote || !correctNote.trim()}>
              {submittingNote ? '保存…' : '记入规则'}
            </button>
          </form>
        )}

        {open && (
          <div className="plm-diff-body">
            {(f.lines || []).slice(0, 180).map((ln, idx) => (
              <div key={idx} className={`plm-diff-line ${ln.type}`}>
                {ln.type === 'hunk' ? (
                  <span>{formatDiffHunkLabel(ln.text)}</span>
                ) : (
                  <>
                    <span className="plm-ln">{ln.newNum ?? ln.oldNum ?? ''}</span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      {renderDiffLineText(ln.text, f.path, fileMetaMap, onOpenFile)}
                    </span>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  });
}

function DiffFilesList(props) {
  return renderDiffFilesList(props);
}

function HistoryPanel({
  bodyId,
  history,
  fileMetaMap = null,
  dreams = [],
  pendingAudits = [],
  feedbackList = [],
  overLimitFiles = [],
  onRefresh,
  onOpenFile,
  onRollbackFile,
  onCommitFilesChange,
  onApproveDream,
  onRejectDream,
  onRunDream,
  onApplyAudit,
  onRejectAudit,
  onAddFeedback,
  onDeleteFeedback,
  onOpenAuditModal,
}) {
  const commits = history?.commits || EMPTY_COMMITS;
  const pendingDreams = useMemo(() => dreams.filter((d) => d.status === 'pending_review'), [dreams]);

  const [deckTab, setDeckTab] = useState('history'); // history | pending | rules
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedHash, setSelectedHash] = useState(commits[0]?.hash || '');
  const [diff, setDiff] = useState(null);
  const [expandedFiles, setExpandedFiles] = useState(() => new Set());
  const [rollingBack, setRollingBack] = useState('');
  const [copiedHash, setCopiedHash] = useState(false);
  const [diffRequest, setDiffRequest] = useState(0);
  const [diffState, setDiffState] = useState('idle');

  const [selectedDreamId, setSelectedDreamId] = useState('');
  const [dreamExpandedFiles, setDreamExpandedFiles] = useState(() => new Set());
  const [dreamBusyId, setDreamBusyId] = useState('');
  const [newRuleText, setNewRuleText] = useState('');
  const [savingRule, setSavingRule] = useState(false);

  const filteredCommits = useMemo(() => {
    if (!selectedDate) return commits;
    return commits.filter((c) => String(c.date || c.isoDate || '').startsWith(selectedDate));
  }, [commits, selectedDate]);

  useEffect(() => {
    const list = filteredCommits.length > 0 ? filteredCommits : commits;
    if (list.length > 0 && (!selectedHash || !list.some((c) => c.hash === selectedHash))) {
      setSelectedHash(list[0].hash);
    } else if (list.length === 0) {
      setSelectedHash('');
      setDiff(null);
      setDiffState('idle');
      if (deckTab === 'history') onCommitFilesChange?.([]);
    }
  }, [commits, filteredCommits, selectedHash, deckTab]);

  useEffect(() => {
    if (pendingDreams.length > 0 && (!selectedDreamId || !pendingDreams.some((d) => d.id === selectedDreamId))) {
      setSelectedDreamId(pendingDreams[0].id);
      const firstPath = pendingDreams[0]?.files?.[0]?.path;
      setDreamExpandedFiles(firstPath ? new Set([firstPath]) : new Set());
    } else if (pendingDreams.length === 0) {
      setSelectedDreamId('');
    }
  }, [pendingDreams, selectedDreamId]);

  const activeDream = pendingDreams.find((d) => d.id === selectedDreamId) || pendingDreams[0] || null;

  // 切换到待审矫正时，左侧 3D 沙盘同步高亮待审 Dream PR 涉及的文件
  useEffect(() => {
    if (deckTab === 'pending') {
      const paths = (activeDream?.files || []).map((f) => f.path);
      onCommitFilesChange?.(paths);
    } else if (deckTab === 'history') {
      const paths = (diff?.files || []).map((f) => f.path);
      onCommitFilesChange?.(paths);
    } else {
      onCommitFilesChange?.([]);
    }
  }, [deckTab, activeDream, diff]);

  useEffect(() => {
    setSelectedDate('');
    setSelectedHash(commits[0]?.hash || '');
    setDiff(null);
    setDiffState('idle');
    setExpandedFiles(new Set());
  }, [bodyId]);

  useEffect(() => {
    if (!selectedHash || !commits.some((c) => c.hash === selectedHash)) return;
    let active = true;
    setDiff(null);
    setDiffState('loading');
    palimpsestRpc('memory:commitDiff', { bodyId, hash: selectedHash })
      .then((res) => {
        if (!active) return;
        setDiff(res);
        setDiffState('ready');
        setCopiedHash(false);
        const changedPaths = (res?.files || []).map((f) => f.path);
        if (deckTab === 'history') onCommitFilesChange?.(changedPaths);
        const firstPath = changedPaths[0];
        setExpandedFiles(firstPath ? new Set([firstPath]) : new Set());
      })
      .catch(() => {
        if (!active) return;
        setDiff(null);
        setDiffState('error');
        setExpandedFiles(new Set());
        if (deckTab === 'history') onCommitFilesChange?.([]);
      });
    return () => {
      active = false;
    };
  }, [bodyId, selectedHash, diffRequest, commits]);

  const toggleFileExpand = (filePath) => {
    setExpandedFiles((prev) => {
      const next = new Set(prev);
      if (next.has(filePath)) next.delete(filePath);
      else next.add(filePath);
      return next;
    });
  };

  const toggleDreamFileExpand = (filePath) => {
    setDreamExpandedFiles((prev) => {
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

  const diffSource = diff ? classifyCommitSource(diff) : null;
  const pendingTotal = pendingDreams.length + pendingAudits.length + overLimitFiles.length;

  return (
    <div className="plm-deck-pane">
      {/* 顶部工作台切换栏（Letta 风格紧凑标题 + 待审矫正/规则切换 + 刷新图标） */}
      <div className="plm-deck-tabs">
        <div className="plm-deck-tab-group" role="tablist" aria-label="记忆演化与矫正">
          <button
            type="button"
            role="tab"
            aria-selected={deckTab === 'history'}
            className={`plm-deck-tab ${deckTab === 'history' ? 'is-active' : ''}`}
            onClick={() => setDeckTab('history')}
          >
            <span>最近的内存更改</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={deckTab === 'pending'}
            className={`plm-deck-tab ${deckTab === 'pending' ? 'is-active' : ''}`}
            onClick={() => setDeckTab('pending')}
          >
            <span>待审矫正</span>
            {pendingTotal > 0 && <span className="plm-deck-count is-alert">{pendingTotal}</span>}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={deckTab === 'rules'}
            className={`plm-deck-tab ${deckTab === 'rules' ? 'is-active' : ''}`}
            onClick={() => setDeckTab('rules')}
          >
            <span>矫正规则</span>
            {feedbackList.length > 0 && <span className="plm-deck-count">{feedbackList.length}</span>}
          </button>
        </div>
        <button type="button" className="plm-deck-icon-btn" onClick={onRefresh} title="刷新演化记录" aria-label="刷新">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
            <polyline points="21 3 21 9 15 9" />
          </svg>
        </button>
      </div>

      <div className="plm-deck-body">
        {/* === Tab 1: 历史演化（Letta 纯 SVG 热力图 + 双圈靶心提交列表 + 语法着色 Diff） === */}
        {deckTab === 'history' && (
          <>
            {pendingDreams.length > 0 && (
              <div className="plm-pending-banner">
                <span>
                  检测到 <strong>{pendingDreams.length}</strong> 条梦境待审变更等待确认
                </span>
                <button
                  type="button"
                  className="plm-btn plm-btn-sm"
                  onClick={() => setDeckTab('pending')}
                >
                  前往审核 Diff →
                </button>
              </div>
            )}

            <div className="plm-deck-heatmap">
              {(() => {
                const cellSize = 11;
                const gap = 3;
                const step = cellSize + gap;
                const leftPad = 30;
                const topPad = 16;
                const svgW = Math.max(380, leftPad + weeks.length * step + 4);
                const svgH = topPad + 7 * step + 2;
                const heatFills = [
                  'var(--plm-heat-0)',
                  'var(--plm-heat-1)',
                  'var(--plm-heat-2)',
                  'var(--plm-heat-3)',
                  'var(--plm-heat-4)',
                ];
                return (
                  <svg className="plm-heatmap-svg" viewBox={`0 0 ${svgW} ${svgH}`} role="img" aria-label="近 6 个月记忆演化热力图">
                    {weeks.map((w, wi) => w.label ? (
                      <text
                        key={`m-${wi}`}
                        x={leftPad + wi * step}
                        y={11}
                        fontSize="10"
                        fill="var(--plm-topo-ink-2)"
                      >
                        {w.label}
                      </text>
                    ) : null)}
                    {[
                      [1, 'Mon'],
                      [3, 'Wed'],
                      [5, 'Fri'],
                    ].map(([row, lbl]) => (
                      <text
                        key={lbl}
                        x={leftPad - 5}
                        y={topPad + row * step + 9}
                        textAnchor="end"
                        fontSize="10"
                        fill="var(--plm-topo-ink-2)"
                      >
                        {lbl}
                      </text>
                    ))}
                    {weeks.map((w, wi) =>
                      w.cells.map((c) => {
                        const row = Number.isInteger(c.dow) ? c.dow : 0;
                        const isSel = selectedDate === c.date;
                        return (
                          <rect
                            key={c.date}
                            x={leftPad + wi * step}
                            y={topPad + row * step}
                            width={cellSize}
                            height={cellSize}
                            rx="2"
                            fill={heatFills[Math.max(0, Math.min(4, c.level || 0))]}
                            stroke={isSel ? 'var(--plm-topo-ink)' : 'none'}
                            strokeWidth={isSel ? 1.4 : 0}
                            className={c.count > 0 ? 'is-clickable' : undefined}
                            onClick={() => {
                              if (c.count > 0) setSelectedDate((prev) => (prev === c.date ? '' : c.date));
                            }}
                          >
                            <title>{`${c.date}：${c.count} 次记忆更改`}</title>
                          </rect>
                        );
                      })
                    )}
                  </svg>
                );
              })()}

              <div className="plm-heatmap-foot">
                <span>
                  {selectedDate ? (
                    <>
                      已筛选 {selectedDate}{' '}
                      <button
                        type="button"
                        style={{ border: 0, background: 'none', color: 'var(--plm-topo-amber)', cursor: 'pointer', padding: 0, fontSize: 11 }}
                        onClick={() => setSelectedDate('')}
                      >
                        清除
                      </button>
                    </>
                  ) : (
                    `${history?.totalLast6Months ?? commits.length} changes in the last 6 months`
                  )}
                </span>
                <span className="plm-heatmap-scale">
                  <span>Less</span>
                  <span className="plm-heatmap-swatch" style={{ background: 'var(--plm-heat-0)' }} />
                  <span className="plm-heatmap-swatch" style={{ background: 'var(--plm-heat-1)' }} />
                  <span className="plm-heatmap-swatch" style={{ background: 'var(--plm-heat-2)' }} />
                  <span className="plm-heatmap-swatch" style={{ background: 'var(--plm-heat-3)' }} />
                  <span className="plm-heatmap-swatch" style={{ background: 'var(--plm-heat-4)' }} />
                  <span>More</span>
                </span>
              </div>
            </div>

            <div className="plm-history-split">
              <div className="plm-commits">
                {filteredCommits.length === 0 ? (
                  <div style={{ fontSize: 12, color: 'var(--plm-topo-ink-3)', padding: '14px 8px' }}>
                    {selectedDate ? `${selectedDate} 暂无提交记录` : '暂无演化记录'}
                  </div>
                ) : (
                  filteredCommits.map((c) => {
                    const isActive = selectedHash === c.hash;
                    return (
                      <button
                        key={c.hash}
                        type="button"
                        className={`plm-commit-row ${isActive ? 'active' : ''}`}
                        onClick={() => setSelectedHash(c.hash)}
                      >
                        <span className="plm-commit-dot-wrap" aria-hidden="true">
                          {isActive ? <span className="plm-commit-bullseye" /> : <span className="plm-commit-idle-dot" />}
                        </span>
                        <div className="plm-commit-content">
                          <div className="plm-commit-msg" style={{ fontWeight: isActive ? 500 : 400 }}>
                            {c.message}
                          </div>
                          <div className="plm-commit-meta">
                            <span>{c.relativeTime}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="plm-diff-pane">
                {diff ? (
                  <>
                    <div className="plm-diff-meta">
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 12.5, lineHeight: 1.4 }}>{diff.message}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                          {diffSource && <span className={`plm-src-badge ${diffSource.cls}`}>{diffSource.label}</span>}
                          <span style={{ fontSize: 11, color: 'var(--plm-topo-ink-3)', fontFamily: 'var(--plm-mono)' }}>
                            {diff.relativeTime} · {(diff.files || []).length} files
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="plm-copy-hash-btn"
                        onClick={copyHash}
                        title="复制提交版本号"
                      >
                        <span>{copiedHash ? 'COPIED' : diff.shortHash}</span>
                      </button>
                    </div>

                    <DiffFilesList
                      files={diff.files || []}
                      fileMetaMap={fileMetaMap}
                      expandedFiles={expandedFiles}
                      toggleFileExpand={toggleFileExpand}
                      onOpenFile={onOpenFile}
                      onRollbackFile={onRollbackFile}
                      rollbackHash={diff.hash}
                      rollingBack={rollingBack}
                      setRollingBack={setRollingBack}
                      onQuickFeedback={onAddFeedback}
                    />
                  </>
                ) : diffState === 'loading' ? (
                  <div className="memory-history-message" role="status">正在读取差异详情…</div>
                ) : diffState === 'error' ? (
                  <div className="memory-history-message" role="alert">
                    <span>差异读取失败。</span>
                    <button type="button" className="plm-btn plm-btn-sm" onClick={() => setDiffRequest((n) => n + 1)}>重试</button>
                  </div>
                ) : (
                  <div className="memory-history-message">选择一条提交记录查看文件差异。</div>
                )}
              </div>
            </div>
          </>
        )}

        {/* === Tab 2: 待审矫正（统一审批收件箱：待审梦境 + 待审人设松绑提案 + 超限文件） === */}
        {deckTab === 'pending' && (
          <div className="plm-review-panel">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div>
                <div className="plm-imp-h2">待审核变更收件箱</div>
                <div className="plm-view-meta">确认无误后批准合并，驳回将自动清理隔离沙箱</div>
              </div>
              {onRunDream && (
                <button
                  type="button"
                  className="plm-btn plm-btn-sm"
                  disabled={dreamBusyId === '__run__'}
                  onClick={async () => {
                    setDreamBusyId('__run__');
                    try {
                      await onRunDream();
                    } finally {
                      setDreamBusyId('');
                    }
                  }}
                >
                  {dreamBusyId === '__run__' ? '整理中…' : '运行深度整理'}
                </button>
              )}
            </div>

            {pendingDreams.length === 0 && pendingAudits.length === 0 && overLimitFiles.length === 0 && (
              <div style={{ padding: '20px 14px', borderRadius: 8, background: 'var(--plm-topo-bg)', border: '1px dashed var(--plm-topo-line)', fontSize: 12.5, color: 'var(--plm-topo-ink-3)' }}>
                当前没有待审核的整理变更或超限文件。
              </div>
            )}

            {pendingAudits.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="plm-view-meta" style={{ fontWeight: 600, color: 'var(--plm-topo-ink-2)' }}>
                  待审核的人设修复（{pendingAudits.length}）
                </div>
                {pendingAudits.map((rep) => {
                  const paths = (rep.proposedUpdates || []).map((u) => u.path);
                  return (
                    <div key={rep.id} className="plm-review-card">
                      <div className="plm-review-card-head">
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span className="plm-src-badge is-import">无记忆审计</span>
                            <span className="plm-view-meta">{paths.length} 份文件修订</span>
                          </div>
                          <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4 }}>{rep.summary}</div>
                        </div>
                        <div className="plm-review-actions">
                          <button
                            type="button"
                            className="plm-btn plm-btn-sm"
                            disabled={dreamBusyId === rep.id}
                            onClick={async () => {
                              setDreamBusyId(rep.id);
                              try {
                                await onRejectAudit?.(rep.id);
                              } finally {
                                setDreamBusyId('');
                              }
                            }}
                          >
                            驳回
                          </button>
                          <button
                            type="button"
                            className="plm-btn plm-btn-primary plm-btn-sm"
                            disabled={dreamBusyId === rep.id || paths.length === 0}
                            onClick={async () => {
                              setDreamBusyId(rep.id);
                              try {
                                await onApplyAudit?.(rep.id, paths);
                              } finally {
                                setDreamBusyId('');
                              }
                            }}
                          >
                            {dreamBusyId === rep.id ? '应用中…' : '采纳提案'}
                          </button>
                        </div>
                      </div>
                      {(rep.proposedUpdates || []).slice(0, 4).map((upd, idx) => (
                        <div key={idx} className="plm-view-meta" style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                          <button
                            type="button"
                            style={{ border: 0, background: 'none', padding: 0, color: 'var(--plm-topo-cyan)', fontFamily: 'var(--plm-mono)', cursor: 'pointer', textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                            onClick={() => onOpenFile?.(upd.path)}
                          >
                            {upd.path}
                          </button>
                          <span>+{upd.addedLines?.length || 0} / −{upd.removedLines?.length || 0}</span>
                        </div>
                      ))}
                      {onOpenAuditModal && (
                        <button
                          type="button"
                          className="plm-btn plm-btn-sm"
                          style={{ alignSelf: 'flex-start' }}
                          onClick={onOpenAuditModal}
                        >
                          查看完整因果链与逐文件勾选 →
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {pendingDreams.length > 0 && (
              pendingDreams.map((d) => {
                const isSelected = activeDream?.id === d.id;
                return (
                  <div
                    key={d.id}
                    className="plm-review-card"
                    onClick={() => setSelectedDreamId(d.id)}
                  >
                    <div className="plm-review-card-head">
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span className="plm-src-badge is-dream">PENDING DREAM</span>
                          <span style={{ fontSize: 10.5, fontFamily: 'var(--plm-mono)', color: 'var(--plm-topo-ink-3)' }}>
                            {(d.files || []).length} 个文件变更
                          </span>
                        </div>
                        <div style={{ fontSize: 12.5, fontWeight: 600, marginTop: 4 }}>{d.summary || d.id}</div>
                      </div>
                      <div className="plm-review-actions">
                        <button
                          type="button"
                          className="plm-btn plm-btn-danger plm-btn-sm"
                          disabled={dreamBusyId === d.id}
                          onClick={async (e) => {
                            e.stopPropagation();
                            setDreamBusyId(d.id);
                            try {
                              await onRejectDream?.(d.id);
                            } finally {
                              setDreamBusyId('');
                            }
                          }}
                        >
                          驳回
                        </button>
                        <button
                          type="button"
                          className="plm-btn plm-btn-primary plm-btn-sm"
                          disabled={dreamBusyId === d.id}
                          onClick={async (e) => {
                            e.stopPropagation();
                            setDreamBusyId(d.id);
                            try {
                              await onApproveDream?.(d.id);
                            } finally {
                              setDreamBusyId('');
                            }
                          }}
                        >
                          {dreamBusyId === d.id ? '合并中…' : '批准合并'}
                        </button>
                      </div>
                    </div>

                    {isSelected && (d.files || []).length > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                        <DiffFilesList
                          files={d.files}
                          fileMetaMap={fileMetaMap}
                          expandedFiles={dreamExpandedFiles}
                          toggleFileExpand={toggleDreamFileExpand}
                          onOpenFile={onOpenFile}
                          onQuickFeedback={onAddFeedback}
                        />
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {overLimitFiles.length > 0 && (
              <div style={{ borderTop: '1px solid var(--plm-topo-line)', paddingTop: 10 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--plm-topo-amber)', marginBottom: 8 }}>
                  容量超限待精简（{overLimitFiles.length}）
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {overLimitFiles.map((f) => (
                    <div
                      key={f.path}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        padding: '6px 9px',
                        border: '1px solid var(--plm-topo-line)',
                        background: 'var(--plm-topo-bg)',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div className="plm-diff-path">{f.path}</div>
                        <div style={{ fontSize: 10.5, fontFamily: 'var(--plm-mono)', color: 'var(--plm-topo-alert)' }}>
                          {f.bodyChars ?? f.chars} / {f.limit} 字
                        </div>
                      </div>
                      <button type="button" className="plm-btn plm-btn-sm" onClick={() => onOpenFile?.(f.path)}>
                        去精简
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* === Tab 3: 矫正规则（Curator 反馈列表与快速写入） === */}
        {deckTab === 'rules' && (
          <div className="plm-review-panel">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>记忆矫正反馈（Curator Rules）</div>
                <div style={{ fontSize: 11, color: 'var(--plm-topo-ink-3)' }}>
                  记录 AI 写偏、过度固化或语气生硬的线索，供无记忆工作模型反查根因
                </div>
              </div>
              {onOpenAuditModal && (
                <button type="button" className="plm-btn plm-btn-primary plm-btn-sm" onClick={onOpenAuditModal}>
                  前往人设修复
                </button>
              )}
            </div>

            <form
              style={{ display: 'flex', gap: 6 }}
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newRuleText.trim()) return;
                setSavingRule(true);
                try {
                  await onAddFeedback?.(newRuleText.trim(), '手动添加矫正规则');
                  setNewRuleText('');
                } finally {
                  setSavingRule(false);
                }
              }}
            >
              <input
                className="plm-input"
                style={{ padding: '6px 9px', fontSize: 12 }}
                placeholder="例如：不要把随口吐槽的短期情绪写进长期人设…"
                value={newRuleText}
                onChange={(e) => setNewRuleText(e.target.value)}
              />
              <button type="submit" className="plm-btn plm-btn-sm" disabled={savingRule || !newRuleText.trim()}>
                {savingRule ? '写入…' : '添加'}
              </button>
            </form>

            {feedbackList.length === 0 ? (
              <div style={{ padding: '18px 12px', border: '1px dashed var(--plm-topo-line)', fontSize: 12, color: 'var(--plm-topo-ink-3)' }}>
                暂无待处理的矫正规则。你也可以在「历史演化」的任意文件 Diff 右上角点击「矫正」直接绑定线索。
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {feedbackList.map((fb) => (
                  <div
                    key={fb.id}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: 10,
                      padding: '8px 10px',
                      border: '1px solid var(--plm-topo-line)',
                      background: 'var(--plm-topo-bg)',
                    }}
                  >
                    <div style={{ minWidth: 0, fontSize: 12.2 }}>
                      <div>{fb.issue}</div>
                      {fb.context && (
                        <div style={{ fontSize: 10.5, fontFamily: 'var(--plm-mono)', color: 'var(--plm-topo-ink-3)', marginTop: 3 }}>
                          CTX // {fb.context}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      className="plm-btn plm-btn-sm"
                      onClick={() => onDeleteFeedback?.(fb.id)}
                    >
                      移除
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function renderInlineMd(text, linkCtx = null) {
  const parts = [];
  const regex = /(\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|\[\[([^\]]+)\]\]|`[^`]+`|\*\*[^*]+\*\*)/g;
  let last = 0;
  let m;
  let k = 0;
  const resolvedByHref = linkCtx?.resolvedByHref || null;
  const resolvedByTarget = linkCtx?.resolvedByTarget || null;

  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const tok = m[0];
    if (m[2] !== undefined && m[3] !== undefined) {
      const label = m[2];
      const href = m[3];
      if (/^(https?:|mailto:)/i.test(href)) {
        parts.push(
          <a
            key={k++}
            className="plm-md-link is-external"
            href={href}
            target="_blank"
            rel="noreferrer noopener"
            title={href}
          >
            {label} ↗
          </a>,
        );
      } else {
        const localInfo = resolveMemoryLinkTarget(href, linkCtx?.currentPath, linkCtx?.fileMetaMap);
        const backendHit = resolvedByHref?.get(href) || resolvedByTarget?.get(localInfo.resolved) || null;
        const exists = backendHit ? Boolean(backendHit.exists) : localInfo.exists;
        const target = backendHit?.target || localInfo.resolved;
        const anchor = backendHit?.anchor ?? localInfo.anchor;
        const tier = backendHit?.tier || localInfo.tier;
        const kind = backendHit?.kind || (exists ? tier : 'broken');
        const color = backendHit?.color || '';
        const desc = backendHit?.description || '';
        const cls = `plm-md-link ${exists ? (tier === 'core' ? 'is-core' : '') : 'is-missing'}`;
        const style = color ? { '--plm-link-accent': color } : undefined;
        const tip = exists
          ? `[${String(kind).toUpperCase()}] ${target}${anchor ? `#${anchor}` : ''}${desc ? ` — ${desc}` : ''}`
          : `死链 / 未找到目标文件：${target || href}`;
        const showHint = target && label !== target && !label.includes('/');
        parts.push(
          <button
            key={k++}
            type="button"
            className={cls}
            style={style}
            title={tip}
            onClick={() => linkCtx?.onNavigateLink?.(href, { resolved: target, exists, tier, kind, anchor })}
          >
            {kind && kind !== 'other' && exists && (
              <span className="plm-md-link-kind">{kind}</span>
            )}
            <span>{label}</span>
            {showHint && <span className="plm-md-link-path">({target}{anchor ? `#${anchor}` : ''})</span>}
          </button>,
        );
      }
    } else if (m[4] !== undefined) {
      const [rawTarget, alias] = m[4].split('|');
      const label = (alias || rawTarget || '').trim();
      const localInfo = resolveMemoryLinkTarget(rawTarget, linkCtx?.currentPath, linkCtx?.fileMetaMap);
      const backendHit = resolvedByTarget?.get(localInfo.resolved) || null;
      const exists = backendHit ? Boolean(backendHit.exists) : localInfo.exists;
      const target = backendHit?.target || localInfo.resolved;
      const tier = backendHit?.tier || localInfo.tier;
      const color = backendHit?.color || '';
      const cls = `plm-md-link ${exists ? (tier === 'core' ? 'is-core' : '') : 'is-missing'}`;
      const style = color ? { '--plm-link-accent': color } : undefined;
      parts.push(
        <button
          key={k++}
          type="button"
          className={cls}
          style={style}
          title={exists ? `跳转到记忆文件：${target}` : `未找到目标记忆文件：${target || rawTarget}`}
          onClick={() => linkCtx?.onNavigateLink?.(rawTarget, { resolved: target, exists, tier, anchor: localInfo.anchor })}
        >
          {label}
        </button>,
      );
    } else if (tok.startsWith('`')) {
      parts.push(<code key={k++}>{tok.slice(1, -1)}</code>);
    } else if (tok.startsWith('**')) {
      parts.push(<strong key={k++}>{tok.slice(2, -2)}</strong>);
    }
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

function SimpleMarkdownPreview({
  text,
  currentPath = '',
  fileMetaMap = null,
  resolvedLinks = [],
  activeAnchor = null,
  onNavigateLink = null,
}) {
  const containerRef = useRef(null);
  const linkCtx = useMemo(() => {
    const resolvedByHref = new Map();
    const resolvedByTarget = new Map();
    for (const item of resolvedLinks || []) {
      if (item?.href) resolvedByHref.set(item.href, item);
      if (item?.target) resolvedByTarget.set(item.target, item);
    }
    return { currentPath, fileMetaMap, resolvedByHref, resolvedByTarget, onNavigateLink };
  }, [currentPath, fileMetaMap, resolvedLinks, onNavigateLink]);

  useEffect(() => {
    if (!activeAnchor?.anchor || !containerRef.current) return;
    const hitEl = containerRef.current.querySelector('[data-anchor-hit="true"]');
    if (hitEl) {
      hitEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeAnchor, text]);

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

  const anchorNeedle = String(activeAnchor?.anchor || '').trim().toLowerCase();
  const isAnchorBlock = (block) => {
    if (!anchorNeedle) return false;
    const hay = block.type === 'ul' ? (block.items || []).join('\n') : String(block.text || '');
    return hay.toLowerCase().includes(anchorNeedle);
  };

  return (
    <div ref={containerRef} className="plm-md-preview">
      {blocks.map((b, idx) => {
        const hit = isAnchorBlock(b);
        const hitProps = hit ? { 'data-anchor-hit': 'true', className: 'plm-md-anchor-hit' } : {};
        if (b.type === 'fm') return <div key={idx} className="plm-fm-box">{b.text}</div>;
        if (b.type === 'h1') return <h1 key={idx} {...hitProps}>{renderInlineMd(b.text, linkCtx)}</h1>;
        if (b.type === 'h2') return <h2 key={idx} {...hitProps}>{renderInlineMd(b.text, linkCtx)}</h2>;
        if (b.type === 'h3') return <h3 key={idx} {...hitProps}>{renderInlineMd(b.text, linkCtx)}</h3>;
        if (b.type === 'code') return <pre key={idx} {...hitProps}><code>{b.text}</code></pre>;
        if (b.type === 'quote') return <blockquote key={idx} {...hitProps}>{renderInlineMd(b.text, linkCtx)}</blockquote>;
        if (b.type === 'ul') return <ul key={idx} {...hitProps}>{b.items.map((it, j) => <li key={j}>{renderInlineMd(it, linkCtx)}</li>)}</ul>;
        return <p key={idx} {...hitProps}>{renderInlineMd(b.text, linkCtx)}</p>;
      })}
    </div>
  );
}

/**
 * 顶部大标题旁极简 Portal 下拉菜单：切换独立记忆 AI 或直达管理/新建
 */
function BodySwitcherPopover({
  anchorEl,
  bodies,
  activeBodyId,
  useDocumentPortal,
  darkMode = false,
  onSelect,
  onOpenManage,
  onClose,
}) {
  const [pos, setPos] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!anchorEl) return;
    const rect = anchorEl.getBoundingClientRect();
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
    const left = Math.max(12, Math.min(vw - 292, rect.left));
    setPos({ top: rect.bottom + 8, left });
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

  return (
    <DshPortal useDocumentPortal={useDocumentPortal}>
      <div
        className="plm-dsh-popover"
        data-plm-theme={darkMode ? 'dark' : 'light'}
        style={{ top: pos.top, left: pos.left, width: 280 }}
      >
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
      </div>
    </DshPortal>
  );
}

export default function MemoryCenter({ useTheme, useMobile, useMediaQuery, useDocumentPortal } = {}) {
  const darkMode = useDshDarkMode(useTheme);
  const isMobile = useDshMobile(useMobile, useMediaQuery);
  const [activeBodyId, setActiveBodyId] = useState(() => getActiveCenterBodyId());
  const [status, setStatus] = useState(null);
  const [bodies, setBodies] = useState([]);
  const [mode, setMode] = useState('graph'); // graph | files | facts | recall
  const [files, setFiles] = useState([]);
  const [graph, setGraph] = useState({ nodes: [], edges: [] });
  const [graphLoading, setGraphLoading] = useState(true);
  const [history, setHistory] = useState(EMPTY_HISTORY);
  const [facts, setFacts] = useState([]);
  const [openLoops, setOpenLoops] = useState([]);
  const [dreams, setDreams] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // 页头记忆 AI 下拉切换器 & 3D 星辰空间 / 2D 蓝图切换 + 实时调用活动信号
  const switcherRef = useRef(null);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [splitDraft, setSplitDraft] = useState(null);
  const [limitsOpen, setLimitsOpen] = useState(false);
  const [activeCommitPaths, setActiveCommitPaths] = useState([]);
  const [recentActivity, setRecentActivity] = useState({ paths: [], kind: 'idle', at: 0 });

  // 文件编辑与原位阅读浮层状态（方案 C：右侧抽屉默认 + 一键放大居中弹窗）
  const [selectedPath, setSelectedPath] = useState('');
  const [fileNavHistory, setFileNavHistory] = useState([]);
  const [activeFileLinks, setActiveFileLinks] = useState([]);
  const [activeAnchorInfo, setActiveAnchorInfo] = useState(null);
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickMode, setQuickMode] = useState('drawer'); // drawer | modal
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
  const [bodiesTab, setBodiesTab] = useState('list'); // list | create | mount | backup
  const [backupPreselectBodyId, setBackupPreselectBodyId] = useState('');
  const [organizeTab, setOrganizeTab] = useState('audit'); // audit | lint | history
  const [organization, setOrganization] = useState(null);
  const [lintReport, setLintReport] = useState(null);
  const [feedbackList, setFeedbackList] = useState([]);
  const [auditReports, setAuditReports] = useState([]);
  const [auditNote, setAuditNote] = useState('');
  const [auditModelKey, setAuditModelKey] = useState('__default__');
  const [dreamFocusPrompt, setDreamFocusPrompt] = useState('');
  const [expandedDreamId, setExpandedDreamId] = useState('');
  const [auditDeselectedByReport, setAuditDeselectedByReport] = useState({});
  const [modelsInfo, setModelsInfo] = useState({ available: true, options: [], defaultSelection: null });
  const [turnFilter,setTurnFilter] = useState('');
  const [dshSessions, setDshSessions] = useState([]);
  const [auditSessionIds, setAuditSessionIds] = useState(() => new Set());
  const [auditJob, setAuditJob] = useState(null); // { jobId, status, stage, pages, requests, maxRequests, message }
  const auditPollTimerRef = useRef(null);
  const mountedRef = useRef(true);
  const activeAuditJobIdRef = useRef('');
  const stopAuditPolling = () => {
    if (auditPollTimerRef.current) {
      clearTimeout(auditPollTimerRef.current);
      auditPollTimerRef.current = null;
    }
  };
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      activeAuditJobIdRef.current = '';
      stopAuditPolling();
    };
  }, []);
  useEffect(() => {
    // 切换记忆体时停止旧任务轮询并清理追踪引用，避免过期回调覆盖新视图
    activeAuditJobIdRef.current = '';
    stopAuditPolling();
    setAuditJob(null);
    setBusy(false);
    setAuditSessionIds(new Set());
    setDshSessions([]);
    setSplitDraft(null);
  }, [activeBodyId]);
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
        setHistory(EMPTY_HISTORY);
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
      setHistory({ ...hi, bodyId: st.bodyId });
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
    setFileNavHistory([]);
    setActiveFileLinks([]);
    setActiveAnchorInfo(null);
    setQuickOpen(false);
    setRecallRes(null);
    setActiveCommitPaths([]);
    setHistory(EMPTY_HISTORY);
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

  const fileMetaMap = useMemo(() => new Map((files || []).map((f) => [f.path, f])), [files]);

  useEffect(() => {
    if (!quickOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setQuickOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickOpen]);

  const openFile = async (relPath, switchTab = true, bid = activeBodyId, options = {}) => {
    const rawStr = String(relPath || '');
    const hashIdx = rawStr.indexOf('#');
    const pathPart = hashIdx >= 0 ? rawStr.slice(0, hashIdx) : rawStr;
    const anchor = options.anchor ?? (hashIdx >= 0 ? rawStr.slice(hashIdx + 1) : '');
    const cleanPath = normalizePosixPath(pathPart);
    if (!cleanPath) return;
    if (options.pushHistory && selectedPath && selectedPath !== cleanPath) {
      setFileNavHistory((prev) => [...prev.slice(-19), selectedPath]);
    }
    setSelectedPath(cleanPath);
    if (options.inPlace) {
      setFileView(options.initialView || 'preview');
      setQuickOpen(true);
    } else if (switchTab) {
      setQuickOpen(false);
      setMode('files');
    }
    try {
      const data = await palimpsestRpc('memory:read', {
        bodyId: bid,
        path: cleanPath,
        anchor: anchor || undefined,
      });
      setContent(data.raw);
      setSavedContent(data.raw);
      setActiveFileLinks(Array.isArray(data.resolvedLinks) ? data.resolvedLinks : []);
      setActiveAnchorInfo(anchor ? { anchor, anchorLine: data.anchorLine || null } : null);
    } catch {
      if (options.fromLink) {
        setError(`未找到目标记忆文件：${cleanPath}`);
      }
    }
  };

  const openQuickFile = (relPath, options = {}) => {
    if (mode === 'files') {
      return openFile(relPath, false, activeBodyId, { pushHistory: true, ...options });
    }
    return openFile(relPath, false, activeBodyId, { inPlace: true, pushHistory: quickOpen, ...options });
  };

  const navigateMemoryLink = async (rawHref, fallbackInfo = null) => {
    const useInPlace = quickOpen || mode !== 'files';
    try {
      const res = await palimpsestRpc('memory:resolveLink', {
        bodyId: activeBodyId,
        fromPath: selectedPath,
        href: rawHref,
      });
      if (res?.external) return;
      if (!res?.exists || !res?.target) {
        setError(`死链 / 目标记忆文件不存在：${res?.target || fallbackInfo?.resolved || rawHref}`);
        return;
      }
      if (res.target === selectedPath && res.anchor) {
        setActiveAnchorInfo({ anchor: res.anchor, anchorLine: res.anchorLine || null });
        return;
      }
      await openFile(res.target, !useInPlace, activeBodyId, {
        inPlace: useInPlace,
        pushHistory: true,
        fromLink: true,
        anchor: res.anchor || '',
      });
    } catch {
      const fallbackPath = fallbackInfo?.resolved;
      if (!fallbackPath || !fallbackInfo?.exists) {
        setError(`目标记忆文件不存在：${fallbackPath || rawHref}`);
        return;
      }
      await openFile(fallbackPath, !useInPlace, activeBodyId, {
        inPlace: useInPlace,
        pushHistory: true,
        fromLink: true,
        anchor: fallbackInfo?.anchor || '',
      });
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
    <div
      className={`plm-root ${isMobile ? 'is-mobile' : ''}`}
      data-plm-theme={darkMode ? 'dark' : 'light'}
    >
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
          {/* Letta 风格单行轻量页头 */}
          <header className="plm-page-header">
            <div className="plm-page-top">
              <div className="plm-identity">
                <button
                  ref={switcherRef}
                  type="button"
                  className="plm-body-switcher"
                  onClick={() => setSwitcherOpen((v) => !v)}
                  title="切换或管理记忆 AI"
                >
                  <span className="plm-dsh-dot" style={{ width: 8, height: 8, background: currentBodyColor }} />
                  <h1 className="plm-page-title">{status?.agentName || '默认记忆助手'}</h1>
                  <svg
                    className="plm-switcher-caret"
                    width="13"
                    height="13"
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

                <div className="plm-page-meta">
                  <span>{status?.filesCount || 0} 篇记忆</span>
                  <span>·</span>
                  <span>{status?.factsStats?.active || 0} 条事实</span>
                </div>
              </div>

              <div className="plm-page-actions">
                <button
                  type="button"
                  className={`plm-header-limit-chip ${status?.overLimitCount > 0 ? 'is-warn' : ''}`}
                  onClick={() => setLimitsOpen((v) => !v)}
                  title="查看字数上限与拆分文档"
                >
                  <span>字数与分卷</span>
                  {status?.overLimitCount > 0 && <strong>({status.overLimitCount})</strong>}
                </button>

                <nav className="plm-seg-tabs" aria-label="记忆视图">
                  {[
                    ['graph', '图谱'],
                    ['files', '文件'],
                    ['facts', '事实'],
                    ['recall', '搜索'],
                  ].map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      className={`plm-seg-tab ${mode === k ? 'active' : ''}`}
                      onClick={() => setMode(k)}
                    >
                      {label}
                    </button>
                  ))}
                </nav>

                <button
                  type="button"
                  className="plm-header-limit-chip"
                  onClick={async () => {
                    setOrganizeTab('audit');
                    setModal('organize');
                    palimpsestRpc('curator:listModels').then(setModelsInfo).catch(() => {});
                    palimpsestRpc('curator:recalls', { bodyId: activeBodyId })
                      .then((r) => setDshSessions(r.sessions || []))
                      .catch(() => {});
                    palimpsestRpc('memory:lint', { bodyId: activeBodyId }).then(setLintReport).catch(() => {});
                  }}
                >
                  {(feedbackList.length > 0 || pendingDreams.length > 0 || auditReports.some((r) => r.status === 'pending_review')) && <span className="plm-badge-dot" />}
                  <span>整理</span>
                </button>
                <button type="button" className="plm-btn plm-btn-primary plm-btn-sm" onClick={() => setModal('import')}>
                  导入
                </button>
              </div>
            </div>
          </header>

          {switcherOpen && (
            <BodySwitcherPopover
              anchorEl={switcherRef.current}
              bodies={bodies}
              activeBodyId={activeBodyId}
              useDocumentPortal={useDocumentPortal}
              darkMode={darkMode}
              onSelect={(id) => {
                setActiveBodyId(id);
                setActiveCenterBodyId(id);
              }}
              onOpenManage={(tab) => openManageModal(tab)}
              onClose={() => setSwitcherOpen(false)}
            />
          )}

          {limitsOpen && (
            <div className="plm-memory-limits-drawer" role="dialog" aria-label="Memory limits">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <strong style={{ fontSize: 12, fontFamily: 'var(--plm-mono)', letterSpacing: '0.06em' }}>字数与分卷</strong>
                <button type="button" className="plm-btn plm-btn-sm" onClick={() => setLimitsOpen(false)}>关闭</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {files.filter((f) => f.limit || f.canSplit).length === 0 ? (
                  <div style={{ fontSize: 12, color: 'var(--plm-topo-ink-3)' }}>当前暂无带字数上限的核心记忆块。</div>
                ) : (
                  files
                    .filter((f) => f.limit || f.canSplit)
                    .sort((a, b) => (b.limitUsageRatio || 0) - (a.limitUsageRatio || 0))
                    .map((f) => (
                      <div key={f.path} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, fontSize: 11.5, fontFamily: 'var(--plm-mono)' }}>
                          <button
                            type="button"
                            style={{ background: 'none', border: 0, padding: 0, color: 'var(--plm-topo-ink)', cursor: 'pointer', textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                            onClick={() => {
                              setLimitsOpen(false);
                              openQuickFile(f.path);
                            }}
                          >
                            {f.path}
                          </button>
                          <span style={{ color: f.overLimit ? 'var(--plm-topo-alert)' : 'var(--plm-topo-ink-3)', flexShrink: 0 }}>
                            {f.bodyChars ?? f.chars} / {f.limit || 20000}
                          </span>
                          {f.canSplit && f.bodyChars > 256 && (
                            <button type="button" className="plm-btn plm-btn-sm" disabled={busy || content !== savedContent}
                              title={content !== savedContent ? '请先保存编辑' : '按字数拆分并保留索引'}
                              onClick={() => setSplitDraft({path:f.path, hash:f.contentHash, limit: Math.max(256, f.bodyChars > (f.limit || 20000) ? (f.limit || 20000) : Math.ceil(f.bodyChars / 2))})}>拆分</button>
                          )}
                        </div>
                        {splitDraft?.path === f.path && splitDraft.hash === f.contentHash && (
                          <div style={{fontSize:12, padding:'6px 0'}}>
                            每卷最多 <input type="number" min={256} max={f.bodyChars-1} style={{width:78}} value={splitDraft.limit}
                              onChange={e=>setSplitDraft({...splitDraft,limit:e.target.value})}/> 字，含导航
                            <div>备份原文后，原文件将变为分卷索引。</div>
                            <button type="button" className="plm-btn plm-btn-sm" disabled={busy} onClick={()=>setSplitDraft(null)}>取消</button>
                            <button type="button" className="plm-btn plm-btn-sm" disabled={busy || content !== savedContent || !(Number(splitDraft.limit)>=256 && Number(splitDraft.limit)<f.bodyChars)} onClick={async () => {
                              const value = splitDraft.limit;
                              setBusy(true);
                              try {
                                const result = await palimpsestRpc('memory:split', {bodyId:activeBodyId,path:f.path,limit:Number(value),contentHash:f.contentHash});
                                await loadAll(activeBodyId);
                                setLimitsOpen(false);
                                setNotice('已保留原入口，拆成 ' + result.count + ' 卷');
                                setSplitDraft(null);
                                await openQuickFile(f.path);
                              } catch (err) { setError(err.message); setLimitsOpen(false); }
                              finally { setBusy(false); }
                            }}>确认拆分</button>
                          </div>
                        )}
                        <div className="plm-cap-bar">
                          <div
                            className={`plm-cap-fill ${f.overLimit ? 'over' : (f.limitUsageRatio || 0) >= 0.85 ? 'warn' : ''}`}
                            style={{ width: `${Math.min(100, Math.round((f.limitUsageRatio || 0) * 100))}%` }}
                          />
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>
          )}

          {/* 主工作区 */}
          <main className="plm-stage" style={{ position: 'relative' }}>
            {mode === 'graph' && (
              <div className="plm-overview-grid" data-visualization-layout="primary">
                <GraphWorkspace
                  bodyId={activeBodyId}
                  graph={graph}
                  files={files}
                  highlightedPaths={activeCommitPaths}
                  externalFocusPath={quickOpen ? selectedPath : ''}
                  loadError={error}
                  loading={graphLoading}
                  onRetry={() => loadAll(activeBodyId)}
                  onOpenFile={(p) => openQuickFile(p)}
                />
                <HistoryPanel
                  key={activeBodyId}
                  bodyId={activeBodyId}
                  history={history.bodyId === activeBodyId ? history : EMPTY_HISTORY}
                  fileMetaMap={fileMetaMap}
                  dreams={dreams}
                  pendingAudits={auditReports.filter((r) => r.status === 'pending_review')}
                  feedbackList={feedbackList}
                  overLimitFiles={files.filter((f) => f.overLimit)}
                  onRefresh={() => loadAll(activeBodyId)}
                  onOpenFile={(p) => openQuickFile(p)}
                  onCommitFilesChange={setActiveCommitPaths}
                  onRollbackFile={async (filePath, hash) => {
                    const res = await palimpsestRpc('memory:rollbackFile', { bodyId: activeBodyId, path: filePath, hash });
                    setNotice(`已恢复 ${filePath} 至版本 ${res.restoredFrom}`);
                    await loadAll(activeBodyId);
                  }}
                  onApproveDream={async (runId) => {
                    await palimpsestRpc('dream:approve', { bodyId: activeBodyId, runId });
                    setNotice('已批准并合并梦境整理变更');
                    await loadAll(activeBodyId);
                  }}
                  onRejectDream={async (runId) => {
                    await palimpsestRpc('dream:reject', { bodyId: activeBodyId, runId });
                    setNotice('已驳回并清理该梦境沙箱');
                    await loadAll(activeBodyId);
                  }}
                  onRunDream={async () => {
                    await palimpsestRpc('dream:run', { bodyId: activeBodyId, forceLintOnly: false, mergePolicy: 'review' });
                    setNotice('AI 深度整理完成，请审阅待确认变更');
                    await loadAll(activeBodyId);
                  }}
                  onApplyAudit={async (reportId, selectedPaths) => {
                    await palimpsestRpc('curator:applyAuditReport', { bodyId: activeBodyId, reportId, selectedPaths });
                    setNotice(`已采纳 ${selectedPaths.length} 份文件的根因松绑方案`);
                    await loadAll(activeBodyId);
                  }}
                  onRejectAudit={async (reportId) => {
                    await palimpsestRpc('curator:rejectAuditReport', { bodyId: activeBodyId, reportId });
                    setNotice('已驳回该根因诊断提案');
                    await loadAll(activeBodyId);
                  }}
                  onAddFeedback={async (issue, context) => {
                    await palimpsestRpc('curator:addFeedback', { bodyId: activeBodyId, issue, context });
                    setNotice('已记入记忆矫正规则');
                    await loadAll(activeBodyId);
                  }}
                  onDeleteFeedback={async (id) => {
                    await palimpsestRpc('curator:deleteFeedback', { bodyId: activeBodyId, id });
                    setNotice('已移除该矫正规则');
                    await loadAll(activeBodyId);
                  }}
                  onOpenAuditModal={() => {
                    setOrganizeTab('audit');
                    setModal('organize');
                    palimpsestRpc('curator:listModels').then(setModelsInfo).catch(() => {});
                    palimpsestRpc('curator:recalls', { bodyId: activeBodyId })
                      .then((r) => setDshSessions(r.sessions || []))
                      .catch(() => {});
                  }}
                />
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                      {fileNavHistory.length > 0 && (
                        <button
                          type="button"
                          className="plm-btn plm-btn-sm"
                          title={`返回 ${fileNavHistory[fileNavHistory.length - 1]}`}
                          onClick={() => {
                            const prevPath = fileNavHistory[fileNavHistory.length - 1];
                            setFileNavHistory((stack) => stack.slice(0, -1));
                            if (prevPath) openFile(prevPath, false);
                          }}
                        >
                          ← 返回
                        </button>
                      )}
                      <span style={{ fontFamily: 'var(--plm-mono)', fontWeight: 600, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {selectedPath || '未选择文件'}
                      </span>
                      {activeAnchorInfo?.anchor && (
                        <span className="plm-src-badge is-import" title="已定位锚点">
                          #{activeAnchorInfo.anchor}{activeAnchorInfo.anchorLine ? ` · L${activeAnchorInfo.anchorLine}` : ''}
                        </span>
                      )}
                    </div>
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
                      {selectedPath === 'persona.md' && (
                        <button type="button" className="plm-btn plm-btn-sm" onClick={()=>setFileView('card')}>角色卡</button>
                      )}
                      {fileView !== 'preview' && (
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
                  {fileView === 'card' && selectedPath === 'persona.md' ? (
                      <CharacterCard value={content} onChange={setContent}/>
                    ) : fileView === 'preview' ? (
                    <SimpleMarkdownPreview
                      text={content}
                      currentPath={selectedPath}
                      fileMetaMap={fileMetaMap}
                      resolvedLinks={activeFileLinks}
                      activeAnchor={activeAnchorInfo}
                      onNavigateLink={navigateMemoryLink}
                    />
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
                            onClick={() => openQuickFile(String(f.source_path || '').split('#')[0])}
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
                            <button className="plm-btn plm-btn-sm" onClick={() => openQuickFile(r.path)}>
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
            {/* 方案 C：原位文件阅读与编辑浮层（默认右侧抽屉不遮左侧图谱，一键放大为居中宽幅弹窗） */}
            {quickOpen && selectedPath && (
              <div
                className={`plm-qv-overlay ${quickMode === 'modal' ? 'is-modal' : ''}`}
                onClick={(e) => {
                  if (quickMode === 'modal' && e.target === e.currentTarget) setQuickOpen(false);
                }}
              >
                <div
                  className={`plm-qv-panel ${quickMode === 'modal' ? 'is-modal' : 'is-drawer'}`}
                  role="dialog"
                  aria-label={`阅读 ${selectedPath}`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="plm-qv-head">
                    <div className="plm-qv-title-row">
                      {fileNavHistory.length > 0 && (
                        <button
                          type="button"
                          className="plm-btn plm-btn-sm"
                          title={`返回 ${fileNavHistory[fileNavHistory.length - 1]}`}
                          onClick={() => {
                            const prevPath = fileNavHistory[fileNavHistory.length - 1];
                            setFileNavHistory((stack) => stack.slice(0, -1));
                            if (prevPath) openFile(prevPath, false, activeBodyId, { inPlace: true });
                          }}
                        >
                          ← 返回
                        </button>
                      )}
                      <span className="plm-qv-path" title={selectedPath}>{selectedPath}</span>
                      {activeAnchorInfo?.anchor && (
                        <span className="plm-src-badge is-import">
                          #{activeAnchorInfo.anchor}{activeAnchorInfo.anchorLine ? ` · L${activeAnchorInfo.anchorLine}` : ''}
                        </span>
                      )}
                    </div>

                    <div className="plm-qv-actions">
                      <button
                        type="button"
                        className={`plm-btn plm-btn-sm ${fileView === 'preview' ? 'plm-btn-subtle' : ''}`}
                        onClick={() => setFileView('preview')}
                      >
                        阅读
                      </button>
                      <button
                        type="button"
                        className={`plm-btn plm-btn-sm ${fileView === 'edit' ? 'plm-btn-subtle' : ''}`}
                        onClick={() => setFileView('edit')}
                      >
                        编辑
                      </button>
                      {selectedPath === 'persona.md' && (
                        <button type="button" className="plm-btn plm-btn-sm" onClick={()=>setFileView('card')}>角色卡</button>
                      )}
                      {fileView !== 'preview' && (
                        <button
                          type="button"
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
                      <button
                        type="button"
                        className="plm-diff-act-btn"
                        title={quickMode === 'modal' ? '切回右侧抽屉（与图谱并排）' : '放大为居中宽幅弹窗'}
                        aria-label={quickMode === 'modal' ? '切回右侧抽屉' : '放大为居中弹窗'}
                        onClick={() => setQuickMode((m) => (m === 'modal' ? 'drawer' : 'modal'))}
                      >
                        {quickMode === 'modal' ? (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="3" width="18" height="18" rx="2" />
                            <line x1="12" y1="3" x2="12" y2="21" />
                          </svg>
                        ) : (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="15 3 21 3 21 9" />
                            <polyline points="9 21 3 21 3 15" />
                            <line x1="21" y1="3" x2="14" y2="10" />
                            <line x1="3" y1="21" x2="10" y2="14" />
                          </svg>
                        )}
                      </button>
                      <button
                        type="button"
                        className="plm-diff-act-btn"
                        title="在完整文件页打开"
                        aria-label="在完整文件页打开"
                        onClick={() => {
                          setQuickOpen(false);
                          setMode('files');
                        }}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                          <polyline points="15 3 21 3 21 9" />
                          <line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="plm-diff-act-btn"
                        title="关闭 (Esc)"
                        aria-label="关闭阅读窗口"
                        onClick={() => setQuickOpen(false)}
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  <div className="plm-qv-body">
                    {fileView === 'card' && selectedPath === 'persona.md' ? (
                      <CharacterCard value={content} onChange={setContent}/>
                    ) : fileView === 'preview' ? (
                      <SimpleMarkdownPreview
                        text={content}
                        currentPath={selectedPath}
                        fileMetaMap={fileMetaMap}
                        resolvedLinks={activeFileLinks}
                        activeAnchor={activeAnchorInfo}
                        onNavigateLink={navigateMemoryLink}
                      />
                    ) : (
                      <textarea
                        className="plm-qv-editor"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                      />
                    )}
                  </div>
                </div>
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
          useDocumentPortal={useDocumentPortal}
          useTheme={useTheme}
          useMobile={useMobile}
          useMediaQuery={useMediaQuery}
          onClose={() => setModal('')}
          onCompleted={() => loadAll(activeBodyId)}
        />
      )}

      {/* 弹窗：整理记忆 / 管理记忆 AI（宽裕留白 + 顶部无框 Tab） */}
      {(modal === 'organize' || modal === 'bodies') && (
        <DshPortal useDocumentPortal={useDocumentPortal}>
        <div
          className={`plm-modal-backdrop ${isMobile ? 'is-mobile' : ''}`}
          data-plm-theme={darkMode ? 'dark' : 'light'}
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
            className={`plm-modal plm-org-modal ${isMobile ? 'is-mobile' : ''} ${modal === 'organize' ? 'plm-modal-wide' : ''}`}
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
                    ['history', `整理${pendingDreams.length > 0 ? ` (${pendingDreams.length})` : ''}`],
                    ['audit', `人设修复${auditReports.some((r) => r.status === 'pending_review') ? ' · 待审' : feedbackList.length > 0 ? ` (${feedbackList.length})` : ''}`],
                    ['lint', '维护'],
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
                    ['backup', '备份与导入'],
                  ].map(([k, lbl]) => (
                    <button
                      key={k}
                      className={`plm-tab ${bodiesTab === k ? 'active' : ''}`}
                      onClick={() => {
                        resetDeleteFlow();
                        setEditingBodyId('');
                        if (k !== 'backup') setBackupPreselectBodyId('');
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
              {modal === 'organize' && error && (
                <div style={{ padding: '10px 12px', borderRadius: 8, background: 'rgba(220, 38, 38, 0.08)', border: '1px solid rgba(220, 38, 38, 0.28)', color: 'var(--plm-danger)', fontSize: 12.5, lineHeight: 1.6, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <span style={{ flex: 1 }}>{error}</span>
                  <button className="plm-btn plm-btn-sm" onClick={() => setError('')}>关闭</button>
                </div>
              )}
              {modal === 'organize' && !error && notice && (
                <div style={{ padding: '10px 12px', borderRadius: 8, background: 'var(--plm-surface)', border: '1px solid var(--plm-hairline)', color: 'var(--plm-fg-1)', fontSize: 12.5, lineHeight: 1.6, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <span style={{ flex: 1 }}>{notice}</span>
                  <button className="plm-btn plm-btn-sm" onClick={() => setNotice('')}>关闭</button>
                </div>
              )}
              {/* === 整理记忆：人设根因诊断 === */}
              {modal === 'organize' && organizeTab === 'audit' && (
                <>
                  <div className="plm-org-card">
                    <div style={{display:'flex',alignItems:'center',gap:10}}>
                      <div className="plm-imp-h2">人设修复</div>
                      <button type="button" className="plm-btn plm-btn-sm" disabled={busy || savedContent !== content}
                        onClick={()=>{setModal('');setFileView('card');openFile('persona.md');}}>编辑角色卡</button>
                    </div>
                    <div className="plm-view-meta">优先核对当轮人设、用户资料与表达风格，再检查相关召回。保留最近 7 天的回复快照。未选择时使用最近有证据的反馈会话。支持撤销。{status?.settings?.personaAuditThreshold ? `累计 ${status.settings.personaAuditThreshold} 条反馈自动运行。` : '当前仅手动运行。'}</div>
                  {dshSessions.length > 0 && (
                    <details style={{ fontSize: 12.5, color: 'var(--plm-fg-2)' }}>
                      <summary style={{ cursor: 'pointer' }}>
                        问题回复与召回记录（已选 {auditSessionIds.size} 条，最多 3 条）
                      </summary>
                      <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 150, overflowY: 'auto' }}>
                        <input type="search" className="plm-input" placeholder="搜索最近 7 天的对话摘要" value={turnFilter} onChange={e=>setTurnFilter(e.target.value)}/>
                        {dshSessions.filter(s=>s.title.includes(turnFilter.trim())).map((s) => {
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
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={s.title}>{new Date(s.at).toLocaleString()} · {s.title}</span>
                            </label>
                          );
                        })}
                      </div>
                    </details>
                  )}

                  <label className="plm-field">
                    <span className="plm-field-label">问题描述（可选）</span>
                    <textarea
                      className="plm-textarea"
                      rows={3}
                      placeholder="描述这次回复哪里不合适"
                      value={auditNote}
                      onChange={(e) => setAuditNote(e.target.value)}
                    />
                  </label>

                    {feedbackList.length > 0 && (
                      <details style={{ fontSize: 12.5, color: 'var(--plm-fg-2)' }}>
                        <summary style={{ cursor: 'pointer', fontWeight: 500 }}>
                          待处理反馈 · {feedbackList.length}
                        </summary>
                        <div className="plm-rule-list" style={{ marginTop: 8 }}>
                          {feedbackList.map((fb) => (
                            <div key={fb.id} className="plm-rule-item" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: '8px 0', gap: 10 }}>
                              <div className="plm-view-body" style={{ flex: 1 }}>
                                <div>{fb.issue}</div>
                                {fb.context && <div className="plm-view-meta" style={{ marginTop: 2 }}>语境：{fb.context}</div>}
                                {fb.evidenceSnapshot?.turns?.length > 0 && (
                                  <details className="plm-view-meta" style={{ marginTop: 4 }}>
                                    <summary style={{ cursor: 'pointer' }}>
                                      当轮证据（{fb.evidenceSnapshot.turns.length} 条原话
                                      {fb.evidenceSnapshot.core?.length ? ` · 核心资料 ${fb.evidenceSnapshot.core.length} 份` : ''}
                                      {fb.evidenceSnapshot.recalledPaths?.length ? ` · 召回 ${fb.evidenceSnapshot.recalledPaths.length} 份记忆` : ''}）
                                    </summary>
                                    <div style={{ marginTop: 4, padding: '6px 8px', borderRadius: 6, background: 'var(--plm-bg)', display: 'flex', flexDirection: 'column', gap: 3 }}>
                                      {fb.evidenceSnapshot.turns.map((t, idx) => (
                                        <div key={idx} style={{ fontSize: 11.5, lineHeight: 1.5 }}>
                                          <strong>{t.role === 'user' ? '用户' : 'AI'}：</strong>{t.text}
                                        </div>
                                      ))}
                                      {fb.evidenceSnapshot.core?.length > 0 && (
                                        <div>核心资料 · {fb.evidenceSnapshot.core.map(r=>r.path).join('、')}</div>
                                      )}
                                      {fb.evidenceSnapshot.recalledPaths?.length > 0 && (
                                        <div style={{ fontSize: 11, fontFamily: 'var(--plm-mono)', marginTop: 2 }}>
                                          召回：{fb.evidenceSnapshot.recalledPaths.join(', ')}
                                        </div>
                                      )}
                                    </div>
                                  </details>
                                )}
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
                      </details>
                    )}
                    <details className="plm-org-fold">
                      <summary>修复设置</summary>
                      <div className="plm-org-options">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, fontSize: 12.5, color: 'var(--plm-fg-2)' }}>
                    <span>累计反馈后自动修复 · 0 关闭</span>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      className="plm-input"
                      style={{ width: 72, padding: '4px 8px', textAlign: 'center' }}
                      defaultValue={status?.settings?.personaAuditThreshold ?? 3}
                      key={`threshold-${status?.settings?.personaAuditThreshold ?? 3}`}
                      onBlur={async (e) => {
                        const val = Math.max(0, Math.min(20, Math.floor(Number(e.target.value) || 0)));
                        if (val === (status?.settings?.personaAuditThreshold ?? 3)) return;
                        try {
                          await palimpsestRpc('settings:update', { personaAuditThreshold: val });
                          setNotice(val > 0 ? `已设置攒满 ${val} 条反馈自动修复` : '已关闭自动根因诊断，仅保留手动触发');
                          await loadAll(activeBodyId);
                        } catch (err) {
                          setError(err.message);
                        }
                      }}
                    />
                  </div>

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

                      </div>
                    </details>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <button
                        className="plm-btn plm-btn-primary"
                        disabled={busy || auditJob?.status === 'running'}
                        onClick={async () => {
                          stopAuditPolling();
                          setBusy(true);
                          setError('');
                          setNotice('');
                          try {
                            let modelOverride = null;
                            if (auditModelKey !== '__default__') {
                              const [provider, model] = auditModelKey.split('::');
                              if (provider && model) modelOverride = { provider, model };
                            }
                            const { jobId } = await palimpsestRpc('curator:startAudit', {
                              bodyId: activeBodyId,
                              userNote: auditNote,
                              dshSessionIds: [...auditSessionIds],
                              modelOverride,
                              applyMode: 'repair',
                            });
                            const startedBodyId = activeBodyId;
                            activeAuditJobIdRef.current = jobId;
                            setAuditJob({ jobId, status: 'running', stage: 'preparing', pages: 0, requests: 0, maxRequests: 40, message: '正在收集待排查文档与反馈证据…' });

                            const poll = async () => {
                              try {
                                const st = await palimpsestRpc('curator:auditJobStatus', { jobId });
                                if (!mountedRef.current || activeAuditJobIdRef.current !== jobId) return;
                                setAuditJob(st);
                                if (st.status === 'running') {
                                  auditPollTimerRef.current = setTimeout(poll, 1500);
                                  return;
                                }
                                activeAuditJobIdRef.current = '';
                                stopAuditPolling();
                                setBusy(false);
                                if (st.status === 'completed' && st.report) {
                                  const rep = st.report;
                                  setAuditNote('');
                                  setAuditSessionIds(new Set());
                                  setNotice((rep.pagination ? `已检查 ${rep.pagination.pages} 页，` : '') + `已修复 ${rep.repairs?.length || 0} 份文件，${rep.proposedUpdates?.length || 0} 份待审核`);
                                  await loadAll(startedBodyId);
                                } else if (st.status === 'cancelled') {
                                  setNotice('已取消诊断任务');
                                } else if (st.status === 'error') {
                                  setError(st.error || '诊断失败');
                                }
                              } catch (pollErr) {
                                if (!mountedRef.current || activeAuditJobIdRef.current !== jobId) return;
                                activeAuditJobIdRef.current = '';
                                stopAuditPolling();
                                setBusy(false);
                                setAuditJob(null);
                                setError(pollErr.message);
                              }
                            };
                            auditPollTimerRef.current = setTimeout(poll, 1000);
                          } catch (err) {
                            stopAuditPolling();
                            setAuditJob(null);
                            setError(err.message);
                            setBusy(false);
                          }
                        }}
                      >
                        {auditJob?.status === 'running' ? '正在诊断并修复…' : busy ? '正在提交…' : '自动诊断并修复'}
                      </button>
                      {auditJob?.status === 'running' && (
                        <button
                          className="plm-btn plm-btn-sm"
                          onClick={async () => {
                            try {
                              const res = await palimpsestRpc('curator:cancelAudit', { jobId: auditJob.jobId });
                              if (res && typeof res === 'object') {
                                setAuditJob(res);
                                if (res.status !== 'running') {
                                  activeAuditJobIdRef.current = '';
                                  stopAuditPolling();
                                  setBusy(false);
                                }
                              }
                            } catch (err) {
                              setError(err.message);
                            }
                          }}
                        >
                          取消诊断
                        </button>
                      )}
                    </div>
                    {auditJob?.status === 'running' && (
                      <div style={{ fontSize: 12, color: 'var(--plm-fg-2)', marginTop: 6 }}>
                        {auditJob.message || '正在执行无记忆根因诊断…'}
                      </div>
                    )}
                  </div>

                  {auditReports.length > 0 && (
                    <div style={{ borderTop: '1px solid var(--plm-hairline)', paddingTop: 16 }}>
                      <div className="plm-field-label" style={{ marginBottom: 8 }}>最近修复</div>
                      <div className="plm-rule-list">
                        {auditReports.slice(0, 6).map((rep) => {
                          const isPending = rep.status === 'pending_review';
                          const statusText = rep.undoneAt ? '自动修复已撤销' : isPending ? '待审阅' : rep.status === 'applied' ? '已修复' : rep.status === 'rejected' ? '已驳回' : rep.status === 'no_changes' ? '未生成修改' : '已应用';
                          const changeLabel = (t) => (t === 'delete' || t === 'remove' ? '移除' : t === 'soften' ? '软化' : t === 'reframe' ? '重塑' : t === 'demote' ? '下沉' : t === 'create' ? '新建' : '重组');
                          const actionLabel = (a) => (a === 'create' ? '新建' : a === 'patch' ? '精准局部修订' : '整体重构');
                          const deselectedSet = new Set(auditDeselectedByReport[rep.id] || []);
                          const allProposedPaths = (rep.proposedUpdates || []).map((u) => u.path);
                          const selectedPathsForRep = allProposedPaths.filter((p) => !deselectedSet.has(p));
                          const catLabel = (c) => ({ rigid_rule: '僵硬指令', rule_conflict: '规则冲突', stale_label: '过时标签', example_bias: '示例偏置', prompt_interaction: '框架叠加' }[c] || '');
                          return (
                            <details key={rep.id} className="plm-org-fold" open={isPending || undefined}>
                              <summary>
                                <span className="plm-pill">{statusText}</span>{' '}
                                {rep.repairs?.length > 0 ? `自动修复 ${rep.repairs.length} 份文件` : rep.summary?.slice(0, 42)}
                                <small>{rep.createdAt?.slice(0, 10)}</small>
                              </summary>
                              <div className="plm-org-options">
                              <div>{rep.summary}</div>
                              {rep.repairs?.map(f => (
                                <div key={f.path} className="plm-org-change">
                                  <strong>{f.path}</strong>
                                  {f.edits.map((edit, i) => <div key={i}><del>{edit.oldString}</del><ins>{edit.newString || '已移除'}</ins></div>)}
                                </div>
                              ))}
                              {rep.repairId && !rep.undoneAt && <button className="plm-btn plm-btn-sm" disabled={busy} onClick={async () => {
                                setBusy(true);
                                try {
                                  await palimpsestRpc('curator:undoRepair', { bodyId: activeBodyId, reportId: rep.id });
                                  setNotice('已恢复自动修复前的文件');
                                  await loadAll(activeBodyId);
                                } catch (err) { setError(err.message); } finally { setBusy(false); }
                              }}>撤销本次自动修复</button>}
                              {rep.guardrail && !rep.guardrail.passed && (
                                <div style={{ fontSize: 12, color: 'var(--plm-danger)', padding: '6px 10px', borderRadius: 6, background: 'var(--plm-surface)' }}>
                                  反禁令守卫提示：{rep.guardrail.warnings.join('；')}
                                </div>
                              )}
                              <details><summary>排查范围 · {(rep.inspectedFiles || []).length} 份文档</summary>
                                {(rep.inspectedFiles || []).join('、')}
                              </details>
                              {rep.diagnostic && <p>{rep.diagnostic}</p>}
                              {(rep.rootCauses || []).map((rc, i) => (
                                <div key={i} style={{ fontSize: 12.5, color: 'var(--plm-fg-2)', padding: '6px 10px', borderRadius: 8, background: 'var(--plm-surface)' }}>
                                  <span style={{ fontFamily: 'var(--plm-mono)', fontSize: 11.5, color: 'var(--plm-fg-3)' }}>
                                    {rc.file}{rc.lineRange ? ` (${rc.lineRange})` : ''}
                                  </span>{' '}
                                  {rc.verified && <span className="plm-pill" style={{ fontSize: 10.5, marginRight: 4 }}>原文已核验</span>}
                                  {catLabel(rc.causeCategory) && <span className="plm-pill" style={{ fontSize: 10.5, marginRight: 4 }}>{catLabel(rc.causeCategory)}</span>}
                                  {(rc.exactQuote || rc.quote) && <span>「{rc.exactQuote || rc.quote}」— </span>}
                                  <span>{rc.causalChain || rc.reason}</span>
                                  {rc.verified && !rep.repairs?.some(f => f.path === rc.file) && (isPending || rep.status === 'no_changes') && rep.trigger !== 'manual_quote' && (
                                    <details>
                                      <summary>手动修复这句原文</summary>
                                      <form onSubmit={async e => {
                                        e.preventDefault();
                                        const replacement = new FormData(e.currentTarget).get('replacement');
                                        setBusy(true);
                                        try {
                                          await palimpsestRpc('curator:repairQuote', { bodyId: activeBodyId, reportId: rep.id, causeIndex: i, replacement });
                                          setNotice('已生成独立的单句修复提案。核对差异后采纳，同一文件的旧提案将失效。');
                                          await loadAll(activeBodyId);
                                        } catch (err) { setError(err.message); } finally { setBusy(false); }
                                      }}>
                                        <textarea className="plm-input" name="replacement" required maxLength={4000} defaultValue={rc.exactQuote} rows={4} />
                                        <button disabled={busy} className="plm-btn plm-btn-sm">预览单句修复</button>
                                      </form>
                                    </details>
                                  )}
                                </div>
                              ))}
                              {(rep.changes || []).length > 0 && (
                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
                                  {rep.changes.map((ch, i) => (
                                    <span key={i} className="plm-pill">
                                      {changeLabel(ch.type)} · {ch.file}：{ch.explanation}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {isPending && (rep.proposedUpdates || []).length > 0 && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                                  {rep.inspectedExtraFiles?.length > 0 && (
                                    <div style={{ fontSize: 11.5, color: 'var(--plm-fg-3)' }}>
                                      本次审计额外跨文件取证：{rep.inspectedExtraFiles.join('、')}
                                    </div>
                                  )}
                                  {rep.proposedUpdates.map((upd, idx) => {
                                    const checked = !deselectedSet.has(upd.path);
                                    return (
                                      <details key={idx} open={idx === 0} style={{ fontSize: 12, background: 'var(--plm-surface)', padding: '8px 10px', borderRadius: 8, opacity: checked ? 1 : 0.55 }}>
                                        <summary style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                          <input
                                            type="checkbox"
                                            checked={checked}
                                            onClick={(e) => e.stopPropagation()}
                                            onChange={() => {
                                              setAuditDeselectedByReport((prev) => {
                                                const cur = new Set(prev[rep.id] || []);
                                                if (cur.has(upd.path)) cur.delete(upd.path);
                                                else cur.add(upd.path);
                                                return { ...prev, [rep.id]: [...cur] };
                                              });
                                            }}
                                          />
                                          {upd.fileRole && <span className="plm-pill" style={{ fontSize: 10.5 }}>{upd.fileRole}</span>}
                                          <span className="plm-pill" style={{ fontSize: 10.5 }}>{actionLabel(upd.action)}</span>
                                          <span style={{ fontFamily: 'var(--plm-mono)', fontWeight: 600 }}>{upd.path}</span>
                                          <span style={{ color: 'var(--plm-fg-3)' }}>
                                            （{upd.charDelta >= 0 ? `+${upd.charDelta}` : upd.charDelta} 字符 · 删 {upd.removedLines?.length || 0} / 增 {upd.addedLines?.length || 0} 行）
                                          </span>
                                        </summary>
                                        {upd.reason && (
                                          <div style={{ marginTop: 6, fontSize: 12, color: 'var(--plm-fg-2)' }}>原因：{upd.reason}</div>
                                        )}
                                        <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 2, fontFamily: 'var(--plm-mono)', fontSize: 11.5 }}>
                                          {(upd.removedLines || []).slice(0, 12).map((l, li) => (
                                            <div key={`r-${li}`} style={{ color: '#dc2626' }}>- {l}</div>
                                          ))}
                                          {(upd.addedLines || []).slice(0, 12).map((l, li) => (
                                            <div key={`a-${li}`} style={{ color: '#15803d' }}>+ {l}</div>
                                          ))}
                                        </div>
                                      </details>
                                    );
                                  })}
                                  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
                                    <button
                                      className="plm-btn plm-btn-sm"
                                      disabled={busy}
                                      onClick={async () => {
                                        setBusy(true);
                                        try {
                                          await palimpsestRpc('curator:rejectAuditReport', { bodyId: activeBodyId, reportId: rep.id });
                                          setNotice('已驳回该根因诊断提案');
                                          await loadAll(activeBodyId);
                                        } catch (err) {
                                          setError(err.message);
                                        } finally {
                                          setBusy(false);
                                        }
                                      }}
                                    >
                                      驳回
                                    </button>
                                    <button
                                      className="plm-btn plm-btn-primary plm-btn-sm"
                                      disabled={busy || selectedPathsForRep.length === 0}
                                      onClick={async () => {
                                        setBusy(true);
                                        try {
                                          await palimpsestRpc('curator:applyAuditReport', {
                                            bodyId: activeBodyId,
                                            reportId: rep.id,
                                            selectedPaths: selectedPathsForRep,
                                          });
                                          setNotice(`已写入并核验 ${selectedPathsForRep.length} 份文件，下轮对话刷新记忆`);
                                          await loadAll(activeBodyId);
                                        } catch (err) {
                                          setError(err.message);
                                        } finally {
                                          setBusy(false);
                                        }
                                      }}
                                    >
                                      采纳所选（{selectedPathsForRep.length}/{allProposedPaths.length}）
                                    </button>
                                  </div>
                                </div>
                              )}
                              </div>
                            </details>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* === 整理记忆：健康体检与维护 === */}
              {modal === 'organize' && organizeTab === 'lint' && (
                <>
                  <div className="plm-org-card">
                    <div className="plm-imp-h2">按主题整理记忆</div>
                    <p>每批最多 20 份，优先合并碎片。保留原文，确认后写入。</p>
                    <button className="plm-btn plm-btn-primary" disabled={busy} onClick={async () => {
                      setBusy(true);
                      setError('');
                      try {
                        const offset = organization?.bodyId === activeBodyId ? organization.next : 0;
                        const plan = await palimpsestRpc('curator:organize', { bodyId: activeBodyId, offset });
                        setOrganization({ ...plan, bodyId: activeBodyId });
                      } catch (err) { setError(err.message); } finally { setBusy(false); }
                    }}>{organization?.bodyId === activeBodyId && organization?.next ? '跳过本批，预览下一批' : '生成整理预览'}</button>
                    {organization && organization.bodyId === activeBodyId && <>
                      <p>本批检查 {organization.scanned} 份，符合条件共 {organization.total} 份。{organization.changes.length ? '请核对下列更改' : '本批无需调整'}</p>
                      {organization.changes.map(c => <details key={c.path}>
                        <summary>{c.path} · {c.redirect ? '合并后移除，链接转向 ' + c.redirect : '更新'}</summary>
                        <pre style={{whiteSpace:'pre-wrap'}}>原文{'\n'}{c.before}</pre>
                        {c.after && <pre style={{whiteSpace:'pre-wrap'}}>整理后{'\n'}{c.after}</pre>}
                      </details>)}
                      {!!organization.changes.length && <button className="plm-btn" disabled={busy} onClick={async () => {
                        setBusy(true);
                        setError('');
                        try {
                          await palimpsestRpc('curator:applyOrganization', { bodyId: activeBodyId, id: organization.id });
                          setOrganization(null);
                          setNotice('记忆已整理并备份');
                          setLintReport(await palimpsestRpc('memory:lint', { bodyId: activeBodyId }));
                          await loadAll(activeBodyId);
                        } catch (err) { setError(err.message); } finally { setBusy(false); }
                      }}>确认应用本批 {organization.changes.length} 项更改</button>}
                      <button className="plm-btn" disabled={busy} onClick={() => setOrganization(null)}>取消预览</button>
                    </>}
                  </div>
                  {lintReport ? (
                    <div className="plm-org-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                        <div>
                          <div className="plm-imp-h2">记忆库健康评分：{lintReport.score} / 100</div>
                          <div className="plm-view-meta" style={{ marginTop: 2 }}>
                            {lintReport.issues.length === 0 ? '全部记忆文件结构与链接规范良好' : `检测到 ${lintReport.issues.length} 项可优化项`}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            type="button"
                            className="plm-btn plm-btn-sm"
                            disabled={busy}
                            onClick={async () => {
                              setLintReport(await palimpsestRpc('memory:lint', { bodyId: activeBodyId }));
                            }}
                          >
                            重新检查
                          </button>
                          {lintReport.issues.some((i) => i.fixable) && (
                            <button
                              type="button"
                              className="plm-btn plm-btn-primary plm-btn-sm"
                              disabled={busy}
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
                      </div>
                      <div className="plm-health-bar">
                        <div
                          className={`plm-health-fill ${lintReport.score < 60 ? 'is-danger' : lintReport.score < 85 ? 'is-warn' : ''}`}
                          style={{ width: `${Math.max(4, Math.min(100, lintReport.score))}%` }}
                        />
                      </div>
                      {lintReport.issues.length > 0 && (
                        <div className="plm-rule-list">
                          {lintReport.issues.map((iss) => (
                            <div key={iss.id} className="plm-rule-item" style={{ fontSize: 13, padding: '9px 0', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                              <span className="plm-view-body">{iss.message}</span>
                              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                                {iss.path && (
                                  <button
                                    type="button"
                                    className="plm-btn plm-btn-sm"
                                    onClick={() => {
                                      setModal('');
                                      openQuickFile(iss.path);
                                    }}
                                  >
                                    查看
                                  </button>
                                )}
                                <span className="plm-pill" style={{ fontSize: 11 }}>
                                  {iss.fixable ? '可自动修复' : '需手动处理'}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="plm-view-meta" style={{ padding: '20px 0' }}>正在检查记忆格式…</div>
                  )}

                  <details className="plm-org-fold">
                    <summary>聊天预取与检索索引</summary>
                    <div className="plm-org-options">
                  <div className="plm-org-card">
                    <div className="plm-imp-h2">聊天记忆预取 · 全局</div>
                    <p>{status?.settings?.autoPrefetch === false ? '当前已关闭' : '当前已开启'} · 最多 {status?.settings?.prefetchTopK} 个片段，预算 {status?.settings?.prefetchTokenBudget} tokens。这是自动预取上限。模型可另外主动搜索和翻页。根据模型上下文容量选择，给对话与回答留出空间。</p>
                    <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
                      {[[5,1500],[10,3600],[16,6000],[48,24000],[96,48000],[192,96000],[0,0]].map(([count,budget]) => (
                        <button key={count} className="plm-btn plm-btn-sm" disabled={busy} onClick={async () => {
                          setBusy(true);
                          try {
                            await palimpsestRpc('settings:update', count
                              ? { autoPrefetch: true, prefetchTopK: count, prefetchTokenBudget: budget }
                              : { autoPrefetch: false });
                            await loadAll(activeBodyId);
                            setNotice(count ? '已更新全局聊天记忆预取' : '已关闭全局聊天记忆预取');
                          } catch (err) { setError(err.message); } finally { setBusy(false); }
                        }}>{count ? count + ' 个片段 · ' + budget + ' tokens' : '关闭预取'}</button>
                      ))}
                    </div>
                  </div>
                  <div className="plm-org-card" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                    <div>
                      <div className="plm-imp-h2">混合检索索引维护</div>
                      <div className="plm-view-meta" style={{ marginTop: 2 }}>
                        若手动修改了本地 Markdown 目录或检索命中异常，可全量重建 SQLite FTS5 与图谱关联索引。
                      </div>
                    </div>
                    <button
                      type="button"
                      className="plm-btn plm-btn-sm"
                      style={{ flexShrink: 0 }}
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        try {
                          await palimpsestRpc('memory:rebuildIndex', { bodyId: activeBodyId });
                          setNotice('已完成混合检索索引重建');
                          await loadAll(activeBodyId);
                        } catch (err) {
                          setError(err.message);
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      {busy ? '重建中…' : '重建检索索引'}
                    </button>
                  </div>
                    </div>
                  </details>
                </>
              )}

              {/* === 整理记忆：AI 深度整理（L4 离线梦境引擎） === */}
              {modal === 'organize' && organizeTab === 'history' && (
                <>
                  <div className="plm-org-card">
                    <div className="plm-view-body">
                      <strong>整理近期对话</strong> · 提取事实、补全关联、归档过时事件，确认后写入。
                    </div>
                    <input
                      className="plm-input"
                      placeholder="整理重点（可选）"
                      value={dreamFocusPrompt}
                      onChange={(e) => setDreamFocusPrompt(e.target.value)}
                      disabled={busy}
                    />
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                      <button
                        className="plm-btn plm-btn-subtle plm-btn-sm"
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          setError('');
                          try {
                            await palimpsestRpc('dream:run', { bodyId: activeBodyId, forceLintOnly: true, mergePolicy: 'auto' });
                            setNotice('已完成离线格式规范整理');
                            await loadAll(activeBodyId);
                          } catch (err) {
                            setError(err.message);
                          } finally {
                            setBusy(false);
                          }
                        }}
                      >
                        仅整理格式
                      </button>
                      <button
                        className="plm-btn plm-btn-primary plm-btn-sm"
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
                            const run = await palimpsestRpc('dream:run', {
                              bodyId: activeBodyId,
                              forceLintOnly: false,
                              mergePolicy: 'review',
                              focusPrompt: dreamFocusPrompt.trim(),
                              modelOverride,
                            });
                            setDreamFocusPrompt('');
                            setNotice(run.status === 'pending_review' ? 'AI 深度整理已生成待确认变更，请展开 Diff 审阅' : `AI 深度整理完成：${run.summary || run.status}`);
                            await loadAll(activeBodyId);
                          } catch (err) {
                            setError(err.message);
                          } finally {
                            setBusy(false);
                          }
                        }}
                      >
                        {busy ? 'AI 深度整理中…' : '运行 AI 深度整理'}
                      </button>
                    </div>
                  </div>
                  {dreams.length === 0 ? (
                    <div style={{ color: 'var(--plm-fg-3)', padding: '28px 0', fontSize: 13 }}>暂无整理记录。</div>
                  ) : (
                    <div className="plm-rule-list">
                      {dreams.map((d) => {
                        const expanded = expandedDreamId === d.id;
                        return (
                          <div key={d.id} className="plm-rule-item" style={{ gap: 6 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                <strong style={{ fontSize: 13.5 }}>{d.summary || d.id}</strong>
                                <span className="plm-pill">
                                  {d.status === 'merged' ? '已合并' : d.status === 'pending_review' ? '待确认' : d.status === 'no_changes' ? '无需变更' : d.status}
                                </span>
                                <span className="plm-pill" style={{ fontSize: 11 }}>
                                  {d.trigger === 'lint_only' ? '格式规范' : 'AI 深度整理'}
                                </span>
                              </div>
                              <div style={{ display: 'flex', gap: 6 }}>
                                {(d.files?.length > 0 || d.factChanges?.length > 0) && (
                                  <button className="plm-btn plm-btn-sm" onClick={() => setExpandedDreamId(expanded ? '' : d.id)}>
                                    {expanded ? '收起变更' : `查看变更 (${d.files?.length || 0})`}
                                  </button>
                                )}
                                {d.status === 'pending_review' && (
                                  <>
                                    <button className="plm-btn plm-btn-danger plm-btn-sm" onClick={async () => { await palimpsestRpc('dream:reject', { bodyId: activeBodyId, runId: d.id }); loadAll(activeBodyId); }}>放弃</button>
                                    <button className="plm-btn plm-btn-primary plm-btn-sm" onClick={async () => { await palimpsestRpc('dream:approve', { bodyId: activeBodyId, runId: d.id }); loadAll(activeBodyId); }}>应用</button>
                                  </>
                                )}
                              </div>
                            </div>
                            <div style={{ fontSize: 12, color: 'var(--plm-fg-3)' }}>
                              更新 {d.files?.length || 0} 篇记忆
                              {d.factChanges?.length > 0 ? ` · 时序事实变更 ${d.factChanges.length} 条` : ''}
                              {d.finishedAt ? ` · ${d.finishedAt.slice(0, 16).replace('T', ' ')}` : ''}
                            </div>
                            {expanded && (
                              <div style={{ marginTop: 4, display: 'flex', flexDirection: 'column', gap: 6 }}>
                                {(d.files || []).map((f, fi) => (
                                  <div key={fi} style={{ background: 'var(--plm-surface)', borderRadius: 8, padding: '8px 10px', fontFamily: 'var(--plm-mono)', fontSize: 11.5 }}>
                                    <div style={{ fontWeight: 600, marginBottom: 4 }}>{f.path} (+{f.additions || 0} / -{f.deletions || 0})</div>
                                    {(f.hunks || []).slice(0, 3).flatMap((h) => h.lines || []).slice(0, 20).map((ln, li) => (
                                      <div key={li} style={{ color: ln.type === 'add' ? '#15803d' : ln.type === 'del' ? '#dc2626' : 'var(--plm-fg-3)' }}>
                                        {ln.type === 'add' ? '+' : ln.type === 'del' ? '-' : ' '} {ln.content}
                                      </div>
                                    ))}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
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
                                    {b.agentUid && (
                                      <span
                                        className="plm-pill"
                                        title={`内置编号（导入导出时保留）：${b.agentUid}`}
                                        style={{ fontFamily: 'var(--plm-mono)', fontSize: 10.5 }}
                                      >
                                        #{String(b.agentUid).slice(0, 8)}
                                      </span>
                                    )}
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
                                    className="plm-btn plm-btn-sm"
                                    disabled={busy}
                                    onClick={() => {
                                      setBackupPreselectBodyId(b.id);
                                      setBodiesTab('backup');
                                    }}
                                  >
                                    导出
                                  </button>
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
                      角色设定和用户资料分别保存。示例对话只用于参考表达。
                    </span>
                  </label>
                  <details className="plm-org-fold">
                    <summary>填写角色卡（可选）</summary>
                    <div style={{maxHeight:300,overflowY:'auto'}}>
                      <CharacterCard value={newBodyPersona} onChange={setNewBodyPersona}/>
                    </div>
                  </details>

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
              {/* === 管理记忆 AI：Tab 4 备份与导入 === */}
              {modal === 'bodies' && bodiesTab === 'backup' && (
                <BackupPanel
                  bodies={bodies}
                  preselectBodyId={backupPreselectBodyId}
                  darkMode={darkMode}
                  useDocumentPortal={useDocumentPortal}
                  setParentNotice={setNotice}
                  setParentError={setError}
                  onImported={async (res, targetBodyId) => {
                    await refreshBodies();
                    const nextId = targetBodyId || activeBodyId;
                    if (nextId) {
                      setActiveBodyId(nextId);
                      setActiveCenterBodyId(nextId);
                      await loadAll(nextId);
                    }
                    setNotice(`备份导入完成，已恢复 ${res.importedCount} 个智能体`);
                  }}
                />
              )}
            </div>
          </div>
        </div>
        </DshPortal>
      )}
    </div>
  );
}
