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
var import_react2 = __toESM(require("react"), 1);

// plugin/client/MemoryCenter.jsx
var import_react = __toESM(require("react"), 1);

// plugin/client/rpc.js
var boundConnection = null;
function bindConnection(connection) {
  boundConnection = connection || null;
  return () => {
    if (boundConnection === connection) boundConnection = null;
  };
}
async function palimpsestRpc(method, params = {}) {
  if (boundConnection?.rpc && typeof boundConnection.rpc.call === "function") {
    const out = await boundConnection.rpc.call("/api", "palimpsest/invoke", { method, params });
    if (!out?.ok) {
      throw new Error(out?.error?.message || `\u8BF7\u6C42 ${method} \u5931\u8D25`);
    }
    return out.value;
  }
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
function HistoryPanel({ history, onRefresh, onOpenFile }) {
  const commits = history?.commits || [];
  const [selectedHash, setSelectedHash] = (0, import_react.useState)(commits[0]?.hash || "");
  const [diff, setDiff] = (0, import_react.useState)(null);
  (0, import_react.useEffect)(() => {
    if (commits.length > 0 && (!selectedHash || !commits.some((c) => c.hash === selectedHash))) {
      setSelectedHash(commits[0].hash);
    }
  }, [commits, selectedHash]);
  (0, import_react.useEffect)(() => {
    if (!selectedHash) return;
    palimpsestRpc("memory:commitDiff", { hash: selectedHash }).then(setDiff).catch(() => setDiff(null));
  }, [selectedHash]);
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
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { color: "var(--plm-success)", marginRight: 8 }, children: [
                "+",
                f.additions
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { color: "var(--plm-danger)" }, children: [
                "-",
                f.deletions
              ] })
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
  const [status, setStatus] = (0, import_react.useState)(null);
  const [mode, setMode] = (0, import_react.useState)("graph");
  const [files, setFiles] = (0, import_react.useState)([]);
  const [graph, setGraph] = (0, import_react.useState)({ nodes: [], edges: [] });
  const [history, setHistory] = (0, import_react.useState)({ commits: [], heatmap: { cells: [] } });
  const [facts, setFacts] = (0, import_react.useState)([]);
  const [dreams, setDreams] = (0, import_react.useState)([]);
  const [error, setError] = (0, import_react.useState)("");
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
  const [dirInput, setDirInput] = (0, import_react.useState)("");
  const [busy, setBusy] = (0, import_react.useState)(false);
  const loadAll = async () => {
    setError("");
    try {
      const [st, fl, gr, hi, fa, dr] = await Promise.all([
        palimpsestRpc("status"),
        palimpsestRpc("memory:list"),
        palimpsestRpc("memory:graph"),
        palimpsestRpc("memory:history", { limit: 80 }),
        palimpsestRpc("facts:list", { status: "all", limit: 150 }),
        palimpsestRpc("dream:list")
      ]);
      setStatus(st);
      setDirInput(st.configuredDir || st.memoryDir || "");
      setFiles(fl);
      setGraph(gr);
      setHistory(hi);
      setFacts(fa);
      setDreams(dr);
      if (!selectedPath && fl.length > 0) {
        const first = fl.find((f) => f.isMarkdown);
        if (first) openFile(first.path, false);
      }
    } catch (err) {
      setError(err.message);
    }
  };
  (0, import_react.useEffect)(() => {
    loadAll();
  }, []);
  const openFile = async (relPath, switchTab = true) => {
    setSelectedPath(relPath);
    if (switchTab) setMode("files");
    try {
      const data = await palimpsestRpc("memory:read", { path: relPath });
      setContent(data.raw);
      setSavedContent(data.raw);
    } catch {
    }
  };
  const pendingDreams = dreams.filter((d) => d.status === "pending_review");
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-root", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { className: "plm-header", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-title-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "plm-title", children: [
          status?.agentName || "Palimpsest",
          " \xB7 \u8BB0\u5FC6\u4E2D\u5FC3"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "plm-meta-pill", children: [
          status?.filesCount || 0,
          " \u6587\u4EF6 \xB7 ",
          status?.factsStats?.active || 0,
          " \u6709\u6548\u4E8B\u5B9E"
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-actions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-seg", children: [
          ["graph", "\u56FE\u8C31"],
          ["files", "\u6587\u4EF6"],
          ["facts", "\u65F6\u5E8F\u4E8B\u5B9E"],
          ["recall", "\u53EC\u56DE\u8C03\u8BD5"]
        ].map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: `plm-seg-btn ${mode === k ? "active" : ""}`, onClick: () => setMode(k), children: label }, k)) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: `plm-btn ${pendingDreams.length > 0 ? "plm-btn-primary" : ""}`, onClick: () => setModal("dream"), children: pendingDreams.length > 0 ? `\u68A6\u5883\u5BA1\u6838 (${pendingDreams.length})` : "\u68A6\u5883\u6574\u7406" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            className: "plm-btn",
            onClick: async () => {
              setModal("lint");
              setLintReport(await palimpsestRpc("memory:lint"));
            },
            children: "\u5065\u5EB7\u4F53\u68C0"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn", onClick: () => setModal("dir"), children: "\u8BB0\u5FC6\u76EE\u5F55" })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-body", children: [
      error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-card", style: { padding: "10px 14px", borderColor: "var(--plm-danger)", color: "var(--plm-danger)" }, children: error }),
      mode === "graph" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-split", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-col", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GraphCanvas, { graph, onOpenFile: (p) => openFile(p, true) }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-col", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HistoryPanel, { history, onRefresh: loadAll, onOpenFile: (p) => openFile(p, true) }) })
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
                  await palimpsestRpc("memory:write", { path: rel, content: tpl, commitMessage: `memory: \u65B0\u5EFA ${rel}` });
                  setNewFileName("");
                  setCreatingFile(false);
                  setFileView("edit");
                  await loadAll();
                  await openFile(rel, false);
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
                f.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 11.2, color: "var(--plm-fg-3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: 2 }, children: f.description })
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
                      await palimpsestRpc("memory:write", { path: selectedPath, content, commitMessage: `memory: \u66F4\u65B0 ${selectedPath}` });
                      setSavedContent(content);
                      await loadAll();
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
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontWeight: 600 }, children: "\u53CC\u65F6\u6001\u4E8B\u5B9E\u6F14\u8FDB\uFF08\u6709\u6548\u4E0E\u5DF2\u53D6\u4EE3\u5386\u53F2\uFF09" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "button",
            {
              className: "plm-btn",
              onClick: async () => {
                await palimpsestRpc("facts:extractHeuristic");
                loadAll();
              },
              children: "\u4ECE Markdown \u8865\u5145\u626B\u63CF"
            }
          )
        ] }),
        facts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { color: "var(--plm-fg-3)", padding: 24, textAlign: "center" }, children: "\u6682\u65E0\u8BB0\u5F55\u7684\u65F6\u5E8F\u4E8B\u5B9E\u3002" }) : facts.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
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
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `plm-tag ${f.status === "active" ? "plm-tag-ok" : "plm-tag-warn"}`, children: f.status === "active" ? "\u5F53\u524D\u6709\u6548" : "\u5DF2\u88AB\u53D6\u4EE3" }),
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
                  "\u51FA\u5904\uFF1A",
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
              setRecallRes(await palimpsestRpc("memory:search", { query: recallQuery, topK: 8 }));
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "input",
                {
                  className: "plm-input",
                  placeholder: "\u8F93\u5165\u95EE\u9898\uFF0C\u68C0\u9A8C FTS5 trigram + \u5411\u91CF + HippoRAG 2 \u56FE\u8C31\u6269\u6563\u7684\u771F\u5B9E\u53EC\u56DE\u6253\u5206\u2026",
                  value: recallQuery,
                  onChange: (e) => setRecallQuery(e.target.value)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn plm-btn-primary", type: "submit", children: "\u68C0\u7D22" })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-card", style: { flex: 1, overflowY: "auto", padding: 14, display: "flex", flexDirection: "column", gap: 10 }, children: [
          !recallRes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { color: "var(--plm-fg-3)", textAlign: "center", padding: 32 }, children: "\u8F93\u5165\u4EFB\u610F\u5173\u952E\u8BCD\u6216\u95EE\u9898\u67E5\u770B\u4E09\u8DEF\u6DF7\u5408\u68C0\u7D22\u4E0E\u56FE\u8C31\u6269\u6563\u8DEF\u5F84\u3002" }),
          recallRes && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "plm-tag plm-tag-info", children: [
                "\u8017\u65F6 ",
                recallRes.debug?.elapsedMs,
                " ms"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "plm-tag", children: [
                "\u547D\u4E2D ",
                recallRes.results?.length || 0,
                " \u6761"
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
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn", style: { padding: "3px 9px" }, onClick: () => openFile(r.path, true), children: "\u6253\u5F00" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "plm-tag", children: [
                  "RRF ",
                  r.rrfScore.toFixed(4)
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "plm-tag", children: [
                  "FTS5 ",
                  r.ftsRank ? `#${r.ftsRank}` : "\u2014"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "plm-tag", children: [
                  "\u5411\u91CF ",
                  r.vecRank ? `#${r.vecRank}` : "\u2014"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "plm-tag", children: [
                  "PPR ",
                  r.pprRank ? `#${r.pprRank}` : "\u2014"
                ] }),
                r.pprPath && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "plm-tag plm-tag-info", children: [
                  "\u6269\u6563\u8DEF\u5F84\uFF1A",
                  r.pprPath
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", { style: { margin: "8px 0 0", padding: 10, borderRadius: 8, background: "var(--plm-canvas)", fontSize: 12, whiteSpace: "pre-wrap", fontFamily: "var(--plm-mono)" }, children: r.snippet })
            ] }, idx))
          ] })
        ] })
      ] })
    ] }),
    modal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-modal-backdrop", onClick: () => setModal(""), children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-modal", onClick: (e) => e.stopPropagation(), children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-modal-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { style: { fontSize: 15 }, children: modal === "dream" ? "\u672C\u5730\u68A6\u5883\u6574\u7406\u4E0E PR \u5BA1\u6838" : modal === "lint" ? "\u8BB0\u5FC6\u5E93\u5065\u5EB7\u4F53\u68C0" : "\u9009\u62E9\u672C\u5730\u8BB0\u5FC6\u76EE\u5F55" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn plm-btn-ghost", onClick: () => setModal(""), children: "\u5173\u95ED" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-modal-body", children: [
        modal === "dream" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 12 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { color: "var(--plm-fg-2)", fontSize: 12.5 }, children: "\u5728\u9694\u79BB Git Worktree \u5206\u652F\u5B8C\u6210\u6574\u7406\uFF0C\u5BA1\u9605 Diff \u540E\u4E00\u952E\u5408\u5E76" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                className: "plm-btn plm-btn-primary",
                disabled: busy,
                onClick: async () => {
                  setBusy(true);
                  try {
                    await palimpsestRpc("dream:run", { forceLintOnly: true, mergePolicy: "review" });
                    await loadAll();
                  } finally {
                    setBusy(false);
                  }
                },
                children: busy ? "\u6574\u7406\u4E2D\u2026" : "\u8FD0\u884C\u4E00\u6B21\u79BB\u7EBF\u89C4\u8303\u68A6\u5883"
              }
            )
          ] }),
          dreams.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { color: "var(--plm-fg-3)", padding: 16 }, children: "\u6682\u65E0\u68A6\u5883\u8BB0\u5F55\u3002" }),
          dreams.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-card", style: { padding: 12 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: d.summary || d.id }),
                " ",
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-tag", children: d.status })
              ] }),
              d.status === "pending_review" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 6 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn plm-btn-danger", onClick: async () => {
                  await palimpsestRpc("dream:reject", { runId: d.id });
                  loadAll();
                }, children: "\u9A73\u56DE" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn plm-btn-primary", onClick: async () => {
                  await palimpsestRpc("dream:approve", { runId: d.id });
                  loadAll();
                }, children: "\u6279\u51C6\u5408\u5E76" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { fontSize: 12, color: "var(--plm-fg-3)", marginTop: 4 }, children: [
              "\u5206\u652F ",
              d.branch,
              " \xB7 ",
              d.files?.length || 0,
              " \u6587\u4EF6\u53D8\u66F4"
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
                  const res = await palimpsestRpc("memory:autoFixLint");
                  setLintReport(res.after);
                  loadAll();
                },
                children: "\u4E00\u952E\u4FEE\u590D\u53EF\u81EA\u52A8\u4FEE\u590D\u9879"
              }
            )
          ] }),
          lintReport.issues.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { color: "var(--plm-success)" }, children: "\u5168\u90E8\u6587\u4EF6\u7B26\u5408 MemFS v2 \u89C4\u8303\u3002" }) : lintReport.issues.map((iss) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { padding: "8px 10px", borderRadius: 8, background: "var(--plm-subtle)", fontSize: 12.5 }, children: iss.message }, iss.id))
        ] }),
        modal === "dir" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 12 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { fontSize: 12.5, color: "var(--plm-fg-2)" }, children: [
            "\u8F93\u5165\u672C\u5730\u8BB0\u5FC6\u76EE\u5F55\u8DEF\u5F84\uFF08\u81EA\u52A8\u517C\u5BB9\u5305\u542B ",
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "MEMORY.md" }),
            " \u6216 ",
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "memfs/<id>/memory/" }),
            " \u7684\u76EE\u5F55\uFF0C\u539F\u5730\u65E0\u635F\u6302\u8F7D\uFF09\u3002"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { className: "plm-input", value: dirInput, onChange: (e) => setDirInput(e.target.value), placeholder: "\u4F8B\u5982 ~/.palimpsest/memory" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", justifyContent: "flex-end", gap: 8 }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "button",
            {
              className: "plm-btn plm-btn-primary",
              disabled: busy || !dirInput.trim(),
              onClick: async () => {
                setBusy(true);
                try {
                  await palimpsestRpc("memory:switchDir", { path: dirInput.trim() });
                  setModal("");
                  await loadAll();
                } catch (err) {
                  setError(err.message);
                } finally {
                  setBusy(false);
                }
              },
              children: busy ? "\u5207\u6362\u4E2D\u2026" : "\u65E0\u635F\u6302\u8F7D\u6B64\u76EE\u5F55"
            }
          ) })
        ] })
      ] })
    ] }) })
  ] });
}

