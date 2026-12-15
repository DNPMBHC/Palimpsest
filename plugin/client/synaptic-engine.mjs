/**
 * Palimpsest · 原生 WebGL2「液态玻璃色散脉冲」光学渲染引擎（自动降级 Canvas 2D）
 *
 * 物理视觉机制：
 * 1. 严格沿图谱真实直线连接线（p0 -> p1）传输，不破坏图谱极简几何秩序。
 * 2. 极速传导（140~200ms）瞬间点亮纤细暖白核心 -> 随后进入 850~1250ms 悠长余晖消散期。
 * 3. 余晖期间，光线向连接线两侧发生非对称三棱镜色散（一侧暖金/琥珀/珊瑚，另一侧钴蓝/冰青，零 AI 紫），
 *    并受连续流体折射场驱动产生细腻的液态玻璃（Liquid Glass）扭曲与微弱焦散呼吸感。
 * 4. 单 Pass 支持最多 8 条并行脉冲与余晖叠加；无活跃脉冲时自动停止 rAF，0% 空闲 GPU 占用。
 */

const MAX_PULSES = 8;

const VERTEX_SHADER = `#version 300 es
precision highp float;
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform vec2 u_res;
uniform float u_time;
uniform float u_dark;
uniform int u_count;
uniform vec2 u_p0[${MAX_PULSES}];
uniform vec2 u_p1[${MAX_PULSES}];
// u_meta: x = head(0..1 极速贯通进度), y = decay(0..1 亮度余晖包络), z = refract(0..1 液态玻璃色散张开度), w = seed(相位与符号)
uniform vec4 u_meta[${MAX_PULSES}];
// u_geo: x = k(每 SVG 单位屏幕像素), y = 起点记忆球屏幕半径, z = 终点记忆球屏幕半径
uniform vec4 u_geo[${MAX_PULSES}];

// 安全高斯衰减（避免 GLSL 中 pow(负数) 未定义）
float gauss(float x) { return exp(-x * x); }

// 连续平滑 2D 流体折射场（模拟液态玻璃表面微颤曲率）
float liquidWave(vec2 p, float t, float seed) {
  float a = sin(p.x * 1.15 + t * 1.45 + seed * 6.2831) * cos(p.y * 0.95 - t * 1.1 + seed * 3.7);
  float b = sin((p.x * 0.72 - p.y * 1.28) * 1.65 - t * 1.85 + seed * 11.3) * 0.55;
  float c = cos((p.x * 1.48 + p.y * 0.64) * 2.3 + t * 2.15 + seed * 19.1) * 0.28;
  return (a + b + c) / 1.83;
}

void main() {
  // 屏幕 CSS 像素坐标（左上角为原点，与 SVG 屏幕坐标严丝合缝）
  vec2 px = vec2(v_uv.x * u_res.x, (1.0 - v_uv.y) * u_res.y);

  vec3 totalCol = vec3(0.0);
  float totalAlpha = 0.0;

  for (int i = 0; i < ${MAX_PULSES}; i++) {
    if (i >= u_count) break;

    vec4 meta = u_meta[i];
    float head = meta.x;
    float decay = meta.y;
    float refract = meta.z;
    float seed = meta.w;
    if (decay <= 0.004 || head <= 0.004) continue;

    // 几何比例：k = 1 个 SVG 单位对应的屏幕像素（随缩放同步），r0/r1 = 两端记忆球屏幕半径
    vec4 geo = u_geo[i];
    float k = geo.x;
    float r0 = geo.y;
    float r1 = geo.z;

    vec2 p0 = u_p0[i];
    vec2 p1 = u_p1[i];
    vec2 ab = p1 - p0;
    float len = length(ab);
    if (len < r0 + r1 + 4.0) continue;

    vec2 dir = ab / len;
    float sideSign = seed >= 0.0 ? 1.0 : -1.0;
    vec2 perp = vec2(-dir.y, dir.x) * sideSign;

    vec2 rel = px - p0;
    float along = dot(rel, dir);
    float signedD = dot(rel, perp);

    // 所有光学尺寸以 SVG 连线宽度（0.85 单位）为基准，与记忆球同比例缩放
    float maxReach = 4.2 * k;
    if (along < 0.0 || along > len || abs(signedD) > maxReach) continue;

    // 光只在两颗记忆球之间的可见线段上传输，球体内部完全不被覆盖
    float d0 = length(px - p0);
    float d1 = length(px - p1);
    float ballMask = smoothstep(r0 + 0.5, r0 + 2.5, d0) * smoothstep(r1 + 0.5, r1 + 2.5, d1);
    if (ballMask <= 0.003) continue;

    // 极速传导前沿
    float headDist = len * head - along;
    float headMask = smoothstep(-1.5 * k, 2.0 * k, headDist);
    float frontBoost = gauss((headDist / (3.0 * k))) * (1.0 - smoothstep(0.9, 1.0, head));
    float lineMask = headMask * ballMask;
    if (lineMask <= 0.003) continue;

    // 微距液态玻璃折射场（以 SVG 单位采样，缩放时纹理不漂移）
    vec2 glassCoord = vec2(along / k * 0.16, signedD / k * 0.5);
    float w1 = liquidWave(glassCoord, u_time, abs(seed));
    float w2 = liquidWave(glassCoord * 1.9 + vec2(3.1, -1.7), u_time * 1.35, abs(seed) + 0.43);
    float caustic = 0.86 + 0.28 * (0.5 + 0.5 * w2);

    // 色散张开：最大仅 1.6 个 SVG 单位（约两倍连线宽度），紧贴细线
    float spread = mix(0.25, 1.6, refract) * k;
    float warp = (w1 * 0.32 + w2 * 0.16) * refract * k;

    // 1. 暖白发丝光芯：宽度 ≈ 原连线宽度
    float coreSigma = mix(0.42, 0.55, 1.0 - refract) * k;
    float coreDist = abs(signedD - w1 * 0.08 * refract * k);
    float coreGlow = gauss((coreDist / coreSigma)) * (1.0 + frontBoost * 1.4);
    vec3 colCore = vec3(1.0, 0.985, 0.95) * coreGlow * mix(2.1, 0.9, refract);

    // 2. 正侧：暖金 -> 琥珀珊瑚（极细双带）
    float warmBand = gauss(((signedD - (spread * 0.55 + warp)) / (mix(0.32, 0.6, refract) * k)));
    float amberBand = gauss(((signedD - (spread * 1.0 + warp * 1.15)) / (mix(0.38, 0.75, refract) * k)));
    vec3 colWarm = vec3(1.0, 0.82, 0.38) * warmBand * 1.5 + vec3(0.98, 0.46, 0.28) * amberBand * 0.95;

    // 3. 负侧：钴蓝 -> 冰青（极细双带）
    float coolWarp = (w1 * 0.28 - w2 * 0.18) * refract * k;
    float cobaltBand = gauss(((signedD - (-spread * 0.5 + coolWarp)) / (mix(0.3, 0.55, refract) * k)));
    float cyanBand = gauss(((signedD - (-spread * 0.95 + coolWarp * 1.1)) / (mix(0.36, 0.68, refract) * k)));
    vec3 colCool = vec3(0.30, 0.58, 1.0) * cobaltBand * 1.35 + vec3(0.28, 0.85, 1.0) * cyanBand * 0.85;

    float dispersionEnv = smoothstep(0.02, 0.3, refract) * caustic;
    vec3 pulseCol = colCore + (colWarm + colCool) * dispersionEnv;

    float gain = decay * lineMask * mix(0.8, 1.1, u_dark);
    totalCol += pulseCol * gain;
    totalAlpha += clamp(max(pulseCol.r, max(pulseCol.g, pulseCol.b)) * gain, 0.0, 1.0);
  }

  totalCol = totalCol / (vec3(1.0) + totalCol * 0.16);
  outColor = vec4(totalCol, clamp(totalAlpha, 0.0, 1.0));
}
`;

