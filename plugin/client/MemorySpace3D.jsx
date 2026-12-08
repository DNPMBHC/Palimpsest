import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const GROUP_SECTOR = {
  MEMORY: { r: 0, az: 0, elev: 0.15 },
  PERSONA: { r: 21, az: -0.65, elev: 0.42 },
  HUMAN: { r: 21, az: 2.35, elev: -0.25 },
  CORE: { r: 21, az: 1.05, elev: 0.28 },
  SYSTEM: { r: 24, az: -2.1, elev: 0.12 },
  PROJECTS: { r: 48, az: -2.25, elev: 0.24 },
  REFERENCE: { r: 52, az: 0.45, elev: -0.18 },
  SKILLS: { r: 56, az: -0.85, elev: -0.35 },
  ASSETS: { r: 60, az: 1.85, elev: 0.35 },
  ARCHIVE: { r: 80, az: 2.45, elev: 0.14 },
};

function hashStr(str = '') {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function starRadius(chars = 0, tier = 'external') {
  const c = Math.max(0, Number(chars) || 0);
  const base = tier === 'core' ? 1.15 : 1.0;
  if (c >= 10000) return 3.2 * base;
  if (c >= 5000) return 2.55 * base;
  if (c >= 2000) return 2.05 * base;
  return 1.65 * base;
}

function isDarkThemeNow() {
  if (typeof document === 'undefined') return false;
  return (
    document.body?.hasAttribute('data-ds-dark-theme') ||
    document.documentElement?.getAttribute('data-theme') === 'dark'
  );
}

/**
 * 程序化生成柔和星辰光晕贴图（替代重型 UnrealBloomPass，零后处理功耗，60fps）
 */
function createGlowTexture(innerHex, midHex, isDark) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  if (isDark) {
    g.addColorStop(0, innerHex);
    g.addColorStop(0.28, midHex);
    g.addColorStop(0.65, 'rgba(255,255,255,0.03)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
  } else {
    g.addColorStop(0, innerHex);
    g.addColorStop(0.32, midHex);
    g.addColorStop(0.68, 'rgba(37,99,235,0.04)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * 确定性 3D 同心星系布局：
 * - 内核（R=0~22）：MEMORY.md 居于星系中枢，persona.md / human.md 环绕内轨
 * - 中层星域（R=44~62）：PROJECTS / REFERENCE / SKILLS 分布在不同三维方位扇区
 * - 外环深空（R=76~94）：ARCHIVE 历史归档星辰
 */
function buildStarfieldLayout(nodes = [], fileMetaMap = new Map()) {
  const groups = new Map();
  for (const n of nodes) {
    const g = n.group || 'OTHER';
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(n);
  }

  const out = [];
  const byId = new Map();
  let extraGroupIdx = 0;

  for (const [gName, list] of groups.entries()) {
    const sector =
      GROUP_SECTOR[gName] || {
        r: 58 + (extraGroupIdx % 2) * 14,
        az: extraGroupIdx++ * 1.37 + 0.6,
        elev: ((extraGroupIdx % 3) - 1) * 0.24,
      };
    const count = list.length;

    list.forEach((n, idx) => {
      const fm = fileMetaMap.get(n.path);
      const rSize = starRadius(n.chars, n.tier);
      let x = 0;
      let y = 0;
      let z = 0;

      if (gName === 'MEMORY' && count === 1) {
        x = 0;
        y = 3.5;
        z = 0;
      } else if (count === 1) {
        x = Math.cos(sector.az) * Math.cos(sector.elev) * sector.r;
        y = Math.sin(sector.elev) * sector.r;
        z = Math.sin(sector.az) * Math.cos(sector.elev) * sector.r;
      } else {
        // 组内按黄金角三维斐波那契微团散开，避免重叠并形成星团层次
        const goldenAngle = 2.39996323;
        const spreadR = Math.min(22, 6.5 + Math.sqrt(count) * 4.4);
        const hSeed = hashStr(n.path);
        const localR = spreadR * (0.35 + 0.65 * Math.sqrt((idx + 0.5) / count));
        const theta = idx * goldenAngle + hSeed * 0.7;
        const phi = ((idx / Math.max(1, count - 1)) - 0.5) * 1.15;

        const cx = Math.cos(sector.az) * Math.cos(sector.elev) * sector.r;
        const cy = Math.sin(sector.elev) * sector.r;
        const cz = Math.sin(sector.az) * Math.cos(sector.elev) * sector.r;

        x = cx + Math.cos(theta) * Math.cos(phi) * localR;
        y = cy + Math.sin(phi) * localR * 0.85;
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
      byId.set(item.id, item);
    });
  }

  return { nodes: out, byId };
}

function getThemePalette(dark) {
  if (dark) {
    return {
      isDark: true,
      orbitColor: 0x3b4354,
      orbitOpacity: 0.24,
      axisColor: 0x2d3444,
      dustColor: 0xcbd5e1,
      dustOpacity: 0.34,
      coreColor: 0x4f8bff,
      coreEmissive: 0x1d4ed8,
      extColor: 0xe6eaf2,
      extEmissive: 0x475569,
      skillColor: 0xf5a623,
      skillEmissive: 0x92400e,
      edgeColor: 0x64748b,
      edgeOpacity: 0.22,
      edgeActiveColor: 0x93c5fd,
      edgeActiveOpacity: 0.88,
      pulseColor: 0xdbeafe,
      recallRingColor: 0x60a5fa,
      glowCoreInner: 'rgba(147, 197, 253, 0.9)',
      glowCoreMid: 'rgba(59, 130, 246, 0.34)',
      glowExtInner: 'rgba(255, 255, 255, 0.78)',
      glowExtMid: 'rgba(203, 213, 225, 0.22)',
      glowSkillInner: 'rgba(253, 230, 138, 0.86)',
      glowSkillMid: 'rgba(245, 158, 11, 0.28)',
      glowPulseInner: 'rgba(255, 255, 255, 1)',
      glowPulseMid: 'rgba(96, 165, 250, 0.65)',
      capTrack: 0x334155,
      capOk: 0x60a5fa,
      capWarn: 0xf59e0b,
      capOver: 0xf87171,
    };
  }
  return {
    isDark: false,
    orbitColor: 0x94a3b8,
    orbitOpacity: 0.26,
    axisColor: 0xcbd5e1,
    dustColor: 0x64748b,
    dustOpacity: 0.22,
    coreColor: 0x2563eb,
    coreEmissive: 0x1e40af,
    extColor: 0x2e3646,
    extEmissive: 0x111827,
    skillColor: 0xd97706,
    skillEmissive: 0x92400e,
    edgeColor: 0x94a3b8,
    edgeOpacity: 0.34,
    edgeActiveColor: 0x2563eb,
    edgeActiveOpacity: 0.88,
    pulseColor: 0x2563eb,
    recallRingColor: 0x2563eb,
    glowCoreInner: 'rgba(37, 99, 235, 0.45)',
    glowCoreMid: 'rgba(37, 99, 235, 0.14)',
    glowExtInner: 'rgba(30, 41, 59, 0.26)',
    glowExtMid: 'rgba(100, 116, 139, 0.08)',
    glowSkillInner: 'rgba(217, 119, 6, 0.38)',
    glowSkillMid: 'rgba(217, 119, 6, 0.12)',
    glowPulseInner: 'rgba(37, 99, 235, 0.95)',
    glowPulseMid: 'rgba(96, 165, 250, 0.45)',
    capTrack: 0xcbd5e1,
    capOk: 0x2563eb,
    capWarn: 0xd97706,
    capOver: 0xdc2626,
  };
}

export default function MemorySpace3D({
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
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const resetCamRef = useRef(null);
  const hoveredIdRef = useRef(null);
  const activeSetRef = useRef(new Set());
  const recallSetRef = useRef(new Set());

  const [darkMode, setDarkMode] = useState(() => isDarkThemeNow());
  const [autoRotate, setAutoRotate] = useState(true);
  const autoRotateRef = useRef(true);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  // 监听 DeepSeek Harness 深浅色主题切换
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

  const fileMetaMap = useMemo(() => {
    const m = new Map();
    for (const f of files) m.set(f.path, f);
    return m;
  }, [files]);

  const layout = useMemo(
    () => buildStarfieldLayout(graph?.nodes || [], fileMetaMap),
    [graph, fileMetaMap]
  );
  const edges = graph?.edges || [];

  // 合并「最近实时对话调用」与「右侧时间线选中提交」的活跃星辰集合
  useEffect(() => {
    recallSetRef.current = new Set(activityPaths || []);
    activeSetRef.current = new Set([...(activityPaths || []), ...(highlightedPaths || [])]);
  }, [activityPaths, highlightedPaths]);

  const stats = useMemo(() => {
    const core = layout.nodes.filter((n) => n.tier === 'core').length;
    const ext = layout.nodes.length - core;
    const activeCount = layout.nodes.filter(
      (n) => (activityPaths || []).includes(n.path) || (highlightedPaths || []).includes(n.path)
    ).length;
    return { core, ext, edges: edges.length, activeCount };
  }, [layout.nodes, edges.length, activityPaths, highlightedPaths]);

  // 构建与驱动 Three.js 3D 记忆星辰场景
  useEffect(() => {
    const container = mountRef.current;
    if (!container || typeof window === 'undefined') return undefined;

    const reducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
    const palette = getThemePalette(darkMode);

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
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.5, 900);
    const defaultCamPos = new THREE.Vector3(0, 42, layout.nodes.length <= 5 ? 88 : 138);
    camera.position.copy(defaultCamPos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.85;
    controls.panSpeed = 0.6;
    controls.minDistance = 26;
    controls.maxDistance = 280;
    controls.autoRotate = !reducedMotion && autoRotateRef.current;
    controls.autoRotateSpeed = 0.32;
    controls.target.set(0, 2, 0);
    controlsRef.current = controls;

    // 相机平滑复位目标
    let cameraLerpTarget = null;
    resetCamRef.current = () => {
      cameraLerpTarget = {
        pos: defaultCamPos.clone(),
        target: new THREE.Vector3(0, 2, 0),
      };
    };

    // 柔和精密打光（黑白灰质感的关键）
    const ambient = new THREE.AmbientLight(0xffffff, darkMode ? 0.68 : 0.85);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xffffff, darkMode ? 1.15 : 0.9);
    keyLight.position.set(70, 120, 90);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x93c5fd, darkMode ? 0.55 : 0.3);
    rimLight.position.set(-80, -40, -90);
    scene.add(rimLight);

    // 1. 三圈极细同心参考星轨（瑞士精密天文台秩序）
    const orbitGroup = new THREE.Group();
    const orbitRadii = [21, 52, 82];
    const orbitMat = new THREE.LineBasicMaterial({
      color: palette.orbitColor,
      transparent: true,
      opacity: palette.orbitOpacity,
    });
    for (const r of orbitRadii) {
      const pts = [];
      const segs = 96;
      for (let i = 0; i < segs; i += 1) {
        const a = (i / segs) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      orbitGroup.add(new THREE.LineLoop(geo, orbitMat));
    }
    // 极细赤道十字参考轴
    const axisMat = new THREE.LineBasicMaterial({
      color: palette.axisColor,
      transparent: true,
      opacity: palette.orbitOpacity * 0.75,
    });
    const axisPts = [
      new THREE.Vector3(-90, 0, 0), new THREE.Vector3(90, 0, 0),
      new THREE.Vector3(0, 0, -90), new THREE.Vector3(0, 0, 90),
      new THREE.Vector3(0, -34, 0), new THREE.Vector3(0, 42, 0),
    ];
    orbitGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(axisPts), axisMat));
    scene.add(orbitGroup);

    // 2. 空间微尘星点场（260 颗克制黑白灰微尘，营造 3D 纵深）
    const dustCount = 260;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i += 1) {
      const u = hashStr(`du-${i}`);
      const v = hashStr(`dv-${i}`);
      const w = hashStr(`dw-${i}`);
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const rad = 55 + w * 135;
      dustPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      dustPos[i * 3 + 1] = rad * Math.cos(phi) * 0.68;
      dustPos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: palette.dustColor,
      size: 1.05,
      transparent: true,
      opacity: palette.dustOpacity,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // 3. 共享球体几何与程序化柔光贴图
    const sphereGeo = new THREE.SphereGeometry(1, 24, 24);
    const glowTexCore = createGlowTexture(palette.glowCoreInner, palette.glowCoreMid, darkMode);
    const glowTexExt = createGlowTexture(palette.glowExtInner, palette.glowExtMid, darkMode);
    const glowTexSkill = createGlowTexture(palette.glowSkillInner, palette.glowSkillMid, darkMode);
    const glowTexPulse = createGlowTexture(palette.glowPulseInner, palette.glowPulseMid, darkMode);
    const glowBlending = darkMode ? THREE.AdditiveBlending : THREE.NormalBlending;

    // 4. 创建记忆星辰节点 + 核心 3D 容量弧环 + 活跃涟漪环
    const nodeMeshes = [];
    const nodeEntries = new Map();
    const rippleRingGeo = new THREE.RingGeometry(1.18, 1.32, 36);

    for (const n of layout.nodes) {
      const group = new THREE.Group();
      group.position.set(n.x, n.y, n.z);

      const isCore = n.tier === 'core';
      const isSkill = n.tier === 'skill';
      const mat = new THREE.MeshStandardMaterial({
        color: isCore ? palette.coreColor : isSkill ? palette.skillColor : palette.extColor,
        emissive: isCore ? palette.coreEmissive : isSkill ? palette.skillEmissive : palette.extEmissive,
        emissiveIntensity: isCore ? 0.55 : 0.22,
        roughness: 0.28,
        metalness: 0.12,
        transparent: true,
        opacity: 1,
      });

      const mesh = new THREE.Mesh(sphereGeo, mat);
      mesh.scale.setScalar(n.radius);
      mesh.userData = { nodeId: n.id, node: n };
      group.add(mesh);
      nodeMeshes.push(mesh);

      // 星辰柔光晕 Sprite
      const spriteMat = new THREE.SpriteMaterial({
        map: isCore ? glowTexCore : isSkill ? glowTexSkill : glowTexExt,
        transparent: true,
        opacity: isCore ? 0.85 : 0.52,
        blending: glowBlending,
        depthWrite: false,
      });
      const glowSprite = new THREE.Sprite(spriteMat);
      const baseGlowScale = n.radius * (isCore ? 5.0 : 3.8);
      glowSprite.scale.setScalar(baseGlowScale);
      group.add(glowSprite);

      // 核心常驻记忆：3D 真实容量轨道弧环（Capacity Gauge Torus）
      let capGroup = null;
      if (n.limit && n.limit > 0) {
        capGroup = new THREE.Group();
        const capR = n.radius + 1.35;
        const ratio = Math.max(0.05, Math.min(1, n.limitUsageRatio || 0));
        const trackGeo = new THREE.TorusGeometry(capR, 0.11, 8, 48);
        const trackMat = new THREE.MeshBasicMaterial({
          color: palette.capTrack,
          transparent: true,
          opacity: 0.42,
        });
        capGroup.add(new THREE.Mesh(trackGeo, trackMat));

        const arcGeo = new THREE.TorusGeometry(capR, 0.18, 10, 48, Math.PI * 2 * ratio);
        const arcColor = n.overLimit
          ? palette.capOver
          : ratio >= 0.85
            ? palette.capWarn
            : palette.capOk;
        const arcMat = new THREE.MeshBasicMaterial({
          color: arcColor,
          transparent: true,
          opacity: 0.92,
        });
        capGroup.add(new THREE.Mesh(arcGeo, arcMat));
        capGroup.rotation.x = Math.PI * 0.36;
        group.add(capGroup);
      }

      // 实时调用 / 演化联动时的 3D 涟漪波纹环（默认隐藏，激活时克制扩散）
      const rippleMat = new THREE.MeshBasicMaterial({
        color: palette.recallRingColor,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const rippleMesh = new THREE.Mesh(rippleRingGeo, rippleMat);
      rippleMesh.visible = false;
      group.add(rippleMesh);

      scene.add(group);
      nodeEntries.set(n.id, {
        node: n,
        group,
        mesh,
        mat,
        glowSprite,
        spriteMat,
        baseGlowScale,
        capGroup,
        rippleMesh,
        rippleMat,
        baseY: n.y,
        phase: hashStr(n.path) * Math.PI * 2,
      });
    }

    // 5. 创建 3D 贝塞尔星链 + 克制信号光粒（沿活跃弧线流淌）
    const edgeEntries = [];
    const connectedMap = new Map();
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
      // 空间自然拱起，让星链在 3D 视角中优雅舒展
      mid.y += Math.min(18, dist * 0.16);
      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
      const pts = curve.getPoints(32);
      const geo = new THREE.BufferGeometry().setFromPoints(pts);

      const isIndex = e.kind === 'index';
      const mat = isIndex
        ? new THREE.LineDashedMaterial({
            color: palette.edgeColor,
            transparent: true,
            opacity: palette.edgeOpacity * 0.85,
            dashSize: 1.8,
            gapSize: 1.4,
          })
        : new THREE.LineBasicMaterial({
            color: palette.edgeColor,
            transparent: true,
            opacity: palette.edgeOpacity,
          });
      const line = new THREE.Line(geo, mat);
      if (isIndex) line.computeLineDistances();
      scene.add(line);

      // 每条边配一颗复用的克制信号光粒（平时隐藏，悬停或调用命中时沿弧线平滑流动）
      const pulseMat = new THREE.SpriteMaterial({
        map: glowTexPulse,
        color: palette.pulseColor,
        transparent: true,
        opacity: 0,
        blending: glowBlending,
        depthWrite: false,
      });
      const pulseSprite = new THREE.Sprite(pulseMat);
      pulseSprite.scale.setScalar(2.6);
      pulseSprite.visible = false;
      scene.add(pulseSprite);

      edgeEntries.push({
        edge: e,
        sourcePath: s.path,
        targetPath: t.path,
        curve,
        line,
        mat,
        pulseSprite,
        pulseMat,
        speed: 0.28 + hashStr(`${e.source}-${e.target}`) * 0.14,
        offset: hashStr(`${e.target}-${e.source}`),
      });
    }

    // 6. 构建零 re-render 高清 DOM 投影标签池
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

    // 7. Raycaster 精确拾取（区分拖拽旋转 vs 点击聚焦/打开）
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-99, -99);
    let downPt = null;
    let isDragging = false;
    let lastClickId = '';
    let lastClickAt = 0;

    const updatePointer = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
    };

    const onPointerDown = (e) => {
      downPt = { x: e.clientX, y: e.clientY };
      isDragging = true;
      cameraLerpTarget = null;
      controls.autoRotate = false;
    };

    const onPointerMove = (e) => {
      updatePointer(e);
      if (isDragging) return;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(nodeMeshes, false);
      const hitNode = hits[0]?.object?.userData?.node || null;
      const nextId = hitNode ? hitNode.id : null;
      if (nextId !== hoveredIdRef.current) {
        hoveredIdRef.current = nextId;
        setHoveredNode(hitNode);
        renderer.domElement.style.cursor = hitNode ? 'pointer' : 'grab';
        controls.autoRotate = !reducedMotion && autoRotateRef.current && !hitNode;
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
        const hits = raycaster.intersectObjects(nodeMeshes, false);
        const hitNode = hits[0]?.object?.userData?.node || null;
        if (hitNode) {
          const now = Date.now();
          if (lastClickId === hitNode.id && now - lastClickAt < 420) {
            // 双击直接打开记忆原文
            if (hitNode.isMarkdown) onOpenFile?.(hitNode.path);
            lastClickId = '';
          } else {
            // 单击平滑聚焦到该记忆星辰，若为核心/外部也可顺手点提示打开
            lastClickId = hitNode.id;
            lastClickAt = now;
            const targetVec = new THREE.Vector3(hitNode.x, hitNode.y, hitNode.z);
            const dir = camera.position.clone().sub(controls.target).normalize();
            const focusDist = Math.max(36, Math.min(68, camera.position.distanceTo(controls.target) * 0.72));
            cameraLerpTarget = {
              target: targetVec,
              pos: targetVec.clone().addScaledVector(dir, focusDist),
            };
          }
        }
      }
      if (!hoveredIdRef.current) {
        controls.autoRotate = !reducedMotion && autoRotateRef.current;
      }
    };

    const onPointerLeave = () => {
      isDragging = false;
      hoveredIdRef.current = null;
      setHoveredNode(null);
      controls.autoRotate = !reducedMotion && autoRotateRef.current;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    // 8. 自适应容器尺寸
    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(200, container.clientWidth);
      const h = Math.max(200, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // 9. 主渲染循环（克制微呼吸 + 调用/悬停信号光粒 + 涟漪扩散 + 投影浮标更新）
    const projVec = new THREE.Vector3();
    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // 相机平滑聚焦插值
      if (cameraLerpTarget) {
        camera.position.lerp(cameraLerpTarget.pos, 0.08);
        controls.target.lerp(cameraLerpTarget.target, 0.08);
        if (
          camera.position.distanceTo(cameraLerpTarget.pos) < 0.35 &&
          controls.target.distanceTo(cameraLerpTarget.target) < 0.35
        ) {
          cameraLerpTarget = null;
        }
      }

      controls.update();

      // 背景微尘极慢漂移
      if (!reducedMotion) {
        dustPoints.rotation.y = elapsed * 0.012;
      }

      const hovId = hoveredIdRef.current;
      const hovNeighbors = hovId ? connectedMap.get(hovId) : null;
      const activePaths = activeSetRef.current;
      const recallPaths = recallSetRef.current;
      const totalNodes = layout.nodes.length;
      const cw = renderer.domElement.clientWidth;
      const ch = renderer.domElement.clientHeight;

      // 更新每个星辰状态与投影标签
      for (const [id, ent] of nodeEntries.entries()) {
        const isHov = hovId === id;
        const isNeighbor = Boolean(hovNeighbors && hovNeighbors.has(id));
        const isDim = Boolean(hovId && !isHov && !isNeighbor);
        const isCalled = recallPaths.has(ent.node.path);
        const isActive = activePaths.has(ent.node.path);

        // 克制星辰微浮呼吸
        if (!reducedMotion) {
          const amp = ent.node.tier === 'core' ? 0.55 : 0.24;
          ent.group.position.y = ent.baseY + Math.sin(elapsed * 1.15 + ent.phase) * amp;
        }
        if (ent.capGroup && !reducedMotion) {
          ent.capGroup.rotation.z = elapsed * 0.16;
        }

        const targetOpacity = isDim ? 0.16 : 1;
        ent.mat.opacity += (targetOpacity - ent.mat.opacity) * 0.14;
        ent.mat.emissiveIntensity = isHov || isCalled ? 0.95 : isActive ? 0.65 : ent.node.tier === 'core' ? 0.5 : 0.2;

        const glowMult = isHov ? 1.55 : isCalled ? 1.4 : isActive ? 1.25 : 1;
        const targetGlowScale = ent.baseGlowScale * glowMult;
        const curS = ent.glowSprite.scale.x;
        ent.glowSprite.scale.setScalar(curS + (targetGlowScale - curS) * 0.14);
        ent.spriteMat.opacity = isDim
          ? 0.06
          : isHov || isCalled
            ? 0.95
            : ent.node.tier === 'core'
              ? 0.82
              : 0.48;

        // 实时调用 / 演化联动涟漪环（面向相机平滑扩散）
        if ((isActive || isHov) && !reducedMotion) {
          ent.rippleMesh.visible = true;
          ent.rippleMesh.quaternion.copy(camera.quaternion);
          const wave = (elapsed * (isCalled ? 0.65 : 0.45) + ent.phase * 0.15) % 1;
          const sc = ent.node.radius * (1.05 + wave * 1.65);
          ent.rippleMesh.scale.setScalar(sc);
          ent.rippleMat.opacity = (1 - wave) * (isCalled ? 0.68 : 0.42);
        } else {
          ent.rippleMesh.visible = false;
        }

        // 投影更新高清 DOM 浮标（按景深和优先级克制显隐，绝不杂乱重叠）
        const labelEl = labelEls.get(id);
        if (labelEl) {
          const shouldShow =
            isHov ||
            isNeighbor ||
            isActive ||
            ent.node.tier === 'core' ||
            totalNodes <= 16;

          if (!shouldShow || isDim) {
            labelEl.style.opacity = '0';
          } else {
            projVec.copy(ent.group.position);
            projVec.y -= ent.node.radius + 2.1;
            projVec.project(camera);
            if (projVec.z > 1 || projVec.z < -1) {
              labelEl.style.opacity = '0';
            } else {
              const sx = (projVec.x * 0.5 + 0.5) * cw;
              const sy = (-projVec.y * 0.5 + 0.5) * ch;
              const depthFade = Math.max(0.32, Math.min(1, 1.35 - projVec.z * 0.45));
              labelEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, 0)`;
              labelEl.style.opacity = (isHov || isActive ? 1 : depthFade * 0.82).toFixed(2);
              labelEl.classList.toggle('is-active', isHov || isActive);
            }
          }
        }
      }

      // 更新 3D 贝塞尔星链与克制信号光粒流
      for (const ee of edgeEntries) {
        const isHovEdge = Boolean(hovId && (ee.edge.source === hovId || ee.edge.target === hovId));
        const isDimEdge = Boolean(hovId && !isHovEdge);
        const isActiveEdge =
          activePaths.has(ee.sourcePath) || activePaths.has(ee.targetPath);
        const showPulse = (isHovEdge || isActiveEdge) && !reducedMotion;

        if (isHovEdge) {
          ee.mat.color.setHex(palette.edgeActiveColor);
          ee.mat.opacity = palette.edgeActiveOpacity;
        } else if (isActiveEdge && !isDimEdge) {
          ee.mat.color.setHex(palette.edgeActiveColor);
          ee.mat.opacity = palette.edgeActiveOpacity * 0.62;
        } else {
          ee.mat.color.setHex(palette.edgeColor);
          ee.mat.opacity = isDimEdge ? 0.05 : palette.edgeOpacity;
        }

        if (showPulse) {
          ee.pulseSprite.visible = true;
          const t = (elapsed * ee.speed + ee.offset) % 1;
          ee.curve.getPoint(t, ee.pulseSprite.position);
          // 头尾柔和淡入淡出，保持克制优雅
          const fade = Math.sin(t * Math.PI);
          ee.pulseMat.opacity = fade * (isHovEdge ? 0.95 : 0.7);
          ee.pulseSprite.scale.setScalar(isHovEdge ? 3.2 : 2.3);
        } else {
          ee.pulseSprite.visible = false;
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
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
      glowTexCore.dispose();
      glowTexExt.dispose();
      glowTexSkill.dispose();
      glowTexPulse.dispose();
      renderer.dispose();
    };
  }, [layout, edges, darkMode, onOpenFile, onSwitchTo2D]);

  const zoomCamera = (factor) => {
    const cam = cameraRef.current;
    const ctr = controlsRef.current;
    if (!cam || !ctr) return;
    const offset = cam.position.clone().sub(ctr.target);
    const nextLen = Math.max(26, Math.min(280, offset.length() * factor));
    offset.setLength(nextLen);
    cam.position.copy(ctr.target).add(offset);
  };

  if (webglFailed) return null;

  const activityLabel =
    activityKind === 'recall'
      ? '对话刚调用'
      : activityKind === 'search'
        ? '刚检索命中'
        : activityKind === 'write'
          ? '刚沉淀写入'
          : activityKind === 'read'
            ? '刚读取记忆'
            : '';

  return (
    <div className={`plm-space3d-wrap ${darkMode ? 'is-dark' : 'is-light'}`}>
      <div ref={mountRef} className="plm-space3d-canvas" />
      <div ref={labelLayerRef} className="plm-3d-label-layer" aria-hidden="true" />

      {/* 左上角极简架构状态条（实时反映底层星辰与调用状态） */}
      <div className="plm-arch-hud">
        <span className="plm-arch-hud-dot" />
        <span className="plm-arch-hud-tag">3D 星辰空间</span>
        <span>·</span>
        <span>核心 {stats.core}</span>
        <span>外部 {stats.ext}</span>
        <span>星链 {stats.edges}</span>
        <span>事实 {factsCount}</span>
        {activityPaths.length > 0 && activityLabel && (
          <>
            <span>·</span>
            <span style={{ color: 'var(--plm-primary)' }}>{activityLabel} {activityPaths.length}</span>
          </>
        )}
      </div>

      {/* 悬停节点详情浮卡 */}
      {hoveredNode && (
        <div className="plm-tooltip">
          <div style={{ fontWeight: 600, fontFamily: 'var(--plm-mono)', fontSize: 12 }}>{hoveredNode.path}</div>
          {hoveredNode.description && (
            <div style={{ color: 'var(--plm-fg-2)', marginTop: 3 }}>{hoveredNode.description}</div>
          )}
          <div style={{ color: 'var(--plm-fg-3)', marginTop: 5, fontSize: 11, fontVariantNumeric: 'tabular-nums' }}>
            {hoveredNode.tier === 'core' ? '核心内核星辰' : hoveredNode.tier === 'skill' ? '技能模块' : '外部知识星辰'}
            {' · '}
            {hoveredNode.bodyChars ?? hoveredNode.chars} 字
            {hoveredNode.limit ? ` / ${hoveredNode.limit} (${Math.round((hoveredNode.limitUsageRatio || 0) * 100)}%)` : ''}
          </div>
          <div style={{ color: 'var(--plm-fg-3)', marginTop: 4, fontSize: 10.5 }}>
            单击聚焦 · 双击打开全文
          </div>
        </div>
      )}

      {/* 左下角三列图形化毛玻璃图例 */}
      <div className="plm-legend-glass">
        <div className="plm-legend-col">
          <span className="plm-legend-head">星辰</span>
          <span className="plm-legend-item">
            <svg width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="4.2" fill="var(--plm-primary)" /><circle cx="7" cy="7" r="6.2" fill="none" stroke="var(--plm-primary)" strokeWidth="1" opacity="0.55" /></svg>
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
          <span className="plm-legend-head">篇幅</span>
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
          <span className="plm-legend-head">星链</span>
          <span className="plm-legend-item">
            <svg width="18" height="10" viewBox="0 0 18 10"><path d="M1 7 Q9 1 17 7" fill="none" stroke="var(--plm-fg-2)" strokeWidth="1.2" /></svg>
            引用
          </span>
          <span className="plm-legend-item">
            <svg width="18" height="10" viewBox="0 0 18 10"><line x1="1" y1="5" x2="17" y2="5" stroke="var(--plm-fg-3)" strokeWidth="1.2" strokeDasharray="3 2.5" /></svg>
            索引
          </span>
          <span className="plm-legend-item">
            <svg width="18" height="10" viewBox="0 0 18 10"><circle cx="9" cy="5" r="2.2" fill="var(--plm-primary)" /><circle cx="9" cy="5" r="4.4" fill="none" stroke="var(--plm-primary)" strokeWidth="0.9" opacity="0.55" /></svg>
            调用
          </span>
        </div>
      </div>

      {/* 右下角毛玻璃 3D/2D 切换与镜头控制胶囊 */}
      <div className="plm-zoom-stack">
        <button
          type="button"
          className="plm-zoom-btn is-mode"
          onClick={() => onSwitchTo2D?.()}
          title="切换为 2D 平面蓝图视图"
        >
          3D
        </button>
        <button
          type="button"
          className="plm-zoom-btn"
          style={{ fontSize: 11.5, color: autoRotate ? 'var(--plm-primary)' : 'var(--plm-fg-3)' }}
          onClick={() => setAutoRotate((v) => !v)}
          title={autoRotate ? '暂停缓慢自转' : '开启缓慢自转'}
        >
          {autoRotate ? '⏸' : '▶'}
        </button>
        <button type="button" className="plm-zoom-btn" onClick={() => zoomCamera(0.82)} title="拉近">+</button>
        <button type="button" className="plm-zoom-btn" onClick={() => zoomCamera(1.22)} title="拉远">−</button>
        <button type="button" className="plm-zoom-btn" onClick={() => resetCamRef.current?.()} title="重置镜头">⌖</button>
      </div>
    </div>
  );
}
