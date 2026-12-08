window.__ModuleLoader__.load({ id: "palimpsest", factory: (require) => {
var module = { exports: {} }; var exports = module.exports;
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// plugin/client/index.jsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(index_exports);
var import_react3 = __toESM(require("react"), 1);

// plugin/client/MemoryCenter.jsx
var import_react = __toESM(require("react"), 1);

// plugin/client/rpc.js
async function palimpsestRpc(method, params = {}) {
  const res = await fetch("/api/palimpsest/rpc", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ method, params })
  });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || `\u8BF7\u6C42 ${method} \u5931\u8D25`);
  return json.result;
}

// plugin/client/store.js
var listeners = /* @__PURE__ */ new Set();
var sessionMap = /* @__PURE__ */ new Map();
var heroSessions = /* @__PURE__ */ new Set();
var bodiesSnapshot = { defaultMode: "body", defaultBodyId: "default", defaultMergePolicy: "auto", bodies: [] };
var activeCenterBodyId = "";
var bodiesLoaded = false;
function notify() {
  for (const fn of listeners) {
    try {
      fn();
    } catch {
    }
  }
}
function subscribePalimpsestStore(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function markHeroMounted(sessionId, mounted) {
  const sid = String(sessionId || "__default__");
  const changed = mounted ? !heroSessions.has(sid) : heroSessions.has(sid);
  if (mounted) heroSessions.add(sid);
  else heroSessions.delete(sid);
  if (changed) notify();
}
function isHeroMounted(sessionId) {
  return heroSessions.has(String(sessionId || "__default__"));
}
function getBodiesSnapshot() {
  return bodiesSnapshot;
}
function getActiveCenterBodyId() {
  return activeCenterBodyId || bodiesSnapshot.defaultBodyId || bodiesSnapshot.bodies[0]?.id || "default";
}
function setActiveCenterBodyId(bodyId) {
  if (!bodyId) return;
  activeCenterBodyId = bodyId;
  notify();
}
function getCachedSessionState(sessionId) {
  return sessionMap.get(String(sessionId || "__default__")) || null;
}
async function refreshBodies() {
  const data = await palimpsestRpc("bodies:list");
  bodiesSnapshot = data;
  bodiesLoaded = true;
  if (!activeCenterBodyId || !data.bodies.some((b) => b.id === activeCenterBodyId)) {
    activeCenterBodyId = data.defaultBodyId || data.bodies[0]?.id || "default";
  }
  notify();
  return data;
}
async function ensureBodiesLoaded() {
  if (bodiesLoaded) return bodiesSnapshot;
  return refreshBodies();
}
async function refreshSessionState(sessionId) {
  const sid = String(sessionId || "__default__");
  const st = await palimpsestRpc("session:getState", { sessionId: sid });
  sessionMap.set(sid, st);
  notify();
  return st;
}
async function updateSessionState(sessionId, patch) {
  const sid = String(sessionId || "__default__");
  const st = await palimpsestRpc("session:setState", { sessionId: sid, ...patch });
  sessionMap.set(sid, st);
  notify();
  return st;
}

// plugin/client/MemoryCenter.jsx
var import_jsx_runtime = require("react/jsx-runtime");
var GROUP_ORDER = ["ASSETS", "HUMAN", "MEMORY", "PERSONA", "SYSTEM", "CORE", "REFERENCE", "PROJECTS", "ARCHIVE", "SKILLS"];
var MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function nodeRadius(chars = 0) {
  const c = Math.max(0, Number(chars) || 0);
  if (c >= 1e4) return 15;
  if (c >= 5e3) return 12.5;
  if (c >= 1500) return 10.5;
  return 8.5;
}
function nodeColor(tier) {
  if (tier === "core") return "var(--plm-primary)";
  if (tier === "skill") return "#d97706";
  return "var(--plm-fg-2)";
}
function computeGraphLayout(nodes = []) {
  const groupsMap = /* @__PURE__ */ new Map();
  for (const n of nodes) {
    const g = n.group || "OTHER";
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
    ASSETS: { cx: 180, cy: 70 },
    HUMAN: { cx: 150, cy: 235 },
    MEMORY: { cx: 360, cy: 215 },
    PERSONA: { cx: 70, cy: 455 },
    SYSTEM: { cx: 165, cy: 410 },
    CORE: { cx: 240, cy: 130 },
    REFERENCE: { cx: 365, cy: 415 },
    PROJECTS: { cx: 615, cy: 365 },
    ARCHIVE: { cx: 280, cy: 645 },
    SKILLS: { cx: 560, cy: 610 }
  };
  const nodeMap = /* @__PURE__ */ new Map();
  const boxes = [];
  let extraIdx = 0;
  for (const gName of groupNames) {
    const list = groupsMap.get(gName);
    const anchor = anchors[gName] || { cx: 580 + extraIdx % 2 * 190, cy: 160 + Math.floor(extraIdx++ / 2) * 210 };
    const count = list.length;
    const cols = count === 1 ? 1 : count <= 4 ? 2 : 3;
    const spacingX = count <= 2 ? 78 : 74;
    const spacingY = count <= 2 ? 68 : 66;
    const rows = Math.ceil(count / cols);
    const innerW = Math.max(1, cols - 1) * spacingX;
    const innerH = Math.max(1, rows - 1) * spacingY;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    list.forEach((n, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const jitterX = count > 2 && row % 2 === 1 ? 14 : 0;
      const x = anchor.cx - innerW / 2 + col * spacingX + jitterX;
      const y = anchor.cy - innerH / 2 + row * spacingY;
      const r = nodeRadius(n.chars);
      nodeMap.set(n.id, { ...n, x, y, r });
      minX = Math.min(minX, x - r - 28);
      maxX = Math.max(maxX, x + r + 28);
      minY = Math.min(minY, y - r - 24);
      maxY = Math.max(maxY, y + r + 32);
    });
    boxes.push({ name: gName, x: minX, y: minY, w: Math.max(96, maxX - minX), h: Math.max(82, maxY - minY) });
  }
  let vbMinX = Infinity;
  let vbMinY = Infinity;
  let vbMaxX = -Infinity;
  let vbMaxY = -Infinity;
  for (const b of boxes) {
    vbMinX = Math.min(vbMinX, b.x);
    vbMinY = Math.min(vbMinY, b.y - 24);
    vbMaxX = Math.max(vbMaxX, b.x + b.w);
    vbMaxY = Math.max(vbMaxY, b.y + b.h);
  }
  if (!Number.isFinite(vbMinX)) {
    vbMinX = 0;
    vbMinY = 0;
    vbMaxX = 640;
    vbMaxY = 480;
  }
  const pad = 48;
  return {
    nodeMap,
    boxes,
    bounds: { x: vbMinX - pad, y: vbMinY - pad, w: Math.max(360, vbMaxX - vbMinX + pad * 2), h: Math.max(320, vbMaxY - vbMinY + pad * 2) }
  };
}
function GraphCanvas({ graph, onOpenFile }) {
  const [zoom, setZoom] = (0, import_react.useState)(1);
  const [pan, setPan] = (0, import_react.useState)({ x: 0, y: 0 });
  const [hoveredId, setHoveredId] = (0, import_react.useState)(null);
  const dragRef = (0, import_react.useRef)(null);
  const layout = (0, import_react.useMemo)(() => computeGraphLayout(graph?.nodes || []), [graph]);
  const edges = graph?.edges || [];
  const connectedSet = (0, import_react.useMemo)(() => {
    if (!hoveredId) return null;
    const s = /* @__PURE__ */ new Set([hoveredId]);
    for (const e of edges) {
      if (e.source === hoveredId) s.add(e.target);
      if (e.target === hoveredId) s.add(e.source);
    }
    return s;
  }, [hoveredId, edges]);
  const hovered = hoveredId ? layout.nodeMap.get(hoveredId) : null;
  const viewBox = (0, import_react.useMemo)(() => {
    const b = layout.bounds;
    const vw = b.w / zoom;
    const vh = b.h / zoom;
    const cx = b.x + b.w / 2 - pan.x;
    const cy = b.y + b.h / 2 - pan.y;
    return `${cx - vw / 2} ${cy - vh / 2} ${vw} ${vh}`;
  }, [layout.bounds, zoom, pan]);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-graph-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "svg",
      {
        className: "plm-graph-svg",
        viewBox,
        preserveAspectRatio: "xMidYMid meet",
        onPointerDown: (e) => {
          if (e.target.closest("g[data-node]")) return;
          dragRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
        },
        onPointerMove: (e) => {
          if (!dragRef.current) return;
          setPan({
            x: dragRef.current.panX + (e.clientX - dragRef.current.x) / zoom,
            y: dragRef.current.panY + (e.clientY - dragRef.current.y) / zoom
          });
        },
        onPointerUp: () => {
          dragRef.current = null;
        },
        onPointerLeave: () => {
          dragRef.current = null;
        },
        onWheel: (e) => {
          e.preventDefault();
          setZoom((z) => Math.max(0.45, Math.min(2.6, Number((z * (e.deltaY < 0 ? 1.12 : 0.89)).toFixed(3)))));
        },
        children: [
          layout.boxes.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", { x: b.x + 2, y: b.y - 8, fill: "var(--plm-fg-3)", fontSize: "10.5", fontWeight: "600", letterSpacing: "0.08em", children: b.name }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: "4", fill: "transparent", stroke: "var(--plm-border)", strokeWidth: "1" })
          ] }, b.name)),
          edges.map((e, i) => {
            const s = layout.nodeMap.get(e.source);
            const t = layout.nodeMap.get(e.target);
            if (!s || !t) return null;
            const hl = hoveredId && (e.source === hoveredId || e.target === hoveredId);
            const dim = hoveredId && !hl;
            return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "line",
              {
                x1: s.x,
                y1: s.y,
                x2: t.x,
                y2: t.y,
                stroke: hl ? "var(--plm-primary)" : "var(--plm-border-strong)",
                strokeWidth: hl ? 1.8 : 1,
                strokeOpacity: dim ? 0.14 : hl ? 0.95 : 0.52,
                strokeDasharray: e.kind === "index" ? "3 3" : void 0
              },
              i
            );
          }),
          [...layout.nodeMap.values()].map((n) => {
            const dim = connectedSet && !connectedSet.has(n.id);
            const shortLabel = n.label.length > 14 ? `${n.label.slice(0, 12)}\u2026` : n.label;
            return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
              "g",
              {
                "data-node": n.id,
                transform: `translate(${n.x}, ${n.y})`,
                style: { cursor: "pointer", opacity: dim ? 0.25 : 1, transition: "opacity 140ms ease" },
                onMouseEnter: () => setHoveredId(n.id),
                onMouseLeave: () => setHoveredId(null),
                onClick: () => n.isMarkdown && onOpenFile?.(n.path),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { r: n.r, fill: nodeColor(n.tier), stroke: "var(--plm-bg)", strokeWidth: "1.6" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", { y: n.r + 13, textAnchor: "middle", fill: "var(--plm-fg-2)", fontSize: "9.8", fontFamily: "var(--plm-mono)", children: shortLabel })
                ]
              },
              n.id
            );
          })
        ]
      }
    ),
    hovered && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-tooltip", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontWeight: 600, fontFamily: "var(--plm-mono)" }, children: hovered.path }),
      hovered.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { color: "var(--plm-fg-2)", marginTop: 3 }, children: hovered.description }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { color: "var(--plm-fg-3)", marginTop: 4, fontSize: 11 }, children: [
        hovered.tier === "core" ? "\u6838\u5FC3\u8BB0\u5FC6" : hovered.tier === "skill" ? "\u6280\u80FD" : "\u5916\u90E8\u8BB0\u5FC6",
        " \xB7 ",
        hovered.chars,
        " \u5B57\u7B26"
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-legend", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 4 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { color: "var(--plm-fg-3)", fontSize: 10 }, children: "\u5C42\u7EA7" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: 8, height: 8, borderRadius: "50%", background: "var(--plm-primary)" } }),
          "\u6838\u5FC3"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: 8, height: 8, borderRadius: "50%", background: "var(--plm-fg-2)" } }),
          "\u5916\u90E8"
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 4 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { color: "var(--plm-fg-3)", fontSize: 10 }, children: "\u7BC7\u5E45" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u5927\u5706 \u2265 10k" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u5C0F\u5706 < 2k" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 4 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { color: "var(--plm-fg-3)", fontSize: 10 }, children: "\u8FDE\u7EBF" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u5B9E\u7EBF \xB7 \u5F15\u7528" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u865A\u7EBF \xB7 \u7D22\u5F15" })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-zoom-stack", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-zoom-btn", onClick: () => setZoom((z) => Math.min(2.6, +(z * 1.2).toFixed(2))), children: "+" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-zoom-btn", onClick: () => setZoom((z) => Math.max(0.45, +(z / 1.2).toFixed(2))), children: "\u2212" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-zoom-btn", onClick: () => {
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }, title: "\u91CD\u7F6E\u89C6\u91CE", children: "\u2316" })
    ] })
  ] });
}
function HistoryPanel({ bodyId, history, onRefresh, onOpenFile, onRollbackFile }) {
  const commits = history?.commits || [];
  const [selectedHash, setSelectedHash] = (0, import_react.useState)(commits[0]?.hash || "");
  const [diff, setDiff] = (0, import_react.useState)(null);
  const [rollingBack, setRollingBack] = (0, import_react.useState)("");
  (0, import_react.useEffect)(() => {
    if (commits.length > 0 && (!selectedHash || !commits.some((c) => c.hash === selectedHash))) {
      setSelectedHash(commits[0].hash);
    }
  }, [commits, selectedHash]);
  (0, import_react.useEffect)(() => {
    if (!selectedHash) return;
    palimpsestRpc("memory:commitDiff", { bodyId, hash: selectedHash }).then(setDiff).catch(() => setDiff(null));
  }, [bodyId, selectedHash]);
  const weeks = (0, import_react.useMemo)(() => {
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
      const show = m !== void 0 && m !== lastM;
      if (show) lastM = m;
      return { cells: col, label: show ? MONTH_NAMES[m] : "" };
    });
  }, [history]);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-card", style: { display: "flex", flexDirection: "column", height: "100%" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-heatmap-box", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontWeight: 600 }, children: "\u6700\u8FD1\u8BB0\u5FC6\u6F14\u5316" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn plm-btn-ghost", style: { padding: "3px 8px" }, onClick: onRefresh, children: "\u5237\u65B0" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", gap: 3, overflowX: "auto" }, children: weeks.map((w, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 3 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { height: 13, fontSize: 10, color: "var(--plm-fg-3)" }, children: w.label }),
        w.cells.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `plm-heatmap-cell l${c.level}`, title: `${c.date}\uFF1A${c.count} \u6B21\u6F14\u5316` }, c.date))
      ] }, i)) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { marginTop: 8, fontSize: 11.5, color: "var(--plm-fg-3)", display: "flex", justifyContent: "space-between" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
          "\u8FC7\u53BB 6 \u4E2A\u6708\u5171 ",
          history?.totalLast6Months ?? commits.length,
          " \u6B21\u6F14\u5316"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u5C11 \xB7 \xB7 \xB7 \u591A" })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-history-body", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-commits", children: commits.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { className: `plm-commit-row ${selectedHash === c.hash ? "active" : ""}`, onClick: () => setSelectedHash(c.hash), children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 12.2, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: c.message }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 11, color: "var(--plm-fg-3)", marginTop: 2 }, children: c.relativeTime })
      ] }, c.hash)) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-diff-pane", children: diff && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { paddingBottom: 8, borderBottom: "1px solid var(--plm-border)", display: "flex", justifyContent: "space-between", gap: 8 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontWeight: 600 }, children: diff.message }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { fontSize: 11.5, color: "var(--plm-fg-3)", marginTop: 2 }, children: [
              diff.author,
              " \xB7 ",
              diff.relativeTime
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-tag", style: { fontFamily: "var(--plm-mono)", height: "fit-content" }, children: diff.shortHash })
        ] }),
        (diff.files || []).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-diff-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-diff-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { cursor: "pointer" }, onClick: () => onOpenFile?.(f.path), children: f.path }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { display: "inline-flex", alignItems: "center", gap: 8 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { color: "var(--plm-success)" }, children: [
                "+",
                f.additions
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { color: "var(--plm-danger)" }, children: [
                "-",
                f.deletions
              ] }),
              f.status !== "deleted" && onRollbackFile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "button",
                {
                  className: "plm-btn",
                  style: { padding: "1px 7px", fontSize: 11 },
                  disabled: rollingBack === f.path,
                  onClick: async () => {
                    setRollingBack(f.path);
                    try {
                      await onRollbackFile(f.path, diff.hash);
                    } finally {
                      setRollingBack("");
                    }
                  },
                  children: rollingBack === f.path ? "\u6062\u590D\u4E2D\u2026" : "\u6062\u590D\u6B64\u7248\u672C"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: f.lines.slice(0, 200).map((ln, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `plm-diff-line ${ln.type}`, children: ln.type === "hunk" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ln.text }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-ln", children: ln.oldNum ?? "" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-ln", children: ln.newNum ?? "" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: 14, textAlign: "center", flexShrink: 0 }, children: ln.type === "add" ? "+" : ln.type === "del" ? "-" : " " }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ln.text })
          ] }) }, idx)) })
        ] }, f.path))
      ] }) })
    ] })
  ] });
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
    if (tok.startsWith("`")) parts.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: tok.slice(1, -1) }, k++));
    else if (tok.startsWith("**")) parts.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: tok.slice(2, -2) }, k++));
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}
function SimpleMarkdownPreview({ text }) {
  const blocks = (0, import_react.useMemo)(() => {
    let raw = String(text || "");
    let frontmatter = "";
    const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
    if (fmMatch) {
      frontmatter = fmMatch[1].trim();
      raw = raw.slice(fmMatch[0].length);
    }
    const lines = raw.split(/\r?\n/);
    const out = [];
    if (frontmatter) out.push({ type: "fm", text: frontmatter });
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (line.trim().startsWith("```")) {
        const codeLines = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          codeLines.push(lines[i]);
          i++;
        }
        i++;
        out.push({ type: "code", text: codeLines.join("\n") });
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
      if (line.trim().startsWith("> ")) {
        const qLines = [];
        while (i < lines.length && lines[i].trim().startsWith("> ")) {
          qLines.push(lines[i].trim().slice(2));
          i++;
        }
        out.push({ type: "quote", text: qLines.join("\n") });
        continue;
      }
      if (/^\s*[-*]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*[-*]\s+/, ""));
          i++;
        }
        out.push({ type: "ul", items });
        continue;
      }
      const pLines = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,3})\s+/.test(lines[i]) && !lines[i].trim().startsWith("```") && !lines[i].trim().startsWith("> ") && !/^\s*[-*]\s+/.test(lines[i])) {
        pLines.push(lines[i]);
        i++;
      }
      out.push({ type: "p", text: pLines.join(" ") });
    }
    return out;
  }, [text]);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-md-preview", children: blocks.map((b, idx) => {
    if (b.type === "fm") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-fm-box", children: b.text }, idx);
    if (b.type === "h1") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: renderInlineMd(b.text) }, idx);
    if (b.type === "h2") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: renderInlineMd(b.text) }, idx);
    if (b.type === "h3") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: renderInlineMd(b.text) }, idx);
    if (b.type === "code") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: b.text }) }, idx);
    if (b.type === "quote") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("blockquote", { children: renderInlineMd(b.text) }, idx);
    if (b.type === "ul") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: b.items.map((it, j) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: renderInlineMd(it) }, j)) }, idx);
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: renderInlineMd(b.text) }, idx);
  }) });
}
function MemoryCenter() {
  const [activeBodyId, setActiveBodyId] = (0, import_react.useState)(() => getActiveCenterBodyId());
  const [status, setStatus] = (0, import_react.useState)(null);
  const [bodies, setBodies] = (0, import_react.useState)([]);
  const [mode, setMode] = (0, import_react.useState)("graph");
  const [files, setFiles] = (0, import_react.useState)([]);
  const [graph, setGraph] = (0, import_react.useState)({ nodes: [], edges: [] });
  const [history, setHistory] = (0, import_react.useState)({ commits: [], heatmap: { cells: [] } });
  const [facts, setFacts] = (0, import_react.useState)([]);
  const [dreams, setDreams] = (0, import_react.useState)([]);
  const [error, setError] = (0, import_react.useState)("");
  const [notice, setNotice] = (0, import_react.useState)("");
  const [selectedPath, setSelectedPath] = (0, import_react.useState)("");
  const [content, setContent] = (0, import_react.useState)("");
  const [savedContent, setSavedContent] = (0, import_react.useState)("");
  const [fileFilter, setFileFilter] = (0, import_react.useState)("");
  const [fileView, setFileView] = (0, import_react.useState)("preview");
  const [newFileName, setNewFileName] = (0, import_react.useState)("");
  const [creatingFile, setCreatingFile] = (0, import_react.useState)(false);
  const [recallQuery, setRecallQuery] = (0, import_react.useState)("");
  const [recallRes, setRecallRes] = (0, import_react.useState)(null);
  const [modal, setModal] = (0, import_react.useState)("");
  const [lintReport, setLintReport] = (0, import_react.useState)(null);
  const [editingBodyId, setEditingBodyId] = (0, import_react.useState)("");
  const [editBodyName, setEditBodyName] = (0, import_react.useState)("");
  const [editBodyTagline, setEditBodyTagline] = (0, import_react.useState)("");
  const [newBodyName, setNewBodyName] = (0, import_react.useState)("");
  const [newBodyTagline, setNewBodyTagline] = (0, import_react.useState)("");
  const [newBodyPersona, setNewBodyPersona] = (0, import_react.useState)("");
  const [mountPath, setMountPath] = (0, import_react.useState)("");
  const [mountName, setMountName] = (0, import_react.useState)("");
  const [busy, setBusy] = (0, import_react.useState)(false);
  (0, import_react.useEffect)(() => {
    return subscribePalimpsestStore(() => {
      const target = getActiveCenterBodyId();
      if (target && target !== activeBodyId) {
        setActiveBodyId(target);
      }
    });
  }, [activeBodyId]);
  const loadAll = async (targetBodyId = activeBodyId) => {
    setError("");
    try {
      const bid = targetBodyId || void 0;
      const [st, fl, gr, hi, fa, dr] = await Promise.all([
        palimpsestRpc("status", { bodyId: bid }),
        palimpsestRpc("memory:list", { bodyId: bid }),
        palimpsestRpc("memory:graph", { bodyId: bid }),
        palimpsestRpc("memory:history", { bodyId: bid, limit: 80 }),
        palimpsestRpc("facts:list", { bodyId: bid, status: "all", limit: 150 }),
        palimpsestRpc("dream:list", { bodyId: bid })
      ]);
      setStatus(st);
      setBodies(st.bodies || []);
      if (st.bodyId && st.bodyId !== activeBodyId) {
        setActiveBodyId(st.bodyId);
        setActiveCenterBodyId(st.bodyId);
      }
      setFiles(fl);
      setGraph(gr);
      setHistory(hi);
      setFacts(fa);
      setDreams(dr);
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
  (0, import_react.useEffect)(() => {
    setSelectedPath("");
    setRecallRes(null);
    loadAll(activeBodyId);
  }, [activeBodyId]);
  const openFile = async (relPath, switchTab = true, bid = activeBodyId) => {
    setSelectedPath(relPath);
    if (switchTab) setMode("files");
    try {
      const data = await palimpsestRpc("memory:read", { bodyId: bid, path: relPath });
      setContent(data.raw);
      setSavedContent(data.raw);
    } catch {
    }
  };
  const pendingDreams = dreams.filter((d) => d.status === "pending_review");
  const currentBodyColor = status?.color || "#2563eb";
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-root", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { className: "plm-header", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-title-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-dsh-dot", style: { width: 9, height: 9, background: currentBodyColor } }),
        bodies.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "select",
          {
            className: "plm-select",
            style: { width: "auto", padding: "4px 10px", fontWeight: 600, fontSize: 14.5 },
            value: activeBodyId,
            onChange: (e) => {
              setActiveBodyId(e.target.value);
              setActiveCenterBodyId(e.target.value);
            },
            "aria-label": "\u5207\u6362\u5F53\u524D\u8BB0\u5FC6\u4F53",
            children: bodies.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", { value: b.id, children: [
              b.name,
              b.isDefault ? "\uFF08\u9ED8\u8BA4\uFF09" : ""
            ] }, b.id))
          }
        ) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-title", children: status?.agentName || "\u9ED8\u8BA4\u8BB0\u5FC6\u52A9\u624B" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "plm-meta-pill", children: [
          status?.filesCount || 0,
          " \u7BC7\u8BB0\u5FC6 \xB7 ",
          status?.factsStats?.active || 0,
          " \u6761\u4E8B\u5B9E",
          status?.overLimitCount > 0 ? ` \xB7 ${status.overLimitCount} \u7BC7\u8D85\u957F` : ""
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-actions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-seg", children: [
          ["graph", "\u5173\u7CFB\u56FE"],
          ["files", "\u8BB0\u5FC6\u6587\u4EF6"],
          ["facts", "\u5173\u952E\u4E8B\u5B9E"],
          ["recall", "\u641C\u7D22\u8BB0\u5FC6"]
        ].map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: `plm-seg-btn ${mode === k ? "active" : ""}`, onClick: () => setMode(k), children: label }, k)) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: `plm-btn ${pendingDreams.length > 0 ? "plm-btn-primary" : ""}`, onClick: () => setModal("dream"), children: pendingDreams.length > 0 ? `\u5F85\u786E\u8BA4\u6574\u7406 (${pendingDreams.length})` : "\u6574\u7406\u8BB0\u5FC6" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            className: "plm-btn",
            onClick: async () => {
              setModal("lint");
              setLintReport(await palimpsestRpc("memory:lint", { bodyId: activeBodyId }));
            },
            children: "\u5065\u5EB7\u68C0\u67E5"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn", onClick: () => setModal("bodies"), children: "\u7BA1\u7406 AI" })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-body", children: [
      error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-card", style: { padding: "10px 14px", borderColor: "var(--plm-danger)", color: "var(--plm-danger)" }, children: error }),
      notice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-card", style: { padding: "8px 14px", borderColor: "var(--plm-success)", color: "var(--plm-success)", display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: notice }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn plm-btn-ghost", style: { padding: "2px 6px" }, onClick: () => setNotice(""), children: "\u77E5\u9053\u4E86" })
      ] }),
      mode === "graph" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-split", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-col", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GraphCanvas, { graph, onOpenFile: (p) => openFile(p, true) }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-col", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          HistoryPanel,
          {
            bodyId: activeBodyId,
            history,
            onRefresh: () => loadAll(activeBodyId),
            onOpenFile: (p) => openFile(p, true),
            onRollbackFile: async (filePath, hash) => {
              const res = await palimpsestRpc("memory:rollbackFile", { bodyId: activeBodyId, path: filePath, hash });
              setNotice(`\u5DF2\u5C06 ${filePath} \u5B89\u5168\u56DE\u6EDA\u81F3\u7248\u672C ${res.restoredFrom}\uFF08\u63D0\u4EA4 ${res.commitHash || "\u5B8C\u6210"}\uFF09`);
              await loadAll(activeBodyId);
            }
          }
        ) })
      ] }),
      mode === "files" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-split", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-card", style: { width: 280, flexShrink: 0, display: "flex", flexDirection: "column", overflow: "hidden" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { padding: "8px 10px", borderBottom: "1px solid var(--plm-border)", display: "flex", gap: 6 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "input",
              {
                className: "plm-input",
                style: { padding: "5px 8px", fontSize: 12.2 },
                placeholder: "\u7B5B\u9009\u8BB0\u5FC6\u6587\u4EF6\u2026",
                value: fileFilter,
                onChange: (e) => setFileFilter(e.target.value)
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                className: "plm-btn",
                style: { padding: "5px 9px", flexShrink: 0 },
                onClick: () => setCreatingFile((v) => !v),
                title: "\u65B0\u5EFA\u8BB0\u5FC6\u6587\u4EF6",
                children: "+"
              }
            )
          ] }),
          creatingFile && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "form",
            {
              style: { padding: "8px 10px", borderBottom: "1px solid var(--plm-border)", display: "flex", gap: 6, background: "var(--plm-subtle)" },
              onSubmit: async (e) => {
                e.preventDefault();
                let rel = newFileName.trim().replace(/^\/+/, "");
                if (!rel) return;
                if (!rel.endsWith(".md")) rel += ".md";
                const title = rel.split("/").pop().replace(/\.md$/, "");
                const tpl = `---
description: ${title}
---

# ${title}

`;
                setBusy(true);
                try {
                  await palimpsestRpc("memory:write", { bodyId: activeBodyId, path: rel, content: tpl, commitMessage: `memory: \u65B0\u5EFA ${rel}` });
                  setNewFileName("");
                  setCreatingFile(false);
                  setFileView("edit");
                  await loadAll(activeBodyId);
                  await openFile(rel, false, activeBodyId);
                } finally {
                  setBusy(false);
                }
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    className: "plm-input",
                    style: { padding: "4px 8px", fontSize: 12 },
                    placeholder: "\u5982 reference/notes.md",
                    value: newFileName,
                    onChange: (e) => setNewFileName(e.target.value),
                    autoFocus: true
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn plm-btn-primary", style: { padding: "4px 9px" }, type: "submit", disabled: busy, children: "\u5EFA" })
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { flex: 1, overflowY: "auto", padding: 8, display: "flex", flexDirection: "column", gap: 3 }, children: files.filter((f) => f.isMarkdown).filter((f) => !fileFilter.trim() || f.path.toLowerCase().includes(fileFilter.toLowerCase()) || (f.description || "").toLowerCase().includes(fileFilter.toLowerCase())).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "button",
            {
              onClick: () => openFile(f.path, false),
              style: {
                textAlign: "left",
                border: "none",
                borderRadius: 8,
                padding: "8px 10px",
                cursor: "pointer",
                background: selectedPath === f.path ? "var(--plm-subtle)" : "transparent",
                color: "var(--plm-fg)"
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontFamily: "var(--plm-mono)", fontSize: 12.2, fontWeight: selectedPath === f.path ? 600 : 400, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: f.path }),
                  f.tier === "core" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-tag", style: { fontSize: 10, padding: "0 5px" }, children: "\u6838\u5FC3" })
                ] }),
                f.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 11.2, color: "var(--plm-fg-3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: 2 }, children: f.description }),
                f.limit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { marginTop: 4 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 10.5, color: f.overLimit ? "var(--plm-danger)" : "var(--plm-fg-3)", fontVariantNumeric: "tabular-nums" }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u5BB9\u91CF" }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                      f.bodyChars ?? f.chars,
                      " / ",
                      f.limit
                    ] })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-cap-bar", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "div",
                    {
                      className: `plm-cap-fill ${f.overLimit ? "over" : (f.limitUsageRatio || 0) >= 0.85 ? "warn" : ""}`,
                      style: { width: `${Math.min(100, Math.round((f.limitUsageRatio || 0) * 100))}%` }
                    }
                  ) })
                ] })
              ]
            },
            f.path
          )) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-card", style: { flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { padding: "10px 14px", borderBottom: "1px solid var(--plm-border)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontFamily: "var(--plm-mono)", fontWeight: 600 }, children: selectedPath || "\u672A\u9009\u62E9\u6587\u4EF6" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-seg", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: `plm-seg-btn ${fileView === "preview" ? "active" : ""}`, onClick: () => setFileView("preview"), children: "\u9605\u8BFB" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: `plm-seg-btn ${fileView === "edit" ? "active" : ""}`, onClick: () => setFileView("edit"), children: "\u7F16\u8F91" })
              ] }),
              fileView === "edit" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "button",
                {
                  className: "plm-btn plm-btn-primary",
                  disabled: content === savedContent || busy,
                  onClick: async () => {
                    setBusy(true);
                    try {
                      await palimpsestRpc("memory:write", { bodyId: activeBodyId, path: selectedPath, content, commitMessage: `memory: \u66F4\u65B0 ${selectedPath}` });
                      setSavedContent(content);
                      await loadAll(activeBodyId);
                    } finally {
                      setBusy(false);
                    }
                  },
                  children: busy ? "\u4FDD\u5B58\u4E2D\u2026" : "\u4FDD\u5B58\u5E76\u63D0\u4EA4"
                }
              )
            ] })
          ] }),
          fileView === "preview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SimpleMarkdownPreview, { text: content }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "textarea",
            {
              className: "plm-textarea",
              style: { flex: 1, border: "none", borderRadius: 0, padding: 16 },
              value: content,
              onChange: (e) => setContent(e.target.value)
            }
          )
        ] })
      ] }),
      mode === "facts" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-card", style: { flex: 1, overflowY: "auto", padding: 14, display: "flex", flexDirection: "column", gap: 10 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontWeight: 600 }, children: "\u5173\u952E\u4E8B\u5B9E\uFF08\u81EA\u52A8\u8FFD\u8E2A\u6700\u65B0\u72B6\u6001\u4E0E\u5386\u53F2\u53D8\u5316\uFF09" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "button",
            {
              className: "plm-btn",
              onClick: async () => {
                await palimpsestRpc("facts:extractHeuristic", { bodyId: activeBodyId });
                loadAll(activeBodyId);
              },
              children: "\u81EA\u52A8\u6574\u7406\u4E8B\u5B9E"
            }
          )
        ] }),
        facts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { color: "var(--plm-fg-3)", padding: 24, textAlign: "center" }, children: "\u6682\u65E0\u8BB0\u5F55\u7684\u5173\u952E\u4E8B\u5B9E\u3002" }) : facts.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "div",
          {
            style: {
              padding: "10px 12px",
              borderRadius: 9,
              border: "1px solid var(--plm-border)",
              background: f.status === "superseded" ? "transparent" : "var(--plm-subtle)",
              opacity: f.status === "superseded" ? 0.65 : 1
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `plm-tag ${f.status === "active" ? "plm-tag-ok" : "plm-tag-warn"}`, children: f.status === "active" ? "\u6700\u65B0" : "\u5DF2\u66F4\u65B0" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: f.subject }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { color: "var(--plm-fg-3)" }, children: "\xB7" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: f.predicate })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { marginTop: 6, textDecoration: f.status === "superseded" ? "line-through" : "none" }, children: f.object }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { marginTop: 5, fontSize: 11.5, color: "var(--plm-fg-3)", display: "flex", gap: 12 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                  f.valid_from || f.recorded_at?.slice(0, 10),
                  f.valid_to ? ` \u2192 ${f.valid_to}` : " \u2192 \u81F3\u4ECA"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { cursor: "pointer", color: "var(--plm-primary)", fontFamily: "var(--plm-mono)" }, onClick: () => openFile(f.source_path, true), children: [
                  "\u6765\u6E90\uFF1A",
                  f.source_path
                ] })
              ] })
            ]
          },
          f.id
        ))
      ] }),
      mode === "recall" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { flex: 1, minHeight: 0, display: "flex", flexDirection: "column", gap: 12 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "form",
          {
            className: "plm-card",
            style: { padding: 12, display: "flex", gap: 10 },
            onSubmit: async (e) => {
              e.preventDefault();
              if (!recallQuery.trim()) return;
              setRecallRes(await palimpsestRpc("memory:search", { bodyId: activeBodyId, query: recallQuery, topK: 8 }));
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "input",
                {
                  className: "plm-input",
                  placeholder: "\u8F93\u5165\u5173\u952E\u8BCD\u6216\u95EE\u9898\uFF0C\u641C\u7D22 TA \u8BB0\u5F97\u7684\u5185\u5BB9\u2026",
                  value: recallQuery,
                  onChange: (e) => setRecallQuery(e.target.value)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn plm-btn-primary", type: "submit", children: "\u641C\u7D22" })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-card", style: { flex: 1, overflowY: "auto", padding: 14, display: "flex", flexDirection: "column", gap: 10 }, children: [
          !recallRes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { color: "var(--plm-fg-3)", textAlign: "center", padding: 32 }, children: "\u8F93\u5165\u60F3\u67E5\u7684\u4E8B\u60C5\uFF0C\u7ACB\u523B\u67E5\u770B\u76F8\u5173\u7684\u8BB0\u5FC6\u7247\u6BB5\u3002" }),
          recallRes && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "plm-tag", children: [
                "\u627E\u5230 ",
                recallRes.results?.length || 0,
                " \u6761\u76F8\u5173\u8BB0\u5FC6"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "plm-tag plm-tag-info", children: [
                recallRes.debug?.elapsedMs,
                " ms"
              ] })
            ] }),
            (recallRes.results || []).map((r, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { padding: 12, borderRadius: 10, border: "1px solid var(--plm-border)", background: "var(--plm-subtle)" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { style: { fontFamily: "var(--plm-mono)", fontSize: 12.5 }, children: [
                  "#",
                  idx + 1,
                  " ",
                  r.path,
                  " (L",
                  r.lineStart,
                  "-L",
                  r.lineEnd,
                  ")"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn", style: { padding: "3px 9px" }, onClick: () => openFile(r.path, true), children: "\u67E5\u770B\u539F\u6587" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" }, children: [
                r.ftsRank && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-tag", children: "\u5173\u952E\u8BCD\u5339\u914D" }),
                r.vecRank && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-tag", children: "\u8BED\u4E49\u76F8\u5173" }),
                r.pprRank && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-tag plm-tag-info", children: "\u5173\u8054\u8BB0\u5FC6" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", { style: { margin: "8px 0 0", padding: 10, borderRadius: 8, background: "var(--plm-canvas)", fontSize: 12, whiteSpace: "pre-wrap", fontFamily: "var(--plm-mono)" }, children: r.snippet })
            ] }, idx))
          ] })
        ] })
      ] })
    ] }),
    modal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-modal-backdrop", onClick: () => setModal(""), children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-modal", onClick: (e) => e.stopPropagation(), children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-modal-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { style: { fontSize: 15 }, children: modal === "dream" ? "\u6574\u7406\u8BB0\u5FC6" : modal === "lint" ? "\u8BB0\u5FC6\u5065\u5EB7\u68C0\u67E5" : "\u7BA1\u7406\u8BB0\u5FC6 AI" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn plm-btn-ghost", onClick: () => setModal(""), children: "\u5173\u95ED" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-modal-body", children: [
        modal === "dream" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 12 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { color: "var(--plm-fg-2)", fontSize: 12.5 }, children: "\u81EA\u52A8\u6574\u7406\u8BB0\u5FC6\u683C\u5F0F\u5E76\u4FDD\u5B58\u7248\u672C\uFF0C\u6709\u9700\u8981\u65F6\u53EF\u5728\u300C\u5173\u7CFB\u56FE \u2192 \u5386\u53F2\u300D\u4E2D\u4E00\u952E\u6062\u590D" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                className: "plm-btn plm-btn-primary",
                disabled: busy,
                onClick: async () => {
                  setBusy(true);
                  try {
                    await palimpsestRpc("dream:run", { bodyId: activeBodyId, forceLintOnly: true, mergePolicy: "auto" });
                    await loadAll(activeBodyId);
                  } finally {
                    setBusy(false);
                  }
                },
                children: busy ? "\u6574\u7406\u4E2D\u2026" : "\u7ACB\u5373\u6574\u7406"
              }
            )
          ] }),
          dreams.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { color: "var(--plm-fg-3)", padding: 16 }, children: "\u6682\u65E0\u6574\u7406\u8BB0\u5F55\u3002" }),
          dreams.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-card", style: { padding: 12 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: d.summary || d.id }),
                " ",
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-tag", children: d.status === "merged" ? "\u5DF2\u6574\u7406" : d.status === "pending_review" ? "\u5F85\u786E\u8BA4" : d.status === "no_changes" ? "\u65E0\u9700\u53D8\u66F4" : d.status })
              ] }),
              d.status === "pending_review" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 6 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn plm-btn-danger", onClick: async () => {
                  await palimpsestRpc("dream:reject", { bodyId: activeBodyId, runId: d.id });
                  loadAll(activeBodyId);
                }, children: "\u653E\u5F03" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn plm-btn-primary", onClick: async () => {
                  await palimpsestRpc("dream:approve", { bodyId: activeBodyId, runId: d.id });
                  loadAll(activeBodyId);
                }, children: "\u5E94\u7528\u66F4\u6539" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { fontSize: 12, color: "var(--plm-fg-3)", marginTop: 4 }, children: [
              "\u66F4\u65B0 ",
              d.files?.length || 0,
              " \u7BC7\u8BB0\u5FC6"
            ] })
          ] }, d.id))
        ] }),
        modal === "lint" && lintReport && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
              "\u5065\u5EB7\u8BC4\u5206\uFF1A",
              lintReport.score,
              " / 100"
            ] }),
            lintReport.issues.some((i) => i.fixable) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                className: "plm-btn plm-btn-primary",
                onClick: async () => {
                  const res = await palimpsestRpc("memory:autoFixLint", { bodyId: activeBodyId });
                  setLintReport(res.after);
                  loadAll(activeBodyId);
                },
                children: "\u4E00\u952E\u81EA\u52A8\u4FEE\u590D"
              }
            )
          ] }),
          lintReport.issues.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { color: "var(--plm-success)" }, children: "\u5168\u90E8\u8BB0\u5FC6\u6587\u4EF6\u72B6\u6001\u826F\u597D\uFF0C\u65E0\u9700\u4FEE\u590D\u3002" }) : lintReport.issues.map((iss) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { padding: "8px 10px", borderRadius: 8, background: "var(--plm-subtle)", fontSize: 12.5 }, children: iss.message }, iss.id))
        ] }),
        modal === "bodies" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 16 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontWeight: 600, fontSize: 13 }, children: "\u6211\u7684\u8BB0\u5FC6 AI\uFF08\u65B0\u5EFA\u5BF9\u8BDD\u9ED8\u8BA4\u4F7F\u7528\u300C\u9ED8\u8BA4\u300D\u9879\uFF09" }),
            bodies.map((b) => {
              const isEditing = editingBodyId === b.id;
              return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "div",
                {
                  style: {
                    padding: "10px 12px",
                    borderRadius: 10,
                    border: "1px solid var(--plm-border)",
                    background: b.id === activeBodyId ? "var(--plm-subtle)" : "transparent",
                    display: "flex",
                    flexDirection: "column",
                    gap: 8
                  },
                  children: isEditing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 8 }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        "input",
                        {
                          className: "plm-input",
                          placeholder: "\u81EA\u5B9A\u4E49\u540D\u79F0\uFF08\u5982\uFF1A\u6893\u6E05\u3001\u5DE5\u4F5C\u52A9\u624B\uFF09",
                          value: editBodyName,
                          onChange: (e) => setEditBodyName(e.target.value),
                          autoFocus: true
                        }
                      ),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        "input",
                        {
                          className: "plm-input",
                          placeholder: "\u4E00\u53E5\u8BDD\u4ECB\u7ECD\uFF08\u53EF\u9009\uFF09",
                          value: editBodyTagline,
                          onChange: (e) => setEditBodyTagline(e.target.value)
                        }
                      )
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", justifyContent: "flex-end", gap: 6 }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn", onClick: () => setEditingBodyId(""), children: "\u53D6\u6D88" }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        "button",
                        {
                          className: "plm-btn plm-btn-primary",
                          disabled: busy || !editBodyName.trim(),
                          onClick: async () => {
                            setBusy(true);
                            try {
                              await palimpsestRpc("bodies:update", {
                                bodyId: b.id,
                                name: editBodyName.trim(),
                                tagline: editBodyTagline.trim()
                              });
                              setEditingBodyId("");
                              await refreshBodies();
                              await loadAll(activeBodyId);
                            } finally {
                              setBusy(false);
                            }
                          },
                          children: "\u4FDD\u5B58\u540D\u79F0"
                        }
                      )
                    ] })
                  ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { minWidth: 0 }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 7, fontWeight: 600 }, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-dsh-dot", style: { background: b.color || "#2563eb" } }),
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: b.name }),
                        b.isDefault && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-tag plm-tag-ok", children: "\u9ED8\u8BA4" }),
                        b.mounted && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-tag", children: "\u672C\u5730\u5BFC\u5165" })
                      ] }),
                      b.tagline && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 12, color: "var(--plm-fg-2)", marginTop: 2 }, children: b.tagline }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 11, color: "var(--plm-fg-3)", fontFamily: "var(--plm-mono)", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: b.memoryDir })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 6, flexShrink: 0 }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        "button",
                        {
                          className: "plm-btn",
                          onClick: () => {
                            setEditingBodyId(b.id);
                            setEditBodyName(b.name || "");
                            setEditBodyTagline(b.tagline || "");
                          },
                          children: "\u6539\u540D"
                        }
                      ),
                      !b.isDefault && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        "button",
                        {
                          className: "plm-btn",
                          disabled: busy,
                          onClick: async () => {
                            setBusy(true);
                            try {
                              await palimpsestRpc("bodies:update", { bodyId: b.id, setAsDefault: true });
                              await refreshBodies();
                              await loadAll(activeBodyId);
                            } finally {
                              setBusy(false);
                            }
                          },
                          children: "\u8BBE\u4E3A\u9ED8\u8BA4"
                        }
                      ),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        "button",
                        {
                          className: "plm-btn",
                          onClick: () => {
                            setActiveBodyId(b.id);
                            setActiveCenterBodyId(b.id);
                            setModal("");
                          },
                          children: "\u67E5\u770B"
                        }
                      ),
                      bodies.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        "button",
                        {
                          className: "plm-btn plm-btn-danger",
                          disabled: busy,
                          title: "\u4EC5\u4ECE\u5217\u8868\u79FB\u9664\uFF0C\u4E0D\u4F1A\u5220\u9664\u672C\u5730\u8BB0\u5FC6\u6587\u4EF6",
                          onClick: async () => {
                            setBusy(true);
                            try {
                              const res = await palimpsestRpc("bodies:delete", { bodyId: b.id });
                              await refreshBodies();
                              const nextId = b.id === activeBodyId ? res.defaultBodyId : activeBodyId;
                              setActiveBodyId(nextId);
                              setActiveCenterBodyId(nextId);
                              await loadAll(nextId);
                            } finally {
                              setBusy(false);
                            }
                          },
                          children: "\u79FB\u9664"
                        }
                      )
                    ] })
                  ] })
                },
                b.id
              );
            })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { borderTop: "1px solid var(--plm-border)", paddingTop: 14, display: "flex", flexDirection: "column", gap: 8 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontWeight: 600, fontSize: 13 }, children: "\u65B0\u5EFA\u8BB0\u5FC6 AI" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 8 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { className: "plm-input", placeholder: "\u7ED9 TA \u8D77\u4E2A\u540D\u5B57\uFF08\u5982\uFF1A\u6893\u6E05\u3001\u5DE5\u4F5C\u642D\u6863\uFF09", value: newBodyName, onChange: (e) => setNewBodyName(e.target.value) }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { className: "plm-input", placeholder: "\u4E00\u53E5\u8BDD\u4ECB\u7ECD\uFF08\u53EF\u9009\uFF09", value: newBodyTagline, onChange: (e) => setNewBodyTagline(e.target.value) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "textarea",
              {
                className: "plm-textarea",
                rows: 3,
                placeholder: "\u6027\u683C\u4E0E\u6C9F\u901A\u98CE\u683C\u8BF4\u660E\uFF08\u53EF\u9009\uFF09",
                value: newBodyPersona,
                onChange: (e) => setNewBodyPersona(e.target.value)
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", justifyContent: "flex-end" }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                className: "plm-btn plm-btn-primary",
                disabled: busy || !newBodyName.trim(),
                onClick: async () => {
                  setBusy(true);
                  try {
                    const created = await palimpsestRpc("bodies:create", {
                      name: newBodyName.trim(),
                      tagline: newBodyTagline.trim(),
                      personaPrompt: newBodyPersona.trim()
                    });
                    setNewBodyName("");
                    setNewBodyTagline("");
                    setNewBodyPersona("");
                    await refreshBodies();
                    setActiveBodyId(created.bodyId);
                    setActiveCenterBodyId(created.bodyId);
                    setModal("");
                  } catch (err) {
                    setError(err.message);
                  } finally {
                    setBusy(false);
                  }
                },
                children: busy ? "\u521B\u5EFA\u4E2D\u2026" : "\u521B\u5EFA"
              }
            ) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { borderTop: "1px solid var(--plm-border)", paddingTop: 14, display: "flex", flexDirection: "column", gap: 8 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontWeight: 600, fontSize: 13 }, children: "\u5BFC\u5165\u5DF2\u6709\u672C\u5730\u8BB0\u5FC6\u76EE\u5F55" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 12, color: "var(--plm-fg-3)" }, children: "\u586B\u5165\u672C\u5730\u8BB0\u5FC6\u6587\u4EF6\u5939\u8DEF\u5F84\uFF0C\u539F\u5730\u65E0\u635F\u8BFB\u53D6\u5E76\u4FDD\u7559\u6240\u6709\u5386\u53F2\u8BB0\u5F55\u3002" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 8 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { className: "plm-input", placeholder: "\u672C\u5730\u8DEF\u5F84\uFF0C\u5982 ~/Desktop/my-memory", value: mountPath, onChange: (e) => setMountPath(e.target.value) }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { className: "plm-input", style: { width: 170, flexShrink: 0 }, placeholder: "\u81EA\u5B9A\u4E49\u540D\u5B57\uFF08\u53EF\u9009\uFF09", value: mountName, onChange: (e) => setMountName(e.target.value) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", justifyContent: "flex-end" }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                className: "plm-btn",
                disabled: busy || !mountPath.trim(),
                onClick: async () => {
                  setBusy(true);
                  try {
                    const mounted = await palimpsestRpc("bodies:mount", {
                      path: mountPath.trim(),
                      name: mountName.trim()
                    });
                    setMountPath("");
                    setMountName("");
                    await refreshBodies();
                    setActiveBodyId(mounted.bodyId);
                    setActiveCenterBodyId(mounted.bodyId);
                    setModal("");
                  } catch (err) {
                    setError(err.message);
                  } finally {
                    setBusy(false);
                  }
                },
                children: busy ? "\u5BFC\u5165\u4E2D\u2026" : "\u5BFC\u5165"
              }
            ) })
          ] })
        ] })
      ] })
    ] }) })
  ] });
}