// raw-css:plugin/client/styles.css
var styles_default = '/* Palimpsest \xB7 DeepSeek Harness \u539F\u751F\u4E2D\u6027\u7F8E\u5B66\u6837\u5F0F\uFF08100% \u6D88\u8D39 --dsw-* \u5BBF\u4E3B\u8BBE\u8BA1\u4EE4\u724C\uFF0C\u96F6 AI \u7D2B\uFF09 */\n\n.plm-root {\n  --plm-bg: var(--dsw-alias-bg-base, #ffffff);\n  --plm-subtle: var(--dsw-alias-bg-subtle, #f7f8fa);\n  --plm-elevated: var(--dsw-alias-bg-elevated, #ffffff);\n  --plm-hover: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.045));\n  --plm-border: var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.09));\n  --plm-border-strong: var(--dsw-alias-border-l3, rgba(15, 23, 42, 0.16));\n  --plm-fg: var(--dsw-alias-label-primary, #17191f);\n  --plm-fg-2: var(--dsw-alias-label-secondary, #5a6070);\n  --plm-fg-3: var(--dsw-alias-label-tertiary, #8c92a2);\n  --plm-primary: var(--dsw-alias-state-business-primary, #2563eb);\n  --plm-primary-soft: rgba(37, 99, 235, 0.1);\n  --plm-canvas: var(--dsw-alias-bg-subtle, #fafbfc);\n  --plm-dot: rgba(128, 134, 150, 0.22);\n  --plm-success: #16a34a;\n  --plm-success-soft: rgba(22, 163, 74, 0.12);\n  --plm-warning: #d97706;\n  --plm-warning-soft: rgba(217, 119, 6, 0.12);\n  --plm-danger: #dc2626;\n  --plm-danger-soft: rgba(220, 38, 38, 0.12);\n\n  --plm-heat-0: rgba(128, 134, 150, 0.12);\n  --plm-heat-1: rgba(59, 130, 246, 0.28);\n  --plm-heat-2: rgba(59, 130, 246, 0.5);\n  --plm-heat-3: rgba(37, 99, 235, 0.74);\n  --plm-heat-4: rgba(29, 78, 216, 0.96);\n\n  --plm-diff-add-bg: rgba(34, 197, 94, 0.13);\n  --plm-diff-add-fg: #15803d;\n  --plm-diff-del-bg: rgba(239, 68, 68, 0.12);\n  --plm-diff-del-fg: #b91c1c;\n\n  --plm-mono: "SF Mono", ui-monospace, Menlo, Monaco, Consolas, monospace;\n\n  height: 100%;\n  width: 100%;\n  display: flex;\n  flex-direction: column;\n  background: var(--plm-bg);\n  color: var(--plm-fg);\n  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Helvetica Neue", sans-serif;\n  font-size: 13.5px;\n  line-height: 1.55;\n  padding-top: var(--dsh-frame-top-clearance, 0px);\n  box-sizing: border-box;\n  overflow: hidden;\n}\n\nbody[data-ds-dark-theme] .plm-root,\n:root[data-theme="dark"] .plm-root {\n  --plm-bg: var(--dsw-alias-bg-base, #141518);\n  --plm-subtle: var(--dsw-alias-bg-subtle, #1b1c20);\n  --plm-elevated: var(--dsw-alias-bg-elevated, #212227);\n  --plm-hover: var(--dsw-alias-interactive-bg-hover, rgba(255, 255, 255, 0.06));\n  --plm-border: var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.08));\n  --plm-border-strong: var(--dsw-alias-border-l3, rgba(255, 255, 255, 0.15));\n  --plm-fg: var(--dsw-alias-label-primary, #eceef2);\n  --plm-fg-2: var(--dsw-alias-label-secondary, #9ea4b2);\n  --plm-fg-3: var(--dsw-alias-label-tertiary, #6d7382);\n  --plm-primary: var(--dsw-alias-state-business-primary, #60a5fa);\n  --plm-primary-soft: rgba(96, 165, 250, 0.15);\n  --plm-canvas: #121316;\n  --plm-dot: rgba(255, 255, 255, 0.1);\n  --plm-diff-add-fg: #86efac;\n  --plm-diff-del-fg: #fca5a5;\n}\n\n.plm-root * {\n  box-sizing: border-box;\n}\n\n.plm-header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 14px 22px 12px;\n  border-bottom: 1px solid var(--plm-border);\n  flex-shrink: 0;\n  flex-wrap: wrap;\n}\n\n.plm-title-row {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n}\n\n.plm-title {\n  font-size: 16px;\n  font-weight: 600;\n  letter-spacing: -0.015em;\n}\n\n.plm-meta-pill {\n  font-size: 12px;\n  color: var(--plm-fg-2);\n  padding: 2px 9px;\n  border-radius: 99px;\n  background: var(--plm-subtle);\n  border: 1px solid var(--plm-border);\n  font-variant-numeric: tabular-nums;\n}\n\n.plm-actions {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n\n.plm-seg {\n  display: inline-flex;\n  background: var(--plm-subtle);\n  border: 1px solid var(--plm-border);\n  border-radius: 9px;\n  padding: 2px;\n  gap: 2px;\n}\n\n.plm-seg-btn {\n  border: none;\n  background: transparent;\n  color: var(--plm-fg-2);\n  padding: 5px 11px;\n  font-size: 12.5px;\n  font-weight: 500;\n  border-radius: 7px;\n  cursor: pointer;\n  transition: background 120ms ease, color 120ms ease;\n}\n\n.plm-seg-btn.active {\n  background: var(--plm-elevated);\n  color: var(--plm-fg);\n  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);\n}\n\n.plm-btn {\n  border: 1px solid var(--plm-border);\n  background: var(--plm-elevated);\n  color: var(--plm-fg);\n  border-radius: 8px;\n  padding: 6px 12px;\n  font-size: 12.5px;\n  font-weight: 500;\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  cursor: pointer;\n  transition: background 120ms ease, border-color 120ms ease;\n}\n\n.plm-btn:hover:not(:disabled) {\n  background: var(--plm-hover);\n  border-color: var(--plm-border-strong);\n}\n\n.plm-btn:disabled {\n  opacity: 0.45;\n  cursor: not-allowed;\n}\n\n.plm-btn-primary {\n  background: var(--plm-fg);\n  color: var(--plm-bg);\n  border-color: var(--plm-fg);\n}\n\n.plm-btn-primary:hover:not(:disabled) {\n  opacity: 0.88;\n  background: var(--plm-fg);\n}\n\n.plm-btn-danger {\n  background: var(--plm-danger-soft);\n  border-color: rgba(220, 38, 38, 0.3);\n  color: var(--plm-danger);\n}\n\n.plm-btn-ghost {\n  border-color: transparent;\n  background: transparent;\n  color: var(--plm-fg-2);\n}\n\n.plm-body {\n  flex: 1;\n  min-height: 0;\n  padding: 16px 22px 20px;\n  display: flex;\n  flex-direction: column;\n  gap: 14px;\n  overflow: hidden;\n}\n\n.plm-split {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  gap: 14px;\n  overflow: hidden;\n}\n\n.plm-col {\n  flex: 1 1 50%;\n  min-width: 0;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n}\n\n.plm-card {\n  background: var(--plm-elevated);\n  border: 1px solid var(--plm-border);\n  border-radius: 12px;\n  overflow: hidden;\n}\n\n.plm-input,\n.plm-textarea,\n.plm-select {\n  width: 100%;\n  background: var(--plm-bg);\n  color: var(--plm-fg);\n  border: 1px solid var(--plm-border-strong);\n  border-radius: 8px;\n  padding: 8px 11px;\n  font-family: inherit;\n  font-size: 13px;\n  outline: none;\n}\n\n.plm-input:focus,\n.plm-textarea:focus,\n.plm-select:focus {\n  border-color: var(--plm-primary);\n}\n\n.plm-textarea {\n  font-family: var(--plm-mono);\n  font-size: 12.5px;\n  line-height: 1.6;\n  resize: vertical;\n}\n\n/* \u8212\u9002 Markdown \u9605\u8BFB\u6392\u7248\uFF08Letta / Notion \u98CE\u683C\u4E2D\u6027\u5C42\u7EA7\uFF09 */\n.plm-md-preview {\n  flex: 1;\n  overflow-y: auto;\n  padding: 20px 26px 32px;\n  color: var(--plm-fg);\n  font-size: 14px;\n  line-height: 1.72;\n}\n.plm-md-preview h1 {\n  font-size: 20px;\n  font-weight: 650;\n  letter-spacing: -0.02em;\n  margin: 0 0 14px;\n  padding-bottom: 8px;\n  border-bottom: 1px solid var(--plm-border);\n}\n.plm-md-preview h2 {\n  font-size: 16px;\n  font-weight: 600;\n  margin: 20px 0 8px;\n}\n.plm-md-preview h3 {\n  font-size: 14.5px;\n  font-weight: 600;\n  margin: 16px 0 6px;\n  color: var(--plm-fg-2);\n}\n.plm-md-preview p {\n  margin: 0 0 10px;\n}\n.plm-md-preview ul,\n.plm-md-preview ol {\n  margin: 6px 0 12px;\n  padding-left: 20px;\n}\n.plm-md-preview li {\n  margin: 4px 0;\n}\n.plm-md-preview code {\n  font-family: var(--plm-mono);\n  font-size: 12.2px;\n  background: var(--plm-subtle);\n  border: 1px solid var(--plm-border);\n  padding: 1px 5px;\n  border-radius: 5px;\n}\n.plm-md-preview pre {\n  font-family: var(--plm-mono);\n  font-size: 12px;\n  line-height: 1.55;\n  background: var(--plm-subtle);\n  border: 1px solid var(--plm-border);\n  border-radius: 9px;\n  padding: 12px 14px;\n  overflow-x: auto;\n  margin: 10px 0 14px;\n}\n.plm-md-preview pre code {\n  background: none;\n  border: none;\n  padding: 0;\n}\n.plm-md-preview blockquote {\n  margin: 10px 0;\n  padding: 6px 14px;\n  border-left: 3px solid var(--plm-border-strong);\n  color: var(--plm-fg-2);\n  background: var(--plm-subtle);\n  border-radius: 0 6px 6px 0;\n}\n.plm-fm-box {\n  font-family: var(--plm-mono);\n  font-size: 11.5px;\n  color: var(--plm-fg-2);\n  background: var(--plm-subtle);\n  border: 1px solid var(--plm-border);\n  border-radius: 8px;\n  padding: 8px 12px;\n  margin-bottom: 16px;\n  white-space: pre-wrap;\n}\n\n/* \u70B9\u9635\u56FE\u8C31\u753B\u5E03 */\n.plm-graph-wrap {\n  position: relative;\n  flex: 1;\n  min-height: 0;\n  background-color: var(--plm-canvas);\n  background-image: radial-gradient(var(--plm-dot) 1.2px, transparent 1.2px);\n  background-size: 20px 20px;\n  border-radius: 12px;\n  border: 1px solid var(--plm-border);\n  overflow: hidden;\n  user-select: none;\n}\n\n.plm-graph-svg {\n  width: 100%;\n  height: 100%;\n  display: block;\n  cursor: grab;\n}\n\n.plm-graph-svg:active {\n  cursor: grabbing;\n}\n\n.plm-legend {\n  position: absolute;\n  left: 14px;\n  bottom: 14px;\n  background: color-mix(in srgb, var(--plm-elevated) 92%, transparent);\n  backdrop-filter: blur(8px);\n  border: 1px solid var(--plm-border);\n  border-radius: 10px;\n  padding: 9px 12px;\n  display: grid;\n  grid-template-columns: repeat(3, auto);\n  gap: 16px;\n  font-size: 11px;\n  color: var(--plm-fg-2);\n}\n\n.plm-zoom-stack {\n  position: absolute;\n  right: 14px;\n  bottom: 14px;\n  display: flex;\n  flex-direction: column;\n  border: 1px solid var(--plm-border);\n  border-radius: 8px;\n  overflow: hidden;\n  background: var(--plm-elevated);\n}\n\n.plm-zoom-btn {\n  width: 28px;\n  height: 28px;\n  border: none;\n  background: transparent;\n  color: var(--plm-fg);\n  cursor: pointer;\n  font-size: 14px;\n}\n\n.plm-zoom-btn + .plm-zoom-btn {\n  border-top: 1px solid var(--plm-border);\n}\n\n.plm-zoom-btn:hover {\n  background: var(--plm-hover);\n}\n\n.plm-tooltip {\n  position: absolute;\n  top: 12px;\n  left: 12px;\n  max-width: 300px;\n  background: var(--plm-elevated);\n  border: 1px solid var(--plm-border-strong);\n  border-radius: 10px;\n  padding: 9px 12px;\n  font-size: 12px;\n  pointer-events: none;\n  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.14);\n}\n\n/* \u70ED\u529B\u56FE + \u65F6\u95F4\u7EBF + \u884C\u53F7 Diff */\n.plm-heatmap-box {\n  padding: 14px 16px 12px;\n  border-bottom: 1px solid var(--plm-border);\n}\n\n.plm-heatmap-cell {\n  width: 11px;\n  height: 11px;\n  border-radius: 2.5px;\n  background: var(--plm-heat-0);\n}\n.plm-heatmap-cell.l1 { background: var(--plm-heat-1); }\n.plm-heatmap-cell.l2 { background: var(--plm-heat-2); }\n.plm-heatmap-cell.l3 { background: var(--plm-heat-3); }\n.plm-heatmap-cell.l4 { background: var(--plm-heat-4); }\n\n.plm-history-body {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  overflow: hidden;\n}\n\n.plm-commits {\n  width: 220px;\n  flex-shrink: 0;\n  border-right: 1px solid var(--plm-border);\n  overflow-y: auto;\n  padding: 8px;\n}\n\n.plm-commit-row {\n  width: 100%;\n  border: none;\n  background: transparent;\n  color: var(--plm-fg-2);\n  border-radius: 8px;\n  padding: 8px 8px 8px 22px;\n  text-align: left;\n  cursor: pointer;\n  position: relative;\n  display: block;\n}\n\n.plm-commit-row::before {\n  content: "";\n  position: absolute;\n  left: 10px;\n  top: 0;\n  bottom: 0;\n  width: 1px;\n  background: var(--plm-border);\n}\n\n.plm-commit-row::after {\n  content: "";\n  position: absolute;\n  left: 7px;\n  top: 13px;\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: var(--plm-border-strong);\n}\n\n.plm-commit-row.active {\n  background: var(--plm-subtle);\n  color: var(--plm-fg);\n}\n\n.plm-commit-row.active::after {\n  background: var(--plm-primary);\n}\n\n.plm-diff-pane {\n  flex: 1;\n  min-width: 0;\n  overflow-y: auto;\n  padding: 12px 14px;\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n.plm-diff-card {\n  border: 1px solid var(--plm-border);\n  border-radius: 9px;\n  overflow: hidden;\n  background: var(--plm-canvas);\n}\n\n.plm-diff-head {\n  padding: 7px 11px;\n  background: var(--plm-subtle);\n  border-bottom: 1px solid var(--plm-border);\n  font-family: var(--plm-mono);\n  font-size: 12px;\n  display: flex;\n  justify-content: space-between;\n}\n\n.plm-diff-line {\n  display: flex;\n  font-family: var(--plm-mono);\n  font-size: 11.8px;\n  line-height: 1.55;\n  white-space: pre-wrap;\n  word-break: break-all;\n  padding-right: 10px;\n}\n.plm-diff-line.add { background: var(--plm-diff-add-bg); color: var(--plm-diff-add-fg); }\n.plm-diff-line.del { background: var(--plm-diff-del-bg); color: var(--plm-diff-del-fg); }\n.plm-diff-line.hunk { background: var(--plm-subtle); color: var(--plm-fg-3); padding: 2px 10px; }\n\n.plm-ln {\n  width: 34px;\n  flex-shrink: 0;\n  text-align: right;\n  padding-right: 7px;\n  color: var(--plm-fg-3);\n  user-select: none;\n}\n\n.plm-tag {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  font-size: 11.5px;\n  padding: 2px 8px;\n  border-radius: 99px;\n  border: 1px solid var(--plm-border);\n  background: var(--plm-subtle);\n  color: var(--plm-fg-2);\n}\n.plm-tag-ok { background: var(--plm-success-soft); color: var(--plm-success); border-color: transparent; }\n.plm-tag-warn { background: var(--plm-warning-soft); color: var(--plm-warning); border-color: transparent; }\n.plm-tag-info { background: var(--plm-primary-soft); color: var(--plm-primary); border-color: transparent; }\n\n.plm-modal-backdrop {\n  position: fixed;\n  inset: 0;\n  background: rgba(0, 0, 0, 0.45);\n  backdrop-filter: blur(3px);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  z-index: 999;\n  padding: 20px;\n}\n\n.plm-modal {\n  width: 100%;\n  max-width: 820px;\n  max-height: 84vh;\n  background: var(--plm-elevated);\n  border: 1px solid var(--plm-border-strong);\n  border-radius: 14px;\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.28);\n}\n\n.plm-modal-head {\n  padding: 14px 18px;\n  border-bottom: 1px solid var(--plm-border);\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n}\n\n.plm-modal-body {\n  padding: 16px 18px;\n  overflow-y: auto;\n  flex: 1;\n}\n';

