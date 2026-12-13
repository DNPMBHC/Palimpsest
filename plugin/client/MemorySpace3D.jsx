import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three/webgpu';
import { WebGLRenderer } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { selectGraphLabelIds } from './graph-layout.mjs';
import { palimpsestRpc } from './rpc.js';

function easeInOutCubic(t) {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutQuart(t) {
  const x = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - x, 4);
}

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

function hashStr(value = '') {
  let hash = 2166136261;
  for (const character of String(value)) {
    hash ^= character.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) / 4294967295;
}

function nodeRadius3D(chars = 0, tier = 'external', aggregateCount = 0) {
  if (aggregateCount > 0) {
    return Math.min(5.2, 2.2 + Math.log2(aggregateCount + 1) * 0.34);
  }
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
      ? '#9a93c3'
      : '#766fa5'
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
  const grouped = new Map();
  for (const node of nodes) {
    const name = node.group || 'OTHER';
    if (!grouped.has(name)) grouped.set(name, []);
    grouped.get(name).push(node);
  }

  const orderedGroups = [...grouped.entries()].sort(([a], [b]) => {
    const aOrder = Object.keys(GROUP_SECTOR).indexOf(a);
    const bOrder = Object.keys(GROUP_SECTOR).indexOf(b);
    if (aOrder >= 0 && bOrder >= 0) return aOrder - bOrder;
    if (aOrder >= 0) return -1;
    if (bOrder >= 0) return 1;
    return a.localeCompare(b);
  });
  const out = [];
  const byId = new Map();
  const groupClusters = [];
  let extraGroupIndex = 0;

  for (const [name, rawNodes] of orderedGroups) {
    const list = [...rawNodes].sort((a, b) => String(a.id).localeCompare(String(b.id)));
    const sector = GROUP_SECTOR[name] || (() => {
      const index = extraGroupIndex++;
      return {
        r: 58 + (index % 2) * 14,
        az: index * 1.37 + 0.6,
        elev: ((index % 3) - 1) * 0.22,
        code: String(8 + index).padStart(2, '0'),
        title: name,
      };
    })();
    const count = list.length;
    const center = new THREE.Vector3(
      Math.cos(sector.az) * Math.cos(sector.elev) * sector.r,
      Math.sin(sector.elev) * sector.r,
      Math.sin(sector.az) * Math.cos(sector.elev) * sector.r,
    );
    const spreadRadius = Math.min(22, 6.8 + Math.sqrt(count) * 4.5);
    const clusterNodes = [];

    list.forEach((node, index) => {
      const radius = nodeRadius3D(node.chars, node.tier, node.aggregateCount);
      let position;
      if (name === 'MEMORY' && count === 1) {
        position = new THREE.Vector3(0, 3, 0);
      } else if (count === 1) {
        position = center.clone();
      } else {
        const seed = hashStr(node.path || node.id);
        const localRadius = spreadRadius * (0.35 + 0.65 * Math.sqrt((index + 0.5) / count));
        const theta = index * 2.39996323 + seed * 0.7;
        const phi = ((index / Math.max(1, count - 1)) - 0.5) * 1.02;
        position = center.clone().add(new THREE.Vector3(
          Math.cos(theta) * Math.cos(phi) * localRadius,
          Math.sin(phi) * localRadius * 0.76,
          Math.sin(theta) * Math.cos(phi) * localRadius,
        ));
      }

      const fileMeta = fileMetaMap.get(node.path);
      const placed = {
        ...node,
        x: position.x,
        y: position.y,
        z: position.z,
        radius,
        limit: fileMeta?.limit || null,
        bodyChars: fileMeta?.bodyChars ?? node.chars,
        limitUsageRatio: fileMeta?.limitUsageRatio ?? 0,
        overLimit: Boolean(fileMeta?.overLimit),
      };
      out.push(placed);
      clusterNodes.push(placed);
      byId.set(placed.id, placed);
    });

    const padding = count === 1 ? 13 : spreadRadius + 10;
    const half = Math.max(24, padding);
    const minX = Math.min(center.x - half, ...clusterNodes.map((node) => node.x - node.radius - 5));
    const maxX = Math.max(center.x + half, ...clusterNodes.map((node) => node.x + node.radius + 5));
    const minY = Math.min(center.y - half * 0.55, ...clusterNodes.map((node) => node.y - node.radius - 8));
    const maxY = Math.max(center.y + half * 0.55, ...clusterNodes.map((node) => node.y + node.radius + 8));
    const minZ = Math.min(center.z - half, ...clusterNodes.map((node) => node.z - node.radius - 5));
    const maxZ = Math.max(center.z + half, ...clusterNodes.map((node) => node.z + node.radius + 5));
    const corners = [];
    for (const x of [minX, maxX]) {
      for (const y of [minY, maxY]) {
        for (const z of [minZ, maxZ]) corners.push({ x, y, z });
      }
    }
    groupClusters.push({
      name,
      code: sector.code || '08',
      title: sector.title || name,
      count,
      nodeIds: clusterNodes.map((node) => node.id),
      center: { x: center.x, y: center.y, z: center.z },
      minX, maxX, minY, maxY, minZ, maxZ,
      corners,
    });
  }

  const bounds = out.reduce((value, node) => ({
    minX: Math.min(value.minX, node.x - node.radius),
    maxX: Math.max(value.maxX, node.x + node.radius),
    minY: Math.min(value.minY, node.y - node.radius),
    maxY: Math.max(value.maxY, node.y + node.radius),
    minZ: Math.min(value.minZ, node.z - node.radius),
    maxZ: Math.max(value.maxZ, node.z + node.radius),
  }), { minX: 0, maxX: 0, minY: 0, maxY: 0, minZ: 0, maxZ: 0 });

  return { nodes: out, byId, groupClusters, bounds };
}

/**
 * 中性色为主；节点层级由体量、线型与空间位置区分，不依赖高饱和色。
 */