// plugin/client/SessionMemoryControls.jsx
var import_react2 = __toESM(require("react"), 1);
var import_react_dom = require("react-dom");
var import_jsx_runtime2 = require("react/jsx-runtime");
function useSessionMemory(sessionId) {
  const [, force] = (0, import_react2.useState)(0);
  (0, import_react2.useEffect)(() => {
    const unsub = subscribePalimpsestStore(() => force((v) => v + 1));
    ensureBodiesLoaded().catch(() => {
    });
    if (sessionId) refreshSessionState(sessionId).catch(() => {
    });
    return unsub;
  }, [sessionId]);
  const bodiesSnap = getBodiesSnapshot();
  const defaultBody = bodiesSnap.bodies.find((b) => b.id === bodiesSnap.defaultBodyId) || bodiesSnap.bodies[0];
  const state = getCachedSessionState(sessionId) || {
    sessionId: sessionId || "__default__",
    mode: bodiesSnap.defaultMode || "body",
    locked: false,
    bodyId: defaultBody?.id || null,
    bodyName: defaultBody?.name || "\u9ED8\u8BA4\u8BB0\u5FC6\u52A9\u624B",
    bodyColor: defaultBody?.color || "#2563eb",
    lastRecall: null
  };
  return {
    state,
    bodies: bodiesSnap.bodies || [],
    heroActive: isHeroMounted(sessionId)
  };
}
function ChevronDown() {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { width: "11", height: "11", viewBox: "0 0 12 12", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M3 4.5L6 7.5L9 4.5" }) });
}
function MemoryPopover({ anchorEl, placement = "down", onClose, children }) {
  const [pos, setPos] = (0, import_react2.useState)(null);
  const popRef = (0, import_react2.useRef)(null);
  (0, import_react2.useEffect)(() => {
    if (!anchorEl) return;
    const calc = () => {
      const rect = anchorEl.getBoundingClientRect();
      const width = 264;
      let left = placement === "down-right" ? rect.right - width : rect.left;
      left = Math.max(10, Math.min(window.innerWidth - width - 10, left));
      if (placement === "up") {
        setPos({ left, bottom: Math.max(10, window.innerHeight - rect.top + 8), top: "auto" });
      } else {
        setPos({ left, top: Math.min(window.innerHeight - 160, rect.bottom + 8), bottom: "auto" });
      }
    };
    calc();
    window.addEventListener("resize", calc);
    const onDown = (e) => {
      if (anchorEl.contains(e.target)) return;
      if (popRef.current && popRef.current.contains(e.target)) return;
      onClose?.();
    };
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", calc);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [anchorEl, placement, onClose]);
  if (!pos || typeof document === "undefined") return null;
  return (0, import_react_dom.createPortal)(
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "div",
      {
        ref: popRef,
        className: "plm-dsh-popover",
        style: { left: pos.left, top: pos.top, bottom: pos.bottom },
        children
      }
    ),
    document.body
  );
}
function HeroMemorySelector({ sessionId }) {
  const { state, bodies } = useSessionMemory(sessionId);
  const [open, setOpen] = (0, import_react2.useState)(false);
  const [busy, setBusy] = (0, import_react2.useState)(false);
  const [errMsg, setErrMsg] = (0, import_react2.useState)("");
  const btnRef = (0, import_react2.useRef)(null);
  (0, import_react2.useEffect)(() => {
    markHeroMounted(sessionId, true);
    return () => markHeroMounted(sessionId, false);
  }, [sessionId]);
  const selectMode = async (patch) => {
    setBusy(true);
    setErrMsg("");
    try {
      await updateSessionState(sessionId, patch);
      setOpen(false);
    } catch (err) {
      setErrMsg(err?.message || "\u5F53\u524D\u5BF9\u8BDD\u5DF2\u9501\u5B9A\uFF0C\u65E0\u6CD5\u5207\u6362");
      refreshSessionState(sessionId).catch(() => {
      });
    } finally {
      setBusy(false);
    }
  };
  const label = state.mode === "body" ? state.bodyName || "\u8BB0\u5FC6\u52A9\u624B" : "\u65E0\u8BB0\u5FC6";
  if (state.locked) {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
      "span",
      {
        className: `plm-dsh-readonly ${state.mode === "stateless" ? "is-stateless" : ""}`,
        title: "\u5BF9\u8BDD\u5DF2\u5F00\u59CB\uFF0C\u5982\u9700\u5207\u6362\u8BF7\u65B0\u5EFA\u5BF9\u8BDD",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "span",
            {
              className: `plm-dsh-dot ${state.mode === "stateless" ? "stateless" : ""}`,
              style: state.mode === "body" ? { background: state.bodyColor || "#2563eb" } : void 0
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: label })
        ]
      }
    );
  }
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
      "button",
      {
        ref: btnRef,
        type: "button",
        className: `plm-dsh-trigger plm-dsh-trigger-hero ${state.mode === "stateless" ? "is-stateless" : ""}`,
        onClick: () => {
          setErrMsg("");
          refreshBodies().catch(() => {
          });
          refreshSessionState(sessionId).catch(() => {
          });
          setOpen((v) => !v);
        },
        title: "\u5F00\u59CB\u5BF9\u8BDD\u524D\u53EF\u9009\u62E9\u8BB0\u5FC6 AI \u6216\u65E0\u8BB0\u5FC6",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "span",
            {
              className: `plm-dsh-dot ${state.mode === "stateless" ? "stateless" : ""}`,
              style: state.mode === "body" ? { background: state.bodyColor || "#2563eb" } : void 0
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: label }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ChevronDown, {})
        ]
      }
    ),
    open && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(MemoryPopover, { anchorEl: btnRef.current, placement: "down", onClose: () => setOpen(false), children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-dsh-pop-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u9009\u62E9\u8BB0\u5FC6" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-dsh-pop-sub", children: "\u5F00\u59CB\u5BF9\u8BDD\u540E\u9501\u5B9A" })
      ] }),
      errMsg && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-dsh-pop-err", children: errMsg }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-dsh-pop-list", children: bodies.map((b) => {
        const active = state.mode === "body" && state.bodyId === b.id;
        return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
          "button",
          {
            type: "button",
            disabled: busy,
            className: `plm-dsh-pop-item ${active ? "active" : ""}`,
            onClick: () => selectMode({ mode: "body", bodyId: b.id }),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-dsh-dot", style: { background: b.color || "#2563eb" } }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "plm-dsh-pop-item-main", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "plm-dsh-pop-item-title", children: [
                  b.name,
                  b.isDefault && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-dsh-mini-badge", children: "\u9ED8\u8BA4" })
                ] }),
                b.tagline && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-dsh-pop-item-desc", children: b.tagline })
              ] }),
              active && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-dsh-check", children: "\u2713" })
            ]
          },
          b.id
        );
      }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-dsh-pop-divider" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
        "button",
        {
          type: "button",
          disabled: busy,
          className: `plm-dsh-pop-item ${state.mode === "stateless" ? "active" : ""}`,
          onClick: () => selectMode({ mode: "stateless" }),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-dsh-dot stateless" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "plm-dsh-pop-item-main", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-dsh-pop-item-title", children: "\u65E0\u8BB0\u5FC6" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-dsh-pop-item-desc", children: "\u7EAF\u5BF9\u8BDD\uFF0C\u4E0D\u8BFB\u53D6\u4E5F\u4E0D\u8BB0\u5F55\u8BB0\u5FC6" })
            ] }),
            state.mode === "stateless" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-dsh-check", children: "\u2713" })
          ]
        }
      )
    ] })
  ] });
}
function ComposerMemoryBadge({ sessionId }) {
  const { state, heroActive } = useSessionMemory(sessionId);
  if (heroActive && !state.locked) return null;
  const label = state.mode === "body" ? state.bodyName || "\u8BB0\u5FC6\u52A9\u624B" : "\u65E0\u8BB0\u5FC6";
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
    "span",
    {
      className: `plm-dsh-readonly ${state.mode === "stateless" ? "is-stateless" : ""}`,
      title: state.mode === "body" ? `\u5F53\u524D\u7531\u300C${label}\u300D\u966A\u4F34\u8BB0\u5FC6\uFF0C\u5982\u9700\u5207\u6362\u8BF7\u65B0\u5EFA\u5BF9\u8BDD` : "\u5F53\u524D\u4E3A\u65E0\u8BB0\u5FC6\u5BF9\u8BDD\uFF0C\u5982\u9700\u542F\u7528\u8BB0\u5FC6\u8BF7\u65B0\u5EFA\u5BF9\u8BDD",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "span",
          {
            className: `plm-dsh-dot ${state.mode === "stateless" ? "stateless" : ""}`,
            style: state.mode === "body" ? { background: state.bodyColor || "#2563eb" } : void 0
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: label })
      ]
    }
  );
}
function HeaderRecallBadge({ sessionId }) {
  const { state } = useSessionMemory(sessionId);
  const [open, setOpen] = (0, import_react2.useState)(false);
  const btnRef = (0, import_react2.useRef)(null);
  (0, import_react2.useEffect)(() => {
    if (!open || !sessionId) return;
    refreshSessionState(sessionId).catch(() => {
    });
  }, [open, sessionId]);
  if (state.mode !== "body") return null;
  const hits = (state.lastRecall?.hitsCount || 0) + (state.lastRecall?.factsCount || 0);
  if (hits === 0 && !open) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
      "button",
      {
        ref: btnRef,
        type: "button",
        className: "plm-dsh-header-pill",
        onClick: () => {
          if (sessionId) refreshSessionState(sessionId).catch(() => {
          });
          setOpen((v) => !v);
        },
        title: "\u67E5\u770B\u672C\u8F6E\u60F3\u8D77\u7684\u8BB0\u5FC6",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-dsh-dot", style: { background: state.bodyColor || "#2563eb" } }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
            "\u60F3\u8D77 ",
            hits,
            " \u6761\u8BB0\u5FC6"
          ] })
        ]
      }
    ),
    open && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(MemoryPopover, { anchorEl: btnRef.current, placement: "down-right", onClose: () => setOpen(false), children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-dsh-pop-head", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { display: "inline-flex", alignItems: "center", gap: 6 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-dsh-dot", style: { background: state.bodyColor || "#2563eb" } }),
        state.bodyName,
        " \xB7 \u672C\u8F6E\u8BB0\u5FC6"
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-dsh-recall-list", children: [
        (state.lastRecall?.facts || []).map((f) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-dsh-recall-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-dsh-recall-path", children: [
            "\u4E8B\u5B9E \xB7 ",
            f.subject,
            " \xB7 ",
            f.predicate
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-dsh-recall-snippet", children: f.object })
        ] }, f.id)),
        (state.lastRecall?.results || []).map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-dsh-recall-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-dsh-recall-path", children: [
            r.path,
            " (L",
            r.lineStart,
            "-",
            r.lineEnd,
            ")"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-dsh-recall-snippet", children: String(r.snippet || "").slice(0, 110) })
        ] }, `${r.path}:${r.lineStart}:${i}`))
      ] })
    ] })
  ] });
}