// plugin/client/index.jsx
var import_jsx_runtime2 = require("react/jsx-runtime");
var PANEL_ID = "palimpsest-memory";
var LOCALE_NS = "palimpsest";
var LOCALE_DICTIONARIES = {
  zh: {
    panel: "\u8BB0\u5FC6\u4E2D\u5FC3",
    title: "\u8BB0\u5FC6\u4E2D\u5FC3"
  },
  en: {
    panel: "Memory",
    title: "Memory Center"
  }
};
function PalimpsestNavIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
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
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "3", y: "2.2", width: "10", height: "11.6", rx: "2" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M5.5 5.6h5" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M5.5 8.2h3.6" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "6.2", cy: "11", r: "0.9", fill: "currentColor", stroke: "none" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "9.8", cy: "11", r: "0.9", fill: "currentColor", stroke: "none" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M7.1 11h1.8" })
      ]
    }
  );
}
var name = "palimpsest-ui";
var inject = ["slots", "locale", "connection"];
function apply(ctx) {
  if (ctx.connection) {
    ctx.effect(() => bindConnection(ctx.connection), "palimpsest: connection");
  }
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
    const disposeMain = ctx.slots.inject(
      "main",
      () => ctx.slots.register(
        {
          name: "main",
          key: PANEL_ID,
          ...slotBase
        },
        MemoryCenter
      )
    );
    const disposeNav = ctx.slots.inject(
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
    );
    return () => {
      disposeNav?.();
      disposeMain?.();
    };
  }, "palimpsest: slots");
}

return module.exports; } });
//# sourceMappingURL=client.js.map