function getMonochromePalette(dark) {
  if (dark) {
    return {
      isDark: true,
      occlusionBg: 0x111518,
      wireColor: 0x59646a,
      coreFill: 0xd7dcdf,
      coreFillDim: 0x454c51,
      coreStroke: 0x93a0a6,
      extFill: 0x737d83,
      extFillLit: 0xc4cace,
      extStroke: 0xa0a9ad,
      skillFill: 0x353c41,
      skillStroke: 0x98a2a6,
      skillDot: 0x938d7c,
      accentColor: 0x8298a4,
      edgeBase: 0x77848a,
      edgeBaseOpacity: 0.23,
      edgeDimOpacity: 0.055,
      edgeActiveOpacity: 0.54,
      capOk: 0x8298a4,
      capWarn: 0xa69c83,
      capOver: 0xa77f7b,
    };
  }
  return {
    isDark: false,
    occlusionBg: 0xf4f5f4,
    wireColor: 0x7f898d,
    coreFill: 0x414a4e,
    coreFillDim: 0xa8b0b2,
    coreStroke: 0x66757a,
    extFill: 0x9ca4a6,
    extFillLit: 0x3f494d,
    extStroke: 0x68757a,
    skillFill: 0xdfe3e3,
    skillStroke: 0x68757a,
    skillDot: 0x8f8773,
    accentColor: 0x607c88,
    edgeBase: 0x879297,
    edgeBaseOpacity: 0.24,
    edgeDimOpacity: 0.07,
    edgeActiveOpacity: 0.54,
    capOk: 0x607c88,
    capWarn: 0x8f836e,
    capOver: 0x956d6a,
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

/** Hairline filaments make each real relationship read as a neural bundle, not a bead chain. */
function createNeuralStrands(curve, color, opacity, seed = 0) {
  const samples = 28;
  const strands = [];
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  for (const sign of [-1, 1]) {
    const points = [];
    for (let index = 0; index <= samples; index += 1) {
      const t = index / samples;
      curve.getTangent(t, tangent).normalize();
      side.crossVectors(tangent, up).normalize();
      if (side.lengthSq() < 0.001) side.set(1, 0, 0);
      const wave = Math.sin(t * Math.PI) * (0.24 + 0.12 * Math.sin(t * Math.PI * 2 + seed));
      const point = curve.getPoint(t).addScaledVector(side, sign * (0.72 + wave));
      point.y += Math.sin(t * Math.PI) * Math.cos(seed + sign) * 0.18;
      points.push(point);
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: opacity * 0.52,
      depthWrite: false,
    });
    strands.push({ line: new THREE.Line(geometry, material), material });
  }
  return strands;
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
  graphControlsRef,
  onSelectNode,
  onOpenFile,
  onSwitchTo2D,
  onToggleAutoRotate,
  onWebglFallback,
}) {
  const mountRef = useRef(null);
  const labelLayerRef = useRef(null);
  const viewfinderLayerRef = useRef(null);
  const angleReadoutRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const resetCamRef = useRef(null);
  const exitFocusRef = useRef(null);
  const selectionHandlerRef = useRef(null);
  const focusNodeHandlerRef = useRef(null);

  // 用 ref 隔离外部回调与 bodyId，彻底杜绝父组件重渲染触发 Three.js 重建和视角弹回原位！
  const bodyIdRef = useRef(bodyId);
  const onOpenFileRef = useRef(onOpenFile);
  const onWebglFallbackRef = useRef(onWebglFallback);
  const onSelectNodeRef = useRef(onSelectNode);
  const onSwitchTo2DRef = useRef(onSwitchTo2D);
  const onToggleAutoRotateRef = useRef(onToggleAutoRotate);
  bodyIdRef.current = bodyId;
  onOpenFileRef.current = onOpenFile;
  onWebglFallbackRef.current = onWebglFallback;
  onSelectNodeRef.current = onSelectNode;
  onSwitchTo2DRef.current = onSwitchTo2D;
  onToggleAutoRotateRef.current = onToggleAutoRotate;

  const hoveredIdRef = useRef(null);
  const focusedIdRef = useRef(null);
  const activeSetRef = useRef(new Set());
  const recallSetRef = useRef(new Set());
  const matchingSetRef = useRef(new Set());
  const selectedIdRef = useRef(selectedNodeId);
  selectedIdRef.current = selectedNodeId;

  const [darkMode, setDarkMode] = useState(() => isDarkThemeNow());
  const autoRotateRef = useRef(autoRotate);
  const reducedMotionRef = useRef(false);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [focusedNode, setFocusedNode] = useState(null);
  const [loadingPlanet, setLoadingPlanet] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current && !focusedIdRef.current) {
      controlsRef.current.autoRotate = autoRotate && !reducedMotionRef.current;
    }
  }, [autoRotate]);

  useEffect(() => {
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!preference) return undefined;

    const syncPreference = () => {
      reducedMotionRef.current = preference.matches;
      if (controlsRef.current && !focusedIdRef.current) {
        controlsRef.current.autoRotate = autoRotateRef.current && !preference.matches;
      }
    };
    syncPreference();
    preference.addEventListener?.('change', syncPreference);
    return () => preference.removeEventListener?.('change', syncPreference);
  }, []);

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
        return `${n.id}|${n.path}|${n.label || ''}|${n.chars}|${n.tier}|${n.group}|${n.kind || ''}|${n.aggregateCount || 0}|${fm?.limit || 0}|${fm?.bodyChars ?? ''}|${Math.round((fm?.limitUsageRatio || 0) * 100)}|${Boolean(fm?.overLimit)}`;
      })
      .sort()
      .join(';');
    const eSig = (graph?.edges || [])
      .map((e) => `${e.source}->${e.target}|${e.kind}|${e.count || e.weight || 1}`)
      .sort()
      .join(';');
    return `${bodyId}::branch:${graph?.branchFocus?.id || ''}::${nSig}::${eSig}`;
  }, [bodyId, graph, files]);

  const stableData = useMemo(() => {
    const fileMap = new Map((files || []).map((file) => [file.path, file]));
    return {
      layout: buildSpatialLayout(graph?.nodes || [], fileMap),
      edges: graph?.edges || [],
    };
    // 仅在 topologySignature 真正变化时重建布局对象
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topologySignature]);

  const { layout, edges } = stableData;

  useEffect(() => {
    recallSetRef.current = new Set(activityPaths || []);
    activeSetRef.current = new Set([...(activityPaths || []), ...(highlightedPaths || [])]);
    matchingSetRef.current = new Set(matchingNodeIds || []);
  }, [activityPaths, highlightedPaths, matchingNodeIds]);

  const stats = useMemo(() => {
    const nodes = graph?.nodes || [];
    return {
      core: nodes.filter((node) => node.tier === 'core').length,
      skill: nodes.filter((node) => node.tier === 'skill').length,
      external: nodes.filter((node) => node.tier !== 'core' && node.tier !== 'skill').length,
      edges: (graph?.edges || []).length,
    };
  }, [graph?.nodes, graph?.edges]);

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
      renderer = new THREE.WebGPURenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      try {
        renderer = new WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        });
      } catch {
        setWebglFailed(true);
        onWebglFallbackRef.current?.();
        return undefined;
      }
    }

    const width = Math.max(200, container.clientWidth);
    const height = Math.max(200, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, layout.nodes.length > 400 ? 1.5 : 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    container.dataset.renderer = renderer.isWebGPURenderer ? 'webgpu-pending' : 'webgl';

    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xe2e6e7, 0x151a1d, 1.05));
    const keyLight = new THREE.DirectionalLight(0xf1f3f3, 1.55);
    keyLight.position.set(-1.3, 1.8, 1.2);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(palette.accentColor, 0.36);
    rimLight.position.set(0.7, 0.8, -1.4);
    scene.add(rimLight);

    // A quiet datum axis anchors the floating memory field without adding a second graphic layer.
    const datumMaterial = new THREE.LineBasicMaterial({
      color: palette.wireColor,
      transparent: true,
      opacity: darkMode ? 0.14 : 0.2,
      depthWrite: false,
    });
    const datumGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-124, -22, 0), new THREE.Vector3(124, -22, 0),
      new THREE.Vector3(0, -22, -124), new THREE.Vector3(0, -22, 124),
    ]);
    scene.add(new THREE.LineSegments(datumGeometry, datumMaterial));

    const dustCount = Math.min(220, Math.max(120, layout.nodes.length * 3));
    const dustPositions = new Float32Array(dustCount * 3);
    const fieldRadius = Math.max(112, Math.hypot(layout.bounds.maxX, layout.bounds.maxZ) * 1.3 + 30);
    for (let index = 0; index < dustCount; index += 1) {
      const u = hashStr(`dust-a-${index}`);
      const v = hashStr(`dust-b-${index}`);
      const w = hashStr(`dust-c-${index}`);
      const azimuth = u * Math.PI * 2;
      const elevation = Math.acos(2 * v - 1);
      const radius = fieldRadius * (0.36 + w * 0.64);
      dustPositions[index * 3] = radius * Math.sin(elevation) * Math.cos(azimuth);
      dustPositions[index * 3 + 1] = radius * Math.cos(elevation) * 0.52;
      dustPositions[index * 3 + 2] = radius * Math.sin(elevation) * Math.sin(azimuth);
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    scene.add(new THREE.Points(dustGeometry, new THREE.PointsMaterial({
      color: palette.wireColor,
      size: 1.1,
      transparent: true,
      opacity: darkMode ? 0.22 : 0.16,
      depthWrite: false,
      sizeAttenuation: true,
    })));

    // Keep a narrow perspective and the original oblique survey angle; only expand the distance as the map grows.
    const camera = new THREE.PerspectiveCamera(26, width / height, 0.5, Math.max(1600, fieldRadius * 12));
    const verticalFov = (camera.fov * Math.PI) / 180;
    const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * (width / height));
    const defaultTarget = new THREE.Vector3(0, 2, 0);
    const viewDirection = new THREE.Vector3(0.16, 0.34, 1).normalize();
    const cameraRight = new THREE.Vector3(0, 1, 0).cross(viewDirection).normalize();
    const cameraUp = viewDirection.clone().cross(cameraRight).normalize();
    const fitPoints = [];
    for (const x of [layout.bounds.minX, layout.bounds.maxX]) {
      for (const y of [layout.bounds.minY, layout.bounds.maxY]) {
        for (const z of [layout.bounds.minZ, layout.bounds.maxZ]) fitPoints.push(new THREE.Vector3(x, y, z));
      }
    }
    for (const cluster of layout.groupClusters) {
      for (const corner of cluster.corners) fitPoints.push(new THREE.Vector3(corner.x, corner.y, corner.z));
    }
    const fitDistance = fitPoints.reduce((distance, point) => {
      const relative = point.clone().sub(defaultTarget);
      const depthOffset = relative.dot(viewDirection);
      const horizontalDistance = Math.abs(relative.dot(cameraRight)) / Math.tan(horizontalFov / 2);
      const verticalDistance = Math.abs(relative.dot(cameraUp)) / Math.tan(verticalFov / 2);
      return Math.max(distance, depthOffset + Math.max(horizontalDistance, verticalDistance));
    }, 152);
    const defaultDist = Math.max(152, fitDistance * 1.1);
    const defaultCamPos = new THREE.Vector3(defaultDist * 0.16, defaultDist * 0.34 + 2, defaultDist);
    camera.position.copy(defaultCamPos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.rotateSpeed = 0.62;
    controls.zoomSpeed = 0.85;
    controls.panSpeed = 0.58;
    controls.minDistance = 26;
    controls.maxDistance = Math.max(620, defaultDist * 3.2);
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.65;
    controls.autoRotate = !reducedMotion && autoRotateRef.current;
    controls.autoRotateSpeed = 0.22;
    controls.target.copy(defaultTarget);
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
    if (graph?.branchFocus) {
      camera.position.copy(defaultCamPos.clone().multiplyScalar(1.34));
      startCamTween(defaultCamPos, defaultTarget, 720);
    }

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
      const backTarget = savedOverviewPose?.target || defaultTarget;
      startCamTween(backPos, backTarget, 620);
      controls.minDistance = 26;
      controls.maxDistance = Math.max(620, defaultDist * 3.2);
      controls.minPolarAngle = Math.PI * 0.2;
      controls.maxPolarAngle = Math.PI * 0.65;
      controls.autoRotate = !reducedMotion && autoRotateRef.current;
    };
    exitFocusRef.current = exitFocus;

    resetCamRef.current = () => {
      if (focusedIdRef.current) {
        exitFocus();
      } else {
        savedOverviewPose = null;
        startCamTween(defaultCamPos, defaultTarget, 600);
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

    const centerOnNode = (node) => {
      if (!node) return;
      if (focusedIdRef.current) exitFocus();
      const target = new THREE.Vector3(node.x, node.y, node.z);
      const direction = camera.position.clone().sub(controls.target);
      if (direction.lengthSq() < 0.01) direction.set(0.2, 0.34, 1);
      direction.normalize();
      const distance = Math.max(84, Math.min(defaultDist * 0.62, 180));
      startCamTween(target.clone().addScaledVector(direction, distance), target, 520);
      controls.autoRotate = false;
    };

    selectionHandlerRef.current = (nodeId) => centerOnNode(layout.byId.get(nodeId));
    focusNodeHandlerRef.current = (nodeId) => focusOnNode(layout.byId.get(nodeId));
    if (selectedIdRef.current) selectionHandlerRef.current(selectedIdRef.current);

    if (graphControlsRef) {
      graphControlsRef.current = {
        fit: () => resetCamRef.current?.(),
        reset: () => resetCamRef.current?.(),
        zoomIn: () => zoomCamera(0.82),
        zoomOut: () => zoomCamera(1.22),
        focus: (nodeId) => focusNodeHandlerRef.current?.(nodeId),
      };
    }

    // 3D 只保留分组、节点层高与必要关联线，让数据本身成为画面主体。
    const discGeo = new THREE.SphereGeometry(1, 40, 32);
    const octaGeo = new THREE.OctahedronGeometry(1, 0);
    const octaEdgesGeo = new THREE.EdgesGeometry(octaGeo);
    const nodeHitMeshes = [];
    const nodeEntries = new Map();

    for (const n of layout.nodes) {
      const group = new THREE.Group();
      group.position.set(n.x, n.y, n.z);

      const isCore = n.tier === 'core';
      const isSkill = n.tier === 'skill';


      // 纯黑白灰哑光核心圆片
      const fillMat = new THREE.MeshStandardMaterial({
        color: isCore ? palette.coreFill : isSkill ? palette.skillFill : palette.extFill,
        emissive: isCore ? palette.accentColor : isSkill ? palette.skillDot : palette.extFillLit,
        emissiveIntensity: isCore ? 0.035 : isSkill ? 0.02 : 0.012,
        metalness: 0.04,
        roughness: 0.78,
        transparent: true,
        opacity: 1,
        side: THREE.FrontSide,
        depthWrite: true,
      });
      const discMesh = new THREE.Mesh(discGeo, fillMat);
      discMesh.scale.setScalar(n.radius);
      discMesh.userData = { nodeId: n.id, node: n };
      group.add(discMesh);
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
        dotMesh.position.z = n.radius * 0.86;
        group.add(dotMesh);
      }

      // 1px 锐利单色外描边圆环
      const strokeMat = new THREE.LineBasicMaterial({
        color: isCore ? palette.coreStroke : isSkill ? palette.skillStroke : palette.extStroke,
        transparent: true,
        opacity: isCore ? 0.85 : 0.58,
      });
      const equator = createCircleLine(n.radius * 1.03, 56, strokeMat).line;
      equator.rotation.set(0.18, 0, 0.12);
      group.add(equator);
      if (n.kind === 'aggregate') {
        const orbitMat = new THREE.LineBasicMaterial({
          color: isCore ? palette.coreStroke : isSkill ? palette.skillStroke : palette.extStroke,
          transparent: true,
          opacity: 0.48,
        });
        const orbit = createCircleLine(n.radius * 1.52, 64, orbitMat).line;
        orbit.rotation.set(0.34, 0.12, -0.2);
        group.add(orbit);
        const satelliteCount = Math.min(5, Math.max(2, Math.ceil(Math.log2((n.aggregateCount || 1) + 1))));
        const satelliteInstances = new THREE.InstancedMesh(discGeo, fillMat, satelliteCount);
        const satelliteMatrix = new THREE.Matrix4();
        const satellitePosition = new THREE.Vector3();
        const satelliteScale = new THREE.Vector3();
        const satelliteRotation = new THREE.Quaternion();
        for (let index = 0; index < satelliteCount; index += 1) {
          const angle = (index / satelliteCount) * Math.PI * 2;
          const size = Math.max(0.32, n.radius * 0.16);
          satellitePosition.set(
            Math.cos(angle) * n.radius * 1.52,
            Math.sin(angle) * n.radius * 1.52,
            Math.sin(angle * 2 + hashStr(n.id) * Math.PI) * n.radius * 0.3,
          );
          satelliteScale.set(size, size, size);
          satelliteMatrix.compose(satellitePosition, satelliteRotation, satelliteScale);
          satelliteInstances.setMatrixAt(index, satelliteMatrix);
        }
        satelliteInstances.instanceMatrix.setUsage(THREE.StaticDrawUsage);
        satelliteInstances.computeBoundingSphere();
        group.add(satelliteInstances);
      }

      // 选中和搜索命中时出现一圈轻量高亮。
      const hlRingMat = new THREE.LineBasicMaterial({
        color: palette.accentColor,
        transparent: true,
        opacity: 0,
      });
      const highlightOrbit = createCircleLine(n.radius * 1.28, 56, hlRingMat).line;
      highlightOrbit.rotation.set(-0.28, 0.22, 0.18);
      group.add(highlightOrbit);

      // 内核以双倾角线环建立真实空间参考；容量刻度仅作为低对比度读数。
      let armillaryGroup = null;
      if (isCore) {
        armillaryGroup = new THREE.Group();
        const armillaryMaterial = new THREE.LineBasicMaterial({
          color: palette.coreStroke,
          transparent: true,
          opacity: 0.34,
          depthWrite: false,
        });
        const ringA = createCircleLine(n.radius * 1.5, 56, armillaryMaterial).line;
        ringA.rotation.x = Math.PI * 0.36;
        const ringB = createCircleLine(n.radius * 1.5, 56, armillaryMaterial).line;
        ringB.rotation.y = Math.PI * 0.34;
        ringB.rotation.x = -Math.PI * 0.2;
        armillaryGroup.add(ringA, ringB);

        if (n.limit && n.limit > 0) {
          const ratio = Math.max(0.06, Math.min(1, n.limitUsageRatio || 0));
          const capRadius = n.radius * 1.78;
          const capPoints = [];
          const segments = Math.max(8, Math.round(48 * ratio));
          for (let index = 0; index <= segments; index += 1) {
            const angle = (index / segments) * Math.PI * 2 * ratio;
            capPoints.push(new THREE.Vector3(Math.cos(angle) * capRadius, Math.sin(angle) * capRadius, 0));
          }
          const capColor = n.overLimit ? palette.capOver : ratio >= 0.85 ? palette.capWarn : palette.capOk;
          const capMaterial = new THREE.LineBasicMaterial({ color: capColor, transparent: true, opacity: 0.62 });
          const capacityArc = new THREE.Line(new THREE.BufferGeometry().setFromPoints(capPoints), capMaterial);
          capacityArc.rotation.x = Math.PI * 0.42;
          armillaryGroup.add(capacityArc);
        }
        group.add(armillaryGroup);
      } else if (isSkill) {
        armillaryGroup = new THREE.Group();
        const wireMat = new THREE.LineBasicMaterial({
          color: palette.skillStroke,
          transparent: true,
          opacity: 0.62,
        });
        const wireOct = new THREE.LineSegments(octaEdgesGeo, wireMat);
        wireOct.scale.setScalar(n.radius * 1.42);
        armillaryGroup.add(wireOct);
        group.add(armillaryGroup);
      }

      scene.add(group);
      nodeEntries.set(n.id, {
        node: n,
        group,
        discMesh,
        fillMat,
        accentDotMat,
        strokeMat,
        hlRingMat,
        armillaryGroup,
      });
    }

    // 4. 关联空间弧线 + 锐利矢量滑段动效
    const edgeEntries = [];
    const connectedMap = new Map();
    const curveSamples = 36;
    const pulseSamples = 8;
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
      const midpoint = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
      const distance = p0.distanceTo(p1);
      midpoint.y += Math.min(12, distance * 0.1);
      const curve = new THREE.QuadraticBezierCurve3(p0, midpoint, p1);
      const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(curveSamples));

      const isIndex = e.kind === 'index';
      const edgeWeight = Math.max(1, Number(e.count || e.weight) || 1);
      const weightOpacity = Math.min(1.55, 1 + Math.log2(edgeWeight) * 0.08);
      const mat = isIndex
        ? new THREE.LineDashedMaterial({
            color: palette.edgeBase,
            transparent: true,
            opacity: palette.edgeBaseOpacity * 0.85 * weightOpacity,
            dashSize: 1.8,
            gapSize: 1.6,
          })
        : new THREE.LineBasicMaterial({
            color: palette.edgeBase,
            transparent: true,
            opacity: palette.edgeBaseOpacity * weightOpacity,
          });
      const line = new THREE.Line(geo, mat);
      if (isIndex) line.computeLineDistances();
      scene.add(line);
      const strands = createNeuralStrands(
        curve,
        palette.edgeBase,
        palette.edgeBaseOpacity,
        hashStr(`${e.source}-${e.target}`) * Math.PI * 2,
      );
      strands.forEach(({ line: strand }) => scene.add(strand));

      const pulseGeometry = new THREE.BufferGeometry();
      pulseGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pulseSamples * 3), 3));
      const pulseMaterial = new THREE.LineBasicMaterial({
        color: palette.accentColor,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const pulseLine = new THREE.Line(pulseGeometry, pulseMaterial);
      pulseLine.visible = false;
      scene.add(pulseLine);

      edgeEntries.push({
        edge: e,
        sourcePath: s.path,
        targetPath: t.path,
        curve,
        line,
        mat,
        strands,
        pulseLine,
        pulseGeometry,
        pulseMaterial,
        speed: 0.34 + hashStr(`${e.source}-${e.target}`) * 0.14,
        offset: hashStr(`${e.target}-${e.source}`),
      });
    }

    // A drilled-in collection gets a non-spherical, invisible logical hub;
    // its membership fibers converge there while true relation edges remain separate.
    const branchEntries = [];
    if (graph?.branchFocus && layout.nodes.length) {
      const hub = layout.nodes.reduce((sum, node) => sum.add(new THREE.Vector3(node.x, node.y, node.z)), new THREE.Vector3())
        .multiplyScalar(1 / layout.nodes.length);
      hub.z -= Math.max(3, Math.min(9, layout.nodes.length * 0.18));
      for (const node of layout.nodes) {
        const endpoint = new THREE.Vector3(node.x, node.y, node.z);
        const control = hub.clone().add(endpoint).multiplyScalar(0.5);
        control.y += Math.min(8, hub.distanceTo(endpoint) * 0.14);
        control.z += Math.min(7, hub.distanceTo(endpoint) * 0.1);
        const curve = new THREE.QuadraticBezierCurve3(hub, control, endpoint);
        const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(28));
        const material = new THREE.LineBasicMaterial({
          color: palette.wireColor,
          transparent: true,
          opacity: darkMode ? 0.23 : 0.2,
          depthWrite: false,
        });
        scene.add(new THREE.Line(geometry, material));
        const strands = createNeuralStrands(curve, palette.wireColor, darkMode ? 0.2 : 0.18, hashStr(node.id));
        strands.forEach(({ line: strand }) => scene.add(strand));
        branchEntries.push({ material, strands });
      }
    }

    // 5. 分类名称实时跟随对应节点组的屏幕投影。
    const vfLayer = viewfinderLayerRef.current;
    const vfEntries = [];
    if (vfLayer) {
      vfLayer.innerHTML = '';
      for (const cl of layout.groupClusters) {
        const onlyNode = cl.nodeIds.length === 1 ? layout.byId.get(cl.nodeIds[0]) : null;
        const nodeLabel = String(onlyNode?.label || onlyNode?.path || '').trim();
        if (nodeLabel.toLocaleLowerCase() === cl.name.toLocaleLowerCase()) continue;

        const box = document.createElement('div');
        box.className = 'plm-vf-box';
        for (const corner of ['tl', 'tr', 'bl', 'br']) {
          const mark = document.createElement('span');
          mark.className = `plm-vf-corner ${corner}`;
          box.appendChild(mark);
        }
        const heading = document.createElement('span');
        heading.className = 'plm-vf-head';
        const code = document.createElement('span');
        code.className = 'plm-vf-code';
        code.textContent = cl.code;
        const title = document.createElement('span');
        title.textContent = cl.title;
        heading.append(code, title);
        box.appendChild(heading);
        const count = document.createElement('span');
        count.className = 'plm-vf-count';
        count.textContent = String(cl.count).padStart(2, '0');
        box.appendChild(count);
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
    const priorityLabelIds = layout.nodes
      .filter((node) => (
        node.id === selectedIdRef.current
        || matchingSetRef.current.has(node.id)
        || activeSetRef.current.has(node.path)
      ))
      .map((node) => node.id);
    const staticLabelIds = selectGraphLabelIds(layout.nodes, {
      budget: 180,
      priorityIds: priorityLabelIds,
    });
    const createNodeLabel = (node) => {
      const label = document.createElement('div');
      label.className = `plm-3d-label ${node.tier === 'core' ? 'is-core' : ''} ${node.kind === 'aggregate' ? 'is-aggregate' : ''}`;
      label.textContent = node.kind === 'aggregate'
        ? `${node.label || '星域'}  ·  ${Number(node.aggregateCount || 0).toLocaleString()}`
        : node.label || node.path || '未命名记忆';
      label.title = node.kind === 'aggregate' ? `${node.aggregateCount || 0} 条关联记忆` : node.path || node.label || '';
      labelLayer.appendChild(label);
      labelEls.set(node.id, label);
      return label;
    };
    if (labelLayer) {
      labelLayer.innerHTML = '';
      for (const n of layout.nodes) {
        if (staticLabelIds.has(n.id)) createNodeLabel(n);
      }
    }
    const selectionFrame = document.createElement("div");
    selectionFrame.className = "spatial-selection-frame";
    selectionFrame.setAttribute("aria-hidden", "true");
    selectionFrame.dataset.state = "idle";
    selectionFrame.style.opacity = "0";
    if (labelLayer) labelLayer.appendChild(selectionFrame);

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
          onSelectNodeRef.current?.(hitNode.id);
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

    // 8. 60fps 主循环（切后台/最小化自动暂停以节省 GPU 与电量，静止时不重复写 DOM）
    const projVec = new THREE.Vector3();
    const clock = new THREE.Clock();
    let rafId = 0;
    let disposed = false;
    let rendererReady = false;
    const minimumFrameInterval = layout.nodes.length > 400 ? 1000 / 30 : 0;
    let lastRenderAt = 0;

    const animate = () => {
      if (!rendererReady || disposed || (typeof document !== 'undefined' && document.visibilityState === 'hidden')) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(animate);
      const now = performance.now();
      if (minimumFrameInterval && now - lastRenderAt < minimumFrameInterval) return;
      lastRenderAt = now;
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
        const view = camera.position.clone().sub(controls.target);
        const azimuth = (Math.atan2(view.x, view.z) * 180 / Math.PI + 360) % 360;
        const elevation = Math.atan2(view.y, Math.hypot(view.x, view.z)) * 180 / Math.PI;
        angleReadoutRef.current.textContent = `AZ ${String(Math.round(azimuth)).padStart(3, '0')}°  /  EL ${String(Math.round(elevation)).padStart(2, '0')}°`;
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

      const focId = focusedIdRef.current;
      const hovId = hoveredIdRef.current;
      const leadId = hovId || focId || selectedIdRef.current || null;
      const leadNeighbors = leadId ? connectedMap.get(leadId) : null;
      const activePaths = activeSetRef.current;
      const recallPaths = recallSetRef.current;
      const matchingIds = matchingSetRef.current;
      const cw = renderer.domElement.clientWidth;
      const ch = renderer.domElement.clientHeight;
      const allowOverviewLabels = layout.nodes.length <= 10 && cw >= 680 && ch >= 320;

      // 缓存各节点本帧屏幕坐标，供 2D 平面光学识别框实时精准包裹
      const screenCoords = new Map();

      for (const [id, ent] of nodeEntries.entries()) {
        if (ent.armillaryGroup && ent.node.tier === 'core' && !reducedMotion) {
          ent.armillaryGroup.rotation.y = elapsed * 0.018;
        }

        const isPlanetOwner = Boolean(activePlanet && activePlanet.nodeId === id);
        const ownerFade = isPlanetOwner ? Math.max(0, 1 - activePlanet.t * 3.2) : 1;

        const isLead = leadId === id;
        const isNeighbor = Boolean(leadNeighbors && leadNeighbors.has(id));
        const isDim = Boolean(leadId && !isLead && !isNeighbor && !matchingIds.has(id));
        const isCalled = recallPaths.has(ent.node.path);
        const isActive = activePaths.has(ent.node.path);
        const isMatch = matchingIds.has(id);

        ent.group.visible = ownerFade > 0.02;

        // 纯黑白灰分级明度对比（绝不整球涂色）
        const isCore = ent.node.tier === 'core';
        const isSkill = ent.node.tier === 'skill';
        if (isCore) {
          ent.fillMat.color.setHex(isDim ? palette.coreFillDim : palette.coreFill);
        } else if (isSkill) {
          ent.fillMat.color.setHex(palette.skillFill);
        } else {
          ent.fillMat.color.setHex(isLead || isNeighbor || isCalled || isMatch ? palette.extFillLit : palette.extFill);
        }

        const baseOp = focId ? (isNeighbor ? 0.62 : 0.06) : isDim ? 0.22 : 1;
        const targetOp = baseOp * ownerFade;
        ent.fillMat.opacity += (targetOp - ent.fillMat.opacity) * 0.18;
        if (ent.accentDotMat) ent.accentDotMat.opacity = targetOp * 0.95;
        ent.strokeMat.opacity = (isDim ? 0.12 : isLead || isNeighbor ? 0.92 : 0.6) * ownerFade;
        ent.hlRingMat.opacity = (isLead || isCalled || isMatch ? 0.8 : isNeighbor ? 0.28 : 0) * ownerFade;

        // 计算投影屏幕坐标
        projVec.copy(ent.group.position);
        projVec.project(camera);
        if (projVec.z >= -1 && projVec.z <= 1) {
          const sx = (projVec.x * 0.5 + 0.5) * cw;
          const sy = (-projVec.y * 0.5 + 0.5) * ch;
          const nodeDistance = Math.max(1, camera.position.distanceTo(ent.group.position));
          const projectedRadius = ent.node.radius * ch / (2 * Math.tan((camera.fov * Math.PI) / 360) * nodeDistance);
          screenCoords.set(id, { sx, sy, rPx: Math.max(4, projectedRadius) });
        }

        // 节点高清投影标签
        const labelEl = labelEls.get(id) || (isLead && labelLayer ? createNodeLabel(ent.node) : null);
        if (labelEl) {
          const showLabel =
            !isPlanetOwner &&
            (isLead || (!leadId && (isActive || allowOverviewLabels)));

          if (!showLabel || isDim || !screenCoords.has(id)) {
            labelEl.style.opacity = '0';
          } else {
            projVec.copy(ent.group.position);
            projVec.y -= ent.node.radius + 1.85;
            projVec.project(camera);
            const lx = (projVec.x * 0.5 + 0.5) * cw;
            const ly = (-projVec.y * 0.5 + 0.5) * ch;
            labelEl.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0) translate(-50%, 0)`;
            labelEl.style.opacity = isLead || isCalled || isMatch ? '1' : '0.82';
            labelEl.classList.toggle('is-active', isLead || isCalled || isMatch);
          }
        }
      }

      // 根据节点投影更新分类名称的位置。
      const framePoint = leadId ? screenCoords.get(leadId) : null;
      if (framePoint) {
        const frameSize = Math.max(46, Math.min(92, framePoint.rPx * 2.65));
        selectionFrame.style.width = `${frameSize}px`;
        selectionFrame.style.height = `${frameSize}px`;
        selectionFrame.style.transform = `translate3d(${framePoint.sx.toFixed(1)}px, ${framePoint.sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
        selectionFrame.dataset.state = focusedIdRef.current || selectedIdRef.current === leadId ? "selected" : "hover";
        selectionFrame.style.opacity = "1";
      } else {
        selectionFrame.dataset.state = "idle";
        selectionFrame.style.opacity = "0";
      }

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
          if (screenCoords.has(nid)) visibleCount += 1;
        }

        if (visibleCount === 0) {
          vf.el.style.opacity = '0';
          continue;
        }

        let visibleCorners = 0;
        for (const corner of vf.cluster.corners) {
          projVec.set(corner.x, corner.y, corner.z).project(camera);
          if (projVec.z < -1 || projVec.z > 1) continue;
          const sx = (projVec.x * 0.5 + 0.5) * cw;
          const sy = (-projVec.y * 0.5 + 0.5) * ch;
          minX = Math.min(minX, sx);
          maxX = Math.max(maxX, sx);
          minY = Math.min(minY, sy);
          maxY = Math.max(maxY, sy);
          visibleCorners += 1;
        }

        if (visibleCorners === 0) {
          vf.el.style.opacity = '0';
          continue;
        }

        const padX = 5;
        const padTop = 5;
        const padBottom = 5;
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
        vf.el.style.opacity = leadId ? (hasLeadInside ? '1' : '0.55') : '0.96';
        vf.el.classList.toggle('is-active', hasLeadInside);
      }

      for (const branch of branchEntries) {
        branch.material.opacity = focId ? 0.08 : (darkMode ? 0.23 : 0.2);
        for (const strand of branch.strands) strand.material.opacity = focId ? 0.035 : (darkMode ? 0.105 : 0.09);
      }

      // Relationships stay quiet until interaction gives them a reason to surface.
      for (const ee of edgeEntries) {
        const isLeadEdge = Boolean(leadId && (ee.edge.source === leadId || ee.edge.target === leadId));
        const isDimEdge = Boolean(leadId && !isLeadEdge);
        const isActiveEdge = activePaths.has(ee.sourcePath) || activePaths.has(ee.targetPath);
        const showFlow = (isLeadEdge || isActiveEdge) && !reducedMotion;

        if (isLeadEdge || (isActiveEdge && !isDimEdge && !focId)) {
          ee.mat.color.setHex(palette.accentColor);
          ee.mat.opacity = isLeadEdge ? (focId ? 0.42 : palette.edgeActiveOpacity) : 0.42;
        } else {
          ee.mat.color.setHex(palette.edgeBase);
          ee.mat.opacity = focId ? 0.025 : isDimEdge ? palette.edgeDimOpacity : palette.edgeBaseOpacity;
        }
        for (const strand of ee.strands) {
          strand.material.color.setHex(isLeadEdge ? palette.accentColor : palette.edgeBase);
          strand.material.opacity = ee.mat.opacity * (isLeadEdge ? 0.5 : 0.42);
        }

        if (showFlow) {
          ee.pulseLine.visible = true;
          const headT = (elapsed * ee.speed + ee.offset) % 1;
          const position = ee.pulseGeometry.attributes.position;
          for (let index = 0; index < pulseSamples; index += 1) {
            const t = Math.max(0, Math.min(1, headT - (index / (pulseSamples - 1)) * 0.14));
            const point = ee.curve.getPoint(t);
            position.setXYZ(index, point.x, point.y, point.z);
          }
          position.needsUpdate = true;
          ee.pulseMaterial.opacity = Math.sin(headT * Math.PI) * (isLeadEdge ? 0.42 : 0.28);
        } else {
          ee.pulseLine.visible = false;
        }
      }

      renderer.render(scene, camera);
    };

    const onVisibilityChange = () => {
      if (disposed) return;
      if (document.visibilityState === 'hidden') {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (rendererReady && !rafId) {
        animate();
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisibilityChange);
    }

    Promise.resolve()
      .then(() => (typeof renderer.init === 'function' ? renderer.init() : undefined))
      .then(() => {
        if (disposed) return;
        rendererReady = true;
        container.dataset.renderer = renderer.backend?.isWebGPUBackend
          ? 'webgpu'
          : renderer.backend?.isWebGLBackend
            ? 'webgl'
            : renderer.isWebGPURenderer
              ? 'webgpu'
              : 'webgl';
        animate();
      })
      .catch(() => {
        if (disposed) return;
        container.dataset.renderer = 'failed';
        setWebglFailed(true);
        onWebglFallbackRef.current?.();
      });

    return () => {
      disposed = true;
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibilityChange);
      }
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      disposePlanet();
      selectionHandlerRef.current = null;
      focusNodeHandlerRef.current = null;
      if (graphControlsRef) graphControlsRef.current = null;
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      controls.dispose();

      scene.traverse((obj) => {
        if (obj.isInstancedMesh) obj.dispose();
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

  useEffect(() => {
    selectionHandlerRef.current?.(selectedNodeId);
  }, [selectedNodeId]);

  const zoomCamera = (factor) => {
    const cam = cameraRef.current;
    const ctr = controlsRef.current;
    if (!cam || !ctr) return;
    const offset = cam.position.clone().sub(ctr.target);
    const minD = focusedNode ? 38 : 18;
    const maxD = focusedNode ? 150 : 900;
    const nextLen = Math.max(minD, Math.min(maxD, offset.length() * factor));
    offset.setLength(nextLen);
    cam.position.copy(ctr.target).add(offset);
  };

  if (webglFailed) return null;

  return (
    <div className={`plm-space3d-wrap ${darkMode ? 'is-dark' : 'is-light'}`} data-visualization="world-shell">
      <div ref={mountRef} className="plm-space3d-canvas" data-visualization="world-canvas" />
      <div ref={viewfinderLayerRef} className="plm-3d-label-layer" aria-hidden="true" data-visualization="cluster-overlay" />
      <div ref={labelLayerRef} className="plm-3d-label-layer" aria-hidden="true" data-visualization="node-overlay" />

      <span className="plm-reg-mark is-tl" aria-hidden="true">+</span>
      <span className="plm-reg-mark is-tr" aria-hidden="true">+</span>
      <span className="plm-reg-mark is-bl" aria-hidden="true">+</span>
      <span className="plm-reg-mark is-br" aria-hidden="true">+</span>

      <div className="plm-arch-hud" aria-label="图谱状态">
        <span className="plm-arch-hud-dot" />
        <span className="plm-arch-hud-tag">{focusedNode ? 'NODE FOCUS' : 'MEMORY FIELD'}</span>
        <span className="plm-arch-hud-divider" aria-hidden="true" />
        <span>核心 {stats.core}</span>
        <span>技能 {stats.skill}</span>
        <span>外部 {stats.external}</span>
        <span>关联 {stats.edges}</span>
        <span>事实 {factsCount}</span>
        {activityPaths.length > 0 && <span className="plm-arch-hud-activity">活动 {activityPaths.length}</span>}
      </div>

      <div ref={angleReadoutRef} className="plm-angle-hud" aria-hidden="true">
        AZ 000° / EL 19°
      </div>

      {/* 悬停浮卡 */}
      {hoveredNode && !focusedNode && (
        <div className="plm-tooltip" data-visualization="hover-readout">
          <div style={{ fontWeight: 600, fontFamily: 'var(--plm-mono)', fontSize: 12 }}>{hoveredNode.label || hoveredNode.path || '记忆区域'}</div>
          {hoveredNode.description && (
            <div style={{ color: 'var(--memory-scene-fg-muted)', marginTop: 3 }}>{hoveredNode.description}</div>
          )}
          <div style={{ color: 'var(--memory-scene-fg-dim)', marginTop: 5, fontSize: 11, fontVariantNumeric: 'tabular-nums' }}>
            {hoveredNode.kind === 'aggregate'
              ? `${Number(hoveredNode.aggregateCount || 0).toLocaleString()} 条记忆 · ${Number(hoveredNode.aggregateChars || 0).toLocaleString()} 字`
              : `${hoveredNode.tier === 'core' ? '核心记忆' : hoveredNode.tier === 'skill' ? '技能模块' : '外部记忆'} · ${hoveredNode.bodyChars ?? hoveredNode.chars} 字`}
            {hoveredNode.limit ? ` / ${hoveredNode.limit} (${Math.round((hoveredNode.limitUsageRatio || 0) * 100)}%)` : ''}
          </div>
          <div style={{ color: 'var(--memory-scene-fg-muted)', marginTop: 4, fontSize: 10.5 }}>
            {hoveredNode.kind === 'aggregate' ? '点击展开此区域' : '点击选中并查看节点详情'}
          </div>
        </div>
      )}

      {!focusedNode && (
        <div className="plm-legend-glass" aria-label="图谱图例">
          <div className="plm-legend-col">
            <span className="plm-legend-head">节点</span>
            <span className="plm-legend-item"><i className="plm-legend-swatch is-core" />核心</span>
            <span className="plm-legend-item"><i className="plm-legend-swatch is-skill" />技能</span>
            <span className="plm-legend-item"><i className="plm-legend-swatch is-external" />外部</span>
            <span className="plm-legend-item"><i className="plm-legend-swatch is-aggregate" />聚合</span>
          </div>
          <div className="plm-legend-col">
            <span className="plm-legend-head">关系</span>
            <span className="plm-legend-item"><i className="plm-legend-line" />关联</span>
            <span className="plm-legend-item"><i className="plm-legend-line is-index" />索引</span>
            <span className="plm-legend-item"><i className="plm-legend-reticle" />分组框</span>
          </div>
        </div>
      )}

      <div className="plm-zoom-stack" role="toolbar" aria-label="空间视图控制">
        <button type="button" className="plm-zoom-btn is-mode" onClick={() => onSwitchTo2DRef.current?.()} title="切换为二维蓝图">2D</button>
        {!focusedNode && (
          <button
            type="button"
            className={`plm-zoom-btn ${autoRotate ? 'is-active' : ''}`}
            aria-pressed={autoRotate}
            onClick={() => onToggleAutoRotateRef.current?.()}
            title={autoRotate ? '暂停缓慢旋转' : '开启缓慢旋转'}
          >↻</button>
        )}
        <button type="button" className="plm-zoom-btn" onClick={() => zoomCamera(0.82)} aria-label="放大" title="放大">+</button>
        <button type="button" className="plm-zoom-btn" onClick={() => zoomCamera(1.22)} aria-label="缩小" title="缩小">−</button>
        <button type="button" className="plm-zoom-btn" onClick={() => resetCamRef.current?.()} aria-label="重置视角" title="重置视角">⌖</button>
      </div>

      {/* 特写态底部规格栏 */}
      {focusedNode ? (
        <div className="plm-planet-bar" data-visualization="focus-readout">
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontFamily: 'var(--plm-mono)', fontSize: 12.5, fontWeight: 600 }}>
                {focusedNode.path}
              </span>
              {loadingPlanet && (
                <span style={{ fontSize: 11, color: 'var(--memory-scene-fg-dim)' }}>载入全文…</span>
              )}
            </div>
            <div style={{ fontSize: 11.2, color: 'var(--memory-scene-fg-dim)', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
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
      ) : null}

    </div>
  );
}
