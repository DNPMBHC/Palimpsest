import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { selectGraphLabelIds } from './graph-layout.mjs';
import { resolveSceneLabelPositions } from './scene-label-layout.mjs';
import { wheelZoomFactor } from './scene-interaction.mjs';

const SECTOR_CODES = {
  MEMORY: 'SEC-00',
  PERSONA: 'SEC-01',
  HUMAN: 'SEC-02',
  CORE: 'SEC-01',
  SYSTEM: 'SEC-02',
  PROJECTS: 'SEC-03',
  REFERENCE: 'SEC-04',
  SKILLS: 'SEC-05',
  ASSETS: 'SEC-06',
  ARCHIVE: 'SEC-07',
};

function isDarkThemeNow() {
  if (typeof document === 'undefined') return false;
  return (
    document.body?.hasAttribute('data-ds-dark-theme') ||
    document.documentElement?.getAttribute('data-theme') === 'dark'
  );
}

/**
 * 莱茵生命（浅色白模图纸）× 终末地（深色暗室等高线）色板
 * 严守零 AI 紫约束
 */
function getTopoPalette(dark) {
  if (dark) {
    return {
      isDark: true,
      gridMajor: 0x242830,
      gridMinor: 0x191c22,
      plateFill: 0x15181e,
      plateBorder: 0x4b5563,
      plateBorderCore: 0x3b66f5,
      contourLow: 0x262c36,
      contourMid: 0x35486e,
      contourHigh: 0x3b66f5,
      contourCyan: 0x38bdf8,
      modelExternal: 0xd7dbe0,
      modelExternalEdge: 0x8b95a5,
      modelCore: 0xdbe6ff,
      modelCoreCap: 0x3b66f5,
      modelCoreEdge: 0x6085ff,
      modelSkill: 0xf7e4b5,
      modelSkillEdge: 0xefc15d,
      modelAggregate: 0x262a33,
      modelAggregateEdge: 0x9aa3b0,
      modelSelected: 0x3b66f5,
      modelChanged: 0x38bdf8,
      modelOverLimit: 0xf87171,
      edgeIdle: 0x4b5563,
      edgeActive: 0x6085ff,
      edgeChanged: 0x38bdf8,
      ambientLight: 0xdce4f0,
      dirLight: 0xffffff,
      rimLight: 0x6085ff,
    };
  }
  return {
    isDark: false,
    gridMajor: 0xd4d9e0,
    gridMinor: 0xe6eaf0,
    plateFill: 0xf1f4f8,
    plateBorder: 0x94a3b8,
    plateBorderCore: 0x2552eb,
    contourLow: 0xd1d8e0,
    contourMid: 0x93aef5,
    contourHigh: 0x2552eb,
    contourCyan: 0x0b7499,
    modelExternal: 0xf8fafc,
    modelExternalEdge: 0x64748b,
    modelCore: 0xffffff,
    modelCoreCap: 0x2552eb,
    modelCoreEdge: 0x2552eb,
    modelSkill: 0xfef9eb,
    modelSkillEdge: 0xd49617,
    modelAggregate: 0xe2e8f0,
    modelAggregateEdge: 0x64748b,
    modelSelected: 0x2552eb,
    modelChanged: 0x0b7499,
    modelOverLimit: 0xdc2626,
    edgeIdle: 0x94a3b8,
    edgeActive: 0x2552eb,
    edgeChanged: 0x0b7499,
    ambientLight: 0xffffff,
    dirLight: 0xffffff,
    rimLight: 0x93c5fd,
  };
}

function prismHeight(chars = 0, tier = 'external', aggregateCount = 0) {
  if (aggregateCount > 0) {
    return Math.min(11.5, 4.2 + Math.log2(aggregateCount + 1) * 1.45);
  }
  const c = Math.max(0, Number(chars) || 0);
  const base = tier === 'core' ? 4.4 : tier === 'skill' ? 3.2 : 1.9;
  const growth = Math.log10(c + 120) * 1.85;
  return Math.min(12.5, Math.max(1.8, base + growth - 3.2));
}

function prismFootprint(chars = 0, tier = 'external', aggregateCount = 0) {
  if (aggregateCount > 0) return 3.2;
  const c = Math.max(0, Number(chars) || 0);
  if (tier === 'core') return c >= 6000 ? 2.85 : 2.45;
  if (c >= 10000) return 2.55;
  if (c >= 5000) return 2.15;
  if (c >= 2000) return 1.85;
  return 1.55;
}

/**
 * 使用 Marching Squares 从高斯海拔场提取多层级等高线线段
 */
