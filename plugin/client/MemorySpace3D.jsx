import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { palimpsestRpc } from './rpc.js';

const GROUP_SECTOR = {
  MEMORY: { r: 0, az: 0, elev: 0.14, code: '00', title: 'INDEX' },
  PERSONA: { r: 22, az: -0.55, elev: 0.34, code: '01', title: 'PERSONA' },
  HUMAN: { r: 22, az: 2.38, elev: -0.22, code: '02', title: 'HUMAN' },
  CORE: { r: 22, az: 1.05, elev: 0.22, code: '01', title: 'CORE' },
  SYSTEM: { r: 25, az: -2.05, elev: 0.12, code: '02', title: 'SYSTEM' },
  PROJECTS: { r: 48, az: -2.28, elev: 0.18, code: '03', title: 'PROJECTS' },
  REFERENCE: { r: 52, az: 0.44, elev: -0.14, code: '04', title: 'REFERENCE' },
  SKILLS: { r: 56, az: -0.86, elev: -0.28, code: '05', title: 'SKILLS' },
  ASSETS: { r: 60, az: 1.82, elev: 0.26, code: '06', title: 'ASSETS' },
  ARCHIVE: { r: 78, az: 2.48, elev: 0.14, code: '07', title: 'ARCHIVE' },
};

function easeInOutCubic(t) {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutQuart(t) {
  const x = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - x, 4);
}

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
  if (c >= 10000) return 3.35 * boost;
  if (c >= 5000) return 2.65 * boost;
  if (c >= 2000) return 2.15 * boost;
  return 1.72 * boost;
}

