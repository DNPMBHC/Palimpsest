import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { palimpsestRpc } from './rpc.js';

const GROUP_SECTOR = {
  MEMORY: { r: 0, az: 0, elev: 0.14 },
  PERSONA: { r: 22, az: -0.58, elev: 0.38 },
  HUMAN: { r: 22, az: 2.38, elev: -0.24 },
  CORE: { r: 22, az: 1.05, elev: 0.25 },
  SYSTEM: { r: 25, az: -2.05, elev: 0.12 },
  PROJECTS: { r: 48, az: -2.28, elev: 0.2 },
  REFERENCE: { r: 52, az: 0.42, elev: -0.15 },
  SKILLS: { r: 56, az: -0.88, elev: -0.32 },
  ASSETS: { r: 60, az: 1.82, elev: 0.3 },
  ARCHIVE: { r: 78, az: 2.48, elev: 0.16 },
};

function hashStr(str = '') {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function nodeRadius3D(chars = 0, tier = 'external') {
  const c = Math.max(0, Number(chars) || 0);
  const boost = tier === 'core' ? 1.12 : 1.0;
  if (c >= 10000) return 3.4 * boost;
  if (c >= 5000) return 2.65 * boost;
  if (c >= 2000) return 2.15 * boost;
  return 1.75 * boost;
}

function isDarkThemeNow() {
  if (typeof document === 'undefined') return false;
  return (
    document.body?.hasAttribute('data-ds-dark-theme') ||
    document.documentElement?.getAttribute('data-theme') === 'dark'
  );
}

/**
 * 从 Markdown 原文提取干净、适合环绕在字符星球上的真实记忆短句与词条
 */
function extractPlanetLines(rawText = '', node = {}) {
  let text = String(rawText || '');
  text = text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
  text = text.replace(/```[\s\S]*?```/g, ' ');
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  text = text.replace(/[*_`>#]/g, ' ');

  const segments = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const clean = rawLine.replace(/^\s*[-*•\d.]+\s*/, '').replace(/\s+/g, ' ').trim();
    if (clean.length >= 2) {
      // 将超长段落拆分成克制的短句，确保在球面上阅读节奏舒展
      const parts = clean.split(/[。！？；;]+/).map((s) => s.trim()).filter((s) => s.length >= 2);
      for (const p of parts) {
        segments.push(p.length > 34 ? `${p.slice(0, 32)}…` : p);
      }
    }
  }

  const headerTag = `${(node.path || 'MEMORY').toUpperCase()} · ${node.tier === 'core' ? 'CORE' : 'ARCHIVE'}`;
  const fallbacks = [
    headerTag,
    node.description || node.label || 'PALIMPSEST',
    `${node.bodyChars ?? node.chars ?? 0} CHARS`,
    'LONG-TERM MEMORY',
    'CONTINUOUS CONTEXT',
    node.path || 'MEMORY.md',
  ].filter(Boolean);

  const unique = [...new Set(segments)];
  if (unique.length === 0) return fallbacks;
  while (unique.length < 7) {
    unique.push(fallbacks[unique.length % fallbacks.length]);
  }
  return unique.slice(0, 28);
}

/**
 * 为字符星球的每一条经纬带生成高清 2x 抗锯齿平面印刷文字贴图（纯黑白灰 + 局部钴蓝点缀）
 */
function createTypographyBandTexture(phrases, { darkMode, accent = false, fontSize = 34, repeat = 2 }) {
  const width = 2048;
  const height = 112;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);

  const sep = '   /   ';
  let line = phrases.join(sep);
  if (!line.trim()) line = 'PALIMPSEST · MEMORY';
  let full = '';
  for (let i = 0; i < repeat; i += 1) {
    full += (i ? sep : '') + line;
  }

  ctx.font = `500 ${fontSize}px "SF Mono", "PingFang SC", -apple-system, BlinkMacSystemFont, monospace`;
  ctx.textBaseline = 'middle';

  // 铺满 2048px 整圈，实现首尾无缝环绕公转
  let tiled = full;
  while (ctx.measureText(tiled).width < width * 1.15) {
    tiled += sep + line;
  }

  // 上下极细辅助参考线（瑞士印刷排版网格感）
  ctx.strokeStyle = darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(17,19,24,0.1)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(width, 14);
  ctx.moveTo(0, height - 14);
  ctx.lineTo(width, height - 14);
  ctx.stroke();

  if (accent) {
    ctx.fillStyle = darkMode ? '#60a5fa' : '#2563eb';
  } else {
    ctx.fillStyle = darkMode ? '#eceff4' : '#151821';
  }
  ctx.fillText(tiled, 0, height / 2 + 1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 构建三渲二平面化「字符星球（Typographic Planet）」3D 组：
 * - 与背景同色的隐线遮挡内核（Occlusion Core），自动遮挡转到背面的文字，杜绝前后叠字混乱
 * - 极细 1px 经纬线框球壳 + 极轴刻度
 * - 5 条球面经纬印刷文字带 + 2 条向外倾斜悬浮的土星文字星环
 */
function buildTypographicPlanet({ rawText, node, darkMode, palette }) {
  const planetGroup = new THREE.Group();
  const disposables = [];
  const R = 10.5;

  // 1. 隐线遮挡纯哑光内球（与背景色完全一致，自动裁掉球体背面的线与文字，呈现纯三渲二矢量画感！）
  const coreGeo = new THREE.SphereGeometry(R * 0.965, 36, 28);
  const coreMat = new THREE.MeshBasicMaterial({
    color: palette.occlusionBg,
    polygonOffset: true,
    polygonOffsetFactor: 2,
    polygonOffsetUnits: 2,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  planetGroup.add(coreMesh);
  disposables.push(coreGeo, coreMat);

  // 2. 极细经纬线框骨架（建筑制图仪感，零光影、纯线条）
  const cageGroup = new THREE.Group();
  const cageMat = new THREE.LineBasicMaterial({
    color: palette.wireColor,
    transparent: true,
    opacity: darkMode ? 0.24 : 0.22,
  });
  disposables.push(cageMat);

  // 3 条纬度细圆
  for (const latDeg of [-42, 0, 42]) {
    const lat = (latDeg * Math.PI) / 180;
    const rLat = Math.cos(lat) * R * 0.985;
    const yLat = Math.sin(lat) * R * 0.985;
    const pts = [];
    for (let i = 0; i <= 72; i += 1) {
      const a = (i / 72) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * rLat, yLat, Math.sin(a) * rLat));
    }
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    cageGroup.add(new THREE.Line(g, cageMat));
    disposables.push(g);
  }
  // 4 条经度大圆
  for (let m = 0; m < 4; m += 1) {
    const az = (m / 4) * Math.PI;
    const pts = [];
    for (let i = 0; i <= 72; i += 1) {
      const a = (i / 72) * Math.PI * 2;
      pts.push(
        new THREE.Vector3(
          Math.cos(a) * Math.cos(az) * R * 0.985,
          Math.sin(a) * R * 0.985,
          Math.cos(a) * Math.sin(az) * R * 0.985
        )
      );
    }
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    cageGroup.add(new THREE.Line(g, cageMat));
    disposables.push(g);
  }
  planetGroup.add(cageGroup);

  // 3. 提取该记忆文件的真实语句，分配到 5 条球面经纬带 + 2 条倾斜悬浮星环
  const allLines = extractPlanetLines(rawText, node);
  const bandConfigs = [
    { type: 'lat', lat: 0, radius: R * 1.03, height: 2.35, speed: 0.12, fontSize: 38, accent: node.tier === 'core', opacity: 0.96 },
    { type: 'lat', lat: 24, radius: R * 0.94, height: 1.9, speed: -0.09, fontSize: 32, accent: false, opacity: 0.84 },
    { type: 'lat', lat: -24, radius: R * 0.94, height: 1.9, speed: 0.085, fontSize: 32, accent: false, opacity: 0.84 },
    { type: 'lat', lat: 47, radius: R * 0.72, height: 1.55, speed: 0.11, fontSize: 28, accent: false, opacity: 0.66 },
    { type: 'lat', lat: -47, radius: R * 0.72, height: 1.55, speed: -0.1, fontSize: 28, accent: false, opacity: 0.66 },
    // 两条向外倾斜悬浮的立体文字星环（土星环 / 浑天仪文字带）
    { type: 'orbit', radius: R * 1.42, height: 1.85, tiltX: 0.42, tiltZ: 0.24, speed: -0.14, fontSize: 30, accent: true, opacity: 0.9 },
    { type: 'orbit', radius: R * 1.66, height: 1.5, tiltX: -0.34, tiltZ: -0.38, speed: 0.095, fontSize: 26, accent: false, opacity: 0.62 },
  ];

  const rotatingBands = [];
  bandConfigs.forEach((cfg, idx) => {
    const slice = [];
    for (let k = 0; k < 4; k += 1) {
      slice.push(allLines[(idx * 3 + k) % allLines.length]);
    }
    const tex = createTypographyBandTexture(slice, {
      darkMode,
      accent: cfg.accent,
      fontSize: cfg.fontSize,
      repeat: 2,
    });
    const bandGeo = new THREE.CylinderGeometry(cfg.radius, cfg.radius, cfg.height, 72, 1, true);
    const bandMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: cfg.opacity,
      side: THREE.FrontSide, // 仅渲染朝向相机的正面字符，背面自动消失，彻底保持三渲二印刷锐度！
      depthWrite: false,
    });
    const bandMesh = new THREE.Mesh(bandGeo, bandMat);

    if (cfg.type === 'lat') {
      const yPos = Math.sin((cfg.lat * Math.PI) / 180) * R * 1.01;
      bandMesh.position.y = yPos;
      planetGroup.add(bandMesh);
      rotatingBands.push({ mesh: bandMesh, speed: cfg.speed });
    } else {
      const holder = new THREE.Group();
      holder.rotation.x = cfg.tiltX;
      holder.rotation.z = cfg.tiltZ;
      holder.add(bandMesh);
      // 悬浮星环外沿加一圈极细 1px 轨道线
      const ringPts = [];
      for (let i = 0; i <= 84; i += 1) {
        const a = (i / 84) * Math.PI * 2;
        ringPts.push(new THREE.Vector3(Math.cos(a) * (cfg.radius + 0.35), 0, Math.sin(a) * (cfg.radius + 0.35)));
      }
      const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
      const ringMat = new THREE.LineBasicMaterial({
        color: cfg.accent ? palette.accentColor : palette.wireColor,
        transparent: true,
        opacity: cfg.accent ? 0.48 : 0.24,
      });
      holder.add(new THREE.Line(ringGeo, ringMat));
      planetGroup.add(holder);
      rotatingBands.push({ mesh: bandMesh, speed: cfg.speed });
      disposables.push(ringGeo, ringMat);
    }

    disposables.push(tex, bandGeo, bandMat);
  });

  // 4. 外围极细赤道刻度外环（平面制图仪刻度感）
  const outerR = R * 1.24;
  const tickPts = [];
  for (let i = 0; i < 48; i += 1) {
    const a = (i / 48) * Math.PI * 2;
    const len = i % 6 === 0 ? 0.65 : 0.28;
    tickPts.push(
      new THREE.Vector3(Math.cos(a) * outerR, 0, Math.sin(a) * outerR),
      new THREE.Vector3(Math.cos(a) * (outerR + len), 0, Math.sin(a) * (outerR + len))
    );
  }
  const tickGeo = new THREE.BufferGeometry().setFromPoints(tickPts);
  const tickMat = new THREE.LineBasicMaterial({
    color: palette.wireColor,
    transparent: true,
    opacity: 0.35,
  });
  const tickLines = new THREE.LineSegments(tickGeo, tickMat);
  planetGroup.add(tickLines);
  disposables.push(tickGeo, tickMat);

  return {
    group: planetGroup,
    cageGroup,
    rotatingBands,
    dispose() {
      for (const d of disposables) d.dispose?.();
    },
  };
}

function buildSpatialLayout(nodes = [], fileMetaMap = new Map()) {
  const groups = new Map();
  for (const n of nodes) {
    const g = n.group || 'OTHER';
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(n);
  }

  const out = [];
  const byId = new Map();
  const groupBounds = [];
  let extraGroupIdx = 0;

  for (const [gName, list] of groups.entries()) {
    const sector =
      GROUP_SECTOR[gName] || {
        r: 58 + (extraGroupIdx % 2) * 14,
        az: extraGroupIdx++ * 1.37 + 0.6,
        elev: ((extraGroupIdx % 3) - 1) * 0.22,
      };
    const count = list.length;
    const gNodes = [];

    list.forEach((n, idx) => {
      const fm = fileMetaMap.get(n.path);
      const rSize = nodeRadius3D(n.chars, n.tier);
      let x = 0;
      let y = 0;
      let z = 0;

      if (gName === 'MEMORY' && count === 1) {
        x = 0;
        y = 3;
        z = 0;
      } else if (count === 1) {
        x = Math.cos(sector.az) * Math.cos(sector.elev) * sector.r;
        y = Math.sin(sector.elev) * sector.r;
        z = Math.sin(sector.az) * Math.cos(sector.elev) * sector.r;
      } else {
        const goldenAngle = 2.39996323;
        const spreadR = Math.min(22, 6.8 + Math.sqrt(count) * 4.5);
        const hSeed = hashStr(n.path);
        const localR = spreadR * (0.35 + 0.65 * Math.sqrt((idx + 0.5) / count));
        const theta = idx * goldenAngle + hSeed * 0.7;
        const phi = ((idx / Math.max(1, count - 1)) - 0.5) * 1.05;

        const cx = Math.cos(sector.az) * Math.cos(sector.elev) * sector.r;
        const cy = Math.sin(sector.elev) * sector.r;
        const cz = Math.sin(sector.az) * Math.cos(sector.elev) * sector.r;

        x = cx + Math.cos(theta) * Math.cos(phi) * localR;
        y = cy + Math.sin(phi) * localR * 0.78;
        z = cz + Math.sin(theta) * Math.cos(phi) * localR;
      }

      const item = {
        ...n,
        x,
        y,
        z,
        radius: rSize,
        limit: fm?.limit || null,
        bodyChars: fm?.bodyChars ?? n.chars,
        limitUsageRatio: fm?.limitUsageRatio ?? 0,
        overLimit: Boolean(fm?.overLimit),
      };
      out.push(item);
      gNodes.push(item);
      byId.set(item.id, item);
    });

    // 记录每个星域的空间包络框（用于绘制三渲二极细空间分组框）
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const gn of gNodes) {
      minX = Math.min(minX, gn.x - gn.radius - 3.5);
      maxX = Math.max(maxX, gn.x + gn.radius + 3.5);
      minY = Math.min(minY, gn.y - gn.radius - 3.5);
      maxY = Math.max(maxY, gn.y + gn.radius + 3.5);
      minZ = Math.min(minZ, gn.z - gn.radius - 3.5);
      maxZ = Math.max(maxZ, gn.z + gn.radius + 3.5);
    }
    groupBounds.push({
      name: gName,
      cx: (minX + maxX) / 2,
      cy: (minY + maxY) / 2,
      cz: (minZ + maxZ) / 2,
      w: Math.max(11, maxX - minX),
      h: Math.max(11, maxY - minY),
      d: Math.max(11, maxZ - minZ),
      topY: maxY,
    });
  }

  return { nodes: out, byId, groupBounds };
}

function getCelPalette(dark) {
  if (dark) {
    return {
      isDark: true,
      occlusionBg: 0x111215,
      wireColor: 0x525866,
      groupBoxColor: 0x3a3f4b,
      orbitColor: 0x353a46,
      orbitOpacity: 0.24,
      dustColor: 0x9ca3af,
      dustOpacity: 0.28,
      // 节点纯平面黑白灰主调 + 极克制钴蓝核心点缀（参考图语义）
      coreFill: 0x2f54eb,
      coreFillDim: 0x1e2b58,
      coreStroke: 0x6b8cff,
      extFill: 0x6c727f,
      extFillLit: 0xeef1f6,
      extStroke: 0x9aa2b2,
      skillFill: 0xd99b26,
      skillStroke: 0xf5c869,
      accentColor: 0x4c7eff, // 关联激活线与聚焦外圈（瑞士钴蓝）
      edgeBase: 0x454b57,
      edgeBaseOpacity: 0.34,
      edgeDimOpacity: 0.08,
      edgeActiveOpacity: 0.92,
      capTrack: 0x333a47,
      capOk: 0x60a5fa,
      capWarn: 0xf59e0b,
      capOver: 0xf87171,
    };
  }
  return {
    isDark: false,
    occlusionBg: 0xf8f9fb,
    wireColor: 0x8b93a5,
    groupBoxColor: 0xcbd2df,
    orbitColor: 0xb8c0cf,
    orbitOpacity: 0.34,
    dustColor: 0x64748b,
    dustOpacity: 0.18,
    coreFill: 0x2563eb,
    coreFillDim: 0x93b4f8,
    coreStroke: 0x1d4ed8,
    extFill: 0x7c8494,
    extFillLit: 0x171a21,
    extStroke: 0x3f4756,
    skillFill: 0xd97706,
    skillStroke: 0xb45309,
    accentColor: 0x2563eb,
    edgeBase: 0xa6afbf,
    edgeBaseOpacity: 0.42,
    edgeDimOpacity: 0.1,
    edgeActiveOpacity: 0.92,
    capTrack: 0xd8dee9,
    capOk: 0x2563eb,
    capWarn: 0xd97706,
    capOver: 0xdc2626,
  };
}

/**
 * 构建平面化三渲二圆环几何（1px 锐利矢量线条，不产生廉价塑料体积感）
 */
function createCircleLine(radius, segments, material) {
  const pts = [];
  for (let i = 0; i <= segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  return { line: new THREE.Line(geo, material), geo };
}

/**
 * 构建平面化四角方括号准星 [ ]（节点高亮/调用时弹出，三渲二 HUD 美学）
 */
function createBracketReticle(r, material) {
  const s = r * 1.48;
  const k = r * 0.45;
  const pts = [
    // 左上
    new THREE.Vector3(-s, s - k, 0), new THREE.Vector3(-s, s, 0),
    new THREE.Vector3(-s, s, 0), new THREE.Vector3(-s + k, s, 0),
    // 右上
    new THREE.Vector3(s - k, s, 0), new THREE.Vector3(s, s, 0),
    new THREE.Vector3(s, s, 0), new THREE.Vector3(s, s - k, 0),
    // 右下
    new THREE.Vector3(s, -s + k, 0), new THREE.Vector3(s, -s, 0),
    new THREE.Vector3(s, -s, 0), new THREE.Vector3(s - k, -s, 0),
    // 左下
    new THREE.Vector3(-s + k, -s, 0), new THREE.Vector3(-s, -s, 0),
    new THREE.Vector3(-s, -s, 0), new THREE.Vector3(-s, -s + k, 0),
  ];
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  return { line: new THREE.LineSegments(geo, material), geo };
}

export default function MemorySpace3D({
  bodyId = '',
  graph,
  files = [],
  factsCount = 0,
  highlightedPaths = [],
  activityPaths = [],
  activityKind = 'idle',
  onOpenFile,
  onSwitchTo2D,
}) {
  const mountRef = useRef(null);
  const labelLayerRef = useRef(null);
  const groupLayerRef = useRef(null);
  const angleReadoutRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const resetCamRef = useRef(null);
  const focusNodeRef = useRef(null);
  const exitFocusRef = useRef(null);

  const hoveredIdRef = useRef(null);
  const focusedIdRef = useRef(null);
  const activeSetRef = useRef(new Set());
  const recallSetRef = useRef(new Set());
  const planetMountRef = useRef(null); // { holder, instance, targetScale }

  const [darkMode, setDarkMode] = useState(() => isDarkThemeNow());
  const [autoRotate, setAutoRotate] = useState(true);
  const autoRotateRef = useRef(true);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [focusedNode, setFocusedNode] = useState(null);
  const [loadingPlanet, setLoadingPlanet] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current && !focusedIdRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  useEffect(() => {
    if (typeof MutationObserver === 'undefined' || typeof document === 'undefined') return undefined;
    const sync = () => setDarkMode(isDarkThemeNow());
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if (document.body) {
      obs.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] });
    }
    return () => obs.disconnect();
  }, []);

  // 按 Esc 退出字符星球特写，平滑返回星图
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && focusedIdRef.current) {
        exitFocusRef.current?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const fileMetaMap = useMemo(() => {
    const m = new Map();
    for (const f of files) m.set(f.path, f);
    return m;
  }, [files]);

  const layout = useMemo(
    () => buildSpatialLayout(graph?.nodes || [], fileMetaMap),
    [graph, fileMetaMap]
  );
  const edges = graph?.edges || [];

  useEffect(() => {
    recallSetRef.current = new Set(activityPaths || []);
    activeSetRef.current = new Set([...(activityPaths || []), ...(highlightedPaths || [])]);
  }, [activityPaths, highlightedPaths]);

  const stats = useMemo(() => {
    const core = layout.nodes.filter((n) => n.tier === 'core').length;
    const ext = layout.nodes.length - core;
    return { core, ext, edges: edges.length };
  }, [layout.nodes, edges.length]);

  const focusedNeighborCount = useMemo(() => {
    if (!focusedNode) return 0;
    const s = new Set();
    for (const e of edges) {
      if (e.source === focusedNode.id) s.add(e.target);
      if (e.target === focusedNode.id) s.add(e.source);
    }
    return s.size;
  }, [focusedNode, edges]);

  // Three.js 三渲二平面立体星图 + 点击推近展开「真实字符星球」主引擎
  useEffect(() => {
    const container = mountRef.current;
    if (!container || typeof window === 'undefined') return undefined;

    const reducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
    const palette = getCelPalette(darkMode);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      onSwitchTo2D?.();
      return undefined;
    }

    const width = Math.max(200, container.clientWidth);
    const height = Math.max(200, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // 窄焦距准正交相机（FOV 26°）：极低透视畸变，赋予 3D 旋转瑞士海报/建筑蓝图般的平面锐利感
    const camera = new THREE.PerspectiveCamera(26, width / height, 0.5, 1400);
    const defaultDist = layout.nodes.length <= 5 ? 155 : 235;
    const defaultCamPos = new THREE.Vector3(24, 68, defaultDist);
    camera.position.copy(defaultCamPos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.85;
    controls.panSpeed = 0.6;
    controls.minDistance = 24;
    controls.maxDistance = 420;
    controls.autoRotate = !reducedMotion && autoRotateRef.current;
    controls.autoRotateSpeed = 0.26;
    controls.target.set(0, 2, 0);
    controlsRef.current = controls;

    let cameraLerp = null;
    let activePlanet = null; // { nodeId, holder, instance, progress, closing }

    const disposePlanet = () => {
      if (!activePlanet) return;
      scene.remove(activePlanet.holder);
      activePlanet.instance.dispose();
      activePlanet = null;
      planetMountRef.current = null;
    };

    const exitFocus = () => {
      if (!focusedIdRef.current && !activePlanet) return;
      focusedIdRef.current = null;
      setFocusedNode(null);
      setLoadingPlanet(false);
      if (activePlanet) activePlanet.closing = true;
      cameraLerp = {
        pos: defaultCamPos.clone(),
        target: new THREE.Vector3(0, 2, 0),
        speed: 0.09,
      };
      controls.minDistance = 24;
      controls.maxDistance = 420;
      controls.autoRotate = !reducedMotion && autoRotateRef.current;
    };
    exitFocusRef.current = exitFocus;

    resetCamRef.current = () => {
      if (focusedIdRef.current) {
        exitFocus();
      } else {
        cameraLerp = {
          pos: defaultCamPos.clone(),
          target: new THREE.Vector3(0, 2, 0),
          speed: 0.1,
        };
      }
    };

    // 点击记忆节点 → 镜头丝滑推近 + 实时拉取正文展开为立体「字符星球」
    let planetReqSeq = 0;
    const focusOnNode = async (node) => {
      if (!node) return;
      const reqId = ++planetReqSeq;
      focusedIdRef.current = node.id;
      setFocusedNode(node);
      setLoadingPlanet(true);
      disposePlanet();

      // 镜头推近至星球特写距离
      const targetPos = new THREE.Vector3(node.x, node.y, node.z);
      const viewDir = camera.position.clone().sub(controls.target);
      if (viewDir.lengthSq() < 0.01) viewDir.set(0.2, 0.25, 1);
      viewDir.normalize();
      const closePos = targetPos.clone().addScaledVector(viewDir, 68);
      cameraLerp = { pos: closePos, target: targetPos, speed: 0.095 };
      controls.minDistance = 36;
      controls.maxDistance = 160;
      controls.autoRotate = false;

      let rawText = '';
      try {
        if (node.isMarkdown) {
          const data = await palimpsestRpc('memory:read', { bodyId: bodyId || undefined, path: node.path });
          rawText = data?.raw || '';
        }
      } catch {
        rawText = '';
      }

      // 如果等待期间用户已经切走或退出，放弃挂载
      if (reqId !== planetReqSeq || focusedIdRef.current !== node.id) return;
      setLoadingPlanet(false);

      const planet = buildTypographicPlanet({ rawText, node, darkMode, palette });
      const holder = new THREE.Group();
      holder.position.set(node.x, node.y, node.z);
      holder.scale.setScalar(0.08);
      holder.add(planet.group);
      scene.add(holder);

      activePlanet = {
        nodeId: node.id,
        holder,
        instance: planet,
        progress: 0.08,
        closing: false,
      };
      planetMountRef.current = activePlanet;
    };
    focusNodeRef.current = focusOnNode;

    // 1. 空间参照系统：极细黑白灰同心轨道环 + 空间极淡十字轴（无光影、纯绘图仪线条）
    const envGroup = new THREE.Group();
    const orbitMat = new THREE.LineBasicMaterial({
      color: palette.orbitColor,
      transparent: true,
      opacity: palette.orbitOpacity,
    });
    for (const r of [22, 52, 80]) {
      const pts = [];
      for (let i = 0; i <= 96; i += 1) {
        const a = (i / 96) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
      }
      envGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), orbitMat));
    }
    const axisMat = new THREE.LineBasicMaterial({
      color: palette.orbitColor,
      transparent: true,
      opacity: palette.orbitOpacity * 0.65,
    });
    envGroup.add(
      new THREE.LineSegments(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(-88, 0, 0), new THREE.Vector3(88, 0, 0),
          new THREE.Vector3(0, 0, -88), new THREE.Vector3(0, 0, 88),
        ]),
        axisMat
      )
    );

    // 各记忆星域极细空间方框轮廓（延续参考图 ARCHIVE / PROJECTS / REFERENCE / PERSONA / MEMORY / HUMAN 蓝图秩序）
    const groupBoxMat = new THREE.LineBasicMaterial({
      color: palette.groupBoxColor,
      transparent: true,
      opacity: darkMode ? 0.42 : 0.55,
    });
    for (const gb of layout.groupBounds) {
      const boxGeo = new THREE.BoxGeometry(gb.w, gb.h, gb.d);
      const edgesGeo = new THREE.EdgesGeometry(boxGeo);
      const wire = new THREE.LineSegments(edgesGeo, groupBoxMat);
      wire.position.set(gb.cx, gb.cy, gb.cz);
      envGroup.add(wire);
      boxGeo.dispose();
    }
    scene.add(envGroup);

    // 2. 克制空间微点（平面点阵的 3D 延伸，极淡黑白灰）
    const dustCount = 180;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i += 1) {
      const u = hashStr(`du-${i}`);
      const v = hashStr(`dv-${i}`);
      const w = hashStr(`dw-${i}`);
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const rad = 60 + w * 130;
      dustPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      dustPos[i * 3 + 1] = rad * Math.cos(phi) * 0.62;
      dustPos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: palette.dustColor,
      size: 1.15,
      transparent: true,
      opacity: palette.dustOpacity,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // 3. 构建三渲二平面化立体记忆节点（零 PBR 塑料反光！纯哑光核 + Billboard 锐利描边环 + 浑天仪经纬环）
    const discGeo = new THREE.CircleGeometry(1, 36);
    const octaGeo = new THREE.OctahedronGeometry(1, 0);
    const octaEdgesGeo = new THREE.EdgesGeometry(octaGeo);
    const nodeHitMeshes = [];
    const nodeEntries = new Map();

    for (const n of layout.nodes) {
      const group = new THREE.Group();
      group.position.set(n.x, n.y, n.z);

      const isCore = n.tier === 'core';
      const isSkill = n.tier === 'skill';

      // Billboard 平面载体：始终面向镜头，呈现绝对锐利的平面图形圆面与轮廓
      const billboard = new THREE.Group();
      group.add(billboard);

      // 纯哑光平面核心圆片（彻底告别廉价 3D 塑料球！）
      const fillMat = new THREE.MeshBasicMaterial({
        color: isCore ? palette.coreFill : isSkill ? palette.skillFill : palette.extFill,
        transparent: true,
        opacity: 1,
        side: THREE.DoubleSide,
      });
      const discMesh = new THREE.Mesh(discGeo, fillMat);
      discMesh.scale.setScalar(n.radius);
      discMesh.userData = { nodeId: n.id, node: n };
      billboard.add(discMesh);
      nodeHitMeshes.push(discMesh);

      // 1px 锐利平面外描边圆环
      const strokeMat = new THREE.LineBasicMaterial({
        color: isCore ? palette.coreStroke : isSkill ? palette.skillStroke : palette.extStroke,
        transparent: true,
        opacity: isCore ? 0.92 : 0.65,
      });
      const outerOutline = createCircleLine(n.radius * 1.03, 44, strokeMat);
      billboard.add(outerOutline.line);

      // 焦点/关联高亮双层蓝圈（参考图 people-events-12b 的清晰双圈轮廓！）
      const hlRingMat = new THREE.LineBasicMaterial({
        color: palette.accentColor,
        transparent: true,
        opacity: 0,
      });
      const hlRingInner = createCircleLine(n.radius * 1.24, 48, hlRingMat);
      const hlRingOuter = createCircleLine(n.radius * 1.4, 48, hlRingMat);
      billboard.add(hlRingInner.line);
      billboard.add(hlRingOuter.line);

      // 四角平面方括号准星 [ ]（仅悬停或实时调用时利落弹出）
      const bracketMat = new THREE.LineBasicMaterial({
        color: palette.accentColor,
        transparent: true,
        opacity: 0,
      });
      const bracket = createBracketReticle(n.radius, bracketMat);
      billboard.add(bracket.line);

      // 单像素扩散细线环（实时调用 / 演化联动动效）
      const waveMat = new THREE.LineBasicMaterial({
        color: palette.accentColor,
        transparent: true,
        opacity: 0,
      });
      const waveRing = createCircleLine(n.radius * 1.15, 48, waveMat);
      waveRing.line.visible = false;
      billboard.add(waveRing.line);

      // 立体线条骨架（为平面核赋予空间浑天仪立体层次）
      let armillaryGroup = null;
      if (isCore) {
        armillaryGroup = new THREE.Group();
        const armMat = new THREE.LineBasicMaterial({
          color: palette.coreStroke,
          transparent: true,
          opacity: 0.42,
        });
        const r1 = createCircleLine(n.radius * 1.52, 56, armMat);
        r1.line.rotation.x = Math.PI * 0.36;
        const r2 = createCircleLine(n.radius * 1.52, 56, armMat);
        r2.line.rotation.y = Math.PI * 0.34;
        r2.line.rotation.x = -Math.PI * 0.2;
        armillaryGroup.add(r1.line, r2.line);

        // 核心记忆真实容量刻度弧（Capacity Gauge Arc）
        if (n.limit && n.limit > 0) {
          const ratio = Math.max(0.05, Math.min(1, n.limitUsageRatio || 0));
          const capR = n.radius * 1.78;
          const capPts = [];
          const segs = Math.max(8, Math.round(48 * ratio));
          for (let i = 0; i <= segs; i += 1) {
            const a = (i / segs) * Math.PI * 2 * ratio;
            capPts.push(new THREE.Vector3(Math.cos(a) * capR, Math.sin(a) * capR, 0));
          }
          const capColor = n.overLimit
            ? palette.capOver
            : ratio >= 0.85
              ? palette.capWarn
              : palette.capOk;
          const capMat = new THREE.LineBasicMaterial({
            color: capColor,
            transparent: true,
            opacity: 0.9,
          });
          const capLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(capPts), capMat);
          capLine.rotation.x = Math.PI * 0.42;
          armillaryGroup.add(capLine);
        }
        group.add(armillaryGroup);
      } else if (isSkill) {
        armillaryGroup = new THREE.Group();
        const wireMat = new THREE.LineBasicMaterial({
          color: palette.skillStroke,
          transparent: true,
          opacity: 0.72,
        });
        const wireOct = new THREE.LineSegments(octaEdgesGeo, wireMat);
        wireOct.scale.setScalar(n.radius * 1.45);
        armillaryGroup.add(wireOct);
        group.add(armillaryGroup);
      }

      scene.add(group);
      nodeEntries.set(n.id, {
        node: n,
        group,
        billboard,
        discMesh,
        fillMat,
        strokeMat,
        hlRingMat,
        bracketMat,
        waveRing: waveRing.line,
        waveMat,
        armillaryGroup,
        phase: hashStr(n.path) * Math.PI * 2,
      });
    }

    // 4. 关联星链 + 锐利矢量高亮滑段（彻底替代糊状光球，精准呈现参考图式的关联文档联系动效！）
    const edgeEntries = [];
    const connectedMap = new Map();
    const CURVE_SAMPLES = 44;
    const PULSE_SUB_PTS = 10;

    for (const e of edges) {
      const s = layout.byId.get(e.source);
      const t = layout.byId.get(e.target);
      if (!s || !t) continue;

      if (!connectedMap.has(e.source)) connectedMap.set(e.source, new Set());
      if (!connectedMap.has(e.target)) connectedMap.set(e.target, new Set());
      connectedMap.get(e.source).add(e.target);
      connectedMap.get(e.target).add(e.source);

      const p0 = new THREE.Vector3(s.x, s.y, s.z);
      const p1 = new THREE.Vector3(t.x, t.y, t.z);
      const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
      const dist = p0.distanceTo(p1);
      mid.y += Math.min(14, dist * 0.12);
      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
      const pts = curve.getPoints(CURVE_SAMPLES);
      const geo = new THREE.BufferGeometry().setFromPoints(pts);

      const isIndex = e.kind === 'index';
      const mat = isIndex
        ? new THREE.LineDashedMaterial({
            color: palette.edgeBase,
            transparent: true,
            opacity: palette.edgeBaseOpacity * 0.85,
            dashSize: 1.8,
            gapSize: 1.6,
          })
        : new THREE.LineBasicMaterial({
            color: palette.edgeBase,
            transparent: true,
            opacity: palette.edgeBaseOpacity,
          });
      const line = new THREE.Line(geo, mat);
      if (isIndex) line.computeLineDistances();
      scene.add(line);

      // 锐利矢量高亮滑段：沿弧线滑动的一段亮白/钴蓝矢量细线（非模糊圆点！）
      const pulsePos = new Float32Array(PULSE_SUB_PTS * 3);
      const pulseGeo = new THREE.BufferGeometry();
      pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3));
      const pulseMat = new THREE.LineBasicMaterial({
        color: darkMode ? 0xdbeafe : 0x1d4ed8,
        transparent: true,
        opacity: 0,
      });
      const pulseLine = new THREE.Line(pulseGeo, pulseMat);
      pulseLine.visible = false;
      scene.add(pulseLine);

      edgeEntries.push({
        edge: e,
        sourcePath: s.path,
        targetPath: t.path,
        curve,
        line,
        mat,
        pulseLine,
        pulseGeo,
        pulseMat,
        speed: 0.34 + hashStr(`${e.source}-${e.target}`) * 0.14,
        offset: hashStr(`${e.target}-${e.source}`),
      });
    }

    // 5. 高清 DOM 投影标签层（节点名 + 分组大写蓝图标题，零锯齿）
    const labelLayer = labelLayerRef.current;
    const labelEls = new Map();
    if (labelLayer) {
      labelLayer.innerHTML = '';
      for (const n of layout.nodes) {
        const el = document.createElement('div');
        el.className = `plm-3d-label ${n.tier === 'core' ? 'is-core' : ''}`;
        el.textContent = n.label.length > 16 ? `${n.label.slice(0, 14)}…` : n.label;
        labelLayer.appendChild(el);
        labelEls.set(n.id, el);
      }
    }

    const groupLayer = groupLayerRef.current;
    const groupEls = new Map();
    if (groupLayer) {
      groupLayer.innerHTML = '';
      for (const gb of layout.groupBounds) {
        const el = document.createElement('div');
        el.className = 'plm-3d-group-tag';
        el.textContent = gb.name;
        groupLayer.appendChild(el);
        groupEls.set(gb.name, { el, gb });
      }
    }

    // 6. Raycaster 拾取：区分拖拽旋转 vs 单击展开「字符星球」/ 点击空白收回
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-99, -99);
    let downPt = null;
    let isDragging = false;

    const updatePointer = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
    };

    const onPointerDown = (e) => {
      downPt = { x: e.clientX, y: e.clientY };
      isDragging = true;
      cameraLerp = null;
      controls.autoRotate = false;
    };

    const onPointerMove = (e) => {
      updatePointer(e);
      if (isDragging) return;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(nodeHitMeshes, false);
      const hitNode = hits[0]?.object?.userData?.node || null;
      const nextId = hitNode ? hitNode.id : null;
      if (nextId !== hoveredIdRef.current) {
        hoveredIdRef.current = nextId;
        setHoveredNode(hitNode);
        renderer.domElement.style.cursor = hitNode ? 'pointer' : 'grab';
        if (!focusedIdRef.current) {
          controls.autoRotate = !reducedMotion && autoRotateRef.current && !hitNode;
        }
      }
    };

    const onPointerUp = (e) => {
      isDragging = false;
      if (!downPt) return;
      const moved = Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y);
      downPt = null;

      if (moved < 5) {
        updatePointer(e);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(nodeHitMeshes, false);
        const hitNode = hits[0]?.object?.userData?.node || null;

        if (hitNode) {
          if (focusedIdRef.current === hitNode.id) {
            // 已聚焦在该字符星球上时再次点中心，不误关闭（用底部按钮或空白处退出）
          } else {
            focusOnNode(hitNode);
          }
        } else if (focusedIdRef.current) {
          // 特写态点击空白处，平滑收拢字符星球回到全局星图
          exitFocus();
        }
      }

      if (!hoveredIdRef.current && !focusedIdRef.current) {
        controls.autoRotate = !reducedMotion && autoRotateRef.current;
      }
    };

    const onPointerLeave = () => {
      isDragging = false;
      hoveredIdRef.current = null;
      setHoveredNode(null);
      if (!focusedIdRef.current) {
        controls.autoRotate = !reducedMotion && autoRotateRef.current;
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(200, container.clientWidth);
      const h = Math.max(200, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // 7. 主渲染循环
    const projVec = new THREE.Vector3();
    const tmpPt = new THREE.Vector3();
    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // 镜头阻尼推进/拉远
      if (cameraLerp) {
        camera.position.lerp(cameraLerp.pos, cameraLerp.speed);
        controls.target.lerp(cameraLerp.target, cameraLerp.speed);
        if (
          camera.position.distanceTo(cameraLerp.pos) < 0.25 &&
          controls.target.distanceTo(cameraLerp.target) < 0.25
        ) {
          cameraLerp = null;
        }
      }

      controls.update();

      // 更新瑞士海报角上的实时旋转角度读数（零 React re-render）
      if (angleReadoutRef.current) {
        const azDeg = Math.round(((controls.getAzimuthalAngle() * 180) / Math.PI + 360) % 360);
        const polDeg = Math.round((controls.getPolarAngle() * 180) / Math.PI);
        angleReadoutRef.current.textContent = `AZ ${String(azDeg).padStart(3, '0')}° · EL ${String(polDeg).padStart(2, '0')}°`;
      }

      // 字符星球展开 / 缓慢公转 / 收拢动效
      if (activePlanet) {
        const targetS = activePlanet.closing ? 0.01 : 1;
        activePlanet.progress += (targetS - activePlanet.progress) * 0.12;
        activePlanet.holder.scale.setScalar(Math.max(0.01, activePlanet.progress));
        if (!reducedMotion) {
          activePlanet.instance.cageGroup.rotation.y = elapsed * 0.04;
          for (const rb of activePlanet.instance.rotatingBands) {
            rb.mesh.rotation.y = elapsed * rb.speed;
          }
        }
        if (activePlanet.closing && activePlanet.progress < 0.04) {
          disposePlanet();
        }
      }

      if (!reducedMotion) {
        dustPoints.rotation.y = elapsed * 0.008;
      }

      // 决定当前活跃聚焦主体：特写字符星球 > 悬停节点
      const focId = focusedIdRef.current;
      const hovId = hoveredIdRef.current;
      const leadId = hovId || focId;
      const leadNeighbors = leadId ? connectedMap.get(leadId) : null;
      const activePaths = activeSetRef.current;
      const recallPaths = recallSetRef.current;
      const cw = renderer.domElement.clientWidth;
      const ch = renderer.domElement.clientHeight;

      // 环境参考线框在字符星球特写态柔和退隐
      envGroup.visible = !focId;

      // 更新每个节点的三渲二平面视觉状态（精准复刻参考图：关联文档提亮、其余柔和退灰！）
      for (const [id, ent] of nodeEntries.entries()) {
        // 平面核与轮廓环始终正对镜头（三渲二平面图形核心）
        ent.billboard.quaternion.copy(camera.quaternion);
        if (ent.armillaryGroup && !reducedMotion) {
          ent.armillaryGroup.rotation.y = elapsed * 0.22 + ent.phase;
        }

        const isFocusedPlanet = focId === id && activePlanet && !activePlanet.closing;
        const isLead = leadId === id;
        const isNeighbor = Boolean(leadNeighbors && leadNeighbors.has(id));
        const isDim = Boolean(leadId && !isLead && !isNeighbor);
        const isCalled = recallPaths.has(ent.node.path);
        const isActive = activePaths.has(ent.node.path);

        // 当该节点已展开为立体字符星球时，隐藏原小圆片避免遮挡星球内部
        ent.group.visible = !isFocusedPlanet;

        // 颜色与亮度分级（参考图关键细节：关联文档变亮白/亮蓝，非关联退暗灰）
        const isCore = ent.node.tier === 'core';
        const isSkill = ent.node.tier === 'skill';
        if (isCore) {
          ent.fillMat.color.setHex(isDim ? palette.coreFillDim : palette.coreFill);
        } else if (isSkill) {
          ent.fillMat.color.setHex(palette.skillFill);
        } else {
          ent.fillMat.color.setHex(isLead || isNeighbor || isCalled ? palette.extFillLit : palette.extFill);
        }

        const targetOp = focId ? (isNeighbor ? 0.65 : 0.08) : isDim ? 0.24 : 1;
        ent.fillMat.opacity += (targetOp - ent.fillMat.opacity) * 0.16;
        ent.strokeMat.opacity = isDim ? 0.12 : isLead || isNeighbor ? 0.95 : 0.65;
        ent.hlRingMat.opacity = isLead || isCalled ? 0.96 : isNeighbor ? 0.35 : 0;
        ent.bracketMat.opacity = isLead || isCalled ? 0.82 : 0;

        // 单像素扩散细线环（调用或演化变动时轻盈扩散）
        if ((isActive || isCalled) && !focId && !reducedMotion) {
          ent.waveRing.visible = true;
          const wave = (elapsed * (isCalled ? 0.6 : 0.42) + ent.phase * 0.2) % 1;
          ent.waveRing.scale.setScalar(1 + wave * 1.45);
          ent.waveMat.opacity = (1 - wave) * (isCalled ? 0.72 : 0.45);
        } else {
          ent.waveRing.visible = false;
        }

        // 高清 DOM 投影标签：精准复刻参考图，只显示关联/核心/调用节点文件名，彻底杜绝满屏杂字！
        const labelEl = labelEls.get(id);
        if (labelEl) {
          const showLabel =
            !isFocusedPlanet &&
            (isLead ||
              isNeighbor ||
              isCalled ||
              (!leadId && (isCore || isActive || layout.nodes.length <= 10)));

          if (!showLabel || isDim) {
            labelEl.style.opacity = '0';
          } else {
            projVec.copy(ent.group.position);
            projVec.y -= ent.node.radius + 1.85;
            projVec.project(camera);
            if (projVec.z > 1 || projVec.z < -1) {
              labelEl.style.opacity = '0';
            } else {
              const sx = (projVec.x * 0.5 + 0.5) * cw;
              const sy = (-projVec.y * 0.5 + 0.5) * ch;
              labelEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, 0)`;
              labelEl.style.opacity = isLead || isNeighbor || isCalled ? '1' : '0.82';
              labelEl.classList.toggle('is-active', isLead || isCalled);
            }
          }
        }
      }

      // 分组大写蓝图标题投影（特写态自动隐藏）
      for (const { el, gb } of groupEls.values()) {
        if (focId) {
          el.style.opacity = '0';
        } else {
          projVec.set(gb.cx, gb.topY + 2.2, gb.cz);
          projVec.project(camera);
          if (projVec.z > 1 || projVec.z < -1) {
            el.style.opacity = '0';
          } else {
            const sx = (projVec.x * 0.5 + 0.5) * cw;
            const sy = (-projVec.y * 0.5 + 0.5) * ch;
            el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
            el.style.opacity = leadId ? '0.32' : '0.72';
          }
        }
      }

      // 更新关联连线与锐利矢量滑段动效（参考图关联蓝线 + 流动联系感！）
      for (const ee of edgeEntries) {
        const isLeadEdge = Boolean(leadId && (ee.edge.source === leadId || ee.edge.target === leadId));
        const isDimEdge = Boolean(leadId && !isLeadEdge);
        const isActiveEdge = activePaths.has(ee.sourcePath) || activePaths.has(ee.targetPath);
        const showFlow = (isLeadEdge || isActiveEdge) && !reducedMotion;

        if (isLeadEdge) {
          ee.mat.color.setHex(palette.accentColor);
          ee.mat.opacity = focId ? 0.58 : palette.edgeActiveOpacity;
        } else if (isActiveEdge && !isDimEdge && !focId) {
          ee.mat.color.setHex(palette.accentColor);
          ee.mat.opacity = 0.62;
        } else {
          ee.mat.color.setHex(palette.edgeBase);
          ee.mat.opacity = focId ? 0.04 : isDimEdge ? palette.edgeDimOpacity : palette.edgeBaseOpacity;
        }

        if (showFlow) {
          ee.pulseLine.visible = true;
          const headT = (elapsed * ee.speed + ee.offset) % 1;
          const tailLen = 0.16;
          const posAttr = ee.pulseGeo.attributes.position;
          for (let i = 0; i < PULSE_SUB_PTS; i += 1) {
            const segT = Math.max(0, Math.min(1, headT - (i / (PULSE_SUB_PTS - 1)) * tailLen));
            ee.curve.getPoint(segT, tmpPt);
            posAttr.setXYZ(i, tmpPt.x, tmpPt.y, tmpPt.z);
          }
          posAttr.needsUpdate = true;
          const fade = Math.sin(headT * Math.PI);
          ee.pulseMat.opacity = fade * (isLeadEdge ? 0.96 : 0.7);
        } else {
          ee.pulseLine.visible = false;
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      disposePlanet();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      controls.dispose();

      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      discGeo.dispose();
      octaGeo.dispose();
      octaEdgesGeo.dispose();
      renderer.dispose();
    };
  }, [bodyId, layout, edges, darkMode, onSwitchTo2D]);

  const zoomCamera = (factor) => {
    const cam = cameraRef.current;
    const ctr = controlsRef.current;
    if (!cam || !ctr) return;
    const offset = cam.position.clone().sub(ctr.target);
    const minD = focusedNode ? 36 : 24;
    const maxD = focusedNode ? 160 : 420;
    const nextLen = Math.max(minD, Math.min(maxD, offset.length() * factor));
    offset.setLength(nextLen);
    cam.position.copy(ctr.target).add(offset);
  };

  if (webglFailed) return null;

  const activityLabel =
    activityKind === 'recall'
      ? '对话调用'
      : activityKind === 'search'
        ? '检索命中'
        : activityKind === 'write'
          ? '沉淀写入'
          : activityKind === 'read'
            ? '读取记忆'
            : '';

  return (
    <div className={`plm-space3d-wrap ${darkMode ? 'is-dark' : 'is-light'}`}>
      <div ref={mountRef} className="plm-space3d-canvas" />
      <div ref={groupLayerRef} className="plm-3d-label-layer" aria-hidden="true" />
      <div ref={labelLayerRef} className="plm-3d-label-layer" aria-hidden="true" />

      {/* 瑞士海报四角极细十字套准标 */}
      <span className="plm-reg-mark is-tl" aria-hidden="true">+</span>
      <span className="plm-reg-mark is-tr" aria-hidden="true">+</span>
      <span className="plm-reg-mark is-bl" aria-hidden="true">+</span>
      <span className="plm-reg-mark is-br" aria-hidden="true">+</span>

      {/* 左上角极简架构状态条 */}
      <div className="plm-arch-hud">
        <span className="plm-arch-hud-dot" />
        <span className="plm-arch-hud-tag">
          {focusedNode ? `字符星球 · ${focusedNode.label}` : '平面立体星图'}
        </span>
        <span>·</span>
        <span>核心 {stats.core}</span>
        <span>外部 {stats.ext}</span>
        <span>关联 {stats.edges}</span>
        <span>事实 {factsCount}</span>
        {activityPaths.length > 0 && activityLabel && !focusedNode && (
          <>
            <span>·</span>
            <span style={{ color: 'var(--plm-primary)' }}>{activityLabel} {activityPaths.length}</span>
          </>
        )}
      </div>

      {/* 右上角实时空间角度微读数 */}
      <div ref={angleReadoutRef} className="plm-angle-hud" aria-hidden="true">
        AZ 000° · EL 72°
      </div>

      {/* 远景态悬停详情浮卡 */}
      {hoveredNode && !focusedNode && (
        <div className="plm-tooltip">
          <div style={{ fontWeight: 600, fontFamily: 'var(--plm-mono)', fontSize: 12 }}>{hoveredNode.path}</div>
          {hoveredNode.description && (
            <div style={{ color: 'var(--plm-fg-2)', marginTop: 3 }}>{hoveredNode.description}</div>
          )}
          <div style={{ color: 'var(--plm-fg-3)', marginTop: 5, fontSize: 11, fontVariantNumeric: 'tabular-nums' }}>
            {hoveredNode.tier === 'core' ? '核心记忆' : hoveredNode.tier === 'skill' ? '技能模块' : '外部记忆'}
            {' · '}
            {hoveredNode.bodyChars ?? hoveredNode.chars} 字
            {hoveredNode.limit ? ` / ${hoveredNode.limit} (${Math.round((hoveredNode.limitUsageRatio || 0) * 100)}%)` : ''}
          </div>
          <div style={{ color: 'var(--plm-primary)', marginTop: 4, fontSize: 10.5 }}>
            点击推近展开字符星球 →
          </div>
        </div>
      )}

      {/* 特写态底部极简瑞士规格栏（展开字符星球时替代图例） */}
      {focusedNode ? (
        <div className="plm-planet-bar">
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontFamily: 'var(--plm-mono)', fontSize: 12.5, fontWeight: 600 }}>
                {focusedNode.path}
              </span>
              {loadingPlanet && (
                <span style={{ fontSize: 11, color: 'var(--plm-fg-3)' }}>编织字符中…</span>
              )}
            </div>
            <div style={{ fontSize: 11.2, color: 'var(--plm-fg-3)', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
              {focusedNode.bodyChars ?? focusedNode.chars} 字 · {focusedNeighborCount} 篇关联记忆 · 拖拽 360° 环视字符星球
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            {focusedNode.isMarkdown && (
              <button
                type="button"
                className="plm-btn plm-btn-primary plm-btn-sm"
                onClick={() => onOpenFile?.(focusedNode.path)}
              >
                阅读全文
              </button>
            )}
            <button
              type="button"
              className="plm-btn plm-btn-subtle plm-btn-sm"
              onClick={() => exitFocusRef.current?.()}
            >
              返回星图 (Esc)
            </button>
          </div>
        </div>
      ) : (
        /* 远景态左下角图形化三列毛玻璃图例 */
        <div className="plm-legend-glass">
          <div className="plm-legend-col">
            <span className="plm-legend-head">节点</span>
            <span className="plm-legend-item">
              <svg width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="4.2" fill="var(--plm-primary)" /><circle cx="7" cy="7" r="6.1" fill="none" stroke="var(--plm-primary)" strokeWidth="1" opacity="0.55" /></svg>
              核心
            </span>
            <span className="plm-legend-item">
              <svg width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="4.2" fill="var(--plm-node-ext)" /></svg>
              外部
            </span>
            <span className="plm-legend-item">
              <svg width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="4.2" fill="var(--plm-node-skill)" /></svg>
              技能
            </span>
          </div>

          <div className="plm-legend-col">
            <span className="plm-legend-head">文件长度</span>
            <span className="plm-legend-item">
              <svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.6" fill="var(--plm-node-ext)" opacity="0.85" /></svg>
              10k
            </span>
            <span className="plm-legend-item">
              <svg width="16" height="14" viewBox="0 0 16 14"><circle cx="8" cy="7" r="4.8" fill="var(--plm-node-ext)" opacity="0.85" /></svg>
              5k
            </span>
            <span className="plm-legend-item">
              <svg width="16" height="12" viewBox="0 0 16 12"><circle cx="8" cy="6" r="3.1" fill="var(--plm-node-ext)" opacity="0.85" /></svg>
              0k
            </span>
          </div>

          <div className="plm-legend-col">
            <span className="plm-legend-head">地图</span>
            <span className="plm-legend-item">
              <svg width="18" height="10" viewBox="0 0 18 10"><line x1="1" y1="5" x2="17" y2="5" stroke="var(--plm-primary)" strokeWidth="1.2" /></svg>
              关联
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
      )}

      {/* 右下角视角与镜头控制胶囊 */}
      <div className="plm-zoom-stack">
        <button
          type="button"
          className="plm-zoom-btn is-mode"
          onClick={() => onSwitchTo2D?.()}
          title="切换为 2D 平面蓝图视图"
        >
          3D
        </button>
        {!focusedNode && (
          <button
            type="button"
            className="plm-zoom-btn"
            style={{ fontSize: 11.5, color: autoRotate ? 'var(--plm-primary)' : 'var(--plm-fg-3)' }}
            onClick={() => setAutoRotate((v) => !v)}
            title={autoRotate ? '暂停缓慢自转' : '开启缓慢自转'}
          >
            {autoRotate ? '⏸' : '▶'}
          </button>
        )}
        <button type="button" className="plm-zoom-btn" onClick={() => zoomCamera(0.82)} title="拉近">+</button>
        <button type="button" className="plm-zoom-btn" onClick={() => zoomCamera(1.22)} title="拉远">−</button>
        <button type="button" className="plm-zoom-btn" onClick={() => resetCamRef.current?.()} title={focusedNode ? '返回星图' : '重置视角'}>⌖</button>
      </div>
    </div>
  );
}
