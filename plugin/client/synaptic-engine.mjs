/**
 * Palimpsest · 原生 WebGL2「沿线极速脉冲 + 圆形棱镜液态玻璃光波」光学渲染引擎（自动降级 Canvas 2D）
 *
 * 物理视觉机制：
 * 1. 沿线极速脉冲：严格沿着图谱真实连接线（p0 -> p1，避开球体内部）极速贯通（145~195ms），
 *    发出锐利暖白细芯与紧致液态玻璃色散余晖（所有尺寸与图谱缩放 k 严格等比）。
 * 2. 圆形棱镜色散光波（Apple Liquid Glass 质感）：脉冲抵达接收节点时，以「快出慢消」指数张力曲线
 *    （前 ~180ms 极速绷开，后 ~1000ms 优雅滑行消散）激发出带入射方向玻璃高光弧的同心棱镜光环
 *    （暖白锐芯 + 内缘红橙琥珀 + 外缘冰青钴蓝，零 AI 紫），并跟随一道极细次级余波。
 * 3. 实时向外输出活跃光波帧数据（onWavesFrame），驱动附近记忆球、文字与连线的真实透镜扭曲与瞬时色差。
 * 4. 无活跃脉冲与光波时自动停止 rAF，0% 空闲 GPU 占用。
 */

const MAX_PULSES = 8;
const MAX_WAVES = 2;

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
// u_meta: x = head(0..1 极速贯通进度), y = decay(0..1 亮度余晖包络), z = refract(0..1 色散张开度), w = seed
uniform vec4 u_meta[${MAX_PULSES}];
// u_geo: x = k(每 SVG 单位屏幕像素), y = 起点记忆球屏幕半径, z = 终点记忆球屏幕半径
uniform vec4 u_geo[${MAX_PULSES}];

// 圆形棱镜色散光波通道
uniform int u_waveCount;
// u_wavePos: xy = 波心屏幕 CSS 坐标, z = 当前波环半径(px), w = 入射光束方向角(rad)
uniform vec4 u_wavePos[${MAX_WAVES}];
// u_waveMeta: x = 进度 t(0..1), y = 强度 alpha(0..1), z = 缩放系数 k, w = 环权重(主波 1.0 / 次级余波 0.55)
uniform vec4 u_waveMeta[${MAX_WAVES}];

// 暗房环境光漫反射通道（随悬停节点与活跃光效柔和呼应背景色调）
// u_ambientPos: xy = 悬停球体屏幕坐标, z = 弥散半径, w = 当前环境光强度(0..1)
uniform vec4 u_ambientPos;
uniform vec3 u_ambientCol;

// 安全高斯衰减（避免 GLSL 中 pow(负数) 未定义）
float gauss(float x) { return exp(-x * x); }

// 5 波长低饱和光学玻璃权重 — 深色模式（方案 A：月光水银银白为主，边缘仅透一丝极克制的铂金暖银与冰川雾蓝，零 AI 紫）
vec3 spectralDark(int j) {
  if (j == 0) return vec3(0.24, 0.21, 0.18);   // λ = -1.0 极淡铂金暖银
  if (j == 1) return vec3(0.22, 0.21, 0.20);   // λ = -0.5 月光柔白
  if (j == 2) return vec3(0.20, 0.21, 0.22);   // λ =  0.0 纯净水银白
  if (j == 3) return vec3(0.17, 0.20, 0.24);   // λ = +0.5 冰雾冷银
  return vec3(0.14, 0.18, 0.25);               // λ = +1.0 极淡冰川雾蓝
}

// 5 波长低饱和光学玻璃色板 — 亮色模式（方案 A：清透冰银灰 + 极淡雾蓝玻璃折射，不发黑、不花哨、零 AI 紫）
vec3 spectralLight(int j) {
  if (j == 0) return vec3(0.58, 0.56, 0.54);   // λ = -1.0 暖雾铂金灰
  if (j == 1) return vec3(0.50, 0.53, 0.58);   // λ = -0.5 浅雾银灰
  if (j == 2) return vec3(0.42, 0.48, 0.58);   // λ =  0.0 清透冰银
  if (j == 3) return vec3(0.32, 0.45, 0.66);   // λ = +0.5 淡钢雾蓝
  return vec3(0.26, 0.42, 0.72);               // λ = +1.0 清雅浅钴蓝
}