function isDarkThemeNow() {
  if (typeof document === 'undefined') return false;
  return (
    document.body?.hasAttribute('data-ds-dark-theme') ||
    document.documentElement?.getAttribute('data-theme') === 'dark'
  );
}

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
      const parts = clean
        .split(/[。！？；;]+/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 2);
      for (const p of parts) {
        segments.push(p.length > 34 ? `${p.slice(0, 32)}…` : p);
      }
    }
  }

  const headerTag = `${(node.path || 'MEMORY').toUpperCase()} · ${node.tier === 'core' ? 'CORE' : 'NODE'}`;
  const fallbacks = [
    headerTag,
    node.description || node.label || 'PALIMPSEST',
    `${node.bodyChars ?? node.chars ?? 0} CHARS`,
    'CONTINUOUS MEMORY',
    'SWISS SPATIAL INDEX',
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
 * 生成高清 2x 黑白灰印刷文字环带贴图（仅主环微点缀一抹钴蓝分隔符，整体保持极纯黑白灰）
 */
function createTypographyBandTexture(phrases, { darkMode, accentDivider = false, fontSize = 34, repeat = 2 }) {
  const width = 2048;
  const height = 112;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);

  ctx.font = `500 ${fontSize}px "SF Mono", "PingFang SC", -apple-system, BlinkMacSystemFont, monospace`;
  ctx.textBaseline = 'middle';

  // 上下极细瑞士印刷标尺线
  ctx.strokeStyle = darkMode ? 'rgba(255,255,255,0.11)' : 'rgba(17,19,24,0.09)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(width, 14);
  ctx.moveTo(0, height - 14);
  ctx.lineTo(width, height - 14);
  ctx.stroke();

  const textColor = darkMode ? '#eceff4' : '#14161b';
  const sepColor = accentDivider
    ? darkMode
      ? '#60a5fa'
      : '#2563eb'
    : darkMode
      ? 'rgba(255,255,255,0.34)'
      : 'rgba(17,19,24,0.32)';

  const items = [];
  for (let r = 0; r < repeat; r += 1) {
    for (const p of phrases) items.push(p);
  }
  if (!items.length) items.push('PALIMPSEST');

  let cursorX = 12;
  let idx = 0;
  const sepText = '  /  ';
  const sepW = ctx.measureText(sepText).width;

  while (cursorX < width * 1.15 && idx < 40) {
    const word = items[idx % items.length];
    ctx.fillStyle = textColor;
    ctx.fillText(word, cursorX, height / 2 + 1);
    cursorX += ctx.measureText(word).width;
    ctx.fillStyle = sepColor;
    ctx.fillText(sepText, cursorX, height / 2 + 1);
    cursorX += sepW;
    idx += 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 构建三渲二平面化「字符星球（Typographic Planet）」
 * 支持 0ms 即时以元信息展开，随后无缝热替换真实正文环带纹理
 */
function buildTypographicPlanet({ rawText, node, darkMode, palette }) {
  const planetGroup = new THREE.Group();
  const disposables = [];
  const R = 10.6;

  // 1. 与纸面严丝合缝的隐线遮挡内核（Occlusion Core），自动隐藏背面文字
  const coreGeo = new THREE.SphereGeometry(R * 0.965, 36, 28);
  const coreMat = new THREE.MeshBasicMaterial({
    color: palette.occlusionBg,
    polygonOffset: true,
    polygonOffsetFactor: 2,
    polygonOffsetUnits: 2,
  });
  planetGroup.add(new THREE.Mesh(coreGeo, coreMat));
  disposables.push(coreGeo, coreMat);

  // 2. 极细建筑制图经纬线框骨架
  const cageGroup = new THREE.Group();
  const cageMat = new THREE.LineBasicMaterial({
    color: palette.wireColor,
    transparent: true,
    opacity: darkMode ? 0.24 : 0.2,
  });
  disposables.push(cageMat);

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

  // 3. 5 条球面经纬文字带 + 2 条向外倾斜悬浮的文字星环（纯黑白灰主调，仅主环分隔符极克制点缀蓝）
  const bandConfigs = [
    { type: 'lat', lat: 0, radius: R * 1.03, height: 2.35, speed: 0.11, fontSize: 38, accentDivider: true, targetOp: 0.96, delay: 0.18 },
    { type: 'lat', lat: 24, radius: R * 0.94, height: 1.9, speed: -0.085, fontSize: 32, accentDivider: false, targetOp: 0.84, delay: 0.25 },
    { type: 'lat', lat: -24, radius: R * 0.94, height: 1.9, speed: 0.08, fontSize: 32, accentDivider: false, targetOp: 0.84, delay: 0.3 },
    { type: 'lat', lat: 47, radius: R * 0.72, height: 1.55, speed: 0.1, fontSize: 28, accentDivider: false, targetOp: 0.64, delay: 0.36 },
    { type: 'lat', lat: -47, radius: R * 0.72, height: 1.55, speed: -0.095, fontSize: 28, accentDivider: false, targetOp: 0.64, delay: 0.42 },
    { type: 'orbit', radius: R * 1.44, height: 1.85, tiltX: 0.4, tiltZ: 0.22, speed: -0.13, fontSize: 30, accentDivider: true, targetOp: 0.9, delay: 0.46 },
    { type: 'orbit', radius: R * 1.68, height: 1.5, tiltX: -0.32, tiltZ: -0.36, speed: 0.09, fontSize: 26, accentDivider: false, targetOp: 0.6, delay: 0.54 },
  ];

  const rotatingBands = [];
  const allLines = extractPlanetLines(rawText, node);

  bandConfigs.forEach((cfg, idx) => {
    const slice = [];
    for (let k = 0; k < 4; k += 1) {
      slice.push(allLines[(idx * 3 + k) % allLines.length]);
    }
    const tex = createTypographyBandTexture(slice, {
      darkMode,
      accentDivider: cfg.accentDivider,
      fontSize: cfg.fontSize,
      repeat: 2,
    });
    const bandGeo = new THREE.CylinderGeometry(cfg.radius, cfg.radius, cfg.height, 72, 1, true);
    const bandMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0,
      side: THREE.FrontSide,
      depthWrite: false,
    });
    const bandMesh = new THREE.Mesh(bandGeo, bandMat);

    let holder = bandMesh;
    if (cfg.type === 'lat') {
      bandMesh.position.y = Math.sin((cfg.lat * Math.PI) / 180) * R * 1.01;
      planetGroup.add(bandMesh);
    } else {
      holder = new THREE.Group();
      holder.rotation.x = cfg.tiltX;
      holder.rotation.z = cfg.tiltZ;
      holder.add(bandMesh);
      const ringPts = [];
      for (let i = 0; i <= 84; i += 1) {
        const a = (i / 84) * Math.PI * 2;
        ringPts.push(new THREE.Vector3(Math.cos(a) * (cfg.radius + 0.36), 0, Math.sin(a) * (cfg.radius + 0.36)));
      }
      const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
      const ringMat = new THREE.LineBasicMaterial({
        color: cfg.accentDivider ? palette.accentColor : palette.wireColor,
        transparent: true,
        opacity: cfg.accentDivider ? 0.42 : 0.22,
      });
      holder.add(new THREE.Line(ringGeo, ringMat));
      planetGroup.add(holder);
      disposables.push(ringGeo, ringMat);
    }

    rotatingBands.push({
      mesh: bandMesh,
      holder,
      mat: bandMat,
      cfg,
      tex,
    });
    disposables.push(bandGeo, bandMat);
  });

  // 4. 外围极细赤道刻度外环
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
    opacity: 0.34,
  });
  planetGroup.add(new THREE.LineSegments(tickGeo, tickMat));
  disposables.push(tickGeo, tickMat);

  return {
    group: planetGroup,
    cageGroup,
    rotatingBands,
    /**
     * 正文加载完成后无感热替换环带文字纹理（零卡顿、不重建星球）
     */
    updateText(nextRawText) {
      const nextLines = extractPlanetLines(nextRawText, node);
      rotatingBands.forEach((rb, idx) => {
        const slice = [];
        for (let k = 0; k < 4; k += 1) {
          slice.push(nextLines[(idx * 3 + k) % nextLines.length]);
        }
        const newTex = createTypographyBandTexture(slice, {
          darkMode,
          accentDivider: rb.cfg.accentDivider,
          fontSize: rb.cfg.fontSize,
          repeat: 2,
        });
        const oldTex = rb.tex;
        rb.tex = newTex;
        rb.mat.map = newTex;
        rb.mat.needsUpdate = true;
        oldTex?.dispose();
      });
    },
    dispose() {
      for (const rb of rotatingBands) rb.tex?.dispose();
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
  const groupClusters = [];
  let extraGroupIdx = 0;

  for (const [gName, list] of groups.entries()) {
    const sector =
      GROUP_SECTOR[gName] || {
        r: 58 + (extraGroupIdx % 2) * 14,
        az: extraGroupIdx++ * 1.37 + 0.6,
        elev: ((extraGroupIdx % 3) - 1) * 0.22,
        code: String(8 + extraGroupIdx).padStart(2, '0'),
        title: gName,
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
        const phi = ((idx / Math.max(1, count - 1)) - 0.5) * 1.02;

        const cx = Math.cos(sector.az) * Math.cos(sector.elev) * sector.r;
        const cy = Math.sin(sector.elev) * sector.r;
        const cz = Math.sin(sector.az) * Math.cos(sector.elev) * sector.r;

        x = cx + Math.cos(theta) * Math.cos(phi) * localR;
        y = cy + Math.sin(phi) * localR * 0.76;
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

    groupClusters.push({
      name: gName,
      code: sector.code || '08',
      title: sector.title || gName,
      nodeIds: gNodes.map((gn) => gn.id),
      count: gNodes.length,
    });
  }

  return { nodes: out, byId, groupClusters };
}

/**
 * 95% 纯黑白灰 + 5% 克制点缀色规范（节点本体绝不涂满高饱和色！）
 */
function getMonochromePalette(dark) {
  if (dark) {
    return {
      isDark: true,
      occlusionBg: 0x111215,
      wireColor: 0x565d6b,
      orbitColor: 0x353b47,
      orbitOpacity: 0.22,
      dustColor: 0x9ca3af,
      dustOpacity: 0.24,
      // 核心节点：高对比纯白核 + 银灰经纬环，仅中心微点与容量短弧点缀一抹蓝
      coreFill: 0xeef1f6,
      coreFillDim: 0x3f444f,
      coreStroke: 0x9ba3b2,
      // 外部节点：克制哑光石墨灰，激活/关联时提亮为高对比纯白
      extFill: 0x5e6573,
      extFillLit: 0xf4f6fa,
      extStroke: 0x8d95a5,
      // 技能节点：纯粹灰白线框，仅中心微点点缀暖琥珀
      skillFill: 0x262932,
      skillStroke: 0x9aa2b2,
      skillDot: 0xe5a93c,
      accentColor: 0x4c7eff, // 极克制 5% 点缀色（微点 / 容量弧 / 关联激活线）
      edgeBase: 0x434955,
      edgeBaseOpacity: 0.34,
      edgeDimOpacity: 0.07,
      edgeActiveOpacity: 0.9,
      capOk: 0x4c7eff,
      capWarn: 0xd99b26,
      capOver: 0xe5484d,
    };
  }
  return {
    isDark: false,
    occlusionBg: 0xf8f9fb,
    wireColor: 0x8f97a8,
    orbitColor: 0xc2c9d6,
    orbitOpacity: 0.34,
    dustColor: 0x64748b,
    dustOpacity: 0.16,
    // 浅色主题：核心节点为高对比纯墨黑核，仅中心微点与容量短弧点缀钴蓝
    coreFill: 0x14161b,
    coreFillDim: 0xa6aebc,
    coreStroke: 0x4b5362,
    extFill: 0x8991a0,
    extFillLit: 0x14161b,
    extStroke: 0x596170,
    skillFill: 0xeef0f4,
    skillStroke: 0x4b5362,
    skillDot: 0xc98212,
    accentColor: 0x2563eb,
    edgeBase: 0xb0b8c7,
    edgeBaseOpacity: 0.42,
    edgeDimOpacity: 0.09,
    edgeActiveOpacity: 0.9,
    capOk: 0x2563eb,
    capWarn: 0xb45309,
    capOver: 0xc81e1e,
  };
}

function createCircleLine(radius, segments, material) {
  const pts = [];
  for (let i = 0; i <= segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  return { line: new THREE.Line(geo, material), geo };
}

function createBracketReticle(r, material) {
  const s = r * 1.5;
  const k = r * 0.46;
  const pts = [
    new THREE.Vector3(-s, s - k, 0), new THREE.Vector3(-s, s, 0),
    new THREE.Vector3(-s, s, 0), new THREE.Vector3(-s + k, s, 0),
    new THREE.Vector3(s - k, s, 0), new THREE.Vector3(s, s, 0),
    new THREE.Vector3(s, s, 0), new THREE.Vector3(s, s - k, 0),
    new THREE.Vector3(s, -s + k, 0), new THREE.Vector3(s, -s, 0),
    new THREE.Vector3(s, -s, 0), new THREE.Vector3(s - k, -s, 0),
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
  const viewfinderLayerRef = useRef(null);
  const angleReadoutRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const resetCamRef = useRef(null);
  const exitFocusRef = useRef(null);

  // 用 ref 隔离外部回调与 bodyId，彻底杜绝父组件重渲染触发 Three.js 重建和视角弹回原位！
  const bodyIdRef = useRef(bodyId);
  const onOpenFileRef = useRef(onOpenFile);
  const onSwitchTo2DRef = useRef(onSwitchTo2D);
  bodyIdRef.current = bodyId;
  onOpenFileRef.current = onOpenFile;
  onSwitchTo2DRef.current = onSwitchTo2D;

  const hoveredIdRef = useRef(null);
  const focusedIdRef = useRef(null);
  const activeSetRef = useRef(new Set());
  const recallSetRef = useRef(new Set());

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

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && focusedIdRef.current) {
        exitFocusRef.current?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // 稳定拓扑指纹：只有当记忆节点/边真正增删改时才触发重算，杜绝轮询或 Toast 引起视角重置！
  const topologySignature = useMemo(() => {
    const fileMap = new Map((files || []).map((f) => [f.path, f]));
    const nSig = (graph?.nodes || [])
      .map((n) => {
        const fm = fileMap.get(n.path);
        return `${n.id}|${n.path}|${n.chars}|${n.tier}|${n.group}|${fm?.limit || 0}|${Math.round((fm?.limitUsageRatio || 0) * 100)}`;
      })
      .sort()
      .join(';');
    const eSig = (graph?.edges || [])
      .map((e) => `${e.source}->${e.target}|${e.kind}`)
      .sort()
      .join(';');
    return `${bodyId}::${nSig}::${eSig}`;
  }, [bodyId, graph, files]);

  const stableData = useMemo(() => {
    const fileMetaMap = new Map();
    for (const f of files || []) fileMetaMap.set(f.path, f);
    return {
      layout: buildSpatialLayout(graph?.nodes || [], fileMetaMap),
      edges: graph?.edges || [],
    };
    // 仅在 topologySignature 真正变化时重建布局对象
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topologySignature]);

  const { layout, edges } = stableData;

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

  // 主 Three.js 场景：仅依赖 topologySignature 与 darkMode（彻底解决旋转回弹问题！）
  useEffect(() => {
    const container = mountRef.current;
    if (!container || typeof window === 'undefined') return undefined;

    const reducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
    const palette = getMonochromePalette(darkMode);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      onSwitchTo2DRef.current?.();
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

    // 窄焦距准正交相机（FOV 26°）+ 黄金摄影构图视角包络（42°~118° 俯仰约束，360° 自由水平旋转）
    const camera = new THREE.PerspectiveCamera(26, width / height, 0.5, 1400);
    const defaultDist = layout.nodes.length <= 5 ? 152 : 228;
    const defaultCamPos = new THREE.Vector3(38, 78, defaultDist);
    camera.position.copy(defaultCamPos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.rotateSpeed = 0.62;
    controls.zoomSpeed = 0.85;
    controls.panSpeed = 0.58;
    controls.minDistance = 26;
    controls.maxDistance = 400;
    // 黄金视角约束：彻底杜绝正顶万向锁卡顿与倒置怪角度，每帧都是最佳建筑摄影视角
    controls.minPolarAngle = Math.PI * 0.24;
    controls.maxPolarAngle = Math.PI * 0.65;
    controls.autoRotate = !reducedMotion && autoRotateRef.current;
    controls.autoRotateSpeed = 0.22;
    controls.target.set(0, 2, 0);
    controlsRef.current = controls;

    // 统一时间轴丝滑过渡控制器（680ms easeInOutCubic，绝无跳帧和卡顿）
    let camTween = null;
    let savedOverviewPose = null; // 记住点击前的用户视角，退出时优雅回到原视角！
    let activePlanet = null; // { nodeId, holder, instance, opening, startAt, duration, t }

    const disposePlanet = () => {
      if (!activePlanet) return;
      scene.remove(activePlanet.holder);
      activePlanet.instance.dispose();
      activePlanet = null;
    };

    const startCamTween = (toPos, toTarget, duration = 680) => {
      camTween = {
        startAt: performance.now(),
        duration: reducedMotion ? 1 : duration,
        fromPos: camera.position.clone(),
        toPos: toPos.clone(),
        fromTarget: controls.target.clone(),
        toTarget: toTarget.clone(),
      };
    };

    const exitFocus = () => {
      if (!focusedIdRef.current && !activePlanet) return;
      focusedIdRef.current = null;
      setFocusedNode(null);
      setLoadingPlanet(false);

      if (activePlanet) {
        activePlanet.opening = false;
        activePlanet.startAt = performance.now();
        activePlanet.fromT = activePlanet.t;
        activePlanet.duration = 560;
      }

      const backPos = savedOverviewPose?.pos || defaultCamPos;
      const backTarget = savedOverviewPose?.target || new THREE.Vector3(0, 2, 0);
      startCamTween(backPos, backTarget, 620);
      controls.minDistance = 26;
      controls.maxDistance = 400;
      controls.minPolarAngle = Math.PI * 0.24;
      controls.maxPolarAngle = Math.PI * 0.65;
      controls.autoRotate = !reducedMotion && autoRotateRef.current;
    };
    exitFocusRef.current = exitFocus;

    resetCamRef.current = () => {
      if (focusedIdRef.current) {
        exitFocus();
      } else {
        savedOverviewPose = null;
        startCamTween(defaultCamPos, new THREE.Vector3(0, 2, 0), 600);
      }
    };

    // 0ms 即时展开字符星球 + 后台无缝热替换真实正文（绝不等接口卡半拍！）
    let planetReqSeq = 0;
    const focusOnNode = (node) => {
      if (!node) return;
      const reqId = ++planetReqSeq;
      if (!focusedIdRef.current) {
        savedOverviewPose = {
          pos: camera.position.clone(),
          target: controls.target.clone(),
        };
      }
      focusedIdRef.current = node.id;
      setFocusedNode(node);
      disposePlanet();

      // 1. 0ms 立即用元数据构建并开始展开字符星球
      const planet = buildTypographicPlanet({ rawText: '', node, darkMode, palette });
      const holder = new THREE.Group();
      holder.position.set(node.x, node.y, node.z);
      holder.scale.setScalar(0.01);
      holder.add(planet.group);
      scene.add(holder);

      activePlanet = {
        nodeId: node.id,
        holder,
        instance: planet,
        opening: true,
        startAt: performance.now(),
        fromT: 0,
        duration: 680,
        t: 0,
      };

      // 2. 同步启动 680ms 镜头推近缓动（保持黄金观测俯仰角）
      const targetPos = new THREE.Vector3(node.x, node.y, node.z);
      const dir = camera.position.clone().sub(controls.target);
      if (dir.lengthSq() < 0.01) dir.set(0.2, 0.28, 1);
      dir.normalize();
      // 限制推近后的垂直倾角在最佳观星区间，保证字符带水平可读
      dir.y = Math.max(0.14, Math.min(0.42, dir.y));
      dir.normalize();
      const closePos = targetPos.clone().addScaledVector(dir, 66);
      startCamTween(closePos, targetPos, 680);

      controls.minDistance = 38;
      controls.maxDistance = 150;
      controls.minPolarAngle = Math.PI * 0.26;
      controls.maxPolarAngle = Math.PI * 0.68;
      controls.autoRotate = false;

      // 3. 并发异步读取真实记忆全文，到达后无感热替换环带文字纹理
      if (node.isMarkdown) {
        setLoadingPlanet(true);
        palimpsestRpc('memory:read', { bodyId: bodyIdRef.current || undefined, path: node.path })
          .then((data) => {
            if (reqId !== planetReqSeq || !activePlanet || activePlanet.nodeId !== node.id) return;
            if (data?.raw) activePlanet.instance.updateText(data.raw);
          })
          .catch(() => {})
          .finally(() => {
            if (reqId === planetReqSeq) setLoadingPlanet(false);
          });
      }
    };

    // 1. 极细黑白灰同心轨道参照系（无 3D 铁笼方框，干净通透）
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
      opacity: palette.orbitOpacity * 0.6,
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
    scene.add(envGroup);

    // 2. 极轻黑白灰空间微点（纵深层次）
    const dustCount = 160;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i += 1) {
      const u = hashStr(`du-${i}`);
      const v = hashStr(`dv-${i}`);
      const w = hashStr(`dw-${i}`);
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const rad = 60 + w * 130;
      dustPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      dustPos[i * 3 + 1] = rad * Math.cos(phi) * 0.6;
      dustPos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: palette.dustColor,
      size: 1.1,
      transparent: true,
      opacity: palette.dustOpacity,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // 3. 三渲二纯黑白灰平面节点 + 5% 微点缀（绝不整球涂色！）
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

      const billboard = new THREE.Group();
      group.add(billboard);

      // 纯黑白灰哑光核心圆片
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

      // 核心/技能中心 2px 克制点缀微点（颜色是点缀，绝不铺满整球！）
      let accentDotMat = null;
      if (isCore || isSkill) {
        accentDotMat = new THREE.MeshBasicMaterial({
          color: isCore ? palette.accentColor : palette.skillDot,
          transparent: true,
          opacity: 0.95,
          side: THREE.DoubleSide,
        });
        const dotMesh = new THREE.Mesh(discGeo, accentDotMat);
        dotMesh.scale.setScalar(Math.max(0.55, n.radius * 0.28));
        dotMesh.position.z = 0.05;
        billboard.add(dotMesh);
      }

      // 1px 锐利单色外描边圆环
      const strokeMat = new THREE.LineBasicMaterial({
        color: isCore ? palette.coreStroke : isSkill ? palette.skillStroke : palette.extStroke,
        transparent: true,
        opacity: isCore ? 0.85 : 0.58,
      });
      billboard.add(createCircleLine(n.radius * 1.03, 44, strokeMat).line);

      // 焦点/关联高亮双层细圈（仅激活时点缀那一丝蓝）
      const hlRingMat = new THREE.LineBasicMaterial({
        color: palette.accentColor,
        transparent: true,
        opacity: 0,
      });
      billboard.add(createCircleLine(n.radius * 1.24, 48, hlRingMat).line);
      billboard.add(createCircleLine(n.radius * 1.4, 48, hlRingMat).line);

      // 四角平面方括号准星 [ ]
      const bracketMat = new THREE.LineBasicMaterial({
        color: palette.accentColor,
        transparent: true,
        opacity: 0,
      });
      billboard.add(createBracketReticle(n.radius, bracketMat).line);

      // 单像素扩散细线环（调用 / 演化联动）
      const waveMat = new THREE.LineBasicMaterial({
        color: palette.accentColor,
        transparent: true,
        opacity: 0,
      });
      const waveRing = createCircleLine(n.radius * 1.15, 48, waveMat);
      waveRing.line.visible = false;
      billboard.add(waveRing.line);

      // 立体黑白灰浑天仪骨架 + 极克制容量刻度短弧
      let armillaryGroup = null;
      if (isCore) {
        armillaryGroup = new THREE.Group();
        const armMat = new THREE.LineBasicMaterial({
          color: palette.coreStroke,
          transparent: true,
          opacity: 0.36,
        });
        const r1 = createCircleLine(n.radius * 1.52, 56, armMat);
        r1.line.rotation.x = Math.PI * 0.36;
        const r2 = createCircleLine(n.radius * 1.52, 56, armMat);
        r2.line.rotation.y = Math.PI * 0.34;
        r2.line.rotation.x = -Math.PI * 0.2;
        armillaryGroup.add(r1.line, r2.line);

        if (n.limit && n.limit > 0) {
          const ratio = Math.max(0.06, Math.min(1, n.limitUsageRatio || 0));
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
            opacity: 0.88,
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
          opacity: 0.65,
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
        accentDotMat,
        strokeMat,
        hlRingMat,
        bracketMat,
        waveRing: waveRing.line,
        waveMat,
        armillaryGroup,
        phase: hashStr(n.path) * Math.PI * 2,
      });
    }

    // 4. 关联空间弧线 + 锐利矢量滑段动效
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

    // 5. 独创 2D 平面光学识别框（Planar Viewfinder Brackets）：零 3D 铁笼交叉，极强辨识度！
    const vfLayer = viewfinderLayerRef.current;
    const vfEntries = [];
    if (vfLayer) {
      vfLayer.innerHTML = '';
      for (const cl of layout.groupClusters) {
        const box = document.createElement('div');
        box.className = 'plm-vf-box';
        box.innerHTML = `
          <span class="plm-vf-corner tl"></span>
          <span class="plm-vf-corner tr"></span>
          <span class="plm-vf-corner bl"></span>
          <span class="plm-vf-corner br"></span>
          <span class="plm-vf-head"><span class="plm-vf-code">${cl.code}</span><span>${cl.title}</span></span>
          <span class="plm-vf-count">${String(cl.count).padStart(2, '0')}</span>
        `;
        vfLayer.appendChild(box);
        vfEntries.push({
          cluster: cl,
          el: box,
          smooth: null, // { x, y, w, h } 阻尼平滑防抖
        });
      }
    }

    // 6. 高清 DOM 节点投影标签层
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

    // 7. Raycaster 精确拾取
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
      camTween = null;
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
          if (focusedIdRef.current !== hitNode.id) {
            focusOnNode(hitNode);
          }
        } else if (focusedIdRef.current) {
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

    // 8. 60fps 主循环
    const projVec = new THREE.Vector3();
    const tmpPt = new THREE.Vector3();
    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const now = performance.now();
      const elapsed = clock.getElapsedTime();

      // 统一时间轴镜头缓动（easeInOutCubic，极其丝滑）
      if (camTween) {
        const rawP = (now - camTween.startAt) / camTween.duration;
        const k = easeInOutCubic(rawP);
        camera.position.lerpVectors(camTween.fromPos, camTween.toPos, k);
        controls.target.lerpVectors(camTween.fromTarget, camTween.toTarget, k);
        if (rawP >= 1) camTween = null;
      }

      controls.update();

      if (angleReadoutRef.current) {
        const azDeg = Math.round(((controls.getAzimuthalAngle() * 180) / Math.PI + 360) % 360);
        const polDeg = Math.round((controls.getPolarAngle() * 180) / Math.PI);
        angleReadoutRef.current.textContent = `AZ ${String(azDeg).padStart(3, '0')}° · EL ${String(polDeg).padStart(2, '0')}°`;
      }

      // 字符星球连续时间轴展开 / 错峰环带浮现 / 对称收回
      if (activePlanet) {
        const rawP = Math.min(1, (now - activePlanet.startAt) / activePlanet.duration);
        const eased = easeOutQuart(rawP);
        const t = activePlanet.opening
          ? activePlanet.fromT + (1 - activePlanet.fromT) * eased
          : activePlanet.fromT * (1 - eased);
        activePlanet.t = t;

        // 经纬骨架在 0~0.55 先舒展到位
        const cageScale = Math.max(0.01, easeOutQuart(Math.min(1, t / 0.6)));
        activePlanet.holder.scale.setScalar(cageScale);

        if (!reducedMotion) {
          activePlanet.instance.cageGroup.rotation.y = elapsed * 0.036;
        }
        // 7 条文字环带错峰依次浮现与公转
        for (const rb of activePlanet.instance.rotatingBands) {
          const localP = Math.max(0, Math.min(1, (t - rb.cfg.delay) / (1 - rb.cfg.delay)));
          rb.mat.opacity = easeOutQuart(localP) * rb.cfg.targetOp;
          if (!reducedMotion) {
            rb.mesh.rotation.y = elapsed * rb.cfg.speed;
          }
        }

        if (!activePlanet.opening && rawP >= 1) {
          disposePlanet();
        }
      }

      if (!reducedMotion) {
        dustPoints.rotation.y = elapsed * 0.007;
      }

      const focId = focusedIdRef.current;
      const hovId = hoveredIdRef.current;
      const leadId = hovId || focId;
      const leadNeighbors = leadId ? connectedMap.get(leadId) : null;
      const activePaths = activeSetRef.current;
      const recallPaths = recallSetRef.current;
      const cw = renderer.domElement.clientWidth;
      const ch = renderer.domElement.clientHeight;

      // 轨道参照在特写星球展开后柔和隐藏
      envGroup.visible = !(activePlanet && activePlanet.t > 0.35);

      // 缓存各节点本帧屏幕坐标，供 2D 平面光学识别框实时精准包裹
      const screenCoords = new Map();

      for (const [id, ent] of nodeEntries.entries()) {
        ent.billboard.quaternion.copy(camera.quaternion);
        if (ent.armillaryGroup && !reducedMotion) {
          ent.armillaryGroup.rotation.y = elapsed * 0.2 + ent.phase;
        }

        const isPlanetOwner = Boolean(activePlanet && activePlanet.nodeId === id);
        const ownerFade = isPlanetOwner ? Math.max(0, 1 - activePlanet.t * 3.2) : 1;

        const isLead = leadId === id;
        const isNeighbor = Boolean(leadNeighbors && leadNeighbors.has(id));
        const isDim = Boolean(leadId && !isLead && !isNeighbor);
        const isCalled = recallPaths.has(ent.node.path);
        const isActive = activePaths.has(ent.node.path);

        ent.group.visible = ownerFade > 0.02;

        // 纯黑白灰分级明度对比（绝不整球涂色）
        const isCore = ent.node.tier === 'core';
        const isSkill = ent.node.tier === 'skill';
        if (isCore) {
          ent.fillMat.color.setHex(isDim ? palette.coreFillDim : palette.coreFill);
        } else if (isSkill) {
          ent.fillMat.color.setHex(palette.skillFill);
        } else {
          ent.fillMat.color.setHex(isLead || isNeighbor || isCalled ? palette.extFillLit : palette.extFill);
        }

        const baseOp = focId ? (isNeighbor ? 0.62 : 0.06) : isDim ? 0.22 : 1;
        const targetOp = baseOp * ownerFade;
        ent.fillMat.opacity += (targetOp - ent.fillMat.opacity) * 0.18;
        if (ent.accentDotMat) ent.accentDotMat.opacity = targetOp * 0.95;
        ent.strokeMat.opacity = (isDim ? 0.12 : isLead || isNeighbor ? 0.92 : 0.6) * ownerFade;
        ent.hlRingMat.opacity = (isLead || isCalled ? 0.92 : isNeighbor ? 0.32 : 0) * ownerFade;
        ent.bracketMat.opacity = (isLead || isCalled ? 0.85 : 0) * ownerFade;

        if ((isActive || isCalled) && !focId && !reducedMotion) {
          ent.waveRing.visible = true;
          const wave = (elapsed * (isCalled ? 0.58 : 0.4) + ent.phase * 0.2) % 1;
          ent.waveRing.scale.setScalar(1 + wave * 1.45);
          ent.waveMat.opacity = (1 - wave) * (isCalled ? 0.7 : 0.42);
        } else {
          ent.waveRing.visible = false;
        }

        // 计算投影屏幕坐标
        projVec.copy(ent.group.position);
        projVec.project(camera);
        if (projVec.z >= -1 && projVec.z <= 1) {
          const sx = (projVec.x * 0.5 + 0.5) * cw;
          const sy = (-projVec.y * 0.5 + 0.5) * ch;
          screenCoords.set(id, { sx, sy, rPx: Math.max(10, ent.node.radius * 5.2) });
        }

        // 节点高清投影标签
        const labelEl = labelEls.get(id);
        if (labelEl) {
          const showLabel =
            !isPlanetOwner &&
            (isLead ||
              isNeighbor ||
              isCalled ||
              (!leadId && (isCore || isActive || layout.nodes.length <= 10)));

          if (!showLabel || isDim || !screenCoords.has(id)) {
            labelEl.style.opacity = '0';
          } else {
            projVec.copy(ent.group.position);
            projVec.y -= ent.node.radius + 1.85;
            projVec.project(camera);
            const lx = (projVec.x * 0.5 + 0.5) * cw;
            const ly = (-projVec.y * 0.5 + 0.5) * ch;
            labelEl.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0) translate(-50%, 0)`;
            labelEl.style.opacity = isLead || isNeighbor || isCalled ? '1' : '0.82';
            labelEl.classList.toggle('is-active', isLead || isCalled);
          }
        }
      }

      // 更新 2D 平面光学识别框（平滑追踪 3D 星团的屏幕投影外接矩形）
      for (const vf of vfEntries) {
        if (focId) {
          vf.el.style.opacity = '0';
          continue;
        }
        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;
        let visibleCount = 0;

        for (const nid of vf.cluster.nodeIds) {
          const sc = screenCoords.get(nid);
          if (!sc) continue;
          visibleCount += 1;
          minX = Math.min(minX, sc.sx - sc.rPx);
          maxX = Math.max(maxX, sc.sx + sc.rPx);
          minY = Math.min(minY, sc.sy - sc.rPx);
          maxY = Math.max(maxY, sc.sy + sc.rPx);
        }

        if (visibleCount === 0) {
          vf.el.style.opacity = '0';
          continue;
        }

        const padX = vf.cluster.count === 1 ? 20 : 18;
        const padTop = 22;
        const padBottom = 18;
        const tx = minX - padX;
        const ty = minY - padTop;
        const tw = Math.max(72, maxX - minX + padX * 2);
        const th = Math.max(58, maxY - minY + padTop + padBottom);

        if (!vf.smooth) {
          vf.smooth = { x: tx, y: ty, w: tw, h: th };
        } else {
          vf.smooth.x += (tx - vf.smooth.x) * 0.24;
          vf.smooth.y += (ty - vf.smooth.y) * 0.24;
          vf.smooth.w += (tw - vf.smooth.w) * 0.24;
          vf.smooth.h += (th - vf.smooth.h) * 0.24;
        }

        const hasLeadInside = Boolean(leadId && vf.cluster.nodeIds.includes(leadId));
        vf.el.style.transform = `translate3d(${vf.smooth.x.toFixed(1)}px, ${vf.smooth.y.toFixed(1)}px, 0)`;
        vf.el.style.width = `${vf.smooth.w.toFixed(1)}px`;
        vf.el.style.height = `${vf.smooth.h.toFixed(1)}px`;
        vf.el.style.opacity = leadId ? (hasLeadInside ? '0.96' : '0.24') : '0.78';
        vf.el.classList.toggle('is-active', hasLeadInside);
      }

      // 更新关联空间弧线 + 锐利矢量滑段
      for (const ee of edgeEntries) {
        const isLeadEdge = Boolean(leadId && (ee.edge.source === leadId || ee.edge.target === leadId));
        const isDimEdge = Boolean(leadId && !isLeadEdge);
        const isActiveEdge = activePaths.has(ee.sourcePath) || activePaths.has(ee.targetPath);
        const showFlow = (isLeadEdge || isActiveEdge) && !reducedMotion;

        if (isLeadEdge) {
          ee.mat.color.setHex(palette.accentColor);
          ee.mat.opacity = focId ? 0.52 : palette.edgeActiveOpacity;
        } else if (isActiveEdge && !isDimEdge && !focId) {
          ee.mat.color.setHex(palette.accentColor);
          ee.mat.opacity = 0.58;
        } else {
          ee.mat.color.setHex(palette.edgeBase);
          ee.mat.opacity = focId ? 0.035 : isDimEdge ? palette.edgeDimOpacity : palette.edgeBaseOpacity;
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
          ee.pulseMat.opacity = fade * (isLeadEdge ? 0.96 : 0.68);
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
  }, [topologySignature, darkMode]);

  const zoomCamera = (factor) => {
    const cam = cameraRef.current;
    const ctr = controlsRef.current;
    if (!cam || !ctr) return;
    const offset = cam.position.clone().sub(ctr.target);
    const minD = focusedNode ? 38 : 26;
    const maxD = focusedNode ? 150 : 400;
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
      {/* 2D 平面光学识别框层（实时追踪 3D 星团，形成独特的平面 × 空间层级辨识度） */}
      <div ref={viewfinderLayerRef} className="plm-3d-label-layer" aria-hidden="true" />
      {/* 高清节点文件名投影层 */}
      <div ref={labelLayerRef} className="plm-3d-label-layer" aria-hidden="true" />

      {/* 四角瑞士套准标 */}
      <span className="plm-reg-mark is-tl" aria-hidden="true">+</span>
      <span className="plm-reg-mark is-tr" aria-hidden="true">+</span>
      <span className="plm-reg-mark is-bl" aria-hidden="true">+</span>
      <span className="plm-reg-mark is-br" aria-hidden="true">+</span>

      {/* 左上角极简架构状态条（纯黑白灰 + 极微点缀） */}
      <div className="plm-arch-hud">
        <span className="plm-arch-hud-dot" />
        <span className="plm-arch-hud-tag">
          {focusedNode ? `字符星球 · ${focusedNode.label}` : '空间星图'}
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

      {/* 右上角实时空间角度读数 */}
      <div ref={angleReadoutRef} className="plm-angle-hud" aria-hidden="true">
        AZ 000° · EL 70°
      </div>

      {/* 悬停浮卡 */}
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
          <div style={{ color: 'var(--plm-fg-2)', marginTop: 4, fontSize: 10.5 }}>
            点击推近展开字符星球 →
          </div>
        </div>
      )}

      {/* 特写态底部瑞士规格栏 */}
      {focusedNode ? (
        <div className="plm-planet-bar">
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontFamily: 'var(--plm-mono)', fontSize: 12.5, fontWeight: 600 }}>
                {focusedNode.path}
              </span>
              {loadingPlanet && (
                <span style={{ fontSize: 11, color: 'var(--plm-fg-3)' }}>载入全文…</span>
              )}
            </div>
            <div style={{ fontSize: 11.2, color: 'var(--plm-fg-3)', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
              {focusedNode.bodyChars ?? focusedNode.chars} 字 · {focusedNeighborCount} 篇关联记忆 · 拖拽 360° 环视
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            {focusedNode.isMarkdown && (
              <button
                type="button"
                className="plm-btn plm-btn-primary plm-btn-sm"
                onClick={() => onOpenFileRef.current?.(focusedNode.path)}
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
        /* 远景态左下角黑白灰三列图形化图例 */
        <div className="plm-legend-glass">
          <div className="plm-legend-col">
            <span className="plm-legend-head">节点</span>
            <span className="plm-legend-item">
              <svg width="14" height="14" viewBox="0 0 14 14">
                <circle cx="7" cy="7" r="4.6" fill="var(--plm-fg)" />
                <circle cx="7" cy="7" r="1.5" fill="var(--plm-primary)" />
              </svg>
              核心
            </span>
            <span className="plm-legend-item">
              <svg width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="4.2" fill="var(--plm-fg-3)" /></svg>
              外部
            </span>
            <span className="plm-legend-item">
              <svg width="14" height="14" viewBox="0 0 14 14">
                <polygon points="7,2 12,7 7,12 2,7" fill="none" stroke="var(--plm-fg-2)" strokeWidth="1.1" />
                <circle cx="7" cy="7" r="1.4" fill="var(--plm-node-skill)" />
              </svg>
              技能
            </span>
          </div>

          <div className="plm-legend-col">
            <span className="plm-legend-head">文件长度</span>
            <span className="plm-legend-item">
              <svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.4" fill="var(--plm-fg-3)" opacity="0.78" /></svg>
              10k
            </span>
            <span className="plm-legend-item">
              <svg width="16" height="14" viewBox="0 0 16 14"><circle cx="8" cy="7" r="4.6" fill="var(--plm-fg-3)" opacity="0.78" /></svg>
              5k
            </span>
            <span className="plm-legend-item">
              <svg width="16" height="12" viewBox="0 0 16 12"><circle cx="8" cy="6" r="3.0" fill="var(--plm-fg-3)" opacity="0.78" /></svg>
              0k
            </span>
          </div>

          <div className="plm-legend-col">
            <span className="plm-legend-head">视图</span>
            <span className="plm-legend-item">
              <svg width="18" height="10" viewBox="0 0 18 10"><line x1="1" y1="5" x2="17" y2="5" stroke="var(--plm-primary)" strokeWidth="1.2" /></svg>
              关联
            </span>
            <span className="plm-legend-item">
              <svg width="18" height="10" viewBox="0 0 18 10"><line x1="1" y1="5" x2="17" y2="5" stroke="var(--plm-fg-3)" strokeWidth="1.1" strokeDasharray="3 2.5" /></svg>
              索引
            </span>
            <span className="plm-legend-item">
              <svg width="18" height="12" viewBox="0 0 18 12">
                <path d="M2 5V2h3M13 2h3v3M16 7v3h-3M5 10H2V7" fill="none" stroke="var(--plm-fg-2)" strokeWidth="1.1" />
              </svg>
              识别框
            </span>
          </div>
        </div>
      )}

      {/* 右下角黑白灰镜头控制胶囊 */}
      <div className="plm-zoom-stack">
        <button
          type="button"
          className="plm-zoom-btn is-mode"
          onClick={() => onSwitchTo2DRef.current?.()}
          title="切换为 2D 平面蓝图视图"
        >
          3D
        </button>
        {!focusedNode && (
          <button
            type="button"
            className="plm-zoom-btn"
            style={{ fontSize: 11, color: autoRotate ? 'var(--plm-fg)' : 'var(--plm-fg-3)' }}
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