function compileShader(gl, type, source) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, source);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function initWebGL2Backend(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: false,
    powerPreference: 'default',
  });
  if (!gl) return null;

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }

  const vao = gl.createVertexArray();
  const vbo = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  const u = {
    res: gl.getUniformLocation(prog, 'u_res'),
    time: gl.getUniformLocation(prog, 'u_time'),
    dark: gl.getUniformLocation(prog, 'u_dark'),
    count: gl.getUniformLocation(prog, 'u_count'),
    p0: gl.getUniformLocation(prog, 'u_p0[0]'),
    p1: gl.getUniformLocation(prog, 'u_p1[0]'),
    meta: gl.getUniformLocation(prog, 'u_meta[0]'),
    geo: gl.getUniformLocation(prog, 'u_geo[0]'),
  };

  const p0Buf = new Float32Array(MAX_PULSES * 2);
  const p1Buf = new Float32Array(MAX_PULSES * 2);
  const metaBuf = new Float32Array(MAX_PULSES * 4);
  const geoBuf = new Float32Array(MAX_PULSES * 4);

  return {
    type: 'webgl2',
    clear() {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
    draw(items, timeSec, isDark, dpr) {
      const count = Math.min(MAX_PULSES, items.length);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (count === 0) return;

      for (let i = 0; i < count; i++) {
        const it = items[i];
        // 着色器统一使用 CSS 逻辑像素坐标系，确保 1x / 2x / 3x 屏幕下光学宽度与色散偏移完全一致
        p0Buf[i * 2] = it.p0.x;
        p0Buf[i * 2 + 1] = it.p0.y;
        p1Buf[i * 2] = it.p1.x;
        p1Buf[i * 2 + 1] = it.p1.y;
        metaBuf[i * 4] = it.head;
        metaBuf[i * 4 + 1] = it.decay;
        metaBuf[i * 4 + 2] = it.refract;
        metaBuf[i * 4 + 3] = it.seed;
        geoBuf[i * 4] = Math.max(0.6, it.p0.k || it.p1.k || 1);
        geoBuf[i * 4 + 1] = it.p0.r || 0;
        geoBuf[i * 4 + 2] = it.p1.r || 0;
      }

      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.enable(gl.BLEND);
      // 深色模式下使用真实光学加法混合（Additive），发丝细且清透雪亮不发灰
      if (isDark) {
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      } else {
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      }

      gl.uniform2f(u.res, canvas.width / dpr, canvas.height / dpr);
      gl.uniform1f(u.time, timeSec);
      gl.uniform1f(u.dark, isDark ? 1.0 : 0.0);
      gl.uniform1i(u.count, count);
      gl.uniform2fv(u.p0, p0Buf);
      gl.uniform2fv(u.p1, p1Buf);
      gl.uniform4fv(u.meta, metaBuf);
      gl.uniform4fv(u.geo, geoBuf);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindVertexArray(null);
    },
    dispose() {
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}

// 极端无 WebGL2 环境下的轻量 Canvas 2D 光学色散降级兜底
function initCanvas2DBackend(canvas) {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return null;
  return {
    type: 'canvas2d',
    clear() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    },
    draw(items, _timeSec, isDark, dpr) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (items.length === 0) return;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.globalCompositeOperation = isDark ? 'lighter' : 'source-over';
      ctx.lineCap = 'round';
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const dx = it.p1.x - it.p0.x;
        const dy = it.p1.y - it.p0.y;
        const len = Math.hypot(dx, dy);
        if (len < 10) continue;
        const ex = it.p0.x + dx * it.head;
        const ey = it.p0.y + dy * it.head;
        const nx = (-dy / len) * (it.seed >= 0 ? 1 : -1);
        const ny = (dx / len) * (it.seed >= 0 ? 1 : -1);
        const k = Math.max(0.6, it.p0.k || 1);
        const spread = (0.25 + it.refract * 1.35) * k;
        const a = it.decay * (isDark ? 0.85 : 0.6);

        // 暖金侧色散
        ctx.beginPath();
        ctx.moveTo(it.p0.x + nx * spread, it.p0.y + ny * spread);
        ctx.lineTo(ex + nx * spread, ey + ny * spread);
        ctx.strokeStyle = `rgba(245, 178, 72, ${(a * 0.36 * it.refract).toFixed(3)})`;
        ctx.lineWidth = (0.5 + it.refract * 0.5) * k;
        ctx.stroke();

        // 钴蓝侧色散
        ctx.beginPath();
        ctx.moveTo(it.p0.x - nx * spread * 0.85, it.p0.y - ny * spread * 0.85);
        ctx.lineTo(ex - nx * spread * 0.85, ey - ny * spread * 0.85);
        ctx.strokeStyle = `rgba(59, 102, 245, ${(a * 0.32 * it.refract).toFixed(3)})`;
        ctx.lineWidth = (0.45 + it.refract * 0.45) * k;
        ctx.stroke();

        // 暖白核心
        ctx.beginPath();
        ctx.moveTo(it.p0.x, it.p0.y);
        ctx.lineTo(ex, ey);
        ctx.strokeStyle = `rgba(255, 249, 236, ${(a * 0.78).toFixed(3)})`;
        ctx.lineWidth = 0.85 * k;
        ctx.stroke();
      }
      ctx.restore();
    },
    dispose() {},
  };
}