// raw-css:plugin/client/styles.css
var styles_default = '/* Palimpsest \xB7 DeepSeek Harness \u539F\u751F\u4E2D\u6027\u7F8E\u5B66\u6837\u5F0F\uFF08100% \u6D88\u8D39 --dsw-* \u5BBF\u4E3B\u8BBE\u8BA1\u4EE4\u724C\uFF0C\u96F6 AI \u7D2B\uFF09 */\n\n.plm-root {\n  --plm-bg: var(--dsw-alias-bg-base, #ffffff);\n  --plm-subtle: var(--dsw-alias-bg-subtle, #f7f8fa);\n  --plm-elevated: var(--dsw-alias-bg-elevated, #ffffff);\n  --plm-hover: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.045));\n  --plm-border: var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.09));\n  --plm-border-strong: var(--dsw-alias-border-l3, rgba(15, 23, 42, 0.16));\n  --plm-fg: var(--dsw-alias-label-primary, #17191f);\n  --plm-fg-2: var(--dsw-alias-label-secondary, #5a6070);\n  --plm-fg-3: var(--dsw-alias-label-tertiary, #8c92a2);\n  --plm-primary: var(--dsw-alias-state-business-primary, #2563eb);\n  --plm-primary-soft: rgba(37, 99, 235, 0.1);\n  --plm-canvas: var(--dsw-alias-bg-subtle, #fafbfc);\n  --plm-dot: rgba(128, 134, 150, 0.22);\n  --plm-success: #16a34a;\n  --plm-success-soft: rgba(22, 163, 74, 0.12);\n  --plm-warning: #d97706;\n  --plm-warning-soft: rgba(217, 119, 6, 0.12);\n  --plm-danger: #dc2626;\n  --plm-danger-soft: rgba(220, 38, 38, 0.12);\n\n  --plm-heat-0: rgba(128, 134, 150, 0.12);\n  --plm-heat-1: rgba(59, 130, 246, 0.28);\n  --plm-heat-2: rgba(59, 130, 246, 0.5);\n  --plm-heat-3: rgba(37, 99, 235, 0.74);\n  --plm-heat-4: rgba(29, 78, 216, 0.96);\n\n  --plm-diff-add-bg: rgba(34, 197, 94, 0.13);\n  --plm-diff-add-fg: #15803d;\n  --plm-diff-del-bg: rgba(239, 68, 68, 0.12);\n  --plm-diff-del-fg: #b91c1c;\n\n  --plm-mono: "SF Mono", ui-monospace, Menlo, Monaco, Consolas, monospace;\n\n  height: 100%;\n  width: 100%;\n  display: flex;\n  flex-direction: column;\n  background: var(--plm-bg);\n  color: var(--plm-fg);\n  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Helvetica Neue", sans-serif;\n  font-size: 13.5px;\n  line-height: 1.55;\n  padding-top: var(--dsh-frame-top-clearance, 0px);\n  box-sizing: border-box;\n  overflow: hidden;\n}\n\nbody[data-ds-dark-theme] .plm-root,\n:root[data-theme="dark"] .plm-root {\n  --plm-bg: var(--dsw-alias-bg-base, #141518);\n  --plm-subtle: var(--dsw-alias-bg-subtle, #1b1c20);\n  --plm-elevated: var(--dsw-alias-bg-elevated, #212227);\n  --plm-hover: var(--dsw-alias-interactive-bg-hover, rgba(255, 255, 255, 0.06));\n  --plm-border: var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.08));\n  --plm-border-strong: var(--dsw-alias-border-l3, rgba(255, 255, 255, 0.15));\n  --plm-fg: var(--dsw-alias-label-primary, #eceef2);\n  --plm-fg-2: var(--dsw-alias-label-secondary, #9ea4b2);\n  --plm-fg-3: var(--dsw-alias-label-tertiary, #6d7382);\n  --plm-primary: var(--dsw-alias-state-business-primary, #60a5fa);\n  --plm-primary-soft: rgba(96, 165, 250, 0.15);\n  --plm-canvas: #121316;\n  --plm-dot: rgba(255, 255, 255, 0.1);\n  --plm-diff-add-fg: #86efac;\n  --plm-diff-del-fg: #fca5a5;\n}\n\n.plm-root * {\n  box-sizing: border-box;\n}\n\n.plm-header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 14px 22px 12px;\n  border-bottom: 1px solid var(--plm-border);\n  flex-shrink: 0;\n  flex-wrap: wrap;\n}\n\n.plm-title-row {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n}\n\n.plm-title {\n  font-size: 16px;\n  font-weight: 600;\n  letter-spacing: -0.015em;\n}\n\n.plm-meta-pill {\n  font-size: 12px;\n  color: var(--plm-fg-2);\n  padding: 2px 9px;\n  border-radius: 99px;\n  background: var(--plm-subtle);\n  border: 1px solid var(--plm-border);\n  font-variant-numeric: tabular-nums;\n}\n\n.plm-actions {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n\n.plm-seg {\n  display: inline-flex;\n  background: var(--plm-subtle);\n  border: 1px solid var(--plm-border);\n  border-radius: 9px;\n  padding: 2px;\n  gap: 2px;\n}\n\n.plm-seg-btn {\n  border: none;\n  background: transparent;\n  color: var(--plm-fg-2);\n  padding: 5px 11px;\n  font-size: 12.5px;\n  font-weight: 500;\n  border-radius: 7px;\n  cursor: pointer;\n  transition: background 120ms ease, color 120ms ease;\n}\n\n.plm-seg-btn.active {\n  background: var(--plm-elevated);\n  color: var(--plm-fg);\n  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);\n}\n\n.plm-btn {\n  border: 1px solid var(--plm-border);\n  background: var(--plm-elevated);\n  color: var(--plm-fg);\n  border-radius: 8px;\n  padding: 6px 12px;\n  font-size: 12.5px;\n  font-weight: 500;\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  cursor: pointer;\n  transition: background 120ms ease, border-color 120ms ease;\n}\n\n.plm-btn:hover:not(:disabled) {\n  background: var(--plm-hover);\n  border-color: var(--plm-border-strong);\n}\n\n.plm-btn:disabled {\n  opacity: 0.45;\n  cursor: not-allowed;\n}\n\n.plm-btn-primary {\n  background: var(--plm-fg);\n  color: var(--plm-bg);\n  border-color: var(--plm-fg);\n}\n\n.plm-btn-primary:hover:not(:disabled) {\n  opacity: 0.88;\n  background: var(--plm-fg);\n}\n\n.plm-btn-danger {\n  background: var(--plm-danger-soft);\n  border-color: rgba(220, 38, 38, 0.3);\n  color: var(--plm-danger);\n}\n\n.plm-btn-ghost {\n  border-color: transparent;\n  background: transparent;\n  color: var(--plm-fg-2);\n}\n\n.plm-body {\n  flex: 1;\n  min-height: 0;\n  padding: 16px 22px 20px;\n  display: flex;\n  flex-direction: column;\n  gap: 14px;\n  overflow: hidden;\n}\n\n.plm-split {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  gap: 14px;\n  overflow: hidden;\n}\n\n.plm-col {\n  flex: 1 1 50%;\n  min-width: 0;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n}\n\n.plm-card {\n  background: var(--plm-elevated);\n  border: 1px solid var(--plm-border);\n  border-radius: 12px;\n  overflow: hidden;\n}\n\n.plm-input,\n.plm-textarea,\n.plm-select {\n  width: 100%;\n  background: var(--plm-bg);\n  color: var(--plm-fg);\n  border: 1px solid var(--plm-border-strong);\n  border-radius: 8px;\n  padding: 8px 11px;\n  font-family: inherit;\n  font-size: 13px;\n  outline: none;\n}\n\n.plm-input:focus,\n.plm-textarea:focus,\n.plm-select:focus {\n  border-color: var(--plm-primary);\n}\n\n.plm-textarea {\n  font-family: var(--plm-mono);\n  font-size: 12.5px;\n  line-height: 1.6;\n  resize: vertical;\n}\n\n/* \u8212\u9002 Markdown \u9605\u8BFB\u6392\u7248\uFF08Letta / Notion \u98CE\u683C\u4E2D\u6027\u5C42\u7EA7\uFF09 */\n.plm-md-preview {\n  flex: 1;\n  overflow-y: auto;\n  padding: 20px 26px 32px;\n  color: var(--plm-fg);\n  font-size: 14px;\n  line-height: 1.72;\n}\n.plm-md-preview h1 {\n  font-size: 20px;\n  font-weight: 650;\n  letter-spacing: -0.02em;\n  margin: 0 0 14px;\n  padding-bottom: 8px;\n  border-bottom: 1px solid var(--plm-border);\n}\n.plm-md-preview h2 {\n  font-size: 16px;\n  font-weight: 600;\n  margin: 20px 0 8px;\n}\n.plm-md-preview h3 {\n  font-size: 14.5px;\n  font-weight: 600;\n  margin: 16px 0 6px;\n  color: var(--plm-fg-2);\n}\n.plm-md-preview p {\n  margin: 0 0 10px;\n}\n.plm-md-preview ul,\n.plm-md-preview ol {\n  margin: 6px 0 12px;\n  padding-left: 20px;\n}\n.plm-md-preview li {\n  margin: 4px 0;\n}\n.plm-md-preview code {\n  font-family: var(--plm-mono);\n  font-size: 12.2px;\n  background: var(--plm-subtle);\n  border: 1px solid var(--plm-border);\n  padding: 1px 5px;\n  border-radius: 5px;\n}\n.plm-md-preview pre {\n  font-family: var(--plm-mono);\n  font-size: 12px;\n  line-height: 1.55;\n  background: var(--plm-subtle);\n  border: 1px solid var(--plm-border);\n  border-radius: 9px;\n  padding: 12px 14px;\n  overflow-x: auto;\n  margin: 10px 0 14px;\n}\n.plm-md-preview pre code {\n  background: none;\n  border: none;\n  padding: 0;\n}\n.plm-md-preview blockquote {\n  margin: 10px 0;\n  padding: 6px 14px;\n  border-left: 3px solid var(--plm-border-strong);\n  color: var(--plm-fg-2);\n  background: var(--plm-subtle);\n  border-radius: 0 6px 6px 0;\n}\n.plm-fm-box {\n  font-family: var(--plm-mono);\n  font-size: 11.5px;\n  color: var(--plm-fg-2);\n  background: var(--plm-subtle);\n  border: 1px solid var(--plm-border);\n  border-radius: 8px;\n  padding: 8px 12px;\n  margin-bottom: 16px;\n  white-space: pre-wrap;\n}\n\n/* \u70B9\u9635\u56FE\u8C31\u753B\u5E03 */\n.plm-graph-wrap {\n  position: relative;\n  flex: 1;\n  min-height: 0;\n  background-color: var(--plm-canvas);\n  background-image: radial-gradient(var(--plm-dot) 1.2px, transparent 1.2px);\n  background-size: 20px 20px;\n  border-radius: 12px;\n  border: 1px solid var(--plm-border);\n  overflow: hidden;\n  user-select: none;\n}\n\n.plm-graph-svg {\n  width: 100%;\n  height: 100%;\n  display: block;\n  cursor: grab;\n}\n\n.plm-graph-svg:active {\n  cursor: grabbing;\n}\n\n.plm-legend {\n  position: absolute;\n  left: 14px;\n  bottom: 14px;\n  background: color-mix(in srgb, var(--plm-elevated) 92%, transparent);\n  backdrop-filter: blur(8px);\n  border: 1px solid var(--plm-border);\n  border-radius: 10px;\n  padding: 9px 12px;\n  display: grid;\n  grid-template-columns: repeat(3, auto);\n  gap: 16px;\n  font-size: 11px;\n  color: var(--plm-fg-2);\n}\n\n.plm-zoom-stack {\n  position: absolute;\n  right: 14px;\n  bottom: 14px;\n  display: flex;\n  flex-direction: column;\n  border: 1px solid var(--plm-border);\n  border-radius: 8px;\n  overflow: hidden;\n  background: var(--plm-elevated);\n}\n\n.plm-zoom-btn {\n  width: 28px;\n  height: 28px;\n  border: none;\n  background: transparent;\n  color: var(--plm-fg);\n  cursor: pointer;\n  font-size: 14px;\n}\n\n.plm-zoom-btn + .plm-zoom-btn {\n  border-top: 1px solid var(--plm-border);\n}\n\n.plm-zoom-btn:hover {\n  background: var(--plm-hover);\n}\n\n.plm-tooltip {\n  position: absolute;\n  top: 12px;\n  left: 12px;\n  max-width: 300px;\n  background: var(--plm-elevated);\n  border: 1px solid var(--plm-border-strong);\n  border-radius: 10px;\n  padding: 9px 12px;\n  font-size: 12px;\n  pointer-events: none;\n  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.14);\n}\n\n/* \u70ED\u529B\u56FE + \u65F6\u95F4\u7EBF + \u884C\u53F7 Diff */\n.plm-heatmap-box {\n  padding: 14px 16px 12px;\n  border-bottom: 1px solid var(--plm-border);\n}\n\n.plm-heatmap-cell {\n  width: 11px;\n  height: 11px;\n  border-radius: 2.5px;\n  background: var(--plm-heat-0);\n}\n.plm-heatmap-cell.l1 { background: var(--plm-heat-1); }\n.plm-heatmap-cell.l2 { background: var(--plm-heat-2); }\n.plm-heatmap-cell.l3 { background: var(--plm-heat-3); }\n.plm-heatmap-cell.l4 { background: var(--plm-heat-4); }\n\n.plm-history-body {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  overflow: hidden;\n}\n\n.plm-commits {\n  width: 220px;\n  flex-shrink: 0;\n  border-right: 1px solid var(--plm-border);\n  overflow-y: auto;\n  padding: 8px;\n}\n\n.plm-commit-row {\n  width: 100%;\n  border: none;\n  background: transparent;\n  color: var(--plm-fg-2);\n  border-radius: 8px;\n  padding: 8px 8px 8px 22px;\n  text-align: left;\n  cursor: pointer;\n  position: relative;\n  display: block;\n}\n\n.plm-commit-row::before {\n  content: "";\n  position: absolute;\n  left: 10px;\n  top: 0;\n  bottom: 0;\n  width: 1px;\n  background: var(--plm-border);\n}\n\n.plm-commit-row::after {\n  content: "";\n  position: absolute;\n  left: 7px;\n  top: 13px;\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: var(--plm-border-strong);\n}\n\n.plm-commit-row.active {\n  background: var(--plm-subtle);\n  color: var(--plm-fg);\n}\n\n.plm-commit-row.active::after {\n  background: var(--plm-primary);\n}\n\n.plm-diff-pane {\n  flex: 1;\n  min-width: 0;\n  overflow-y: auto;\n  padding: 12px 14px;\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n.plm-diff-card {\n  border: 1px solid var(--plm-border);\n  border-radius: 9px;\n  overflow: hidden;\n  background: var(--plm-canvas);\n}\n\n.plm-diff-head {\n  padding: 7px 11px;\n  background: var(--plm-subtle);\n  border-bottom: 1px solid var(--plm-border);\n  font-family: var(--plm-mono);\n  font-size: 12px;\n  display: flex;\n  justify-content: space-between;\n}\n\n.plm-diff-line {\n  display: flex;\n  font-family: var(--plm-mono);\n  font-size: 11.8px;\n  line-height: 1.55;\n  white-space: pre-wrap;\n  word-break: break-all;\n  padding-right: 10px;\n}\n.plm-diff-line.add { background: var(--plm-diff-add-bg); color: var(--plm-diff-add-fg); }\n.plm-diff-line.del { background: var(--plm-diff-del-bg); color: var(--plm-diff-del-fg); }\n.plm-diff-line.hunk { background: var(--plm-subtle); color: var(--plm-fg-3); padding: 2px 10px; }\n\n.plm-ln {\n  width: 34px;\n  flex-shrink: 0;\n  text-align: right;\n  padding-right: 7px;\n  color: var(--plm-fg-3);\n  user-select: none;\n}\n\n.plm-tag {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  font-size: 11.5px;\n  padding: 2px 8px;\n  border-radius: 99px;\n  border: 1px solid var(--plm-border);\n  background: var(--plm-subtle);\n  color: var(--plm-fg-2);\n}\n.plm-tag-ok { background: var(--plm-success-soft); color: var(--plm-success); border-color: transparent; }\n.plm-tag-warn { background: var(--plm-warning-soft); color: var(--plm-warning); border-color: transparent; }\n.plm-tag-info { background: var(--plm-primary-soft); color: var(--plm-primary); border-color: transparent; }\n\n.plm-modal-backdrop {\n  position: fixed;\n  inset: 0;\n  background: rgba(0, 0, 0, 0.45);\n  backdrop-filter: blur(3px);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  z-index: 999;\n  padding: 20px;\n}\n\n.plm-modal {\n  width: 100%;\n  max-width: 820px;\n  max-height: 84vh;\n  background: var(--plm-elevated);\n  border: 1px solid var(--plm-border-strong);\n  border-radius: 14px;\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.28);\n}\n\n.plm-modal-head {\n  padding: 14px 18px;\n  border-bottom: 1px solid var(--plm-border);\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n}\n\n.plm-modal-body {\n  padding: 16px 18px;\n  overflow-y: auto;\n  flex: 1;\n}\n\n/* === DeepSeek Harness \u5BF9\u8BDD\u754C\u9762\u539F\u751F\u63D2\u69FD\uFF08Portal \u6D6E\u5C42 + \u4E2D\u6027\u6781\u7B80\u80F6\u56CA\uFF09 === */\n.plm-dsh-trigger {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 28px;\n  padding: 0 9px;\n  border-radius: 7px;\n  border: none;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  font-family: inherit;\n  font-size: 12.5px;\n  font-weight: 500;\n  cursor: pointer;\n  white-space: nowrap;\n  transition: background 120ms ease, color 120ms ease;\n}\n.plm-dsh-trigger:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));\n  color: var(--dsw-alias-label-primary, #17191f);\n}\n.plm-dsh-trigger.is-stateless {\n  color: var(--dsw-alias-label-tertiary, #8c92a2);\n}\n.plm-dsh-trigger-hero {\n  height: 26px;\n  font-size: 13px;\n}\n\n.plm-dsh-header-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 26px;\n  padding: 0 9px;\n  border-radius: 99px;\n  border: 1px solid var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.1));\n  background: var(--dsw-alias-bg-subtle, rgba(15, 23, 42, 0.03));\n  color: var(--dsw-alias-label-primary, #17191f);\n  font-family: inherit;\n  font-size: 12px;\n  font-weight: 500;\n  cursor: pointer;\n  white-space: nowrap;\n  transition: background 120ms ease, border-color 120ms ease;\n}\n.plm-dsh-header-pill:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.06));\n}\n.plm-dsh-pill-count {\n  font-size: 11px;\n  padding: 0 5px;\n  border-radius: 99px;\n  background: var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.09));\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  font-variant-numeric: tabular-nums;\n}\n\n.plm-dsh-dot {\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  flex-shrink: 0;\n  background: #2563eb;\n}\n.plm-dsh-dot.stateless {\n  background: transparent;\n  border: 1.5px solid var(--dsw-alias-label-tertiary, #8c92a2);\n}\n\n.plm-dsh-popover {\n  position: fixed;\n  z-index: 9999;\n  width: 276px;\n  background: var(--dsw-alias-bg-elevated, #ffffff);\n  color: var(--dsw-alias-label-primary, #17191f);\n  border: 1px solid var(--dsw-alias-border-l3, rgba(15, 23, 42, 0.14));\n  border-radius: 12px;\n  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.14);\n  padding: 8px;\n  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;\n  font-size: 12.5px;\n  line-height: 1.45;\n  box-sizing: border-box;\n}\nbody[data-ds-dark-theme] .plm-dsh-popover,\n:root[data-theme="dark"] .plm-dsh-popover {\n  background: var(--dsw-alias-bg-elevated, #212227);\n  color: var(--dsw-alias-label-primary, #eceef2);\n  border-color: var(--dsw-alias-border-l3, rgba(255, 255, 255, 0.14));\n  box-shadow: 0 16px 38px rgba(0, 0, 0, 0.48);\n}\n\n.plm-dsh-pop-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 4px 8px 6px;\n  font-weight: 600;\n  font-size: 12.5px;\n}\n.plm-dsh-pop-sub {\n  font-weight: 400;\n  font-size: 11px;\n  color: var(--dsw-alias-label-tertiary, #8c92a2);\n}\n.plm-dsh-pop-section {\n  font-size: 11px;\n  color: var(--dsw-alias-label-tertiary, #8c92a2);\n  padding: 4px 8px 3px;\n}\n.plm-dsh-pop-list {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  max-height: 220px;\n  overflow-y: auto;\n}\n.plm-dsh-pop-item {\n  width: 100%;\n  display: flex;\n  align-items: center;\n  gap: 9px;\n  padding: 7px 8px;\n  border-radius: 8px;\n  border: none;\n  background: transparent;\n  color: inherit;\n  text-align: left;\n  cursor: pointer;\n  font-family: inherit;\n  transition: background 110ms ease;\n}\n.plm-dsh-pop-item:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 134, 150, 0.1));\n}\n.plm-dsh-pop-item.active {\n  background: var(--dsw-alias-bg-subtle, rgba(128, 134, 150, 0.13));\n}\n.plm-dsh-pop-item-main {\n  flex: 1;\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n}\n.plm-dsh-pop-item-title {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  font-size: 12.8px;\n  font-weight: 500;\n}\n.plm-dsh-pop-item-desc {\n  font-size: 11px;\n  color: var(--dsw-alias-label-tertiary, #8c92a2);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.plm-dsh-mini-badge {\n  font-size: 10px;\n  padding: 0 5px;\n  border-radius: 4px;\n  background: var(--dsw-alias-border-l2, rgba(128, 134, 150, 0.15));\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  font-weight: 500;\n}\n.plm-dsh-check {\n  font-size: 12px;\n  font-weight: 600;\n  color: var(--dsw-alias-state-business-primary, #2563eb);\n}\n.plm-dsh-pop-divider {\n  height: 1px;\n  background: var(--dsw-alias-border-l2, rgba(128, 134, 150, 0.16));\n  margin: 6px 4px;\n}\n.plm-dsh-pop-toggle {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 5px 8px;\n  font-size: 12.2px;\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  cursor: pointer;\n}\n.plm-dsh-pop-footer-btn {\n  width: 100%;\n  border: none;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  text-align: left;\n  padding: 6px 8px;\n  border-radius: 7px;\n  font-size: 12px;\n  font-family: inherit;\n  cursor: pointer;\n}\n.plm-dsh-pop-footer-btn:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 134, 150, 0.1));\n  color: var(--dsw-alias-label-primary, #17191f);\n}\n\n.plm-dsh-recall-empty {\n  padding: 12px 8px;\n  font-size: 12px;\n  color: var(--dsw-alias-label-tertiary, #8c92a2);\n  line-height: 1.55;\n}\n.plm-dsh-recall-list {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  max-height: 260px;\n  overflow-y: auto;\n  padding: 2px;\n}\n.plm-dsh-recall-card {\n  padding: 7px 9px;\n  border-radius: 8px;\n  background: var(--dsw-alias-bg-subtle, rgba(128, 134, 150, 0.08));\n  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 134, 150, 0.14));\n}\n.plm-dsh-recall-path {\n  font-family: "SF Mono", ui-monospace, Menlo, monospace;\n  font-size: 11px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  margin-bottom: 3px;\n}\n.plm-dsh-recall-snippet {\n  font-size: 11.8px;\n  color: var(--dsw-alias-label-primary, #17191f);\n  display: -webkit-box;\n  -webkit-line-clamp: 3;\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n}\n\n/* \u6838\u5FC3\u5757\u5BB9\u91CF\u8FDB\u5EA6\u6761 */\n.plm-cap-bar {\n  height: 3px;\n  width: 100%;\n  border-radius: 99px;\n  background: var(--plm-border);\n  margin-top: 5px;\n  overflow: hidden;\n}\n.plm-cap-fill {\n  height: 100%;\n  border-radius: 99px;\n  background: var(--plm-fg-3);\n  transition: width 180ms ease;\n}\n.plm-cap-fill.warn {\n  background: var(--plm-warning);\n}\n.plm-cap-fill.over {\n  background: var(--plm-danger);\n}\n\n.plm-dsh-readonly {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 26px;\n  padding: 0 8px;\n  border-radius: 7px;\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  font-family: inherit;\n  font-size: 12.2px;\n  font-weight: 500;\n  white-space: nowrap;\n  user-select: none;\n  cursor: default;\n}\n.plm-dsh-readonly.is-stateless {\n  color: var(--dsw-alias-label-tertiary, #8c92a2);\n}\n.plm-dsh-pop-err {\n  margin: 4px 6px 6px;\n  padding: 6px 8px;\n  border-radius: 7px;\n  background: rgba(220, 38, 38, 0.1);\n  color: #dc2626;\n  font-size: 11.5px;\n}\n';