// 统一物理多光谱采样器（方案 A：液态白膜水银玻璃质感，克制、纯净、永不违和）
vec4 sampleSpectralField(float d, float sigma, float baseWarp, float dispAmt, float isDark) {
  vec3 colSum = vec3(0.0);
  float valSum = 0.0;
  float maxVal = 0.0;
  for (int j = 0; j < 5; j++) {
    float lam = float(j) * 0.5 - 1.0;
    float sampleD = d - baseWarp * (1.0 + 0.30 * lam) + dispAmt * lam;
    float v = gauss(sampleD / sigma) + 0.26 * gauss(sampleD / (sigma * 2.35));
    colSum += (isDark > 0.5 ? spectralDark(j) : spectralLight(j)) * v;
    valSum += v;
    maxVal = max(maxVal, v);
  }
  if (isDark > 0.5) {
    return vec4(colSum, max(colSum.r, max(colSum.g, colSum.b)));
  }
  // 亮色模式：清透冰银玻璃芯 + 边缘极淡雾蓝/铂金折射，干净柔和
  vec3 glassCol = colSum / max(0.0001, valSum);
  float overlap = smoothstep(2.0, 4.8, valSum);
  vec3 silverCore = vec3(0.30, 0.40, 0.58);
  vec3 finalLightCol = mix(glassCol, silverCore, overlap * 0.42) + vec3(0.18, 0.20, 0.22) * (overlap * overlap);
  float lightEnergy = clamp(valSum * 0.30 + maxVal * 0.28, 0.0, 1.25);
  return vec4(clamp(finalLightCol, 0.0, 1.0), lightEnergy);
}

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
  vec3 lightAccumCol = vec3(0.0);
  float lightAccumW = 0.0;

  // =========================================================================
  // 0. 暗房 / 白纸环境光漫反射（极克制浓度，让背景随悬停与脉冲温柔呼吸）
  // =========================================================================
  if (u_ambientPos.w > 0.004 && u_ambientPos.z > 10.0) {
    float ad = length(px - u_ambientPos.xy) / u_ambientPos.z;
    float aGlow = gauss(ad) * u_ambientPos.w * mix(0.042, 0.068, u_dark);
    if (u_dark > 0.5) {
      totalCol += u_ambientCol * aGlow;
      totalAlpha += aGlow;
    } else {
      lightAccumCol += u_ambientCol * aGlow;
      lightAccumW += aGlow;
    }
  }

  // =========================================================================
  // 1. 沿真实连接线的极速光学脉冲（紧致、与记忆球/连线等比）
  // =========================================================================
  for (int i = 0; i < ${MAX_PULSES}; i++) {
    if (i >= u_count) break;

    vec4 meta = u_meta[i];
    float head = meta.x;
    float decay = meta.y;
    float refract = meta.z;
    float seed = meta.w;
    if (decay <= 0.004 || head <= 0.004) continue;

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

    // 极轻的动效环境漫反射（光束与光环采用完全一致的环境色温）
    vec2 midPt = (p0 + p1) * 0.5;
    float ambR = max(130.0, len * 1.15);
    float ambDist = length(px - midPt) / ambR;
    if (ambDist < 2.2) {
      float ambG = gauss(ambDist) * decay * mix(0.022, 0.034, u_dark);
      vec3 ambTint = u_dark > 0.5
        ? vec3(0.72, 0.80, 0.92)
        : vec3(0.38, 0.48, 0.64);
      if (u_dark > 0.5) {
        totalCol += ambTint * ambG;
        totalAlpha += ambG * 0.8;
      } else {
        lightAccumCol += ambTint * ambG;
        lightAccumW += ambG * 0.8;
      }
    }

    // 光束体量按两端记忆球平均半径 rAvg 等比收细（纤巧如光纤）
    float rAvg = max(4.5 * k, (r0 + r1) * 0.5);
    float maxReach = rAvg * 0.68;
    if (along < 0.0 || along > len || abs(signedD) > maxReach) continue;

    // 光只在两颗记忆球之间的可见线段上传输，球体内部不被糊盖
    float d0 = length(px - p0);
    float d1 = length(px - p1);
    float ballMask = smoothstep(r0 + 0.5, r0 + 2.2, d0) * smoothstep(r1 + 0.5, r1 + 2.2, d1);
    if (ballMask <= 0.003) continue;

    float headDist = len * head - along;
    float headMask = smoothstep(-0.22 * rAvg, 0.38 * rAvg, headDist);
    float frontBoost = gauss(headDist / (0.52 * rAvg)) * (1.0 - smoothstep(0.9, 1.0, head));
    float lineMask = headMask * ballMask;
    if (lineMask <= 0.003) continue;

    // 液态玻璃流动折射场：随余晖推移，光束本身开始微微扭曲并按波长分裂色散
    vec2 glassCoord = vec2(along / rAvg * 1.25, signedD / rAvg * 3.8);
    float w1 = liquidWave(glassCoord, u_time, abs(seed));
    float w2 = liquidWave(glassCoord * 1.9 + vec2(3.1, -1.7), u_time * 1.2, abs(seed) + 0.43);
    float caustic = 0.88 + 0.24 * (0.5 + 0.5 * w2);

    float sigma = mix(0.048, 0.075, 1.0 - refract) * rAvg;
    float baseWarp = (w1 * 0.068 + w2 * 0.032) * refract * rAvg;
    // 克制温和的液态玻璃色散比（disp / sigma = 1.65），仅在边缘似有若无地流转铂金与冰雾蓝
    float dispAmt = smoothstep(0.04, 0.68, refract) * (sigma * 1.65) * (0.78 + 0.44 * abs(w1));

    vec4 sp = sampleSpectralField(signedD, sigma, baseWarp, dispAmt, u_dark);
    if (u_dark > 0.5) {
      vec3 pulseCol = sp.rgb * (2.15 + frontBoost * 1.55) * caustic;
      float gain = decay * lineMask * 1.12;
      totalCol += pulseCol * gain;
      totalAlpha += clamp(max(pulseCol.r, max(pulseCol.g, pulseCol.b)) * gain, 0.0, 1.0);
    } else {
      float w = clamp(sp.a * decay * lineMask * (0.92 + frontBoost * 0.35) * caustic, 0.0, 0.92);
      lightAccumCol += sp.rgb * w;
      lightAccumW += w;
    }
  }

  // =========================================================================
  // 2. 球体圆形光波（调用完全相同的 5 波长物理色散采样器，确保与光束色调 100% 统一）
  // =========================================================================
  for (int i = 0; i < ${MAX_WAVES}; i++) {
    if (i >= u_waveCount) break;

    vec4 wp = u_wavePos[i];
    vec4 wm = u_waveMeta[i];
    float t = wm.x;
    float wAlpha = wm.y;
    float k = wm.z;
    float weight = wm.w;
    if (wAlpha <= 0.004 || wp.z < 0.5) continue;

    vec2 rel = px - wp.xy;
    float d = length(rel);
    float ringR = wp.z;

    // 与光束完全一致的环境反光色温
    float wAmbR = max(85.0, ringR * 3.8);
    if (d < wAmbR * 2.0) {
      float wAmbG = gauss(d / wAmbR) * wAlpha * weight * mix(0.022, 0.034, u_dark);
      vec3 wAmbCol = u_dark > 0.5
        ? vec3(0.72, 0.80, 0.92)
        : vec3(0.38, 0.48, 0.64);
      if (u_dark > 0.5) {
        totalCol += wAmbCol * wAmbG;
        totalAlpha += wAmbG * 0.8;
      } else {
        lightAccumCol += wAmbCol * wAmbG;
        lightAccumW += wAmbG * 0.8;
      }
    }

    float bandLimit = 9.0 * k;
    if (abs(d - ringR) > bandLimit) continue;

    float theta = atan(rel.y, rel.x);
    float relAngle = theta - wp.w;

    // 100% 绝对数学正圆轮廓（零角向径向畸变）
    float arcA = 0.5 + 0.5 * cos(relAngle);
    float arcB = 0.5 + 0.5 * cos(relAngle - 2.75);
    float directionalRim = 0.66 + 0.34 * (0.60 * arcA * arcA + 0.40 * arcB * arcB);

    // 紧凑锐利的完美正圆水银玻璃环 + 极克制的铂金/冰雾蓝折射边缘
    float sharp = mix(0.56, 0.90, pow(t, 0.75)) * k;
    float ringDisp = smoothstep(0.04, 0.52, t) * (sharp * 1.65);

    vec4 wsp = sampleSpectralField(d - ringR, sharp, 0.0, ringDisp, u_dark);
    if (u_dark > 0.5) {
      vec3 wCol = wsp.rgb * (2.25 * weight);
      float gain = wAlpha * directionalRim * 1.12;
      totalCol += wCol * gain;
      totalAlpha += clamp(max(wCol.r, max(wCol.g, wCol.b)) * gain, 0.0, 1.0);
    } else {
      float w = clamp(wsp.a * wAlpha * directionalRim * weight * 0.92, 0.0, 0.88);
      lightAccumCol += wsp.rgb * w;
      lightAccumW += w;
    }
  }

  if (u_dark > 0.5) {
    totalCol = totalCol / (vec3(1.0) + totalCol * 0.16);
    outColor = vec4(totalCol, clamp(totalAlpha, 0.0, 1.0));
  } else {
    vec3 finalCol = lightAccumW > 0.001 ? (lightAccumCol / lightAccumW) : vec3(0.0);
    outColor = vec4(finalCol, clamp(lightAccumW, 0.0, 0.90));
  }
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
    waveCount: gl.getUniformLocation(prog, 'u_waveCount'),
    wavePos: gl.getUniformLocation(prog, 'u_wavePos[0]'),
    waveMeta: gl.getUniformLocation(prog, 'u_waveMeta[0]'),
    ambientPos: gl.getUniformLocation(prog, 'u_ambientPos'),
    ambientCol: gl.getUniformLocation(prog, 'u_ambientCol'),
  };

  const p0Buf = new Float32Array(MAX_PULSES * 2);
  const p1Buf = new Float32Array(MAX_PULSES * 2);
  const metaBuf = new Float32Array(MAX_PULSES * 4);
  const geoBuf = new Float32Array(MAX_PULSES * 4);
  const wavePosBuf = new Float32Array(MAX_WAVES * 4);
  const waveMetaBuf = new Float32Array(MAX_WAVES * 4);

  return {
    type: 'webgl2',
    clear() {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
    draw(items, waveItems, ambient, timeSec, isDark, dpr) {
      const count = Math.min(MAX_PULSES, items.length);
      const wCount = Math.min(MAX_WAVES, waveItems.length);
      const hasAmbient = ambient && ambient.alpha > 0.004;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (count === 0 && wCount === 0 && !hasAmbient) return;

      for (let i = 0; i < count; i++) {
        const it = items[i];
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

      for (let i = 0; i < wCount; i++) {
        const w = waveItems[i];
        wavePosBuf[i * 4] = w.x;
        wavePosBuf[i * 4 + 1] = w.y;
        wavePosBuf[i * 4 + 2] = w.r;
        wavePosBuf[i * 4 + 3] = w.angle;
        waveMetaBuf[i * 4] = w.t;
        waveMetaBuf[i * 4 + 1] = w.alpha;
        waveMetaBuf[i * 4 + 2] = w.k;
        waveMetaBuf[i * 4 + 3] = w.weight;
      }

      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.enable(gl.BLEND);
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
      gl.uniform1i(u.waveCount, wCount);
      gl.uniform4fv(u.wavePos, wavePosBuf);
      gl.uniform4fv(u.waveMeta, waveMetaBuf);
      if (hasAmbient) {
        gl.uniform4f(u.ambientPos, ambient.x, ambient.y, ambient.radius, ambient.alpha);
        gl.uniform3f(u.ambientCol, ambient.r, ambient.g, ambient.b);
      } else {
        gl.uniform4f(u.ambientPos, 0, 0, 0, 0);
        gl.uniform3f(u.ambientCol, 0, 0, 0);
      }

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

// 极端无 WebGL2 环境下的轻量 Canvas 2D 降级兜底（兼容沿线脉冲与圆形棱镜光波）
function initCanvas2DBackend(canvas) {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return null;
  return {
    type: 'canvas2d',
    clear() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    },
    draw(items, waveItems, _ambient, _timeSec, isDark, dpr) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (items.length === 0 && waveItems.length === 0) return;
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

        ctx.beginPath();
        ctx.moveTo(it.p0.x + nx * spread, it.p0.y + ny * spread);
        ctx.lineTo(ex + nx * spread, ey + ny * spread);
        ctx.strokeStyle = isDark
          ? `rgba(224, 214, 202, ${(a * 0.34 * it.refract).toFixed(3)})`
          : `rgba(148, 144, 140, ${(a * 0.42 * it.refract).toFixed(3)})`;
        ctx.lineWidth = (0.5 + it.refract * 0.5) * k;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(it.p0.x - nx * spread * 0.85, it.p0.y - ny * spread * 0.85);
        ctx.lineTo(ex - nx * spread * 0.85, ey - ny * spread * 0.85);
        ctx.strokeStyle = isDark
          ? `rgba(170, 198, 232, ${(a * 0.34 * it.refract).toFixed(3)})`
          : `rgba(82, 118, 178, ${(a * 0.42 * it.refract).toFixed(3)})`;
        ctx.lineWidth = (0.45 + it.refract * 0.45) * k;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(it.p0.x, it.p0.y);
        ctx.lineTo(ex, ey);
        ctx.strokeStyle = isDark
          ? `rgba(242, 246, 252, ${(a * 0.78).toFixed(3)})`
          : `rgba(88, 110, 148, ${(a * 0.76).toFixed(3)})`;
        ctx.lineWidth = 0.85 * k;
        ctx.stroke();
      }
      if (typeof ctx.arc === 'function') {
        for (let i = 0; i < waveItems.length; i++) {
          const w = waveItems[i];
          const a = w.alpha * w.weight * (isDark ? 0.82 : 0.72);
          const disp = (0.45 + w.t * 0.85) * w.k;
          ctx.beginPath();
          ctx.arc(w.x, w.y, Math.max(1, w.r - disp), 0, Math.PI * 2);
          ctx.strokeStyle = isDark
            ? `rgba(224, 214, 202, ${(a * 0.42).toFixed(3)})`
            : `rgba(148, 144, 140, ${(a * 0.45).toFixed(3)})`;
          ctx.lineWidth = 1.0 * w.k;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
          ctx.strokeStyle = isDark
            ? `rgba(242, 246, 252, ${(a * 0.80).toFixed(3)})`
            : `rgba(88, 110, 148, ${(a * 0.76).toFixed(3)})`;
          ctx.lineWidth = 1.15 * w.k;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(w.x, w.y, w.r + disp, 0, Math.PI * 2);
          ctx.strokeStyle = isDark
            ? `rgba(170, 198, 232, ${(a * 0.44).toFixed(3)})`
            : `rgba(82, 118, 178, ${(a * 0.48).toFixed(3)})`;
          ctx.lineWidth = 1.0 * w.k;
          ctx.stroke();
        }
      }
      ctx.restore();
    },
    dispose() {},
  };
}

// 余晖双段缓消曲线：前 26% 轻微稳住亮度让色散清晰显影，后 74% 如丝绸余弦平滑消融
function lingerFadeCurve(t) {
  const clamped = Math.max(0, Math.min(1, t));
  if (clamped <= 0.26) {
    const p = clamped / 0.26;
    return 1 - 0.14 * (p * p);
  }
  const u = (clamped - 0.26) / 0.74;
  return 0.86 * Math.pow(0.5 + 0.5 * Math.cos(u * Math.PI), 1.35);
}

// 沉稳有重量感的推开曲线：有力推出（e^-3.4t）+ 绵长厚重的阻尼惯性滑行
const EXP_NORM = 1 - Math.exp(-3.4);
function tensionSnapCurve(t) {
  const clamped = Math.max(0, Math.min(1, t));
  const snap = (1 - Math.exp(-3.4 * clamped)) / EXP_NORM;
  return snap * 0.80 + clamped * 0.20;
}

export function createSynapticEngine(canvas, { onWavesFrame = null } = {}) {
  const backend = initWebGL2Backend(canvas) || initCanvas2DBackend(canvas);
  if (!backend) {
    return {
      resize() {},
      spawnCascade() {},
      spawnWave() {},
      setFocusNode() {},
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
  let hadWavesLastFrame = false;

  const pulses = [];
  const waves = [];
  const lastWaveAtByNode = new Map();
  let hoverEdges = [];
  let hoverAlpha = 0;
  let hoverTargetAlpha = 0;
  let hoverResolveNode = null;
  let focusNodeId = '';
  let focusTier = 'external';
  let focusResolveNode = null;
  let focusLastPos = null;
  let ambientAlpha = 0;
  let ambientTargetAlpha = 0;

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

  /**
   * 悬停聚焦隔离：当鼠标悬停在某个球体上时，平滑淡出其他无关光束与光波，并柔和点亮同色系暗房环境光晕
   */
  const setFocusNode = (nodeId, tier = 'external', resolveNode = null) => {
    focusNodeId = nodeId || '';
    if (focusNodeId) {
      focusTier = tier || 'external';
      focusResolveNode = resolveNode || focusResolveNode;
      ambientTargetAlpha = 1;
      ensureRunning();
    } else {
      ambientTargetAlpha = 0;
      if (ambientAlpha > 0.006 || pulses.length > 0 || waves.length > 0) {
        ensureRunning();
      }
    }
  };

  /**
   * 在目标节点激发唯一最重的一次光学冲击波（含 95ms 球心向心蓄能 -> 从 r=0 起爆向外推进）
   */
  const spawnWave = ({
    nodeId,
    resolveNode,
    angle = 0,
    intensity = 0.98,
    radiusScale = 1.42,
  }) => {
    if (!nodeId || !resolveNode) return;
    const now = performance.now();
    // 同一节点 950ms 内不重复叠加冲击波，保持画面沉稳凝练
    const prevAt = lastWaveAtByNode.get(nodeId) || 0;
    if (now - prevAt < 950) return;
    lastWaveAtByNode.set(nodeId, now);

    if (waves.length >= MAX_WAVES) waves.shift();
    waves.push({
      nodeId,
      resolveNode,
      angle,
      intensity,
      weight: 1.0,
      muteFactor: 1,
      isPrimary: true,
      radiusScale,
      startTime: now,
      chargeMs: 95,
      durationMs: 1480,
    });
    ensureRunning();
  };

  const addPulse = ({
    srcId,
    dstId,
    resolveNode,
    intensity = 0.88,
    hop = 0,
    maxHops = 2,
    nextHopPicker = null,
    onArrive = null,
    spawnArrivalWave = true,
    delayMs = 0,
    travelMs = 165,    // 极速干脆地贯通连接线（145~195ms）
    lingerMs = 1480,   // 显影 + 丝滑缓消（1380~1680ms），让用户清晰欣赏消失过程
  }) => {
    if (pulses.length >= MAX_PULSES) {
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
      onArrive,
      spawnArrivalWave,
      arrived: false,
      muteFactor: 1,
      seed,
      startTime: performance.now() + delayMs,
      travelMs,
      lingerMs,
      cascaded: false,
    });
    ensureRunning();
  };

  /**
   * 触发一次沿真实连接线的极速脉冲 + 接收节点圆形棱镜光波多跳级联
   */
  const spawnCascade = ({
    srcId,
    dstId,
    resolveNode,
    nextHopPicker,
    maxHops = 2,
    intensity = 0.86,
    onArrive = null,
  }) => {
    addPulse({
      srcId,
      dstId,
      resolveNode,
      intensity,
      hop: 0,
      maxHops,
      nextHopPicker,
      onArrive,
      delayMs: 0,
      travelMs: 145 + Math.round(Math.random() * 50),
      lingerMs: 1380 + Math.round(Math.random() * 300),
    });
  };

  /**
   * 点击节点时：在当前节点轻启起始张力微波，并向直接关联的连接线发出极速连接 + 缓消余晖
   */
  const pulseFromNode = ({ nodeId, neighborIds, resolveNode, onArrive }) => {
    if (nodeId && resolveNode) {
      spawnWave({
        nodeId,
        resolveNode,
        angle: -Math.PI * 0.35,
        intensity: 0.92,
        radiusScale: 1.72,
      });
    }
    if (!neighborIds || neighborIds.length === 0) return;
    const limited = neighborIds.slice(0, 5);
    limited.forEach((dstId, idx) => {
      addPulse({
        srcId: nodeId,
        dstId,
        resolveNode,
        intensity: 0.86,
        hop: 0,
        maxHops: 0,
        onArrive,
        // 点击激发时只让前 2 个关联目标触发接收光环，避免一屏幕同时爆出过多涟漪
        spawnArrivalWave: idx < 2,
        delayMs: idx * 42,
        travelMs: 145 + Math.round(Math.random() * 40),
        lingerMs: 1320 + Math.round(Math.random() * 260),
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
    waves.length = 0;
    lastWaveAtByNode.clear();
    hoverEdges = [];
    hoverAlpha = 0;
    hoverTargetAlpha = 0;
    focusNodeId = '';
    ambientAlpha = 0;
    ambientTargetAlpha = 0;
    focusLastPos = null;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (hadWavesLastFrame) {
      hadWavesLastFrame = false;
      onWavesFrame?.([]);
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

    ambientAlpha += (ambientTargetAlpha - ambientAlpha) * Math.min(1, dt * (ambientTargetAlpha > ambientAlpha ? 0.008 : 0.005));
    if (ambientTargetAlpha === 0 && ambientAlpha < 0.004) {
      ambientAlpha = 0;
      focusLastPos = null;
    }

    const renderList = [];

    // 1. 活跃沿线脉冲（极速贯通 + 悠长液态玻璃色散余晖；悬停某球体时平滑静音无关脉冲）
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      if (now < p.startTime) continue;

      const isRelevant = !focusNodeId || p.srcId === focusNodeId || p.dstId === focusNodeId;
      const targetMute = isRelevant ? 1 : 0;
      p.muteFactor += (targetMute - p.muteFactor) * Math.min(1, dt * 0.018);
      if (!isRelevant && p.muteFactor < 0.015) {
        pulses.splice(i, 1);
        continue;
      }

      const elapsed = now - p.startTime;
      const p0 = p.resolveNode(p.srcId);
      const p1 = p.resolveNode(p.dstId);
      if (!p0 || !p1) {
        pulses.splice(i, 1);
        continue;
      }

      // 到达接收节点瞬间：仅单圈沉稳主光环 + 保留外部 onArrive 回调
      if (!p.arrived && elapsed >= p.travelMs) {
        p.arrived = true;
        if (isRelevant) {
          if (p.spawnArrivalWave !== false && p.hop === 0) {
            const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x);
            spawnWave({
              nodeId: p.dstId,
              resolveNode: p.resolveNode,
              angle,
              intensity: Math.min(1, p.intensity * 1.1),
              radiusScale: 1.42,
            });
          }
          p.onArrive?.(p.dstId, p1);
        }
      }

      const totalMs = p.travelMs + p.lingerMs;
      if (elapsed >= totalMs) {
        pulses.splice(i, 1);
        continue;
      }

      // 出现连接极快（3.6 次幂高初速冲锋，前 ~70ms 瞬间贯通 85% 路径）
      const rawTravel = Math.min(1, elapsed / p.travelMs);
      const head = 1 - Math.pow(1 - rawTravel, 3.6);

      // 消失过程清晰优雅：先短促稳住亮度显影色散，再按余弦丝滑漫长消融
      const lingerT = elapsed <= p.travelMs ? 0 : Math.min(1, (elapsed - p.travelMs) / p.lingerMs);
      const attack = Math.min(1, rawTravel / 0.16);
      const release = lingerFadeCurve(lingerT);
      const decay = p.intensity * attack * release * p.muteFactor;

      // 色散在连接刚完成的显影窗口内迅速铺开，随后随余晖微微舒展
      const refract = elapsed <= p.travelMs * 0.45
        ? 0.05
        : Math.min(1, Math.pow((elapsed - p.travelMs * 0.45) / (p.lingerMs * 0.52), 0.72));

      renderList.push({ p0, p1, head, decay, refract, seed: p.seed });

      if (!p.cascaded && rawTravel >= 0.94) {
        p.cascaded = true;
        // 若正处于悬停聚焦态且非聚焦节点自身，不再继续扩散无关级联
        if (isRelevant && p.hop < p.maxHops && typeof p.nextHopPicker === 'function') {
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
              onArrive: p.onArrive,
              delayMs: 35 + idx * 75,
              travelMs: 155 + Math.round(Math.random() * 40),
              lingerMs: 1320 + Math.round(Math.random() * 260),
            });
          });
        }
      }
    }

    // 2. 悬停关联连接线的极轻液态玻璃折射呼吸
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

    // 3. 活跃圆形光学冲击波（95ms 球心向心蓄能 -> 从 r=0 起爆推开至 1.82x 球半径）
    const waveRenderList = [];
    const distortionWaves = [];
    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i];
      if (now < w.startTime) continue;

      const elapsed = now - w.startTime;
      const chargeMs = w.chargeMs || 95;
      const totalWaveMs = chargeMs + w.durationMs;
      if (elapsed >= totalWaveMs) {
        waves.splice(i, 1);
        continue;
      }

      const pt = w.resolveNode(w.nodeId);
      if (!pt) {
        waves.splice(i, 1);
        continue;
      }

      const waveRelevant = !focusNodeId
        || w.nodeId === focusNodeId
        || hoverEdges.some((he) => he.dstId === w.nodeId);
      w.muteFactor += ((waveRelevant ? 1 : 0) - w.muteFactor) * Math.min(1, dt * 0.018);
      if (!waveRelevant && w.muteFactor < 0.015) {
        waves.splice(i, 1);
        continue;
      }

      const k = Math.max(0.6, pt.k || 1);
      const baseR = Math.max(6 * k, pt.r || 8 * k);

      // 阶段 1：球心向心压缩蓄能期（0 ~ 95ms），尚未推出波前，仅驱动球体蓄力微缩
      if (elapsed < chargeMs) {
        const chargeT = elapsed / chargeMs;
        distortionWaves.push({
          originNodeId: w.nodeId,
          x: pt.x,
          y: pt.y,
          r: 0,
          baseR,
          thickness: baseR * 0.55,
          k,
          t: 0,
          chargeT,
          strength: w.intensity * w.muteFactor,
        });
        continue;
      }

      // 阶段 2~4：从球体正中心 r=0 轰然起爆，沿厚重阻尼曲线推进至紧凑周边（1.42x 球半径）
      const t = (elapsed - chargeMs) / w.durationMs;
      const maxR = Math.max(baseR * w.radiusScale, 9.5 * k);
      const r = maxR * tensionSnapCurve(t);
      const thickness = baseR * (0.42 - 0.22 * Math.pow(t, 0.7));

      const attack = Math.min(1, t / 0.06);
      const release = lingerFadeCurve(t);
      const alpha = w.intensity * attack * release * w.muteFactor;

      waveRenderList.push({
        x: pt.x,
        y: pt.y,
        r,
        angle: w.angle,
        t,
        alpha,
        k,
        weight: w.weight,
      });

      if (w.isPrimary && alpha > 0.025) {
        distortionWaves.push({
          originNodeId: w.nodeId,
          x: pt.x,
          y: pt.y,
          r,
          baseR,
          thickness,
          k,
          t,
          chargeT: 1,
          strength: alpha,
        });
      }
    }

    if (distortionWaves.length > 0) {
      hadWavesLastFrame = true;
      onWavesFrame?.(distortionWaves);
    } else if (hadWavesLastFrame) {
      hadWavesLastFrame = false;
      onWavesFrame?.([]);
    }

    let ambient = null;
    if (ambientAlpha > 0.004) {
      if (focusNodeId && focusResolveNode) {
        const pt = focusResolveNode(focusNodeId);
        if (pt) focusLastPos = pt;
      }
      if (focusLastPos) {
        const isDarkTheme = Boolean(
          document.body?.hasAttribute('data-ds-dark-theme') ||
            document.documentElement?.getAttribute('data-theme') === 'dark',
        );
        const col = isDarkTheme
          ? (focusTier === 'core'
            ? { r: 0.24, g: 0.50, b: 0.98 }
            : focusTier === 'skill'
              ? { r: 0.96, g: 0.70, b: 0.28 }
              : { r: 0.78, g: 0.88, b: 1.0 })
          : (focusTier === 'core'
            ? { r: 0.10, g: 0.32, b: 0.82 }
            : focusTier === 'skill'
              ? { r: 0.86, g: 0.48, b: 0.12 }
              : { r: 0.14, g: 0.44, b: 0.62 });
        ambient = {
          x: focusLastPos.x,
          y: focusLastPos.y,
          radius: 195,
          alpha: ambientAlpha,
          ...col,
        };
      }
    }

    const hasWork = pulses.length > 0 || waves.length > 0 || hoverAlpha > 0.006 || ambientAlpha > 0.004;
    if (!hasWork) {
      rafId = 0;
      backend.clear();
      return;
    }

    const isDark = Boolean(
      document.body?.hasAttribute('data-ds-dark-theme') ||
        document.documentElement?.getAttribute('data-theme') === 'dark',
    );
    backend.draw(renderList, waveRenderList, ambient, now * 0.001, isDark, dpr);
    rafId = requestAnimationFrame(tick);
  };

  return {
    backendType: backend.type,
    resize,
    spawnCascade,
    spawnWave,
    setFocusNode,
    setHoverEdges,
    pulseFromNode,
    clear,
    dispose() {
      clear();
      backend.dispose();
    },
  };
}