export function createSynapticEngine(canvas) {
  const backend = initWebGL2Backend(canvas) || initCanvas2DBackend(canvas);
  if (!backend) {
    return {
      resize() {},
      spawnCascade() {},
      setHoverEdges() {},
      pulseFromNode() {},
      clear() {},
      dispose() {},
    };
  }

  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = 0;
  let lastNow = 0;
  let seedSeq = 1;

  const pulses = [];
  let hoverEdges = [];
  let hoverAlpha = 0;
  let hoverTargetAlpha = 0;
  let hoverResolveNode = null;

  const resize = (w, h) => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(1, Math.round(w * dpr));
    const ch = Math.max(1, Math.round(h * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
  };

  const ensureRunning = () => {
    if (!rafId) {
      lastNow = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };

  const addPulse = ({
    srcId,
    dstId,
    resolveNode,
    intensity = 0.88,
    hop = 0,
    maxHops = 2,
    nextHopPicker = null,
    delayMs = 0,
    travelMs = 165,    // 极速沿连接线贯通（~150-200ms）
    lingerMs = 1050,   // 悠长液态玻璃色散余晖消散（~900-1250ms）
  }) => {
    if (pulses.length >= MAX_PULSES) {
      // 淘汰最老且已进入余晖末期的脉冲
      pulses.shift();
    }
    const sign = (seedSeq % 2 === 0 ? 1 : -1);
    const seed = sign * (0.17 + ((seedSeq++ * 0.3183) % 0.82));
    pulses.push({
      srcId,
      dstId,
      resolveNode,
      intensity,
      hop,
      maxHops,
      nextHopPicker,
      seed,
      startTime: performance.now() + delayMs,
      travelMs,
      lingerMs,
      cascaded: false,
    });
    ensureRunning();
  };

  /**
   * 触发一次沿真实连接线的极速脉冲 + 液态玻璃色散余晖多跳级联
   */
  const spawnCascade = ({
    srcId,
    dstId,
    resolveNode,
    nextHopPicker,
    maxHops = 2,
    intensity = 0.86,
  }) => {
    addPulse({
      srcId,
      dstId,
      resolveNode,
      intensity,
      hop: 0,
      maxHops,
      nextHopPicker,
      delayMs: 0,
      travelMs: 145 + Math.round(Math.random() * 50),
      lingerMs: 920 + Math.round(Math.random() * 280),
    });
  };

  /**
   * 点击节点时：向直接关联的连接线发出极速暖白脉冲 + 柔和色散余晖
   */
  const pulseFromNode = ({ nodeId, neighborIds, resolveNode }) => {
    if (!neighborIds || neighborIds.length === 0) return;
    const limited = neighborIds.slice(0, 5);
    limited.forEach((dstId, idx) => {
      addPulse({
        srcId: nodeId,
        dstId,
        resolveNode,
        intensity: 0.82,
        hop: 0,
        maxHops: 0,
        delayMs: idx * 38,
        travelMs: 150 + Math.round(Math.random() * 35),
        lingerMs: 880 + Math.round(Math.random() * 220),
      });
    });
  };

  /**
   * 悬停节点时：在直接关联的连接线上浮现极克制的微光液态玻璃折射呼吸
   */
  const setHoverEdges = (nodeId, neighborIds, resolveNode) => {
    hoverResolveNode = resolveNode || null;
    if (!nodeId || !neighborIds || neighborIds.length === 0) {
      hoverTargetAlpha = 0;
      if (hoverAlpha > 0.008) ensureRunning();
      return;
    }
    const limited = neighborIds.slice(0, 4);
    hoverEdges = limited.map((dstId, idx) => ({
      srcId: nodeId,
      dstId,
      seed: (idx % 2 === 0 ? 1 : -1) * (0.21 + idx * 0.19),
    }));
    hoverTargetAlpha = 1;
    ensureRunning();
  };

  const clear = () => {
    pulses.length = 0;
    hoverEdges = [];
    hoverAlpha = 0;
    hoverTargetAlpha = 0;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    backend.clear();
  };

  const tick = (now) => {
    const dt = Math.min(48, Math.max(4, now - lastNow));
    lastNow = now;

    hoverAlpha += (hoverTargetAlpha - hoverAlpha) * Math.min(1, dt * 0.011);
    if (hoverTargetAlpha === 0 && hoverAlpha < 0.006) {
      hoverAlpha = 0;
      hoverEdges = [];
    }

    const renderList = [];

    // 1. 活跃脉冲（极速贯通 + 悠长液态玻璃色散余晖）
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      if (now < p.startTime) continue;

      const elapsed = now - p.startTime;
      const totalMs = p.travelMs + p.lingerMs;
      if (elapsed >= totalMs) {
        pulses.splice(i, 1);
        continue;
      }

      const p0 = p.resolveNode(p.srcId);
      const p1 = p.resolveNode(p.dstId);
      if (!p0 || !p1) {
        pulses.splice(i, 1);
        continue;
      }

      // 阶段 1：极速传导（ease-out-cubic，150-200ms 瞬间划过整条连接线）
      const rawTravel = Math.min(1, elapsed / p.travelMs);
      const head = 1 - Math.pow(1 - rawTravel, 3.0);

      // 阶段 2：悠长余晖（传导结束瞬间到达峰值，随后按柔和指数衰减缓缓消散）
      const lingerT = elapsed <= p.travelMs ? 0 : Math.min(1, (elapsed - p.travelMs) / p.lingerMs);
      const attack = Math.min(1, rawTravel / 0.22);
      const release = Math.pow(1 - lingerT, 1.85);
      const decay = p.intensity * attack * release;

      // 液态玻璃色散张开曲线：先发暖白光，紧接着随余晖向两侧折射并柔和扭曲
      const refract = elapsed <= p.travelMs * 0.35
        ? 0.04
        : Math.min(1, Math.pow((elapsed - p.travelMs * 0.35) / (p.lingerMs * 0.72), 0.78));

      renderList.push({ p0, p1, head, decay, refract, seed: p.seed });

      // 极速抵达终点后立刻触发下一跳（前一条余晖还在缓缓色散，下一条已瞬间贯通）
      if (!p.cascaded && rawTravel >= 0.94) {
        p.cascaded = true;
        if (p.hop < p.maxHops && typeof p.nextHopPicker === 'function') {
          const nextTargets = p.nextHopPicker(p.dstId, p.srcId, p.hop + 1) || [];
          const fanout = nextTargets.slice(0, p.hop === 0 ? 2 : 1);
          fanout.forEach((nextId, idx) => {
            addPulse({
              srcId: p.dstId,
              dstId: nextId,
              resolveNode: p.resolveNode,
              intensity: p.intensity * (0.72 - idx * 0.14),
              hop: p.hop + 1,
              maxHops: p.maxHops,
              nextHopPicker: p.nextHopPicker,
              delayMs: 25 + idx * 70,
              travelMs: 155 + Math.round(Math.random() * 45),
              lingerMs: 860 + Math.round(Math.random() * 240),
            });
          });
        }
      }
    }

    // 2. 悬停关联连接线的极轻液态玻璃折射呼吸（留出余量不挤占活跃脉冲）
    if (hoverAlpha > 0.006 && hoverEdges.length > 0 && hoverResolveNode && renderList.length < MAX_PULSES) {
      const breathe = 0.78 + 0.22 * Math.sin(now * 0.0028);
      for (let i = 0; i < hoverEdges.length && renderList.length < MAX_PULSES; i++) {
        const he = hoverEdges[i];
        const p0 = hoverResolveNode(he.srcId);
        const p1 = hoverResolveNode(he.dstId);
        if (!p0 || !p1) continue;
        renderList.push({
          p0,
          p1,
          head: 1,
          decay: hoverAlpha * 0.22 * breathe,
          refract: 0.42 + 0.12 * Math.sin(now * 0.002 + i),
          seed: he.seed,
        });
      }
    }

    const hasWork = pulses.length > 0 || hoverAlpha > 0.006;
    if (!hasWork) {
      rafId = 0;
      backend.clear();
      return;
    }

    const isDark = Boolean(
      document.body?.hasAttribute('data-ds-dark-theme') ||
        document.documentElement?.getAttribute('data-theme') === 'dark',
    );
    backend.draw(renderList, now * 0.001, isDark, dpr);
    rafId = requestAnimationFrame(tick);
  };

  return {
    backendType: backend.type,
    resize,
    spawnCascade,
    setHoverEdges,
    pulseFromNode,
    clear,
    dispose() {
      clear();
      backend.dispose();
    },
  };
}