// plugin/client/index.jsx
var import_jsx_runtime3 = require("react/jsx-runtime");
var PANEL_ID = "palimpsest-memory";
var LOCALE_NS = "palimpsest";
var LOCALE_DICTIONARIES = {
  zh: {
    panel: "\u8BB0\u5FC6",
    title: "\u8BB0\u5FC6"
  },
  en: {
    panel: "Memory",
    title: "Memory"
  }
};
function PalimpsestNavIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
    "svg",
    {
      width: "16",
      height: "16",
      viewBox: "0 0 16 16",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.4",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("rect", { x: "3", y: "2.2", width: "10", height: "11.6", rx: "2" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M5.5 5.6h5" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M5.5 8.2h3.6" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "6.2", cy: "11", r: "0.9", fill: "currentColor", stroke: "none" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("circle", { cx: "9.8", cy: "11", r: "0.9", fill: "currentColor", stroke: "none" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M7.1 11h1.8" })
      ]
    }
  );
}
var name = "palimpsest-ui";
var inject = ["slots", "locale"];
function apply(ctx) {
  let t = (key) => LOCALE_DICTIONARIES.zh[key] || key;
  if (ctx.locale && typeof ctx.locale.register === "function") {
    ctx.effect(() => ctx.locale.register(LOCALE_NS, LOCALE_DICTIONARIES), "palimpsest: locale");
    if (typeof ctx.locale.bind === "function") {
      t = ctx.locale.bind(LOCALE_NS);
    }
  }
  ctx.effect(() => {
    if (typeof document === "undefined") return () => {
    };
    const style = document.createElement("style");
    style.dataset.palimpsestStyle = "true";
    style.textContent = styles_default;
    document.head.appendChild(style);
    return () => style.remove();
  }, "palimpsest: styles");
  ctx.effect(() => {
    const slotBase = ctx.locale ? { locale: LOCALE_NS } : {};
    const disposers = [];
    disposers.push(
      ctx.slots.inject(
        "main",
        () => ctx.slots.register(
          {
            name: "main",
            key: PANEL_ID,
            ...slotBase
          },
          MemoryCenter
        )
      )
    );
    disposers.push(
      ctx.slots.inject(
        "sidebar.panellist",
        () => ctx.slots.register(
          {
            name: "sidebar.panellist",
            id: PANEL_ID,
            order: 15,
            label: () => t("panel"),
            ...slotBase
          },
          PalimpsestNavIcon
        )
      )
    );
    disposers.push(
      ctx.slots.inject(
        "conversation.hero.options",
        () => ctx.slots.register(
          {
            name: "conversation.hero.options",
            id: "palimpsest-hero-mode",
            order: 10,
            inject: (sessionId) => ({ sessionId }),
            ...slotBase
          },
          HeroMemorySelector
        )
      )
    );
    disposers.push(
      ctx.slots.inject(
        "conversation.input.left",
        () => ctx.slots.register(
          {
            name: "conversation.input.left",
            id: "palimpsest-composer-mode",
            order: 20,
            inject: (sessionId) => ({ sessionId }),
            ...slotBase
          },
          ComposerMemoryBadge
        )
      )
    );
    disposers.push(
      ctx.slots.inject(
        "conversation.session.header.utilities",
        () => ctx.slots.register(
          {
            name: "conversation.session.header.utilities",
            id: "palimpsest-header-recall",
            order: -10,
            inject: (sessionId) => ({ sessionId }),
            ...slotBase
          },
          HeaderRecallBadge
        )
      )
    );
    return () => {
      for (let i = disposers.length - 1; i >= 0; i -= 1) {
        disposers[i]?.();
      }
    };
  }, "palimpsest: slots");
}

return module.exports; } });
//# sourceMappingURL=client.js.map