function buildContourSegments(peaks, worldHalf, resolution, levels, maxElevation) {
  const step = (worldHalf * 2) / resolution;
  const grid = new Float32Array((resolution + 1) * (resolution + 1));

  for (let iz = 0; iz <= resolution; iz += 1) {
    const z = -worldHalf + iz * step;
    for (let ix = 0; ix <= resolution; ix += 1) {
      const x = -worldHalf + ix * step;
      let h = 0;
      for (let p = 0; p < peaks.length; p += 1) {
        const pk = peaks[p];
        const dx = x - pk.x;
        const dz = z - pk.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < pk.cutoff2) {
          h += pk.amp * Math.exp(-d2 / pk.sigma2);
        }
      }
      grid[iz * (resolution + 1) + ix] = h;
    }
  }

  let peakMax = 0.001;
  for (let i = 0; i < grid.length; i += 1) {
    if (grid[i] > peakMax) peakMax = grid[i];
  }

  const interp = (a, b, va, vb, iso) => {
    const denom = vb - va;
    if (Math.abs(denom) < 1e-6) return (a + b) * 0.5;
    const t = Math.max(0, Math.min(1, (iso - va) / denom));
    return a + (b - a) * t;
  };

  const results = [];
  for (let li = 0; li < levels.length; li += 1) {
    const ratio = levels[li];
    const iso = peakMax * ratio;
    const y = ratio * maxElevation;
    const positions = [];

    for (let iz = 0; iz < resolution; iz += 1) {
      const z0 = -worldHalf + iz * step;
      const z1 = z0 + step;
      for (let ix = 0; ix < resolution; ix += 1) {
        const x0 = -worldHalf + ix * step;
        const x1 = x0 + step;
        const i00 = iz * (resolution + 1) + ix;
        const v00 = grid[i00];
        const v10 = grid[i00 + 1];
        const v11 = grid[i00 + (resolution + 1) + 1];
        const v01 = grid[i00 + (resolution + 1)];

        const pts = [];
        if ((v00 < iso) !== (v10 < iso)) pts.push([interp(x0, x1, v00, v10, iso), z0]);
        if ((v10 < iso) !== (v11 < iso)) pts.push([x1, interp(z0, z1, v10, v11, iso)]);
        if ((v11 < iso) !== (v01 < iso)) pts.push([interp(x1, x0, v11, v01, iso), z1]);
        if ((v01 < iso) !== (v00 < iso)) pts.push([x0, interp(z1, z0, v01, v00, iso)]);

        if (pts.length === 2) {
          positions.push(pts[0][0], y, pts[0][1], pts[1][0], y, pts[1][1]);
        } else if (pts.length === 4) {
          positions.push(pts[0][0], y, pts[0][1], pts[1][0], y, pts[1][1]);
          positions.push(pts[2][0], y, pts[2][1], pts[3][0], y, pts[3][1]);
        }
      }
    }
    results.push({ ratio, y, positions });
  }

  return {
    levels: results,
    sampleHeight: (x, z) => {
      let h = 0;
      for (let p = 0; p < peaks.length; p += 1) {
        const pk = peaks[p];
        const dx = x - pk.x;
        const dz = z - pk.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < pk.cutoff2) {
          h += pk.amp * Math.exp(-d2 / pk.sigma2);
        }
      }
      return Math.min(maxElevation, (h / peakMax) * maxElevation);
    },
  };
}

function mapLayoutToWorld(graph, graphLayout) {
  const nodes = graph?.nodes || [];
  const bounds = graphLayout?.bounds || { x: -300, y: -220, w: 600, h: 440 };
  const cx = bounds.x + bounds.w / 2;
  const cy = bounds.y + bounds.h / 2;
  const span = Math.max(bounds.w || 1, bounds.h || 1, 260);
  const scale = 88 / span;

  const worldNodes = [];
  const worldNodeMap = new Map();

  nodes.forEach((node, idx) => {
    const laid = graphLayout?.nodeMap?.get(node.id);
    let wx;
    let wz;
    if (laid) {
      wx = (laid.x - cx) * scale;
      wz = (laid.y - cy) * scale;
    } else {
      const angle = idx * 2.39996;
      const dist = 6 + Math.sqrt(idx) * 7.5;
      wx = Math.cos(angle) * dist;
      wz = Math.sin(angle) * dist;
    }
    const item = {
      ...node,
      wx,
      wz,
      overLimit: Boolean(laid?.overLimit || node.overLimit),
      limitUsageRatio: laid?.limitUsageRatio ?? node.limitUsageRatio ?? 0,
    };
    worldNodes.push(item);
    worldNodeMap.set(node.id, item);
  });

  const worldBoxes = (graphLayout?.boxes || []).map((b) => ({
    ...b,
    minX: (b.minX - cx) * scale,
    maxX: (b.maxX - cx) * scale,
    minZ: (b.minY - cy) * scale,
    maxZ: (b.maxY - cy) * scale,
    cx: ((b.minX + b.maxX) / 2 - cx) * scale,
    cz: ((b.minY + b.maxY) / 2 - cy) * scale,
  }));

  return { worldNodes, worldNodeMap, worldBoxes };
}

export default function MemorySpace3D({
  bodyId = '',
  graph,
  graphLayout,
  files = [],
  factsCount = 0,
  highlightedPaths = [],
  activityPaths = [],
  matchingNodeIds = new Set(),
  selectedNodeId = '',
  autoRotate = false,
  darkModeOverride,
  graphControlsRef,
  onSelectNode,
  onOpenFile,
  onSwitchTo2D,
  onToggleAutoRotate,
  onWebglFallback,
}) {
  const mountRef = useRef(null);
  const labelLayerRef = useRef(null);
  const sectorLayerRef = useRef(null);
  const angleReadoutRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);

  const onSelectNodeRef = useRef(onSelectNode);
  const onOpenFileRef = useRef(onOpenFile);
  const onWebglFallbackRef = useRef(onWebglFallback);
  onSelectNodeRef.current = onSelectNode;
  onOpenFileRef.current = onOpenFile;
  onWebglFallbackRef.current = onWebglFallback;

  const hasDarkOverride = typeof darkModeOverride === 'boolean';
  const [domDarkMode, setDomDarkMode] = useState(() => isDarkThemeNow());
  const darkMode = hasDarkOverride ? darkModeOverride : domDarkMode;
  const [hoveredNode, setHoveredNode] = useState(null);
  const [viewPreset, setViewPreset] = useState('iso'); // iso | top

  const hoveredIdRef = useRef('');
  const selectedIdRef = useRef(selectedNodeId);
  selectedIdRef.current = selectedNodeId;
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;

  const highlightedSet = useMemo(() => new Set(highlightedPaths || []), [highlightedPaths]);
  const activitySet = useMemo(() => new Set(activityPaths || []), [activityPaths]);
  const highlightedRef = useRef(highlightedSet);
  const activityRef = useRef(activitySet);
  const matchingRef = useRef(matchingNodeIds);
  highlightedRef.current = highlightedSet;
  activityRef.current = activitySet;
  matchingRef.current = matchingNodeIds;

  // 监听宿主深浅主题变化（无外部 useTheme override 时回退 DOM 监听）
  useEffect(() => {
    if (hasDarkOverride || typeof MutationObserver === 'undefined') return undefined;
    const sync = () => setDomDarkMode(isDarkThemeNow());
    const obs = new MutationObserver(sync);
    if (document.body) obs.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] });
    if (document.documentElement) obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, [hasDarkOverride]);

  const worldData = useMemo(() => mapLayoutToWorld(graph, graphLayout), [graph, graphLayout]);
  const fileMetaMap = useMemo(() => new Map((files || []).map((f) => [f.path, f])), [files]);

  // 主 Three.js 场景构建
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const width = Math.max(container.clientWidth || 640, 240);
    const height = Math.max(container.clientHeight || 460, 240);
    const palette = getTopoPalette(darkMode);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onWebglFallbackRef.current?.();
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.5, 600);
    camera.position.set(0, 68, 86);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enableZoom = false; // 统一使用自定义平滑缩放，避免触控板跳跃
    controls.maxPolarAngle = Math.PI * 0.475;
    controls.minPolarAngle = 0.06;
    controls.minDistance = 24;
    controls.maxDistance = 195;
    controls.target.set(0, 2, 0);
    controlsRef.current = controls;

    // 建筑白模柔和照明系统（无高光塑料感）
    const hemi = new THREE.HemisphereLight(palette.ambientLight, palette.isDark ? 0x1a2028 : 0xc8d0cc, palette.isDark ? 0.95 : 1.12);
    scene.add(hemi);

    const dir = new THREE.DirectionalLight(palette.dirLight, palette.isDark ? 1.15 : 0.95);
    dir.position.set(42, 78, 48);
    scene.add(dir);

    const rim = new THREE.DirectionalLight(palette.rimLight, palette.isDark ? 0.45 : 0.3);
    rim.position.set(-55, 34, -40);
    scene.add(rim);

    const disposables = [];
    const track = (obj) => {
      disposables.push(obj);
      return obj;
    };

    const { worldNodes, worldNodeMap, worldBoxes } = worldData;

    // 1. 构造测绘底盘与刻度圆环（终末地战术沙盘基准）
    const baseGroup = new THREE.Group();
    scene.add(baseGroup);

    const worldHalf = 62;
    // 细密坐标网格（仅外围柔和呈现）
    const gridHelper = new THREE.GridHelper(worldHalf * 2, 24, palette.gridMajor, palette.gridMinor);
    gridHelper.position.y = -0.15;
    if (Array.isArray(gridHelper.material)) {
      gridHelper.material.forEach((m) => {
        m.transparent = true;
        m.opacity = palette.isDark ? 0.45 : 0.65;
      });
    } else {
      gridHelper.material.transparent = true;
      gridHelper.material.opacity = palette.isDark ? 0.45 : 0.65;
    }
    baseGroup.add(gridHelper);

    // 圆形战术测绘外环与方位刻度
    for (const ringRadius of [22, 44, 60]) {
      const ringPts = [];
      const segs = 96;
      for (let i = 0; i <= segs; i += 1) {
        const a = (i / segs) * Math.PI * 2;
        ringPts.push(new THREE.Vector3(Math.cos(a) * ringRadius, -0.05, Math.sin(a) * ringRadius));
      }
      const ringGeo = track(new THREE.BufferGeometry().setFromPoints(ringPts));
      const ringMat = track(new THREE.LineBasicMaterial({
        color: ringRadius === 22 ? palette.plateBorderCore : palette.plateBorder,
        transparent: true,
        opacity: ringRadius === 22 ? 0.34 : 0.22,
      }));
      baseGroup.add(new THREE.Line(ringGeo, ringMat));
    }

    // 2. 基于节点密度与核心权重生成程序化等高线地形
    const peaks = [];
    for (const node of worldNodes) {
      const weight = node.tier === 'core' ? 1.55 : node.kind === 'aggregate' ? 1.35 : 0.85;
      const charBoost = Math.min(1.6, 0.55 + Math.log10((node.chars || 200) + 100) * 0.28);
      const sigma = node.tier === 'core' ? 14.5 : node.kind === 'aggregate' ? 13 : 9.5;
      peaks.push({
        x: node.wx,
        z: node.wz,
        amp: weight * charBoost,
        sigma2: sigma * sigma,
        cutoff2: (sigma * 3.1) ** 2,
      });
    }

    const maxElevation = 6.2;
    const contourLevels = [0.12, 0.24, 0.36, 0.5, 0.64, 0.78, 0.9];
    const contourField = buildContourSegments(peaks, worldHalf, 68, contourLevels, maxElevation);

    const contourGroup = new THREE.Group();
    scene.add(contourGroup);

    for (const layer of contourField.levels) {
      if (layer.positions.length === 0) continue;
      const geo = track(new THREE.BufferGeometry());
      geo.setAttribute('position', new THREE.Float32BufferAttribute(layer.positions, 3));
      const isHigh = layer.ratio >= 0.72;
      const isMid = layer.ratio >= 0.45 && layer.ratio < 0.72;
      const mat = track(new THREE.LineBasicMaterial({
        color: isHigh ? palette.contourHigh : isMid ? palette.contourMid : palette.contourLow,
        transparent: true,
        opacity: isHigh ? (palette.isDark ? 0.78 : 0.72) : isMid ? 0.48 : 0.34,
      }));
      contourGroup.add(new THREE.LineSegments(geo, mat));
    }

    // 3. 语义分区测绘地坪框（Letta 分区秩序 × 莱茵生命编号地坪）
    const sectorAnchors = [];
    for (const box of worldBoxes) {
      const w = Math.max(8, box.maxX - box.minX);
      const d = Math.max(8, box.maxZ - box.minZ);
      const y = box.isCoreGroup ? 0.12 : 0.04;

      const corners = [
        new THREE.Vector3(box.minX, y, box.minZ),
        new THREE.Vector3(box.maxX, y, box.minZ),
        new THREE.Vector3(box.maxX, y, box.maxZ),
        new THREE.Vector3(box.minX, y, box.maxZ),
        new THREE.Vector3(box.minX, y, box.minZ),
      ];
      const borderGeo = track(new THREE.BufferGeometry().setFromPoints(corners));
      const borderMat = track(new THREE.LineBasicMaterial({
        color: box.isCoreGroup ? palette.plateBorderCore : palette.plateBorder,
        transparent: true,
        opacity: box.isCoreGroup ? 0.65 : 0.38,
      }));
      baseGroup.add(new THREE.Line(borderGeo, borderMat));

      // 极淡的半透明地坪板
      const plateGeo = track(new THREE.PlaneGeometry(w, d));
      const plateMat = track(new THREE.MeshBasicMaterial({
        color: palette.plateFill,
        transparent: true,
        opacity: box.isCoreGroup ? 0.38 : 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      }));
      const plate = new THREE.Mesh(plateGeo, plateMat);
      plate.rotation.x = -Math.PI / 2;
      plate.position.set(box.cx, y - 0.02, box.cz);
      baseGroup.add(plate);

      // 四角 L 型测绘角标
      const tick = Math.min(2.6, Math.min(w, d) * 0.18);
      const tickPts = [
        box.minX, y + 0.04, box.minZ, box.minX + tick, y + 0.04, box.minZ,
        box.minX, y + 0.04, box.minZ, box.minX, y + 0.04, box.minZ + tick,
        box.maxX, y + 0.04, box.minZ, box.maxX - tick, y + 0.04, box.minZ,
        box.maxX, y + 0.04, box.minZ, box.maxX, y + 0.04, box.minZ + tick,
        box.minX, y + 0.04, box.maxZ, box.minX + tick, y + 0.04, box.maxZ,
        box.minX, y + 0.04, box.maxZ, box.minX, y + 0.04, box.maxZ - tick,
        box.maxX, y + 0.04, box.maxZ, box.maxX - tick, y + 0.04, box.maxZ,
        box.maxX, y + 0.04, box.maxZ, box.maxX, y + 0.04, box.maxZ - tick,
      ];
      const tickGeo = track(new THREE.BufferGeometry());
      tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickPts, 3));
      const tickMat = track(new THREE.LineBasicMaterial({
        color: box.isCoreGroup ? palette.plateBorderCore : palette.modelExternalEdge,
        transparent: true,
        opacity: 0.82,
      }));
      baseGroup.add(new THREE.LineSegments(tickGeo, tickMat));

      sectorAnchors.push({
        name: box.name,
        code: SECTOR_CODES[box.name] || 'SEC-XX',
        isCore: box.isCoreGroup,
        pos: new THREE.Vector3(box.minX + 1.2, y + 0.4, box.minZ + 0.8),
      });
    }

    // 4. 建筑白模棱柱节点（Architectural White Model Prisms）
    const nodeGroup = new THREE.Group();
    scene.add(nodeGroup);

    const pickables = [];
    const nodeVisuals = new Map();

    for (const node of worldNodes) {
      const groundY = Math.max(0.15, contourField.sampleHeight(node.wx, node.wz) * 0.72);
      const isAggregate = node.kind === 'aggregate';
      const isCore = node.tier === 'core';
      const isSkill = node.tier === 'skill';
      const h = prismHeight(node.chars, node.tier, isAggregate ? node.aggregateCount : 0);
      const size = prismFootprint(node.chars, node.tier, isAggregate ? node.aggregateCount : 0);

      const group = new THREE.Group();
      group.position.set(node.wx, groundY, node.wz);
      nodeGroup.add(group);

      // 主几何体：核心与外部为建筑方柱，技能为六棱/八棱柱，聚合为阶梯叠层白模
      const bodyGeo = isSkill
        ? track(new THREE.CylinderGeometry(size * 0.56, size * 0.62, h, 6))
        : track(new THREE.BoxGeometry(size, h, size));

      const baseColor = isAggregate
        ? palette.modelAggregate
        : isCore
          ? palette.modelCore
          : isSkill
            ? palette.modelSkill
            : palette.modelExternal;

      const bodyMat = track(new THREE.MeshStandardMaterial({
        color: baseColor,
        roughness: 0.88,
        metalness: 0.04,
        transparent: true,
        opacity: 0.96,
      }));

      const mesh = new THREE.Mesh(bodyGeo, bodyMat);
      mesh.position.y = h / 2;
      mesh.userData = { nodeId: node.id, node };
      group.add(mesh);
      pickables.push(mesh);

      // 锐利白模边缘棱线（EdgesGeometry）
      const edgeGeo = track(new THREE.EdgesGeometry(bodyGeo));
      const baseEdgeColor = isAggregate
        ? palette.modelAggregateEdge
        : isCore
          ? palette.modelCoreEdge
          : isSkill
            ? palette.modelSkillEdge
            : palette.modelExternalEdge;
      const edgeMat = track(new THREE.LineBasicMaterial({
        color: baseEdgeColor,
        transparent: true,
        opacity: isCore ? 0.95 : 0.75,
      }));
      const wire = new THREE.LineSegments(edgeGeo, edgeMat);
      wire.position.y = h / 2;
      group.add(wire);

      // 核心记忆或聚合节点的双层建筑基座 / 顶盖标线
      if (isCore || isAggregate) {
        const plinthGeo = track(new THREE.BoxGeometry(size * 1.32, 0.32, size * 1.32));
        const plinthEdgeGeo = track(new THREE.EdgesGeometry(plinthGeo));
        const plinthLine = new THREE.LineSegments(
          plinthEdgeGeo,
          track(new THREE.LineBasicMaterial({
            color: isCore ? palette.modelCoreCap : palette.modelAggregateEdge,
            transparent: true,
            opacity: 0.72,
          })),
        );
        plinthLine.position.y = 0.16;
        group.add(plinthLine);
      }

      // 顶面高亮薄帽（核心 / 超限告警）
      const capColor = node.overLimit
        ? palette.modelOverLimit
        : isCore
          ? palette.modelCoreCap
          : isSkill
            ? palette.modelSkillEdge
            : null;
      if (capColor !== null) {
        const capGeo = isSkill
          ? track(new THREE.CylinderGeometry(size * 0.57, size * 0.57, 0.22, 6))
          : track(new THREE.BoxGeometry(size * 1.02, 0.22, size * 1.02));
        const capMat = track(new THREE.MeshBasicMaterial({
          color: capColor,
          transparent: true,
          opacity: 0.92,
        }));
        const capMesh = new THREE.Mesh(capGeo, capMat);
        capMesh.position.y = h + 0.12;
        group.add(capMesh);
      }

      // 变更/选中脉冲等高环（默认隐藏，命中高亮或选中时升起）
      const ringGeo = track(new THREE.RingGeometry(size * 0.78, size * 0.96, 4));
      const ringMat = track(new THREE.MeshBasicMaterial({
        color: palette.modelChanged,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      }));
      const pulseRing = new THREE.Mesh(ringGeo, ringMat);
      pulseRing.rotation.x = -Math.PI / 2;
      pulseRing.rotation.z = Math.PI / 4;
      pulseRing.position.y = 0.25;
      group.add(pulseRing);

      nodeVisuals.set(node.id, {
        node,
        group,
        mesh,
        bodyMat,
        edgeMat,
        pulseRing,
        ringMat,
        baseColor,
        baseEdgeColor,
        topPos: new THREE.Vector3(node.wx, groundY + h + 0.8, node.wz),
        anchorPos: new THREE.Vector3(node.wx, groundY + h * 0.5, node.wz),
        height: h,
      });
    }

    // 5. 高空精密引用弧线（平时极低透明度保持画面干净，悬停/选中/变更时清晰亮起）
    const edgeGroup = new THREE.Group();
    scene.add(edgeGroup);
    const edgeVisuals = [];

    for (const edge of graph?.edges || []) {
      const sVis = nodeVisuals.get(edge.source);
      const tVis = nodeVisuals.get(edge.target);
      if (!sVis || !tVis) continue;
      const start = sVis.topPos.clone();
      const end = tVis.topPos.clone();
      const dist = start.distanceTo(end);
      const mid = start.clone().add(end).multiplyScalar(0.5);
      mid.y += Math.min(14, Math.max(2.6, dist * 0.16));

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const pts = curve.getPoints(24);
      const geo = track(new THREE.BufferGeometry().setFromPoints(pts));
      const mat = track(new THREE.LineBasicMaterial({
        color: palette.edgeIdle,
        transparent: true,
        opacity: palette.isDark ? 0.14 : 0.18,
        depthWrite: false,
      }));
      const line = new THREE.Line(geo, mat);
      edgeGroup.add(line);
      edgeVisuals.push({ edge, line, mat });
    }

    // 6. 构建屏幕空间 DOM 标签与分区编号牌
    const labelContainer = labelLayerRef.current;
    const sectorContainer = sectorLayerRef.current;
    const labelElems = new Map();
    const sectorElems = [];

    if (labelContainer) {
      labelContainer.innerHTML = '';
      for (const node of worldNodes) {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = `plm-3d-label${node.tier === 'core' ? ' is-core' : node.tier === 'skill' ? ' is-skill' : ''}${node.kind === 'aggregate' ? ' is-aggregate' : ''}`;
        const code = SECTOR_CODES[node.group] ? SECTOR_CODES[node.group].replace('SEC-', '') : 'EX';
        const title = node.label || node.path || node.id;
        const codeEl = document.createElement('span');
        codeEl.className = 'plm-3d-label-code';
        codeEl.textContent = String(code ?? '');
        const titleEl = document.createElement('span');
        titleEl.className = 'plm-3d-label-title';
        titleEl.textContent = String(title ?? '');
        el.appendChild(codeEl);
        el.appendChild(titleEl);
        if (node.kind === 'aggregate') {
          const countEl = document.createElement('span');
          countEl.className = 'plm-3d-label-count';
          countEl.textContent = String(node.aggregateCount || 0);
          el.appendChild(countEl);
        }
        el.addEventListener('click', (ev) => {
          ev.stopPropagation();
          onSelectNodeRef.current?.(node.id);
        });
        el.addEventListener('dblclick', (ev) => {
          ev.stopPropagation();
          if (node.kind !== 'aggregate' && node.path) {
            onOpenFileRef.current?.(node.path);
          }
        });
        el.addEventListener('mouseenter', () => {
          hoveredIdRef.current = node.id;
          setHoveredNode(node);
        });
        el.addEventListener('mouseleave', () => {
          if (hoveredIdRef.current === node.id) {
            hoveredIdRef.current = '';
            setHoveredNode(null);
          }
        });
        labelContainer.appendChild(el);
        labelElems.set(node.id, el);
      }
    }

    if (sectorContainer) {
      sectorContainer.innerHTML = '';
      for (const sec of sectorAnchors) {
        const el = document.createElement('div');
        el.className = 'plm-sector-tag';
        const strongEl = document.createElement('strong');
        strongEl.textContent = String(sec.code ?? '');
        const nameEl = document.createElement('span');
        nameEl.textContent = String(sec.name ?? '');
        el.appendChild(strongEl);
        el.appendChild(nameEl);
        sectorContainer.appendChild(el);
        sectorElems.push({ ...sec, el });
      }
    }

    // 7. 相机预设与控制接口
    let targetCamPos = null;
    let targetLookAt = null;

    const animateCameraTo = (pos, target) => {
      targetCamPos = pos.clone();
      targetLookAt = target.clone();
    };

    const setIsoView = () => {
      setViewPreset('iso');
      animateCameraTo(new THREE.Vector3(0, 68, 86), new THREE.Vector3(0, 2, 0));
    };

    const setTopView = () => {
      setViewPreset('top');
      animateCameraTo(new THREE.Vector3(0, 118, 4), new THREE.Vector3(0, 0, 0));
    };

    const focusNodeById = (nodeId) => {
      const vis = nodeVisuals.get(nodeId);
      if (!vis) return;
      const focusTarget = vis.anchorPos.clone();
      const offset = new THREE.Vector3(18, 22, 26);
      animateCameraTo(focusTarget.clone().add(offset), focusTarget);
    };

    const zoomCamera = (factor) => {
      const offset = camera.position.clone().sub(controls.target);
      const nextLen = Math.max(controls.minDistance, Math.min(controls.maxDistance, offset.length() * factor));
      offset.setLength(nextLen);
      camera.position.copy(controls.target).add(offset);
      targetCamPos = null;
    };

    if (graphControlsRef) {
      graphControlsRef.current = {
        fit: setIsoView,
        reset: setIsoView,
        topView: setTopView,
        isoView: setIsoView,
        zoomIn: () => zoomCamera(0.82),
        zoomOut: () => zoomCamera(1.22),
        focus: focusNodeById,
      };
    }

    // 8. 指针拾取与平滑滚轮缩放
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = null;

    const pickNodeAt = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pickables, false);
      return hits.length > 0 ? hits[0].object.userData.node : null;
    };

    const onPointerMove = (e) => {
      const hit = pickNodeAt(e.clientX, e.clientY);
      const nextId = hit?.id || '';
      if (nextId !== hoveredIdRef.current) {
        hoveredIdRef.current = nextId;
        setHoveredNode(hit || null);
        renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      }
    };

    const onPointerDown = (e) => {
      targetCamPos = null;
      targetLookAt = null;
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e) => {
      if (!pointerDownPos) return;
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      pointerDownPos = null;
      if (moved > 5) return;
      const hit = pickNodeAt(e.clientX, e.clientY);
      if (hit) {
        onSelectNodeRef.current?.(hit.id);
      }
    };

    const onDblClick = (e) => {
      const hit = pickNodeAt(e.clientX, e.clientY);
      if (hit && hit.kind !== 'aggregate' && hit.path) {
        onOpenFileRef.current?.(hit.path);
      }
    };

    const onWheel = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const factor = wheelZoomFactor(e.deltaY, e.deltaMode, container.clientHeight || 480);
      zoomCamera(1 / factor);
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('dblclick', onDblClick);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    // ResizeObserver 自适应画布尺寸
    const ro = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth || 240, 240);
      const h = Math.max(container.clientHeight || 240, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    // 9. 动画循环（白模状态着色、关联弧线显隐、等高脉冲与防重叠标签投影）
    let rafId = 0;
    const projVec = new THREE.Vector3();
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (targetCamPos && targetLookAt) {
        camera.position.lerp(targetCamPos, 0.1);
        controls.target.lerp(targetLookAt, 0.1);
        if (camera.position.distanceTo(targetCamPos) < 0.25) {
          targetCamPos = null;
          targetLookAt = null;
        }
      }

      controls.autoRotate = Boolean(autoRotateRef.current);
      controls.autoRotateSpeed = 0.55;
      controls.update();

      const focusId = hoveredIdRef.current || selectedIdRef.current;
      const hlPaths = highlightedRef.current;
      const actPaths = activityRef.current;
      const matchIds = matchingRef.current;

      // 计算与当前焦点直接相连的节点集合
      const connected = new Set();
      if (focusId) {
        connected.add(focusId);
        for (const ev of edgeVisuals) {
          if (ev.edge.source === focusId) connected.add(ev.edge.target);
          if (ev.edge.target === focusId) connected.add(ev.edge.source);
        }
      }

      // 更新白模材质与脉冲环
      for (const [id, vis] of nodeVisuals.entries()) {
        const isFocused = id === focusId;
        const isChanged = hlPaths.has(vis.node.path) || hlPaths.has(id);
        const isAct = actPaths.has(vis.node.path) || actPaths.has(id);
        const isMatch = matchIds?.size > 0 && matchIds.has(id);
        const isDimmed = Boolean(focusId && !connected.has(id) && !isChanged && !isMatch);

        vis.bodyMat.opacity = isDimmed ? 0.26 : 0.96;
        vis.edgeMat.opacity = isDimmed ? 0.16 : isFocused || isChanged ? 1.0 : 0.78;
        vis.edgeMat.color.setHex(
          isFocused
            ? palette.modelSelected
            : isChanged || isAct
              ? palette.modelChanged
              : vis.baseEdgeColor,
        );

        if (isFocused || isChanged || isAct || isMatch) {
          const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
          vis.ringMat.color.setHex(isFocused ? palette.modelSelected : palette.modelChanged);
          vis.ringMat.opacity = 0.35 + pulse * 0.45;
          const s = 1 + pulse * 0.22;
          vis.pulseRing.scale.set(s, s, 1);
          vis.pulseRing.position.y = 0.25 + pulse * 0.45;
        } else {
          vis.ringMat.opacity = 0;
        }
      }

      // 更新高空关联弧线（防毛线球核心策略：无焦点时极低透明度）
      for (const ev of edgeVisuals) {
        const isHit = Boolean(focusId && (ev.edge.source === focusId || ev.edge.target === focusId));
        const sChanged = hlPaths.has(ev.edge.source);
        const tChanged = hlPaths.has(ev.edge.target);
        if (isHit) {
          ev.mat.color.setHex(palette.edgeActive);
          ev.mat.opacity = 0.85;
        } else if (sChanged && tChanged) {
          ev.mat.color.setHex(palette.edgeChanged);
          ev.mat.opacity = 0.65;
        } else {
          ev.mat.color.setHex(palette.edgeIdle);
          ev.mat.opacity = focusId ? 0.04 : (palette.isDark ? 0.13 : 0.16);
        }
      }

      renderer.render(scene, camera);

      // 更新右上角方位角读数
      if (angleReadoutRef.current) {
        const az = Math.round(((controls.getAzimuthalAngle() * 180) / Math.PI + 360) % 360);
        const el = Math.round(90 - (controls.getPolarAngle() * 180) / Math.PI);
        angleReadoutRef.current.textContent = `AZ ${String(az).padStart(3, '0')}° // EL ${String(el).padStart(2, '0')}°`;
      }

      const viewW = container.clientWidth || width;
      const viewH = container.clientHeight || height;

      // 投影分区编号牌
      for (const sec of sectorElems) {
        projVec.copy(sec.pos).project(camera);
        if (projVec.z > 1) {
          sec.el.style.opacity = '0';
          continue;
        }
        const sx = (projVec.x * 0.5 + 0.5) * viewW;
        const sy = (-projVec.y * 0.5 + 0.5) * viewH;
        const inView = sx > 12 && sx < viewW - 80 && sy > 36 && sy < viewH - 36;
        sec.el.style.opacity = inView ? '0.88' : '0';
        sec.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      }

      // 投影并防重叠排布节点标签
      if (labelElems.size > 0) {
        const priorityIds = selectGraphLabelIds(worldNodes, focusId);
        const candidates = [];
        for (const [id, vis] of nodeVisuals.entries()) {
          const isImportant =
            id === focusId ||
            hlPaths.has(vis.node.path) ||
            hlPaths.has(id) ||
            actPaths.has(vis.node.path) ||
            (matchIds && matchIds.has(id)) ||
            priorityIds.has(id);

          const el = labelElems.get(id);
          if (!el) continue;

          if (!isImportant) {
            el.classList.add('is-dimmed');
            continue;
          }

          projVec.copy(vis.topPos).project(camera);
          if (projVec.z > 1) {
            el.classList.add('is-dimmed');
            continue;
          }

          const sx = (projVec.x * 0.5 + 0.5) * viewW;
          const sy = (-projVec.y * 0.5 + 0.5) * viewH;
          candidates.push({
            id,
            anchorX: sx,
            anchorY: sy - 14,
            width: Math.min(168, 42 + String(vis.node.label || vis.node.id).length * 7.2),
            height: 22,
            priority: id === focusId ? 0 : hlPaths.has(vis.node.path) ? 1 : vis.node.tier === 'core' ? 2 : 3,
          });
        }

        const placedMap = resolveSceneLabelPositions(candidates, { width: viewW, height: viewH });

        for (const [id, el] of labelElems.entries()) {
          const pos = placedMap.get(id);
          const vis = nodeVisuals.get(id);
          if (!pos || !pos.visible || !vis) {
            el.classList.add('is-dimmed');
            continue;
          }
          el.classList.remove('is-dimmed');
          el.classList.toggle('is-active', id === focusId);
          el.classList.toggle('is-highlighted', hlPaths.has(vis.node.path) || hlPaths.has(id));
          el.style.transform = `translate3d(${(pos.x - pos.width / 2).toFixed(1)}px, ${(pos.y - pos.height / 2).toFixed(1)}px, 0)`;
        }
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('dblclick', onDblClick);
      renderer.domElement.removeEventListener('wheel', onWheel);
      controls.dispose();
      for (const d of disposables) d.dispose?.();
      renderer.dispose();
      if (graphControlsRef) graphControlsRef.current = null;
    };
  }, [worldData, graph, darkMode, graphControlsRef]);

  // 当右侧选中某次 Commit 导致 highlightedPaths 变化，或选中节点变化时，无需重建场景
  const hoveredMeta = hoveredNode ? fileMetaMap.get(hoveredNode.path) : null;

  return (
    <div className={`plm-space3d-wrap ${darkMode ? 'is-dark' : 'is-light'}`} data-visualization="world-shell">
      <div ref={mountRef} data-visualization="world-canvas" />
      <div ref={sectorLayerRef} data-visualization="cluster-overlay" />
      <div ref={labelLayerRef} data-visualization="node-overlay" />

      {/* 悬停节点精密参数卡 */}
      {hoveredNode && (
        <div className="plm-hover-card" data-visualization="hover-readout">
          <div className="plm-hover-card-path">
            {hoveredNode.path || hoveredNode.group}
          </div>
          <div className="plm-hover-card-title">{hoveredNode.label || hoveredNode.path}</div>
          <div className="plm-hover-card-meta">
            {hoveredNode.kind === 'aggregate'
              ? `聚合板块 · ${hoveredNode.aggregateCount || 0} 篇记忆（点击下钻）`
              : `${hoveredMeta?.bodyChars ?? hoveredNode.chars ?? 0} 字${hoveredMeta?.limit ? ` / ${hoveredMeta.limit} 上限` : ''} · 双击打开`}
          </div>
        </div>
      )}

      {/* 左下角与 2D 统一的 Letta 三列比例图例 */}
      <div className="plm-letta-legend" aria-label="3D 沙盘图例">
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
          <div className="plm-letta-legend-head">3D 编码</div>
          <div className="plm-letta-legend-row"><span>柱高 = 文件长度</span></div>
          <div className="plm-letta-legend-row"><span>等高线 = 记忆密度</span></div>
        </div>
      </div>

      {/* 右下角极简视角控制栈 */}
      <div className="plm-letta-zoom" role="group" aria-label="沙盘视角控制">
        <button type="button" title="放大" onClick={() => graphControlsRef?.current?.zoomIn?.()}>+</button>
        <button type="button" title="缩小" onClick={() => graphControlsRef?.current?.zoomOut?.()}>−</button>
        <button
          type="button"
          className={`is-small-txt ${viewPreset === 'iso' ? 'is-active' : ''}`}
          title="轴测沙盘视角"
          onClick={() => graphControlsRef?.current?.isoView?.()}
        >
          ISO
        </button>
        <button
          type="button"
          className={`is-small-txt ${viewPreset === 'top' ? 'is-active' : ''}`}
          title="垂直俯视测绘"
          onClick={() => graphControlsRef?.current?.topView?.()}
        >
          TOP
        </button>
        <button
          type="button"
          className={`is-small-txt ${autoRotate ? 'is-active' : ''}`}
          title="缓慢巡航旋转"
          onClick={() => onToggleAutoRotate?.()}
        >
          ROT
        </button>
      </div>
    </div>
  );
}
