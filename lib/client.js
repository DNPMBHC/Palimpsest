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
var import_react4 = __toESM(require("react"), 1);

// plugin/client/MemoryCenter.jsx
var import_react2 = __toESM(require("react"), 1);
var import_react_dom2 = require("react-dom");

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

// plugin/client/ImportWizardModal.jsx
var import_react = __toESM(require("react"), 1);
var import_react_dom = require("react-dom");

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

// plugin/client/ImportWizardModal.jsx
var import_jsx_runtime = require("react/jsx-runtime");
function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 32768;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}
function formatDateShort(iso) {
  if (!iso) return "\u672A\u77E5\u65F6\u95F4";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "\u672A\u77E5\u65F6\u95F4";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function ImportWizardModal({ initialBodyId = "", onClose, onCompleted }) {
  const [step, setStep] = (0, import_react.useState)(1);
  const [bodies, setBodies] = (0, import_react.useState)(() => getBodiesSnapshot().bodies || []);
  const [targetBodyId, setTargetBodyId] = (0, import_react.useState)(() => initialBodyId || getActiveCenterBodyId());
  const [workspaces, setWorkspaces] = (0, import_react.useState)([]);
  const [workspaceCwd, setWorkspaceCwd] = (0, import_react.useState)("");
  const [batchId, setBatchId] = (0, import_react.useState)("");
  const [uploadName, setUploadName] = (0, import_react.useState)("");
  const [conversations, setConversations] = (0, import_react.useState)([]);
  const [parsing, setParsing] = (0, import_react.useState)(false);
  const [search, setSearch] = (0, import_react.useState)("");
  const [hideImported, setHideImported] = (0, import_react.useState)(false);
  const [selectedIds, setSelectedIds] = (0, import_react.useState)(() => /* @__PURE__ */ new Set());
  const [previewId, setPreviewId] = (0, import_react.useState)("");
  const [previewData, setPreviewData] = (0, import_react.useState)(null);
  const [previewLoading, setPreviewLoading] = (0, import_react.useState)(false);
  const [extractToMemory, setExtractToMemory] = (0, import_react.useState)(true);
  const [saveToDshSessions, setSaveToDshSessions] = (0, import_react.useState)(false);
  const [modelsInfo, setModelsInfo] = (0, import_react.useState)({ available: true, options: [], defaultSelection: null });
  const [selectedModelKey, setSelectedModelKey] = (0, import_react.useState)("__default__");
  const [job, setJob] = (0, import_react.useState)(null);
  const [error, setError] = (0, import_react.useState)("");
  (0, import_react.useEffect)(() => {
    refreshBodies().then((snap) => {
      const list = snap.bodies || [];
      setBodies(list);
      if (list.length === 0) {
        setExtractToMemory(false);
        setSaveToDshSessions(true);
      } else if (!targetBodyId || !list.some((b) => b.id === targetBodyId)) {
        setTargetBodyId(snap.defaultBodyId || list[0].id);
      }
    }).catch(() => {
    });
    palimpsestRpc("curator:listModels").then(setModelsInfo).catch(() => {
    });
    palimpsestRpc("import:listWorkspaces").then((res) => {
      const ws = res?.workspaces || [];
      setWorkspaces(ws);
      if (ws[0]?.path) setWorkspaceCwd(ws[0].path);
    }).catch(() => {
    });
  }, []);
  (0, import_react.useEffect)(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && job?.status !== "running") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [job, onClose]);
  (0, import_react.useEffect)(() => {
    if (!job || job.status !== "running") return void 0;
    const timer = setInterval(async () => {
      try {
        const latest = await palimpsestRpc("import:getJob", { jobId: job.id });
        setJob(latest);
        if (latest.status === "done") {
          onCompleted?.(latest.result);
        }
      } catch (err) {
        setError(err.message);
      }
    }, 800);
    return () => clearInterval(timer);
  }, [job, onCompleted]);
  const loadDshSessions = async () => {
    setError("");
    setParsing(true);
    try {
      const res = await palimpsestRpc("import:listDshSessions", { bodyId: targetBodyId || void 0 });
      const list = res.sessions || [];
      if (list.length === 0) {
        setError("\u5F53\u524D\u8F6F\u4EF6\u91CC\u8FD8\u6CA1\u6709\u53EF\u8BFB\u53D6\u7684\u5386\u53F2\u5BF9\u8BDD\uFF0C\u53EF\u4EE5\u76F4\u63A5\u4E0A\u4F20\u804A\u5929\u8BB0\u5F55\u538B\u7F29\u5305\u3002");
        return;
      }
      setBatchId("");
      setUploadName("\u672C\u673A\u5DF2\u6709\u5386\u53F2\u5BF9\u8BDD");
      setConversations(list);
      setSelectedIds(/* @__PURE__ */ new Set());
      setPreviewId("");
      setPreviewData(null);
      setSaveToDshSessions(false);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setParsing(false);
    }
  };
  const handleFilePick = async (file) => {
    if (!file) return;
    setError("");
    setParsing(true);
    try {
      const buf = await file.arrayBuffer();
      const base64 = arrayBufferToBase64(buf);
      const res = await palimpsestRpc("import:parseUpload", {
        bodyId: targetBodyId || void 0,
        filename: file.name,
        base64
      });
      setBatchId(res.batchId);
      setUploadName(res.filename);
      setConversations(res.conversations || []);
      setSelectedIds(/* @__PURE__ */ new Set());
      setPreviewId("");
      setPreviewData(null);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setParsing(false);
    }
  };
  const openPreview = async (conv) => {
    setPreviewId(conv.id);
    setPreviewLoading(true);
    setPreviewData(null);
    try {
      const data = await palimpsestRpc("import:previewConversation", {
        batchId: batchId || void 0,
        conversationId: batchId ? conv.id : void 0,
        sessionId: batchId ? void 0 : conv.id
      });
      setPreviewData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setPreviewLoading(false);
    }
  };
  const filteredConversations = (0, import_react.useMemo)(() => {
    const q = search.trim().toLowerCase();
    return conversations.filter((c) => {
      if (hideImported && c.alreadyImported) return false;
      if (!q) return true;
      return String(c.title || "").toLowerCase().includes(q) || String(c.preview || "").toLowerCase().includes(q);
    });
  }, [conversations, search, hideImported]);
  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const selectedList = (0, import_react.useMemo)(
    () => conversations.filter((c) => selectedIds.has(c.id)),
    [conversations, selectedIds]
  );
  const totalEstimatedSegments = (0, import_react.useMemo)(
    () => selectedList.reduce((acc, c) => acc + (c.estimatedChunks || 1), 0),
    [selectedList]
  );
  const startExtract = async () => {
    setError("");
    let modelOverride = null;
    if (selectedModelKey !== "__default__") {
      const [provider, model] = selectedModelKey.split("::");
      if (provider && model) modelOverride = { provider, model };
    }
    try {
      const started = await palimpsestRpc("import:startExtract", {
        bodyId: targetBodyId || void 0,
        batchId: batchId || void 0,
        conversationIds: batchId ? [...selectedIds] : void 0,
        dshSessionIds: batchId ? void 0 : [...selectedIds],
        extractToMemory,
        saveToDshSessions: Boolean(batchId && saveToDshSessions),
        workspaceCwd: workspaceCwd || void 0,
        modelOverride
      });
      setJob(started);
    } catch (err) {
      setError(err.message);
    }
  };
  const pct = job && job.total > 0 ? Math.min(100, Math.round(job.current / job.total * 100)) : 0;
  if (typeof document === "undefined") return null;
  return (0, import_react_dom.createPortal)(
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-modal-backdrop", onClick: () => job?.status !== "running" && onClose?.(), children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-modal plm-modal-wide", onClick: (e) => e.stopPropagation(), children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-modal-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-modal-head-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-modal-title", children: "\u5BFC\u5165\u804A\u5929\u8BB0\u5F55" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn plm-btn-sm", disabled: job?.status === "running", onClick: onClose, children: "\u5173\u95ED" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-steps", style: { paddingBottom: 14, borderBottom: "1px solid var(--plm-hairline)" }, children: [
          [1, "\u9009\u62E9\u6765\u6E90"],
          [2, "\u6311\u9009\u5BF9\u8BDD"],
          [3, "\u5BFC\u5165\u4E0E\u63D0\u53D6"]
        ].map(([n, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: `plm-step-item ${step === n ? "active" : step > n ? "done" : ""}`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-step-num", children: step > n ? "\u2713" : n }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })
        ] }, n)) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-modal-body", style: { minHeight: 420 }, children: [
        error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-danger-box", style: { padding: "10px 14px", color: "var(--plm-danger)", fontSize: 12.8 }, children: error }),
        step === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 20, flex: 1 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "plm-dropzone", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "input",
              {
                type: "file",
                accept: ".zip,.json,.md,.txt",
                style: { display: "none" },
                disabled: parsing,
                onChange: (e) => handleFilePick(e.target.files?.[0])
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 15, fontWeight: 600, color: "var(--plm-fg)" }, children: parsing ? "\u6B63\u5728\u8BFB\u53D6\u538B\u7F29\u5305\u76EE\u5F55\u2026" : "\u9009\u62E9\u804A\u5929\u8BB0\u5F55\u6587\u4EF6" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 12.5, color: "var(--plm-fg-2)", marginTop: 6 }, children: "\u652F\u6301 DeepSeek \u7F51\u9875\u7248 .zip \u538B\u7F29\u5305\u3001ChatGPT \u5BFC\u51FA\u6587\u4EF6\uFF0C\u4EE5\u53CA Markdown / TXT" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 12, color: "var(--plm-fg-3)", marginTop: 4 }, children: "\u4E0B\u4E00\u6B65\u53EF\u4EE5\u9010\u6761\u9884\u89C8\u5E76\u6311\u9009\uFF0C\u4E0D\u4F1A\u76F4\u63A5\u5168\u91CF\u5BFC\u5165" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-surface-block", style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 14, fontWeight: 600 }, children: "\u4ECE\u672C\u673A\u5DF2\u6709\u5BF9\u8BDD\u4E2D\u6311\u9009" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 12.5, color: "var(--plm-fg-2)", marginTop: 3 }, children: "\u6D4F\u89C8 DeepSeek Harness \u5DF2\u4FDD\u5B58\u7684\u5386\u53F2\u5BF9\u8BDD\uFF0C\u9009\u62E9\u7279\u5B9A\u51E0\u6BB5\u8865\u5145\u63D0\u53D6\u8BB0\u5FC6\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                className: "plm-btn plm-btn-subtle",
                style: { flexShrink: 0, background: "var(--plm-elevated)" },
                disabled: parsing,
                onClick: loadDshSessions,
                children: parsing ? "\u8BFB\u53D6\u4E2D\u2026" : "\u6D4F\u89C8\u5BF9\u8BDD"
              }
            )
          ] })
        ] }),
        step === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 14, flex: 1, minHeight: 0 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 12, flex: 1, minWidth: 240 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "input",
                {
                  className: "plm-input",
                  placeholder: `\u5728\u300C${uploadName}\u300D\u5171 ${conversations.length} \u6761\u5BF9\u8BDD\u4E2D\u641C\u7D22\u2026`,
                  value: search,
                  onChange: (e) => setSearch(e.target.value)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { style: { display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "var(--plm-fg-2)", whiteSpace: "nowrap", cursor: "pointer" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { type: "checkbox", checked: hideImported, onChange: (e) => setHideImported(e.target.checked) }),
                "\u9690\u85CF\u5DF2\u63D0\u53D6"
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 4 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn plm-btn-sm", onClick: () => setSelectedIds(new Set(filteredConversations.map((c) => c.id))), children: "\u5168\u9009" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn plm-btn-sm", onClick: () => setSelectedIds(/* @__PURE__ */ new Set()), children: "\u6E05\u7A7A" })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-import-grid", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-import-list", children: filteredConversations.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { color: "var(--plm-fg-3)", padding: 32, textAlign: "center", fontSize: 13 }, children: "\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u5BF9\u8BDD" }) : filteredConversations.map((c) => {
              const checked = selectedIds.has(c.id);
              return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                "div",
                {
                  className: `plm-import-row ${previewId === c.id ? "active" : ""}`,
                  onClick: () => openPreview(c),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "input",
                      {
                        type: "checkbox",
                        style: { marginTop: 4 },
                        checked,
                        onClick: (e) => e.stopPropagation(),
                        onChange: () => toggleSelect(c.id)
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { flex: 1, minWidth: 0 }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontWeight: 500, fontSize: 13.2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: c.title }),
                        c.alreadyImported && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-pill", children: "\u5DF2\u63D0\u53D6" }),
                        c.isLong && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "plm-pill plm-pill-info", children: [
                          c.estimatedChunks,
                          " \u6BB5"
                        ] })
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { fontSize: 11.8, color: "var(--plm-fg-3)", marginTop: 2, fontVariantNumeric: "tabular-nums" }, children: [
                        formatDateShort(c.updatedAt || c.createdAt),
                        " \xB7 ",
                        c.messageCount,
                        " \u6761\u6D88\u606F",
                        c.totalChars ? ` \xB7 \u7EA6 ${Math.max(1, Math.round(c.totalChars / 1e3))}k \u5B57` : ""
                      ] })
                    ] })
                  ]
                },
                c.id
              );
            }) }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-import-preview", children: !previewId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { color: "var(--plm-fg-3)", padding: 40, textAlign: "center", fontSize: 12.8, lineHeight: 1.75 }, children: "\u70B9\u51FB\u5DE6\u4FA7\u5BF9\u8BDD\u5373\u53EF\u9884\u89C8\u5185\u5BB9" }) : previewLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { color: "var(--plm-fg-3)", padding: 40, textAlign: "center", fontSize: 13 }, children: "\u52A0\u8F7D\u9884\u89C8\u4E2D\u2026" }) : previewData ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { paddingBottom: 10, borderBottom: "1px solid var(--plm-hairline)" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontWeight: 600, fontSize: 14 }, children: previewData.title }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { fontSize: 11.8, color: "var(--plm-fg-3)", marginTop: 3 }, children: [
                  "\u5171 ",
                  previewData.messageCount,
                  " \u6761\u6D88\u606F \xB7 ",
                  formatDateShort(previewData.createdAt),
                  " \u2014 ",
                  formatDateShort(previewData.updatedAt)
                ] })
              ] }),
              (previewData.sample || []).map((m, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: `plm-preview-msg ${m.role}`, children: [
                m.role !== "system" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 11, color: "var(--plm-fg-3)", marginBottom: 3, fontWeight: 500 }, children: m.role === "user" ? "\u6211" : "AI" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { whiteSpace: "pre-wrap", fontSize: 12.5, lineHeight: 1.65 }, children: [
                  String(m.text || "").slice(0, 320),
                  String(m.text || "").length > 320 ? "\u2026" : ""
                ] })
              ] }, idx))
            ] }) : null })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, borderTop: "1px solid var(--plm-hairline)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn", onClick: () => setStep(1), children: "\u2190 \u4E0A\u4E00\u6B65" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 14 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { fontSize: 12.5, color: "var(--plm-fg-2)", fontVariantNumeric: "tabular-nums" }, children: [
                "\u5DF2\u9009 ",
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: selectedIds.size }),
                " \u6761",
                selectedIds.size > 0 && ` \xB7 \u7EA6 ${totalEstimatedSegments} \u6BB5`
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "button",
                {
                  className: "plm-btn plm-btn-primary",
                  disabled: selectedIds.size === 0,
                  onClick: () => {
                    setJob(null);
                    setError("");
                    setStep(3);
                  },
                  children: "\u4E0B\u4E00\u6B65"
                }
              )
            ] })
          ] })
        ] }),
        step === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 18, flex: 1 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-surface-block", style: { display: "flex", flexDirection: "column", gap: 14 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { style: { display: "inline-flex", alignItems: "center", gap: 10, fontWeight: 600, fontSize: 14, cursor: bodies.length > 0 ? "pointer" : "not-allowed" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "input",
                {
                  type: "checkbox",
                  checked: extractToMemory,
                  disabled: job?.status === "running" || bodies.length === 0,
                  onChange: (e) => setExtractToMemory(e.target.checked)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: bodies.length > 0 ? `\u5206\u6790\u9009\u4E2D\u7684 ${selectedList.length} \u6761\u5BF9\u8BDD\u5E76\u5199\u5165\u8BB0\u5FC6\uFF08\u7EA6 ${totalEstimatedSegments} \u6BB5\uFF09` : "\u6682\u65E0\u53EF\u7528\u7684\u8BB0\u5FC6 AI\uFF08\u8BF7\u5148\u65B0\u5EFA\u4E00\u4E2A\u8BB0\u5FC6 AI\uFF09" })
            ] }),
            extractToMemory && bodies.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, paddingLeft: 24 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "plm-field", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-field-label", children: "\u76EE\u6807\u8BB0\u5FC6 AI" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "select",
                  {
                    className: "plm-select",
                    style: { background: "var(--plm-elevated)" },
                    disabled: job?.status === "running",
                    value: targetBodyId,
                    onChange: (e) => setTargetBodyId(e.target.value),
                    children: bodies.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", { value: b.id, children: [
                      b.name,
                      b.isDefault ? "\uFF08\u9ED8\u8BA4\uFF09" : ""
                    ] }, b.id))
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "plm-field", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-field-label", children: "\u6574\u7406\u6A21\u578B\uFF08\u65E0\u8BB0\u5FC6\uFF09" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                  "select",
                  {
                    className: "plm-select",
                    style: { background: "var(--plm-elevated)" },
                    disabled: job?.status === "running",
                    value: selectedModelKey,
                    onChange: (e) => setSelectedModelKey(e.target.value),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "__default__", children: modelsInfo.defaultSelection ? `\u9ED8\u8BA4\uFF08${modelsInfo.defaultSelection.model}\uFF09` : "\u5F53\u524D\u9ED8\u8BA4\u6A21\u578B" }),
                      (modelsInfo.options || []).filter((o) => !o.isDefault).map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: `${o.provider}::${o.model}`, children: o.label }, `${o.provider}::${o.model}`))
                    ]
                  }
                )
              ] })
            ] })
          ] }),
          batchId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-surface-block", style: { display: "flex", flexDirection: "column", gap: 12 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { style: { display: "inline-flex", alignItems: "center", gap: 10, fontWeight: 500, fontSize: 13.5, cursor: workspaces.length > 0 ? "pointer" : "not-allowed" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "input",
                {
                  type: "checkbox",
                  checked: saveToDshSessions,
                  disabled: job?.status === "running" || workspaces.length === 0,
                  onChange: (e) => setSaveToDshSessions(e.target.checked)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                "\u540C\u65F6\u5C06\u52FE\u9009\u7684 ",
                selectedList.length,
                " \u6761\u5BF9\u8BDD\u4FDD\u5B58\u5230\u5DE6\u4FA7\u5386\u53F2\u5BF9\u8BDD\u5217\u8868"
              ] })
            ] }),
            saveToDshSessions && workspaces.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "plm-field", style: { maxWidth: 360, paddingLeft: 24 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-field-label", children: "\u4FDD\u5B58\u5230\u7684\u5DE5\u4F5C\u533A" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "select",
                {
                  className: "plm-select",
                  style: { background: "var(--plm-elevated)" },
                  disabled: job?.status === "running",
                  value: workspaceCwd,
                  onChange: (e) => setWorkspaceCwd(e.target.value),
                  children: workspaces.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", { value: w.path, children: [
                    w.title,
                    " (",
                    w.path,
                    ")"
                  ] }, w.id || w.path))
                }
              )
            ] })
          ] }),
          job && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 10, paddingTop: 4 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: 13 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontWeight: 600 }, children: job.status === "running" ? "\u6B63\u5728\u5904\u7406" : job.status === "done" ? "\u5904\u7406\u5B8C\u6210" : "\u5904\u7406\u4E2D\u65AD" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { fontSize: 12, color: "var(--plm-fg-3)", fontVariantNumeric: "tabular-nums" }, children: [
                pct,
                "%"
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-progress-track", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-progress-fill", style: { width: `${pct}%` } }) }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 12.5, color: job.status === "error" ? "var(--plm-danger)" : "var(--plm-fg-2)" }, children: job.message }),
            job.status === "done" && job.result && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { paddingTop: 10, borderTop: "1px solid var(--plm-hairline)", display: "flex", flexDirection: "column", gap: 6 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 13.5, lineHeight: 1.65 }, children: job.result.summary }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { fontSize: 12, color: "var(--plm-fg-3)", display: "flex", gap: 16, flexWrap: "wrap", fontVariantNumeric: "tabular-nums" }, children: [
                job.result.importedDshCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                  "\u5DF2\u5BFC\u5165\u5DE6\u4FA7\u5BF9\u8BDD ",
                  job.result.importedDshCount,
                  " \u6761"
                ] }),
                job.result.writtenFiles?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                  "\u66F4\u65B0\u8BB0\u5FC6 ",
                  job.result.writtenFiles.length,
                  " \u7BC7"
                ] }),
                job.result.factsWritten > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                  "\u65B0\u589E\u4E8B\u5B9E ",
                  job.result.factsWritten,
                  " \u6761"
                ] }),
                job.result.momentsExtracted > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                  "\u76F8\u5904\u9ED8\u5951 ",
                  job.result.momentsExtracted,
                  " \u6761"
                ] })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 14, borderTop: "1px solid var(--plm-hairline)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn", disabled: job?.status === "running", onClick: () => setStep(2), children: "\u2190 \u8FD4\u56DE\u4FEE\u6539" }),
            job?.status === "done" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn plm-btn-primary", onClick: onClose, children: "\u5B8C\u6210" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                className: "plm-btn plm-btn-primary",
                disabled: job?.status === "running" || !extractToMemory && !saveToDshSessions,
                onClick: startExtract,
                children: job?.status === "running" ? "\u6B63\u5728\u5904\u7406\u2026" : "\u5F00\u59CB\u5904\u7406"
              }
            )
          ] })
        ] })
      ] })
    ] }) }),
    document.body
  );
}
function SidebarImportAction() {
  const [open, setOpen] = (0, import_react.useState)(false);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "button",
      {
        type: "button",
        className: "plm-dsh-sidebar-action",
        onClick: () => setOpen(true),
        title: "\u5BFC\u5165\u804A\u5929\u8BB0\u5F55\uFF08\u652F\u6301\u6311\u9009\u7279\u5B9A\u5BF9\u8BDD\u5E76\u63D0\u53D6\u4E3A\u8BB0\u5FC6\uFF09",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: "15", height: "15", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 2.5v7.5" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5.2 7.2L8 10l2.8-2.8" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M2.5 11.5v1a1 1 0 001 1h9a1 1 0 001-1v-1" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u5BFC\u5165\u5BF9\u8BDD" })
        ]
      }
    ),
    open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImportWizardModal, { onClose: () => setOpen(false) })
  ] });
}

// plugin/client/MemoryCenter.jsx
var import_jsx_runtime2 = require("react/jsx-runtime");
var GROUP_ORDER = ["ASSETS", "ARCHIVE", "PROJECTS", "REFERENCE", "HUMAN", "PERSONA", "MEMORY", "SYSTEM", "CORE", "SKILLS"];
var MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var CORE_Z_LIFT = 48;
function nodeRadius(chars = 0) {
  const c = Math.max(0, Number(chars) || 0);
  if (c >= 1e4) return 17.5;
  if (c >= 5e3) return 13.5;
  if (c >= 2e3) return 11;
  return 8.5;
}
function nodeGradId(tier) {
  if (tier === "core") return "url(#plm-grad-core)";
  if (tier === "skill") return "url(#plm-grad-skill)";
  return "url(#plm-grad-ext)";
}
function nodeAccentColor(tier) {
  if (tier === "core") return "var(--plm-primary)";
  if (tier === "skill") return "var(--plm-node-skill)";
  return "var(--plm-node-ext)";
}
function projectPoint(x, y, z, pivot, spatial) {
  if (!spatial) return { x, y };
  const dx = x - pivot.x;
  const dy = y - pivot.y;
  const rad = -13 * Math.PI / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const rx = dx * cos - dy * sin;
  const ry = (dx * sin + dy * cos) * 0.74;
  return {
    x: pivot.x + rx,
    y: pivot.y + ry - z
  };
}
function computeGraphLayout(nodes = [], fileMetaMap = /* @__PURE__ */ new Map(), spatial = true) {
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
    ASSETS: { cx: 160, cy: 70 },
    ARCHIVE: { cx: 210, cy: 170 },
    PROJECTS: { cx: 115, cy: 365 },
    REFERENCE: { cx: 315, cy: 405 },
    HUMAN: { cx: 235, cy: 565 },
    MEMORY: { cx: 470, cy: 325 },
    PERSONA: { cx: 500, cy: 175 },
    SYSTEM: { cx: 390, cy: 230 },
    CORE: { cx: 340, cy: 130 },
    SKILLS: { cx: 520, cy: 485 }
  };
  const rawNodes = [];
  const rawBoxes = [];
  let extraIdx = 0;
  for (const gName of groupNames) {
    const list = groupsMap.get(gName);
    const anchor = anchors[gName] || { cx: 540 + extraIdx % 2 * 165, cy: 170 + Math.floor(extraIdx++ / 2) * 190 };
    const count = list.length;
    const cols = count === 1 ? 1 : count <= 4 ? 2 : 3;
    const spacingX = count <= 2 ? 84 : 78;
    const spacingY = count <= 2 ? 74 : 70;
    const rows = Math.ceil(count / cols);
    const innerW = Math.max(1, cols - 1) * spacingX;
    const innerH = Math.max(1, rows - 1) * spacingY;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    let isCoreGroup = true;
    list.forEach((n, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const jitterX = count > 2 && row % 2 === 1 ? 14 : 0;
      const x = anchor.cx - innerW / 2 + col * spacingX + jitterX;
      const y = anchor.cy - innerH / 2 + row * spacingY;
      const r = nodeRadius(n.chars);
      const fileMeta = fileMetaMap.get(n.path);
      if (n.tier !== "core") isCoreGroup = false;
      rawNodes.push({
        ...n,
        rawX: x,
        rawY: y,
        z: n.tier === "core" ? CORE_Z_LIFT : 0,
        r,
        limit: fileMeta?.limit || null,
        bodyChars: fileMeta?.bodyChars ?? n.chars,
        limitUsageRatio: fileMeta?.limitUsageRatio ?? 0,
        overLimit: Boolean(fileMeta?.overLimit)
      });
      minX = Math.min(minX, x - r - 30);
      maxX = Math.max(maxX, x + r + 30);
      minY = Math.min(minY, y - r - 26);
      maxY = Math.max(maxY, y + r + 34);
    });
    rawBoxes.push({
      name: gName,
      isCoreGroup,
      z: isCoreGroup ? CORE_Z_LIFT : 0,
      minX,
      maxX,
      minY,
      maxY
    });
  }
  let rawMinX = Infinity;
  let rawMaxX = -Infinity;
  let rawMinY = Infinity;
  let rawMaxY = -Infinity;
  for (const b of rawBoxes) {
    rawMinX = Math.min(rawMinX, b.minX);
    rawMaxX = Math.max(rawMaxX, b.maxX);
    rawMinY = Math.min(rawMinY, b.minY);
    rawMaxY = Math.max(rawMaxY, b.maxY);
  }
  const pivot = Number.isFinite(rawMinX) ? { x: (rawMinX + rawMaxX) / 2, y: (rawMinY + rawMaxY) / 2 } : { x: 300, y: 260 };
  const nodeMap = /* @__PURE__ */ new Map();
  let vbMinX = Infinity;
  let vbMinY = Infinity;
  let vbMaxX = -Infinity;
  let vbMaxY = -Infinity;
  const includePt = (p, margin = 0) => {
    vbMinX = Math.min(vbMinX, p.x - margin);
    vbMaxX = Math.max(vbMaxX, p.x + margin);
    vbMinY = Math.min(vbMinY, p.y - margin);
    vbMaxY = Math.max(vbMaxY, p.y + margin);
  };
  const boxes = rawBoxes.map((b) => {
    const corners = [
      projectPoint(b.minX, b.minY, b.z, pivot, spatial),
      projectPoint(b.maxX, b.minY, b.z, pivot, spatial),
      projectPoint(b.maxX, b.maxY, b.z, pivot, spatial),
      projectPoint(b.minX, b.maxY, b.z, pivot, spatial)
    ];
    const groundCorners = [
      projectPoint(b.minX, b.minY, 0, pivot, spatial),
      projectPoint(b.maxX, b.minY, 0, pivot, spatial),
      projectPoint(b.maxX, b.maxY, 0, pivot, spatial),
      projectPoint(b.minX, b.maxY, 0, pivot, spatial)
    ];
    corners.forEach((c) => includePt(c, 16));
    groundCorners.forEach((c) => includePt(c, 12));
    return {
      ...b,
      corners,
      groundCorners,
      points: corners.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" "),
      groundPoints: groundCorners.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" "),
      labelPos: { x: corners[0].x + 2, y: corners[0].y - 9 }
    };
  });
  for (const n of rawNodes) {
    const pos = projectPoint(n.rawX, n.rawY, n.z, pivot, spatial);
    const ground = projectPoint(n.rawX, n.rawY, 0, pivot, spatial);
    includePt(pos, n.r + 24);
    includePt(ground, n.r + 12);
    nodeMap.set(n.id, {
      ...n,
      x: pos.x,
      y: pos.y,
      gx: ground.x,
      gy: ground.y
    });
  }
  if (!Number.isFinite(vbMinX)) {
    vbMinX = 0;
    vbMinY = 0;
    vbMaxX = 560;
    vbMaxY = 440;
  }
  const pad = 54;
  return {
    nodeMap,
    boxes,
    bounds: {
      x: vbMinX - pad,
      y: vbMinY - pad,
      w: Math.max(400, vbMaxX - vbMinX + pad * 2),
      h: Math.max(340, vbMaxY - vbMinY + pad * 2)
    }
  };
}
function GraphCanvas({ graph, files = [], factsCount = 0, highlightedPaths = [], onOpenFile }) {
  const [viewMode, setViewMode] = (0, import_react2.useState)("spatial");
  const [zoom, setZoom] = (0, import_react2.useState)(1);
  const [pan, setPan] = (0, import_react2.useState)({ x: 0, y: 0 });
  const [tilt, setTilt] = (0, import_react2.useState)({ rx: 0, ry: 0 });
  const [hoveredId, setHoveredId] = (0, import_react2.useState)(null);
  const dragRef = (0, import_react2.useRef)(null);
  const wrapRef = (0, import_react2.useRef)(null);
  const spatial = viewMode === "spatial";
  const fileMetaMap = (0, import_react2.useMemo)(() => {
    const m = /* @__PURE__ */ new Map();
    for (const f of files) m.set(f.path, f);
    return m;
  }, [files]);
  const highlightSet = (0, import_react2.useMemo)(() => new Set(highlightedPaths || []), [highlightedPaths]);
  const layout = (0, import_react2.useMemo)(() => computeGraphLayout(graph?.nodes || [], fileMetaMap, spatial), [graph, fileMetaMap, spatial]);
  const edges = graph?.edges || [];
  const stats = (0, import_react2.useMemo)(() => {
    const all = [...layout.nodeMap.values()];
    const coreNodes = all.filter((n) => n.tier === "core");
    const extNodes = all.filter((n) => n.tier !== "core");
    const touched = all.filter((n) => highlightSet.has(n.path)).length;
    return { core: coreNodes.length, ext: extNodes.length, edges: edges.length, touched };
  }, [layout.nodeMap, edges, highlightSet]);
  const connectedSet = (0, import_react2.useMemo)(() => {
    if (!hoveredId) return null;
    const s = /* @__PURE__ */ new Set([hoveredId]);
    for (const e of edges) {
      if (e.source === hoveredId) s.add(e.target);
      if (e.target === hoveredId) s.add(e.source);
    }
    return s;
  }, [hoveredId, edges]);
  const hovered = hoveredId ? layout.nodeMap.get(hoveredId) : null;
  const viewBox = (0, import_react2.useMemo)(() => {
    const b = layout.bounds;
    const vw = b.w / zoom;
    const vh = b.h / zoom;
    const cx = b.x + b.w / 2 - pan.x;
    const cy = b.y + b.h / 2 - pan.y;
    return `${cx - vw / 2} ${cy - vh / 2} ${vw} ${vh}`;
  }, [layout.bounds, zoom, pan]);
  const externalBoxes = (0, import_react2.useMemo)(() => layout.boxes.filter((b) => !b.isCoreGroup), [layout.boxes]);
  const coreBoxes = (0, import_react2.useMemo)(() => layout.boxes.filter((b) => b.isCoreGroup), [layout.boxes]);
  const sortedNodes = (0, import_react2.useMemo)(() => {
    return [...layout.nodeMap.values()].sort((a, b) => a.z - b.z || a.y - b.y);
  }, [layout.nodeMap]);
  const handleParallaxMove = (e) => {
    if (!spatial || dragRef.current || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTilt({
      rx: Number((-ny * 4.2).toFixed(2)),
      ry: Number((nx * 5.2).toFixed(2))
    });
  };
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
    "div",
    {
      ref: wrapRef,
      className: "plm-graph-wrap",
      onMouseMove: handleParallaxMove,
      onMouseLeave: () => setTilt({ rx: 0, ry: 0 }),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-arch-hud", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-arch-hud-dot" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-arch-hud-tag", children: spatial ? "2.5D \u53E0\u4E66\u7A7A\u95F4" : "2D \u5E73\u9762\u84DD\u56FE" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\xB7" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
            "\u6838\u5FC3 ",
            stats.core
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
            "\u5916\u90E8 ",
            stats.ext
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
            "\u5F15\u7528 ",
            stats.edges
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
            "\u4E8B\u5B9E ",
            factsCount
          ] }),
          stats.touched > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\xB7" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { color: "var(--plm-primary)" }, children: [
              "\u8054\u52A8 ",
              stats.touched
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "div",
          {
            className: "plm-graph-stage",
            style: {
              transform: spatial ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` : "none"
            },
            children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
              "svg",
              {
                className: "plm-graph-svg",
                viewBox,
                preserveAspectRatio: "xMidYMid meet",
                onPointerDown: (e) => {
                  if (e.target.closest("g[data-node]")) return;
                  dragRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
                  setTilt({ rx: 0, ry: 0 });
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
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("defs", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("radialGradient", { id: "plm-grad-core", cx: "35%", cy: "30%", r: "70%", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("stop", { offset: "0%", stopColor: "var(--plm-node-core-hi)" }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("stop", { offset: "100%", stopColor: "var(--plm-primary)" })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("radialGradient", { id: "plm-grad-ext", cx: "35%", cy: "30%", r: "70%", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("stop", { offset: "0%", stopColor: "var(--plm-node-ext-hi)" }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("stop", { offset: "100%", stopColor: "var(--plm-node-ext)" })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("radialGradient", { id: "plm-grad-skill", cx: "35%", cy: "30%", r: "70%", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("stop", { offset: "0%", stopColor: "var(--plm-node-skill-hi)" }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("stop", { offset: "100%", stopColor: "var(--plm-node-skill)" })
                    ] })
                  ] }),
                  externalBoxes.map((b) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("g", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                      "polygon",
                      {
                        points: b.points,
                        fill: "var(--plm-group-tint)",
                        stroke: "var(--plm-group-stroke)",
                        strokeWidth: "1"
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                      "text",
                      {
                        x: b.labelPos.x,
                        y: b.labelPos.y,
                        fill: "var(--plm-fg-3)",
                        fontSize: "10.5",
                        fontWeight: "600",
                        letterSpacing: "0.08em",
                        children: b.name
                      }
                    )
                  ] }, `ext-${b.name}`)),
                  spatial && coreBoxes.map((b) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("g", { opacity: "0.55", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                      "polygon",
                      {
                        points: b.groundPoints,
                        fill: "none",
                        stroke: "var(--plm-group-stroke)",
                        strokeWidth: "0.9",
                        strokeDasharray: "3 4"
                      }
                    ),
                    [0, 1, 2, 3].map((ci) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                      "line",
                      {
                        x1: b.groundCorners[ci].x,
                        y1: b.groundCorners[ci].y,
                        x2: b.corners[ci].x,
                        y2: b.corners[ci].y,
                        stroke: "var(--plm-core-plate-stroke)",
                        strokeWidth: "0.7",
                        strokeDasharray: "2 3",
                        opacity: "0.45"
                      },
                      ci
                    ))
                  ] }, `core-ground-${b.name}`)),
                  coreBoxes.map((b) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("g", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                      "polygon",
                      {
                        points: b.points,
                        fill: spatial ? "var(--plm-core-plate-fill)" : "var(--plm-group-tint)",
                        stroke: spatial ? "var(--plm-core-plate-stroke)" : "var(--plm-group-stroke)",
                        strokeWidth: "1"
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                      "text",
                      {
                        x: b.labelPos.x,
                        y: b.labelPos.y,
                        fill: spatial ? "var(--plm-primary)" : "var(--plm-fg-3)",
                        fontSize: "10.5",
                        fontWeight: "600",
                        letterSpacing: "0.08em",
                        opacity: spatial ? 0.9 : 1,
                        children: b.name
                      }
                    )
                  ] }, `core-plate-${b.name}`)),
                  edges.map((e, i) => {
                    const s = layout.nodeMap.get(e.source);
                    const t = layout.nodeMap.get(e.target);
                    if (!s || !t) return null;
                    const hl = hoveredId && (e.source === hoveredId || e.target === hoveredId);
                    const dim = hoveredId && !hl;
                    const crossLayer = s.z !== t.z;
                    const mx = (s.x + t.x) / 2;
                    const my = (s.y + t.y) / 2;
                    const dist = Math.hypot(t.x - s.x, t.y - s.y);
                    const arcLift = spatial ? Math.min(44, (crossLayer ? 26 : 12) + dist * 0.06) : 0;
                    const d = spatial ? `M ${s.x.toFixed(1)} ${s.y.toFixed(1)} Q ${mx.toFixed(1)} ${(my - arcLift).toFixed(1)} ${t.x.toFixed(1)} ${t.y.toFixed(1)}` : `M ${s.x.toFixed(1)} ${s.y.toFixed(1)} L ${t.x.toFixed(1)} ${t.y.toFixed(1)}`;
                    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("g", { children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                        "path",
                        {
                          d,
                          fill: "none",
                          stroke: hl ? "var(--plm-primary)" : "var(--plm-border-strong)",
                          strokeWidth: hl ? 1.7 : 1,
                          strokeOpacity: dim ? 0.1 : hl ? 0.72 : 0.42,
                          strokeDasharray: e.kind === "index" ? "3 3" : void 0
                        }
                      ),
                      hl && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                        "path",
                        {
                          d,
                          fill: "none",
                          stroke: "var(--plm-primary)",
                          strokeWidth: "2.1",
                          strokeLinecap: "round",
                          className: "plm-edge-pulse"
                        }
                      )
                    ] }, i);
                  }),
                  spatial && sortedNodes.map((n) => {
                    const dim = connectedSet && !connectedSet.has(n.id);
                    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("g", { style: { opacity: dim ? 0.14 : 1, transition: "opacity 160ms ease" }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                        "ellipse",
                        {
                          cx: n.gx,
                          cy: n.gy + (n.z === 0 ? n.r * 0.65 : 2),
                          rx: n.r * (n.z > 0 ? 0.86 : 0.92),
                          ry: n.r * 0.36,
                          fill: "var(--plm-ground-shadow)"
                        }
                      ),
                      n.z > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                        "line",
                        {
                          x1: n.gx,
                          y1: n.gy,
                          x2: n.x,
                          y2: n.y + n.r,
                          stroke: "var(--plm-primary)",
                          strokeWidth: "0.9",
                          strokeDasharray: "2 3",
                          opacity: "0.38"
                        }
                      )
                    ] }, `shadow-${n.id}`);
                  }),
                  sortedNodes.map((n) => {
                    const isHovered = hoveredId === n.id;
                    const isCommitHit = highlightSet.has(n.path);
                    const dim = connectedSet && !connectedSet.has(n.id);
                    const shortLabel = n.label.length > 14 ? `${n.label.slice(0, 12)}\u2026` : n.label;
                    const hasCap = Boolean(n.limit && n.limit > 0);
                    const capR = n.r + 4.5;
                    const capCirc = 2 * Math.PI * capR;
                    const capRatio = Math.max(0.03, Math.min(1, n.limitUsageRatio || 0));
                    const capColor = n.overLimit ? "var(--plm-danger)" : capRatio >= 0.85 ? "var(--plm-warning)" : "var(--plm-primary)";
                    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                      "g",
                      {
                        "data-node": n.id,
                        transform: `translate(${n.x.toFixed(1)}, ${n.y.toFixed(1)})`,
                        style: { cursor: "pointer", opacity: dim ? 0.18 : 1, transition: "opacity 160ms ease" },
                        onMouseEnter: () => setHoveredId(n.id),
                        onMouseLeave: () => setHoveredId(null),
                        onClick: () => n.isMarkdown && onOpenFile?.(n.path),
                        children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("g", { className: spatial && n.tier === "core" ? "plm-core-bob" : void 0, children: [
                          isCommitHit && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                            "circle",
                            {
                              r: n.r + 2,
                              fill: "none",
                              stroke: "var(--plm-primary)",
                              strokeWidth: "1.5",
                              className: "plm-node-ping-ring"
                            }
                          ),
                          (isHovered || isCommitHit) && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                            "circle",
                            {
                              r: n.r + (isHovered ? 7 : 5),
                              fill: nodeAccentColor(n.tier),
                              opacity: isHovered ? 0.18 : 0.11
                            }
                          ),
                          hasCap && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("g", { transform: "rotate(-90)", children: [
                            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                              "circle",
                              {
                                r: capR,
                                fill: "none",
                                stroke: "var(--plm-group-stroke)",
                                strokeWidth: "1.4",
                                opacity: "0.55"
                              }
                            ),
                            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                              "circle",
                              {
                                r: capR,
                                fill: "none",
                                stroke: capColor,
                                strokeWidth: "1.8",
                                strokeLinecap: "round",
                                strokeDasharray: `${(capCirc * capRatio).toFixed(1)} ${capCirc.toFixed(1)}`,
                                opacity: "0.88"
                              }
                            )
                          ] }),
                          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                            "circle",
                            {
                              r: n.r,
                              fill: nodeGradId(n.tier),
                              stroke: "var(--plm-node-ring)",
                              strokeWidth: "1.4"
                            }
                          ),
                          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                            "text",
                            {
                              y: n.r + (hasCap ? 17 : 14),
                              textAnchor: "middle",
                              fill: isHovered || isCommitHit ? "var(--plm-fg)" : "var(--plm-fg-2)",
                              fontWeight: isHovered || isCommitHit ? "600" : "400",
                              fontSize: "10",
                              fontFamily: "var(--plm-mono)",
                              children: shortLabel
                            }
                          )
                        ] })
                      },
                      n.id
                    );
                  })
                ]
              }
            )
          }
        ),
        hovered && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-tooltip", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontWeight: 600, fontFamily: "var(--plm-mono)", fontSize: 12 }, children: hovered.path }),
          hovered.description && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { color: "var(--plm-fg-2)", marginTop: 3 }, children: hovered.description }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { color: "var(--plm-fg-3)", marginTop: 5, fontSize: 11, fontVariantNumeric: "tabular-nums" }, children: [
            hovered.tier === "core" ? "\u6838\u5FC3\u5E38\u9A7B\u5C42 (Z+)" : hovered.tier === "skill" ? "\u6280\u80FD\u6A21\u5757" : "\u5916\u90E8\u77E5\u8BC6\u5C42",
            " \xB7 ",
            hovered.bodyChars ?? hovered.chars,
            " \u5B57",
            hovered.limit ? ` / ${hovered.limit} \u4E0A\u9650 (${Math.round((hovered.limitUsageRatio || 0) * 100)}%)` : ""
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-legend-glass", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-legend-col", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-legend-head", children: "\u8282\u70B9" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "plm-legend-item", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { width: "14", height: "14", viewBox: "0 0 14 14", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "7", cy: "7", r: "4.5", fill: "var(--plm-primary)" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "7", cy: "7", r: "6.3", fill: "none", stroke: "var(--plm-primary)", strokeWidth: "1", opacity: "0.55" })
              ] }),
              "\u6838\u5FC3"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "plm-legend-item", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { width: "14", height: "14", viewBox: "0 0 14 14", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "7", cy: "7", r: "4.5", fill: "var(--plm-node-ext)" }) }),
              "\u5916\u90E8"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "plm-legend-item", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { width: "14", height: "14", viewBox: "0 0 14 14", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "7", cy: "7", r: "4.5", fill: "var(--plm-node-skill)" }) }),
              "\u6280\u80FD"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-legend-col", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-legend-head", children: "\u6587\u4EF6\u957F\u5EA6" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "plm-legend-item", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { width: "16", height: "16", viewBox: "0 0 16 16", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "8", cy: "8", r: "7", fill: "var(--plm-node-ext)", opacity: "0.85" }) }),
              "10k"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "plm-legend-item", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { width: "16", height: "14", viewBox: "0 0 16 14", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "8", cy: "7", r: "5", fill: "var(--plm-node-ext)", opacity: "0.85" }) }),
              "5k"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "plm-legend-item", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { width: "16", height: "12", viewBox: "0 0 16 12", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "8", cy: "6", r: "3.2", fill: "var(--plm-node-ext)", opacity: "0.85" }) }),
              "0k"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-legend-col", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-legend-head", children: "\u5730\u56FE" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "plm-legend-item", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { width: "18", height: "10", viewBox: "0 0 18 10", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M1 7 Q9 1 17 7", fill: "none", stroke: "var(--plm-fg-2)", strokeWidth: "1.2" }) }),
              "\u5F15\u7528"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "plm-legend-item", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { width: "18", height: "10", viewBox: "0 0 18 10", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("line", { x1: "1", y1: "5", x2: "17", y2: "5", stroke: "var(--plm-fg-3)", strokeWidth: "1.2", strokeDasharray: "3 2.5" }) }),
              "\u7D22\u5F15"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "plm-legend-item", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { width: "18", height: "12", viewBox: "0 0 18 12", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "1.5", y: "1.5", width: "15", height: "9", fill: "none", stroke: "var(--plm-group-stroke)", strokeWidth: "1.2" }) }),
              "\u5206\u7EC4"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-zoom-stack", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              type: "button",
              className: "plm-zoom-btn is-mode",
              onClick: () => {
                setViewMode((m) => m === "spatial" ? "flat" : "spatial");
                setTilt({ rx: 0, ry: 0 });
              },
              title: spatial ? "\u5207\u6362\u4E3A 2D \u5E73\u9762\u84DD\u56FE\u89C6\u56FE" : "\u5207\u6362\u4E3A 2.5D \u53E0\u4E66\u7ACB\u4F53\u89C6\u56FE",
              children: spatial ? "2.5D" : "2D"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-zoom-btn", onClick: () => setZoom((z) => Math.min(2.6, +(z * 1.2).toFixed(2))), title: "\u653E\u5927", children: "+" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-zoom-btn", onClick: () => setZoom((z) => Math.max(0.45, +(z / 1.2).toFixed(2))), title: "\u7F29\u5C0F", children: "\u2212" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-zoom-btn", onClick: () => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
            setTilt({ rx: 0, ry: 0 });
          }, title: "\u91CD\u7F6E\u89C6\u91CE", children: "\u2316" })
        ] })
      ]
    }
  );
}
function HistoryPanel({ bodyId, history, onRefresh, onOpenFile, onRollbackFile, onCommitFilesChange }) {
  const commits = history?.commits || [];
  const [selectedHash, setSelectedHash] = (0, import_react2.useState)(commits[0]?.hash || "");
  const [diff, setDiff] = (0, import_react2.useState)(null);
  const [expandedFiles, setExpandedFiles] = (0, import_react2.useState)(() => /* @__PURE__ */ new Set());
  const [rollingBack, setRollingBack] = (0, import_react2.useState)("");
  const [copiedHash, setCopiedHash] = (0, import_react2.useState)(false);
  (0, import_react2.useEffect)(() => {
    if (commits.length > 0 && (!selectedHash || !commits.some((c) => c.hash === selectedHash))) {
      setSelectedHash(commits[0].hash);
    } else if (commits.length === 0) {
      setSelectedHash("");
      setDiff(null);
      onCommitFilesChange?.([]);
    }
  }, [commits, selectedHash]);
  (0, import_react2.useEffect)(() => {
    if (!selectedHash) return;
    palimpsestRpc("memory:commitDiff", { bodyId, hash: selectedHash }).then((res) => {
      setDiff(res);
      setCopiedHash(false);
      const changedPaths = (res?.files || []).map((f) => f.path);
      onCommitFilesChange?.(changedPaths);
      const firstPath = changedPaths[0];
      setExpandedFiles(firstPath ? /* @__PURE__ */ new Set([firstPath]) : /* @__PURE__ */ new Set());
    }).catch(() => {
      setDiff(null);
      setExpandedFiles(/* @__PURE__ */ new Set());
      onCommitFilesChange?.([]);
    });
  }, [bodyId, selectedHash]);
  const toggleFileExpand = (filePath) => {
    setExpandedFiles((prev) => {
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
    }
  };
  const weeks = (0, import_react2.useMemo)(() => {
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
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-history-root", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-heatmap-section", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-section-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-section-title", children: "\u6700\u8FD1\u8BB0\u5FC6\u6F14\u5316" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-sm", onClick: onRefresh, children: "\u5237\u65B0" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-heatmap-grid", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-heatmap-days", "aria-hidden": "true", children: ["", "Mon", "", "Wed", "", "Fri", ""].map((day, idx) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-heatmap-day-label", children: day }, idx)) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { display: "flex", gap: 3 }, children: weeks.map((w, i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 3 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { height: 14, fontSize: 10, color: "var(--plm-fg-3)", fontFamily: "var(--plm-mono)", whiteSpace: "nowrap" }, children: w.label }),
          w.cells.map((c) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: `plm-heatmap-cell l${c.level}`, title: `${c.date}\uFF1A${c.count} \u6B21\u6F14\u5316` }, c.date))
        ] }, i)) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-heatmap-foot", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
          "\u8FC7\u53BB 6 \u4E2A\u6708\u5171 ",
          history?.totalLast6Months ?? commits.length,
          " \u6B21\u6F14\u5316"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "plm-heatmap-scale", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5C11" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-heatmap-cell" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-heatmap-cell l1" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-heatmap-cell l2" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-heatmap-cell l3" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-heatmap-cell l4" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u591A" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-history-split", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-commits", children: commits.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 12.5, color: "var(--plm-fg-3)", padding: "12px 4px" }, children: "\u6682\u65E0\u5386\u53F2\u8BB0\u5F55" }) : commits.map((c) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
        "button",
        {
          className: `plm-commit-row ${selectedHash === c.hash ? "active" : ""}`,
          onClick: () => setSelectedHash(c.hash),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 12.5, fontWeight: selectedHash === c.hash ? 600 : 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: c.message }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 11, color: "var(--plm-fg-3)" }, children: c.relativeTime })
          ]
        },
        c.hash
      )) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-diff-pane", children: diff ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-diff-meta", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { minWidth: 0 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontWeight: 600, fontSize: 13.5, lineHeight: 1.4 }, children: diff.message }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 11.8, color: "var(--plm-fg-3)", marginTop: 2 }, children: [
              diff.author,
              " \xB7 ",
              diff.relativeTime,
              " \xB7 ",
              (diff.files || []).length,
              " \u4E2A\u6587\u4EF6"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "button",
            {
              type: "button",
              className: "plm-copy-hash-btn",
              onClick: copyHash,
              title: "\u590D\u5236\u63D0\u4EA4\u7248\u672C\u53F7",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: copiedHash ? "\u5DF2\u590D\u5236" : diff.shortHash }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { width: "12", height: "12", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round", children: copiedHash ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M3.5 8.5L6.5 11.5L12.5 4.5" }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "5.5", y: "5.5", width: "8", height: "8", rx: "1.5" }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M10.5 5.5V3.5a1 1 0 00-1-1h-6a1 1 0 00-1 1v6a1 1 0 001 1h2" })
                ] }) })
              ]
            }
          )
        ] }),
        (diff.files || []).map((f) => {
          const open = expandedFiles.has(f.path);
          return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-diff-item", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-diff-item-head", onClick: () => toggleFileExpand(f.path), children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, minWidth: 0 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: 10, color: "var(--plm-fg-3)", width: 10, flexShrink: 0 }, children: open ? "\u25BE" : "\u25B8" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-diff-path", children: f.path })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "inline-flex", alignItems: "center", gap: 8, flexShrink: 0, fontSize: 11.5, fontVariantNumeric: "tabular-nums" }, children: [
                f.additions > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { color: "var(--plm-success)" }, children: [
                  "+",
                  f.additions
                ] }),
                f.deletions > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { color: "var(--plm-danger)" }, children: [
                  "\u2212",
                  f.deletions
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "plm-btn plm-btn-sm",
                    style: { padding: "2px 6px", fontSize: 11 },
                    onClick: (e) => {
                      e.stopPropagation();
                      onOpenFile?.(f.path);
                    },
                    children: "\u67E5\u770B"
                  }
                ),
                f.status !== "deleted" && onRollbackFile && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "plm-btn plm-btn-sm",
                    style: { padding: "2px 6px", fontSize: 11 },
                    disabled: rollingBack === f.path,
                    onClick: async (e) => {
                      e.stopPropagation();
                      setRollingBack(f.path);
                      try {
                        await onRollbackFile(f.path, diff.hash);
                      } finally {
                        setRollingBack("");
                      }
                    },
                    children: rollingBack === f.path ? "\u6062\u590D\u4E2D\u2026" : "\u6062\u590D"
                  }
                )
              ] })
            ] }),
            open && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-diff-body", children: f.lines.slice(0, 160).map((ln, idx) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: `plm-diff-line ${ln.type}`, children: ln.type === "hunk" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: ln.text }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-ln", children: ln.oldNum ?? "" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-ln", children: ln.newNum ?? "" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { width: 14, textAlign: "center", flexShrink: 0 }, children: ln.type === "add" ? "+" : ln.type === "del" ? "\u2212" : " " }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { flex: 1, minWidth: 0 }, children: ln.text })
            ] }) }, idx)) })
          ] }, f.path);
        })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 12.5, color: "var(--plm-fg-3)", padding: "20px 0" }, children: "\u9009\u62E9\u5DE6\u4FA7\u4EFB\u610F\u4E00\u6761\u8BB0\u5F55\u67E5\u770B\u53D8\u52A8\u660E\u7EC6" }) })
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
    if (tok.startsWith("`")) parts.push(/* @__PURE__ */ (0, import_jsx_runtime2.jsx)("code", { children: tok.slice(1, -1) }, k++));
    else if (tok.startsWith("**")) parts.push(/* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: tok.slice(2, -2) }, k++));
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}
function SimpleMarkdownPreview({ text }) {
  const blocks = (0, import_react2.useMemo)(() => {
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
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-md-preview", children: blocks.map((b, idx) => {
    if (b.type === "fm") return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-fm-box", children: b.text }, idx);
    if (b.type === "h1") return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h1", { children: renderInlineMd(b.text) }, idx);
    if (b.type === "h2") return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h2", { children: renderInlineMd(b.text) }, idx);
    if (b.type === "h3") return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h3", { children: renderInlineMd(b.text) }, idx);
    if (b.type === "code") return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("pre", { children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("code", { children: b.text }) }, idx);
    if (b.type === "quote") return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("blockquote", { children: renderInlineMd(b.text) }, idx);
    if (b.type === "ul") return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("ul", { children: b.items.map((it, j) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: renderInlineMd(it) }, j)) }, idx);
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { children: renderInlineMd(b.text) }, idx);
  }) });
}
function BodySwitcherPopover({ anchorEl, bodies, activeBodyId, onSelect, onOpenManage, onClose }) {
  const [pos, setPos] = (0, import_react2.useState)({ top: 0, left: 0 });
  (0, import_react2.useEffect)(() => {
    if (!anchorEl) return;
    const rect = anchorEl.getBoundingClientRect();
    setPos({ top: rect.bottom + 8, left: Math.max(12, rect.left) });
  }, [anchorEl]);
  (0, import_react2.useEffect)(() => {
    const onDown = (e) => {
      if (anchorEl && anchorEl.contains(e.target)) return;
      if (e.target.closest(".plm-dsh-popover")) return;
      onClose?.();
    };
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [anchorEl, onClose]);
  if (typeof document === "undefined") return null;
  return (0, import_react_dom2.createPortal)(
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-dsh-popover", style: { top: pos.top, left: pos.left, width: 280 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-dsh-pop-section", children: "\u5207\u6362\u8BB0\u5FC6 AI\uFF08\u5404\u81EA\u8BB0\u5FC6\u5B8C\u5168\u72EC\u7ACB\uFF09" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-dsh-pop-list", children: bodies.map((b) => {
        const active = b.id === activeBodyId;
        return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
          "button",
          {
            type: "button",
            className: `plm-dsh-pop-item ${active ? "active" : ""}`,
            onClick: () => {
              onSelect(b.id);
              onClose();
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-dsh-dot", style: { background: b.color || "#2563eb" } }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "plm-dsh-pop-item-main", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "plm-dsh-pop-item-title", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: b.name }),
                  b.isDefault && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-dsh-mini-badge", children: "\u9ED8\u8BA4" })
                ] }),
                typeof b.filesCount === "number" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "plm-dsh-pop-item-desc", children: [
                  b.filesCount,
                  " \u7BC7\u8BB0\u5FC6"
                ] })
              ] }),
              active && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-dsh-check", children: "\u2713" })
            ]
          },
          b.id
        );
      }) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-dsh-pop-divider" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "button",
        {
          type: "button",
          className: "plm-dsh-pop-footer-btn",
          onClick: () => {
            onClose();
            onOpenManage("create");
          },
          children: "+ \u65B0\u5EFA\u8BB0\u5FC6 AI"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "button",
        {
          type: "button",
          className: "plm-dsh-pop-footer-btn",
          onClick: () => {
            onClose();
            onOpenManage("list");
          },
          children: "\u7BA1\u7406\u6240\u6709\u8BB0\u5FC6 AI\u2026"
        }
      )
    ] }),
    document.body
  );
}
function MemoryCenter() {
  const [activeBodyId, setActiveBodyId] = (0, import_react2.useState)(() => getActiveCenterBodyId());
  const [status, setStatus] = (0, import_react2.useState)(null);
  const [bodies, setBodies] = (0, import_react2.useState)([]);
  const [mode, setMode] = (0, import_react2.useState)("graph");
  const [files, setFiles] = (0, import_react2.useState)([]);
  const [graph, setGraph] = (0, import_react2.useState)({ nodes: [], edges: [] });
  const [history, setHistory] = (0, import_react2.useState)({ commits: [], heatmap: { cells: [] } });
  const [facts, setFacts] = (0, import_react2.useState)([]);
  const [dreams, setDreams] = (0, import_react2.useState)([]);
  const [error, setError] = (0, import_react2.useState)("");
  const [notice, setNotice] = (0, import_react2.useState)("");
  const switcherRef = (0, import_react2.useRef)(null);
  const [switcherOpen, setSwitcherOpen] = (0, import_react2.useState)(false);
  const [activeCommitPaths, setActiveCommitPaths] = (0, import_react2.useState)([]);
  const [selectedPath, setSelectedPath] = (0, import_react2.useState)("");
  const [content, setContent] = (0, import_react2.useState)("");
  const [savedContent, setSavedContent] = (0, import_react2.useState)("");
  const [fileFilter, setFileFilter] = (0, import_react2.useState)("");
  const [fileView, setFileView] = (0, import_react2.useState)("preview");
  const [newFileName, setNewFileName] = (0, import_react2.useState)("");
  const [creatingFile, setCreatingFile] = (0, import_react2.useState)(false);
  const [recallQuery, setRecallQuery] = (0, import_react2.useState)("");
  const [recallRes, setRecallRes] = (0, import_react2.useState)(null);
  const [modal, setModal] = (0, import_react2.useState)("");
  const [bodiesTab, setBodiesTab] = (0, import_react2.useState)("list");
  const [organizeTab, setOrganizeTab] = (0, import_react2.useState)("audit");
  const [lintReport, setLintReport] = (0, import_react2.useState)(null);
  const [feedbackList, setFeedbackList] = (0, import_react2.useState)([]);
  const [auditReports, setAuditReports] = (0, import_react2.useState)([]);
  const [auditNote, setAuditNote] = (0, import_react2.useState)("");
  const [auditModelKey, setAuditModelKey] = (0, import_react2.useState)("__default__");
  const [modelsInfo, setModelsInfo] = (0, import_react2.useState)({ available: true, options: [], defaultSelection: null });
  const [dshSessions, setDshSessions] = (0, import_react2.useState)([]);
  const [auditSessionIds, setAuditSessionIds] = (0, import_react2.useState)(() => /* @__PURE__ */ new Set());
  const [editingBodyId, setEditingBodyId] = (0, import_react2.useState)("");
  const [editBodyName, setEditBodyName] = (0, import_react2.useState)("");
  const [editBodyTagline, setEditBodyTagline] = (0, import_react2.useState)("");
  const [deleteTarget, setDeleteTarget] = (0, import_react2.useState)(null);
  const [deleteStep, setDeleteStep] = (0, import_react2.useState)(0);
  const [deleteFilesFlag, setDeleteFilesFlag] = (0, import_react2.useState)(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = (0, import_react2.useState)("");
  const [newBodyName, setNewBodyName] = (0, import_react2.useState)("");
  const [newBodyTagline, setNewBodyTagline] = (0, import_react2.useState)("");
  const [newBodyPersona, setNewBodyPersona] = (0, import_react2.useState)("");
  const [mountPath, setMountPath] = (0, import_react2.useState)("");
  const [mountName, setMountName] = (0, import_react2.useState)("");
  const [busy, setBusy] = (0, import_react2.useState)(false);
  (0, import_react2.useEffect)(() => {
    if (!notice) return void 0;
    const t = setTimeout(() => setNotice(""), 4200);
    return () => clearTimeout(t);
  }, [notice]);
  (0, import_react2.useEffect)(() => {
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
      const st = await palimpsestRpc("status", { bodyId: bid });
      setStatus(st);
      setBodies(st.bodies || []);
      if (st.empty || !st.bodyId) {
        setFiles([]);
        setGraph({ nodes: [], edges: [] });
        setHistory({ commits: [], heatmap: { cells: [] } });
        setFacts([]);
        setDreams([]);
        setFeedbackList([]);
        setAuditReports([]);
        setSelectedPath("");
        setContent("");
        setSavedContent("");
        return;
      }
      if (st.bodyId !== activeBodyId) {
        setActiveBodyId(st.bodyId);
        setActiveCenterBodyId(st.bodyId);
      }
      const [fl, gr, hi, fa, dr, fb, rep] = await Promise.all([
        palimpsestRpc("memory:list", { bodyId: st.bodyId }),
        palimpsestRpc("memory:graph", { bodyId: st.bodyId }),
        palimpsestRpc("memory:history", { bodyId: st.bodyId, limit: 80 }),
        palimpsestRpc("facts:list", { bodyId: st.bodyId, status: "all", limit: 150 }),
        palimpsestRpc("dream:list", { bodyId: st.bodyId }),
        palimpsestRpc("curator:listFeedback", { bodyId: st.bodyId }).catch(() => []),
        palimpsestRpc("curator:listReports", { bodyId: st.bodyId }).catch(() => [])
      ]);
      setFiles(fl);
      setGraph(gr);
      setHistory(hi);
      setFacts(fa);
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
    }
  };
  (0, import_react2.useEffect)(() => {
    setSelectedPath("");
    setRecallRes(null);
    setActiveCommitPaths([]);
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
  const resetDeleteFlow = () => {
    setDeleteTarget(null);
    setDeleteStep(0);
    setDeleteFilesFlag(false);
    setDeleteConfirmInput("");
  };
  const openManageModal = (initialTab = "list") => {
    resetDeleteFlow();
    setEditingBodyId("");
    setBodiesTab(initialTab);
    setModal("bodies");
  };
  const pendingDreams = dreams.filter((d) => d.status === "pending_review");
  const currentBodyColor = status?.color || "#2563eb";
  const isEmpty = Boolean(status?.empty || status && bodies.length === 0);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-root", children: [
    isEmpty ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-empty-hero", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h2", { children: "\u8FD8\u6CA1\u6709\u8BB0\u5FC6 AI" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { children: "\u6BCF\u4E2A\u8BB0\u5FC6 AI \u62E5\u6709\u72EC\u7ACB\u7684\u8BB0\u5FC6\u6587\u4EF6\u5939\u4E0E\u6F14\u5316\u5386\u53F2\u3002\u521B\u5EFA\u4E00\u4E2A\u65B0\u7684\u8BB0\u5FC6 AI\uFF0C\u6216\u76F4\u63A5\u63A5\u5165\u672C\u5730\u5DF2\u6709\u7684\u8BB0\u5FC6\u76EE\u5F55\u3002" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", gap: 10 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-primary", onClick: () => openManageModal("create"), children: "\u521B\u5EFA\u7B2C\u4E00\u4E2A\u8BB0\u5FC6 AI" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-subtle", onClick: () => openManageModal("mount"), children: "\u63A5\u5165\u672C\u5730\u76EE\u5F55" })
      ] })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("header", { className: "plm-page-header", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-page-top", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-identity", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
              "button",
              {
                ref: switcherRef,
                type: "button",
                className: "plm-body-switcher",
                onClick: () => setSwitcherOpen((v) => !v),
                title: "\u5207\u6362\u6216\u7BA1\u7406\u8BB0\u5FC6 AI",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-dsh-dot", style: { width: 9, height: 9, background: currentBodyColor } }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h1", { className: "plm-page-title", children: status?.agentName || "\u9ED8\u8BA4\u8BB0\u5FC6\u52A9\u624B" }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                    "svg",
                    {
                      className: "plm-switcher-caret",
                      width: "14",
                      height: "14",
                      viewBox: "0 0 16 16",
                      fill: "none",
                      stroke: "currentColor",
                      strokeWidth: "1.6",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                      children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M4.5 6.5L8 10l3.5-3.5" })
                    }
                  )
                ]
              }
            ) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-page-meta", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                status?.filesCount || 0,
                " \u7BC7\u8BB0\u5FC6"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\xB7" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                status?.factsStats?.active || 0,
                " \u6761\u4E8B\u5B9E"
              ] }),
              status?.overLimitCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\xB7" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { color: "var(--plm-warning)" }, children: [
                  status.overLimitCount,
                  " \u7BC7\u5F85\u7CBE\u7B80"
                ] })
              ] }),
              status?.tagline && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\xB7" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { color: "var(--plm-fg-2)" }, children: status.tagline })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-page-actions", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "button",
              {
                className: "plm-btn",
                onClick: () => openManageModal("list"),
                children: "\u7BA1\u7406 AI"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
              "button",
              {
                className: "plm-btn",
                onClick: async () => {
                  setOrganizeTab("audit");
                  setModal("organize");
                  palimpsestRpc("curator:listModels").then(setModelsInfo).catch(() => {
                  });
                  palimpsestRpc("import:listDshSessions", { bodyId: activeBodyId }).then((r) => setDshSessions((r.sessions || []).slice(0, 12))).catch(() => {
                  });
                  palimpsestRpc("memory:lint", { bodyId: activeBodyId }).then(setLintReport).catch(() => {
                  });
                },
                children: [
                  (feedbackList.length > 0 || pendingDreams.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-badge-dot" }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u6574\u7406" })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-primary", onClick: () => setModal("import"), children: "\u5BFC\u5165\u804A\u5929\u8BB0\u5F55" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("nav", { className: "plm-tabs", "aria-label": "\u8BB0\u5FC6\u89C6\u56FE", children: [
          ["graph", "\u603B\u89C8"],
          ["files", "\u8BB0\u5FC6\u6587\u4EF6"],
          ["facts", "\u5173\u952E\u4E8B\u5B9E"],
          ["recall", "\u641C\u7D22"]
        ].map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "button",
          {
            type: "button",
            className: `plm-tab ${mode === k ? "active" : ""}`,
            onClick: () => setMode(k),
            children: label
          },
          k
        )) })
      ] }),
      switcherOpen && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        BodySwitcherPopover,
        {
          anchorEl: switcherRef.current,
          bodies,
          activeBodyId,
          onSelect: (id) => {
            setActiveBodyId(id);
            setActiveCenterBodyId(id);
          },
          onOpenManage: (tab) => openManageModal(tab),
          onClose: () => setSwitcherOpen(false)
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("main", { className: "plm-stage", children: [
        mode === "graph" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-overview-grid", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-pane", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            GraphCanvas,
            {
              graph,
              files,
              factsCount: status?.factsStats?.active || 0,
              highlightedPaths: activeCommitPaths,
              onOpenFile: (p) => openFile(p, true)
            }
          ) }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-pane", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            HistoryPanel,
            {
              bodyId: activeBodyId,
              history,
              onRefresh: () => loadAll(activeBodyId),
              onOpenFile: (p) => openFile(p, true),
              onCommitFilesChange: setActiveCommitPaths,
              onRollbackFile: async (filePath, hash) => {
                const res = await palimpsestRpc("memory:rollbackFile", { bodyId: activeBodyId, path: filePath, hash });
                setNotice(`\u5DF2\u6062\u590D ${filePath} \u81F3\u7248\u672C ${res.restoredFrom}`);
                await loadAll(activeBodyId);
              }
            }
          ) })
        ] }),
        mode === "files" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-files-layout", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-files-sidebar", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", gap: 6 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "input",
                {
                  className: "plm-input",
                  style: { padding: "7px 10px", fontSize: 12.5 },
                  placeholder: "\u7B5B\u9009\u6587\u4EF6\u2026",
                  value: fileFilter,
                  onChange: (e) => setFileFilter(e.target.value)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "button",
                {
                  className: "plm-btn plm-btn-subtle",
                  style: { padding: "0 11px", flexShrink: 0 },
                  onClick: () => setCreatingFile((v) => !v),
                  title: "\u65B0\u5EFA\u8BB0\u5FC6\u6587\u4EF6",
                  children: "+"
                }
              )
            ] }),
            creatingFile && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
              "form",
              {
                style: { display: "flex", gap: 6 },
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
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                    "input",
                    {
                      className: "plm-input",
                      style: { padding: "6px 9px", fontSize: 12.2 },
                      placeholder: "\u5982 reference/notes.md",
                      value: newFileName,
                      onChange: (e) => setNewFileName(e.target.value),
                      autoFocus: true
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-primary plm-btn-sm", type: "submit", disabled: busy, children: "\u521B\u5EFA" })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-file-list", children: files.filter((f) => f.isMarkdown).filter(
              (f) => !fileFilter.trim() || f.path.toLowerCase().includes(fileFilter.toLowerCase()) || (f.description || "").toLowerCase().includes(fileFilter.toLowerCase())
            ).map((f) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
              "button",
              {
                type: "button",
                className: `plm-file-row ${selectedPath === f.path ? "active" : ""}`,
                onClick: () => openFile(f.path, false),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontFamily: "var(--plm-mono)", fontSize: 12.2, fontWeight: selectedPath === f.path ? 600 : 400, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: f.path }),
                    f.tier === "core" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-pill plm-pill-info", children: "\u6838\u5FC3" })
                  ] }),
                  f.description && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 11.5, color: "var(--plm-fg-3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: 2 }, children: f.description }),
                  f.limit && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { marginTop: 5 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 10.5, color: f.overLimit ? "var(--plm-danger)" : "var(--plm-fg-3)", fontVariantNumeric: "tabular-nums" }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5B57\u6570" }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                        f.bodyChars ?? f.chars,
                        " / ",
                        f.limit
                      ] })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-cap-bar", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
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
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-file-reader", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-file-toolbar", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontFamily: "var(--plm-mono)", fontWeight: 600, fontSize: 13 }, children: selectedPath || "\u672A\u9009\u62E9\u6587\u4EF6" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "button",
                  {
                    className: `plm-btn plm-btn-sm ${fileView === "preview" ? "plm-btn-subtle" : ""}`,
                    onClick: () => setFileView("preview"),
                    children: "\u9605\u8BFB"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "button",
                  {
                    className: `plm-btn plm-btn-sm ${fileView === "edit" ? "plm-btn-subtle" : ""}`,
                    onClick: () => setFileView("edit"),
                    children: "\u7F16\u8F91"
                  }
                ),
                fileView === "edit" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "button",
                  {
                    className: "plm-btn plm-btn-primary plm-btn-sm",
                    disabled: content === savedContent || busy,
                    onClick: async () => {
                      setBusy(true);
                      try {
                        await palimpsestRpc("memory:write", { bodyId: activeBodyId, path: selectedPath, content, commitMessage: `memory: \u66F4\u65B0 ${selectedPath}` });
                        setSavedContent(content);
                        setNotice(`\u5DF2\u4FDD\u5B58 ${selectedPath}`);
                        await loadAll(activeBodyId);
                      } finally {
                        setBusy(false);
                      }
                    },
                    children: busy ? "\u4FDD\u5B58\u4E2D\u2026" : "\u4FDD\u5B58"
                  }
                )
              ] })
            ] }),
            fileView === "preview" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(SimpleMarkdownPreview, { text: content }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "textarea",
              {
                className: "plm-textarea plm-textarea-mono",
                style: { flex: 1, borderRadius: 0, padding: "18px 4px", resize: "none" },
                value: content,
                onChange: (e) => setContent(e.target.value)
              }
            )
          ] })
        ] }),
        mode === "facts" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-reading-col", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-section-head", style: { paddingBottom: 14, borderBottom: "1px solid var(--plm-hairline)", marginBottom: 4 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-section-title", children: "\u5173\u952E\u4E8B\u5B9E\u4E0E\u65F6\u95F4\u6F14\u8FDB" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-section-meta", style: { marginTop: 2 }, children: "\u968F\u7740\u5BF9\u8BDD\u4E0E\u5BFC\u5165\u81EA\u52A8\u79EF\u7D2F\uFF0C\u65E7\u4E8B\u5B9E\u88AB\u65B0\u4E8B\u5B9E\u66F4\u65B0\u65F6\u4FDD\u7559\u5386\u53F2\u8109\u7EDC" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "button",
              {
                className: "plm-btn plm-btn-subtle plm-btn-sm",
                onClick: async () => {
                  await palimpsestRpc("facts:extractHeuristic", { bodyId: activeBodyId });
                  setNotice("\u5DF2\u91CD\u65B0\u626B\u63CF\u5E76\u6574\u7406\u5173\u952E\u4E8B\u5B9E");
                  loadAll(activeBodyId);
                },
                children: "\u4ECE\u73B0\u6709\u6587\u4EF6\u6574\u7406"
              }
            )
          ] }),
          facts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { color: "var(--plm-fg-3)", padding: "56px 0", fontSize: 13.5 }, children: "\u6682\u65E0\u5173\u952E\u4E8B\u5B9E\u3002\u5F00\u59CB\u5BF9\u8BDD\u6216\u5BFC\u5165\u804A\u5929\u8BB0\u5F55\u540E\uFF0C\u91CD\u8981\u4FE1\u606F\u4F1A\u81EA\u52A8\u6C89\u6DC0\u5728\u8FD9\u91CC\u3002" }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-rule-list", children: facts.map((f) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-rule-item", style: { opacity: f.status === "superseded" ? 0.5 : 1 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", gap: 8, alignItems: "center" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: 11.5, color: f.status === "active" ? "var(--plm-success)" : "var(--plm-fg-3)" }, children: f.status === "active" ? "\u25CF" : "\u25CB" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { style: { fontSize: 14 }, children: f.subject }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { color: "var(--plm-fg-3)" }, children: "\xB7" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { color: "var(--plm-fg-2)", fontSize: 13.5 }, children: f.predicate })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { fontSize: 11.5, color: "var(--plm-fg-3)", fontFamily: "var(--plm-mono)" }, children: [
                f.valid_from || f.recorded_at?.slice(0, 10),
                f.valid_to ? ` \u2192 ${f.valid_to}` : " \u2192 \u81F3\u4ECA"
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 13.5, lineHeight: 1.7, paddingLeft: 18, textDecoration: f.status === "superseded" ? "line-through" : "none" }, children: f.object }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 11.8, paddingLeft: 18 }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
              "button",
              {
                type: "button",
                className: "plm-btn plm-btn-sm",
                style: { padding: "0 2px", color: "var(--plm-fg-3)", fontFamily: "var(--plm-mono)", fontSize: 11.5 },
                onClick: () => openFile(f.source_path, true),
                children: [
                  "\u6765\u6E90\uFF1A",
                  f.source_path
                ]
              }
            ) })
          ] }, f.id)) })
        ] }),
        mode === "recall" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-reading-col", style: { display: "flex", flexDirection: "column", gap: 20 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "form",
            {
              style: { display: "flex", gap: 10, flexShrink: 0 },
              onSubmit: async (e) => {
                e.preventDefault();
                if (!recallQuery.trim()) return;
                setRecallRes(await palimpsestRpc("memory:search", { bodyId: activeBodyId, query: recallQuery, topK: 8 }));
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "input",
                  {
                    className: "plm-input",
                    placeholder: `\u641C\u7D22\u300C${status?.agentName || "\u5F53\u524D\u8BB0\u5FC6 AI"}\u300D\u8BB0\u5F97\u7684\u5185\u5BB9\u2026`,
                    value: recallQuery,
                    onChange: (e) => setRecallQuery(e.target.value)
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-primary", type: "submit", children: "\u641C\u7D22" })
              ]
            }
          ),
          !recallRes ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { color: "var(--plm-fg-3)", padding: "44px 0", fontSize: 13.5 }, children: "\u8F93\u5165\u5173\u952E\u8BCD\u6216\u95EE\u9898\uFF0C\u68C0\u7D22\u5F53\u524D\u8BB0\u5FC6 AI \u8BB0\u5F97\u7684\u76F8\u5173\u7247\u6BB5\u3002" }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 12, borderBottom: "1px solid var(--plm-hairline)", fontSize: 12.2, color: "var(--plm-fg-3)", fontVariantNumeric: "tabular-nums" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                "\u627E\u5230 ",
                recallRes.results?.length || 0,
                " \u6761\u76F8\u5173\u7247\u6BB5"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { fontFamily: "var(--plm-mono)" }, children: [
                recallRes.debug?.elapsedMs,
                " ms"
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-rule-list", children: (recallRes.results || []).map((r, idx) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-rule-item", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontFamily: "var(--plm-mono)", fontSize: 11.5, color: "var(--plm-fg-3)" }, children: String(idx + 1).padStart(2, "0") }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { style: { fontFamily: "var(--plm-mono)", fontSize: 12.8 }, children: r.path }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { fontSize: 11.5, color: "var(--plm-fg-3)", fontFamily: "var(--plm-mono)" }, children: [
                    "L",
                    r.lineStart,
                    "\u2013",
                    r.lineEnd
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: 11.5, color: "var(--plm-fg-3)" }, children: [r.ftsRank && "\u5173\u952E\u8BCD", r.vecRank && "\u8BED\u4E49", r.pprRank && "\u5173\u8054"].filter(Boolean).join(" \xB7 ") })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-sm", onClick: () => openFile(r.path, true), children: "\u67E5\u770B\u539F\u6587" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 13.2, lineHeight: 1.7, color: "var(--plm-fg-2)", whiteSpace: "pre-wrap", paddingLeft: 26 }, children: r.snippet })
            ] }, idx)) })
          ] })
        ] })
      ] })
    ] }),
    (notice || error) && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: `plm-toast ${error ? "is-error" : ""}`, role: "status", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { flex: 1 }, children: error || notice }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "button",
        {
          type: "button",
          className: "plm-toast-close",
          onClick: () => {
            setNotice("");
            setError("");
          },
          children: "\u2715"
        }
      )
    ] }),
    modal === "import" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      ImportWizardModal,
      {
        initialBodyId: activeBodyId,
        onClose: () => setModal(""),
        onCompleted: () => loadAll(activeBodyId)
      }
    ),
    (modal === "organize" || modal === "bodies") && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-modal-backdrop", onClick: () => setModal(""), children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: `plm-modal ${modal === "organize" ? "plm-modal-wide" : ""}`, onClick: (e) => e.stopPropagation(), children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-modal-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-modal-head-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-modal-title", children: modal === "organize" ? "\u6574\u7406\u8BB0\u5FC6" : "\u7BA1\u7406\u8BB0\u5FC6 AI" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-sm", onClick: () => setModal(""), children: "\u5173\u95ED" })
        ] }),
        modal === "organize" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-tabs", children: [
          ["audit", `\u4EBA\u8BBE\u677E\u7ED1${feedbackList.length > 0 ? ` (${feedbackList.length})` : ""}`],
          ["lint", "\u683C\u5F0F\u68C0\u67E5"],
          ["history", "\u6574\u7406\u5386\u53F2"]
        ].map(([k, lbl]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: `plm-tab ${organizeTab === k ? "active" : ""}`, onClick: () => setOrganizeTab(k), children: lbl }, k)) }),
        modal === "bodies" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-tabs", children: [
          ["list", `\u5DF2\u6709 AI (${bodies.length})`],
          ["create", "\u65B0\u5EFA AI"],
          ["mount", "\u63A5\u5165\u672C\u5730\u76EE\u5F55"]
        ].map(([k, lbl]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "button",
          {
            className: `plm-tab ${bodiesTab === k ? "active" : ""}`,
            onClick: () => {
              resetDeleteFlow();
              setEditingBodyId("");
              setBodiesTab(k);
            },
            children: lbl
          },
          k
        )) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-modal-body", children: [
        modal === "organize" && organizeTab === "audit" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-surface-block", style: { fontSize: 13, color: "var(--plm-fg-2)", lineHeight: 1.7 }, children: [
            "\u7531\u65E0\u8BB0\u5FC6\u7684\u5BA2\u89C2\u5DE5\u4F5C\u6A21\u578B\u68C0\u67E5\u5F53\u524D\u4EBA\u8BBE\u4E0E\u8BB0\u5FC6\uFF1A\u4E0D\u53EA\u662F\u8BB0\u4E0B\u201C\u4F60\u4E0D\u559C\u6B22\u4EC0\u4E48\u201D\uFF0C\u800C\u662F\u53CD\u5411\u6392\u67E5",
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: "\u4E3A\u4EC0\u4E48 TA \u4F1A\u90A3\u6837\u8BF4\u8BDD" }),
            "\uFF0C\u79FB\u9664\u6216\u8F6F\u5316\u8FC7\u65F6\u3001\u50F5\u786C\u7684\u89C4\u5219\u3002"
          ] }),
          feedbackList.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "plm-field-label", children: [
              "\u5F85\u5904\u7406\u7684\u53CD\u9988\u7EBF\u7D22\uFF08",
              feedbackList.length,
              "\uFF09"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-rule-list", children: feedbackList.map((fb) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-rule-item", style: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", padding: "10px 0" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 13 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { children: fb.issue }),
                fb.context && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 12, color: "var(--plm-fg-3)", marginTop: 2 }, children: [
                  "\u8BED\u5883\uFF1A",
                  fb.context
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "button",
                {
                  className: "plm-btn plm-btn-sm",
                  onClick: async () => {
                    await palimpsestRpc("curator:deleteFeedback", { bodyId: activeBodyId, id: fb.id });
                    loadAll(activeBodyId);
                  },
                  children: "\u79FB\u9664"
                }
              )
            ] }, fb.id)) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "plm-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-field-label", children: "\u89C9\u5F97 TA \u6700\u8FD1\u54EA\u91CC\u8BF4\u8BDD\u522B\u626D\u6216\u4E0D\u8212\u670D\uFF1F\uFF08\u53EF\u9009\uFF0C\u7559\u7A7A\u4E5F\u4F1A\u4E3B\u52A8\u6392\u67E5\u50F5\u786C\u89C4\u5219\uFF09" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "textarea",
              {
                className: "plm-textarea",
                rows: 3,
                placeholder: "\u4F8B\u5982\uFF1A\u6700\u8FD1\u804A\u65E5\u5E38\u65F6\u592A\u7231\u7ED9\u5EFA\u8BAE\u548C\u8BF4\u6559\u4E86\uFF0C\u6216\u8005\u8BED\u6C14\u592A\u7AEF\u7740\u4E0D\u591F\u81EA\u7136\u2026",
                value: auditNote,
                onChange: (e) => setAuditNote(e.target.value)
              }
            )
          ] }),
          dshSessions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("details", { style: { fontSize: 12.5, color: "var(--plm-fg-2)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("summary", { style: { cursor: "pointer" }, children: [
              "\u9644\u52A0\u6700\u8FD1\u5BF9\u8BDD\u4F9B\u5BF9\u7167\u5206\u6790\uFF08\u5DF2\u9009 ",
              auditSessionIds.size,
              " \u6761\uFF0C\u6700\u591A 3 \u6761\uFF09"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { marginTop: 10, display: "flex", flexDirection: "column", gap: 4, maxHeight: 150, overflowY: "auto" }, children: dshSessions.map((s) => {
              const checked = auditSessionIds.has(s.id);
              return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { style: { display: "flex", alignItems: "center", gap: 8, padding: "4px 6px", cursor: "pointer" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "input",
                  {
                    type: "checkbox",
                    checked,
                    disabled: !checked && auditSessionIds.size >= 3,
                    onChange: () => {
                      setAuditSessionIds((prev) => {
                        const next = new Set(prev);
                        if (next.has(s.id)) next.delete(s.id);
                        else if (next.size < 3) next.add(s.id);
                        return next;
                      });
                    }
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: s.title })
              ] }, s.id);
            }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", paddingTop: 4 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { style: { display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "var(--plm-fg-2)" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5DE5\u4F5C\u6A21\u578B" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                "select",
                {
                  className: "plm-select",
                  style: { width: "auto", padding: "6px 10px" },
                  value: auditModelKey,
                  onChange: (e) => setAuditModelKey(e.target.value),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "__default__", children: modelsInfo.defaultSelection ? `\u9ED8\u8BA4\uFF08${modelsInfo.defaultSelection.model}\uFF09` : "\u5F53\u524D\u9ED8\u8BA4\u6A21\u578B" }),
                    (modelsInfo.options || []).filter((o) => !o.isDefault).map((o) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: `${o.provider}::${o.model}`, children: o.label }, `${o.provider}::${o.model}`))
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "button",
              {
                className: "plm-btn plm-btn-primary",
                disabled: busy,
                onClick: async () => {
                  setBusy(true);
                  setError("");
                  try {
                    let modelOverride = null;
                    if (auditModelKey !== "__default__") {
                      const [provider, model] = auditModelKey.split("::");
                      if (provider && model) modelOverride = { provider, model };
                    }
                    const rep = await palimpsestRpc("curator:runAudit", {
                      bodyId: activeBodyId,
                      userNote: auditNote,
                      dshSessionIds: [...auditSessionIds],
                      modelOverride
                    });
                    setAuditNote("");
                    setAuditSessionIds(/* @__PURE__ */ new Set());
                    setNotice(`\u6574\u7406\u5B8C\u6210\uFF1A${rep.summary}`);
                    await loadAll(activeBodyId);
                  } catch (err) {
                    setError(err.message);
                  } finally {
                    setBusy(false);
                  }
                },
                children: busy ? "\u6B63\u5728\u6392\u67E5\u6839\u56E0\u2026" : "\u5206\u6790\u6839\u56E0\u5E76\u4F18\u5316"
              }
            )
          ] }),
          auditReports.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { borderTop: "1px solid var(--plm-hairline)", paddingTop: 16 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-field-label", style: { marginBottom: 8 }, children: "\u6700\u8FD1\u8BCA\u65AD\u62A5\u544A" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-rule-list", children: auditReports.slice(0, 6).map((rep) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-rule-item", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { style: { fontSize: 13.5 }, children: rep.summary }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: 11.5, color: "var(--plm-fg-3)", fontFamily: "var(--plm-mono)", flexShrink: 0 }, children: rep.createdAt?.slice(0, 10) })
              ] }),
              (rep.rootCauses || []).map((rc, i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 12.5, color: "var(--plm-fg-2)", padding: "6px 10px", borderRadius: 8, background: "var(--plm-surface)" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontFamily: "var(--plm-mono)", fontSize: 11.5, color: "var(--plm-fg-3)" }, children: rc.file }),
                " ",
                rc.quote && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                  "\u300C",
                  rc.quote,
                  "\u300D\u2014 "
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: rc.reason })
              ] }, i)),
              (rep.changes || []).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { display: "flex", gap: 6, flexWrap: "wrap", marginTop: 2 }, children: rep.changes.map((ch, i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "plm-pill", children: [
                ch.type === "remove" ? "\u79FB\u9664" : ch.type === "soften" ? "\u8F6F\u5316" : "\u91CD\u7EC4",
                " \xB7 ",
                ch.file,
                "\uFF1A",
                ch.explanation
              ] }, i)) })
            ] }, rep.id)) })
          ] })
        ] }),
        modal === "organize" && organizeTab === "lint" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_jsx_runtime2.Fragment, { children: lintReport ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { fontSize: 14.5, fontWeight: 600 }, children: [
              "\u5065\u5EB7\u8BC4\u5206\uFF1A",
              lintReport.score,
              " / 100"
            ] }),
            lintReport.issues.some((i) => i.fixable) && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "button",
              {
                className: "plm-btn plm-btn-primary plm-btn-sm",
                onClick: async () => {
                  const res = await palimpsestRpc("memory:autoFixLint", { bodyId: activeBodyId });
                  setLintReport(res.after);
                  setNotice("\u5DF2\u81EA\u52A8\u4FEE\u590D\u683C\u5F0F\u95EE\u9898");
                  loadAll(activeBodyId);
                },
                children: "\u4E00\u952E\u81EA\u52A8\u4FEE\u590D"
              }
            )
          ] }),
          lintReport.issues.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { color: "var(--plm-success)", fontSize: 13.5, padding: "12px 0" }, children: "\u5168\u90E8\u8BB0\u5FC6\u6587\u4EF6\u683C\u5F0F\u826F\u597D\uFF0C\u65E0\u9700\u4FEE\u590D\u3002" }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-rule-list", children: lintReport.issues.map((iss) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-rule-item", style: { fontSize: 13, padding: "10px 0" }, children: iss.message }, iss.id)) })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { color: "var(--plm-fg-3)", padding: "20px 0" }, children: "\u6B63\u5728\u68C0\u67E5\u8BB0\u5FC6\u683C\u5F0F\u2026" }) }),
        modal === "organize" && organizeTab === "history" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { color: "var(--plm-fg-2)", fontSize: 13 }, children: "\u79BB\u7EBF\u683C\u5F0F\u89C4\u8303\u6574\u7406\uFF0C\u6240\u6709\u6539\u52A8\u4FDD\u5B58\u5728\u5386\u53F2\u4E2D\u53EF\u968F\u65F6\u6062\u590D" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "button",
              {
                className: "plm-btn plm-btn-subtle plm-btn-sm",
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
                children: busy ? "\u6574\u7406\u4E2D\u2026" : "\u8FD0\u884C\u4E00\u6B21\u6574\u7406"
              }
            )
          ] }),
          dreams.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { color: "var(--plm-fg-3)", padding: "28px 0", fontSize: 13 }, children: "\u6682\u65E0\u6574\u7406\u8BB0\u5F55\u3002" }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-rule-list", children: dreams.map((d) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-rule-item", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { style: { fontSize: 13.5 }, children: d.summary || d.id }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-pill", children: d.status === "merged" ? "\u5DF2\u6574\u7406" : d.status === "pending_review" ? "\u5F85\u786E\u8BA4" : d.status === "no_changes" ? "\u65E0\u9700\u53D8\u66F4" : d.status })
              ] }),
              d.status === "pending_review" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", gap: 6 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-danger plm-btn-sm", onClick: async () => {
                  await palimpsestRpc("dream:reject", { bodyId: activeBodyId, runId: d.id });
                  loadAll(activeBodyId);
                }, children: "\u653E\u5F03" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-primary plm-btn-sm", onClick: async () => {
                  await palimpsestRpc("dream:approve", { bodyId: activeBodyId, runId: d.id });
                  loadAll(activeBodyId);
                }, children: "\u5E94\u7528" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 12, color: "var(--plm-fg-3)" }, children: [
              "\u66F4\u65B0 ",
              d.files?.length || 0,
              " \u7BC7\u8BB0\u5FC6"
            ] })
          ] }, d.id)) })
        ] }),
        modal === "bodies" && bodiesTab === "list" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          deleteTarget && deleteStep > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-danger-box", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { style: { fontSize: 14.5, color: "var(--plm-danger)" }, children: deleteStep === 1 ? `\u786E\u8BA4\u5220\u9664\u300C${deleteTarget.name}\u300D\uFF1F\uFF08\u7B2C 1/2 \u6B65\uFF09` : `\u6700\u7EC8\u786E\u8BA4\uFF1A\u8F93\u5165\u540D\u79F0\u4EE5\u5220\u9664\u300C${deleteTarget.name}\u300D\uFF08\u7B2C 2/2 \u6B65\uFF09` }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-sm", onClick: resetDeleteFlow, children: "\u53D6\u6D88" })
            ] }),
            deleteStep === 1 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 12.5, color: "var(--plm-fg-2)", fontFamily: "var(--plm-mono)", wordBreak: "break-all" }, children: deleteTarget.memoryDir }),
              !deleteTarget.mounted ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { style: { display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "input",
                  {
                    type: "checkbox",
                    checked: deleteFilesFlag,
                    onChange: (e) => setDeleteFilesFlag(e.target.checked)
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u540C\u65F6\u6C38\u4E45\u5220\u9664\u78C1\u76D8\u4E0A\u7684\u8BB0\u5FC6\u6587\u4EF6\u4E0E\u5386\u53F2\uFF08\u4E0D\u53EF\u6062\u590D\uFF09" })
              ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 12.2, color: "var(--plm-fg-2)" }, children: "\u8BE5\u76EE\u5F55\u4E3A\u5916\u90E8\u63A5\u5165\uFF0C\u4EC5\u4ECE\u5217\u8868\u79FB\u9664\uFF0C\u4E0D\u4F1A\u5220\u9664\u78C1\u76D8\u4E0A\u7684\u539F\u59CB\u6587\u4EF6\u5939\u3002" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "flex-end", gap: 8 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-sm", onClick: resetDeleteFlow, children: "\u4FDD\u7559" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-danger-solid plm-btn-sm", onClick: () => setDeleteStep(2), children: "\u4E0B\u4E00\u6B65\u786E\u8BA4" })
              ] })
            ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 13, color: "var(--plm-fg)", lineHeight: 1.6 }, children: [
                "\u8BF7\u8F93\u5165\u5B8C\u6574\u7684\u540D\u79F0 ",
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: deleteTarget.name }),
                " \u5B8C\u6210\u5220\u9664",
                deleteFilesFlag ? "\uFF08\u5C06\u540C\u65F6\u5220\u9664\u672C\u5730\u6587\u4EF6\uFF09" : "\uFF08\u4FDD\u7559\u672C\u5730\u6587\u4EF6\uFF09",
                "\uFF1A"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "input",
                {
                  className: "plm-input",
                  style: { background: "var(--plm-bg)" },
                  placeholder: `\u8F93\u5165\uFF1A${deleteTarget.name}`,
                  value: deleteConfirmInput,
                  onChange: (e) => setDeleteConfirmInput(e.target.value),
                  autoFocus: true
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "flex-end", gap: 8 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-sm", onClick: () => setDeleteStep(1), children: "\u4E0A\u4E00\u6B65" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "button",
                  {
                    className: "plm-btn plm-btn-danger-solid plm-btn-sm",
                    disabled: busy || deleteConfirmInput.trim() !== deleteTarget.name,
                    onClick: async () => {
                      setBusy(true);
                      try {
                        const res = await palimpsestRpc("bodies:delete", {
                          bodyId: deleteTarget.id,
                          deleteFiles: deleteFilesFlag
                        });
                        const removedName = deleteTarget.name;
                        resetDeleteFlow();
                        await refreshBodies();
                        const nextId = deleteTarget.id === activeBodyId ? res.defaultBodyId || "" : activeBodyId;
                        setActiveBodyId(nextId);
                        setActiveCenterBodyId(nextId);
                        setNotice(`\u5DF2\u5220\u9664\u300C${removedName}\u300D${res.filesDeleted ? "\uFF08\u5DF2\u6E05\u7406\u78C1\u76D8\u6587\u4EF6\uFF09" : "\uFF08\u5DF2\u4FDD\u7559\u672C\u5730\u6587\u4EF6\uFF09"}`);
                        await loadAll(nextId);
                      } catch (err) {
                        setError(err.message);
                      } finally {
                        setBusy(false);
                      }
                    },
                    children: busy ? "\u5220\u9664\u4E2D\u2026" : "\u6C38\u4E45\u5220\u9664"
                  }
                )
              ] })
            ] })
          ] }),
          bodies.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { padding: "32px 0", color: "var(--plm-fg-3)", fontSize: 13.5 }, children: "\u6682\u65E0\u8BB0\u5FC6 AI\uFF0C\u5207\u6362\u5230\u300C\u65B0\u5EFA AI\u300D\u521B\u5EFA\u4E00\u4E2A\u3002" }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-rule-list", children: bodies.map((b) => {
            const isEditing = editingBodyId === b.id;
            const isCurrent = b.id === activeBodyId;
            return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-rule-item", children: isEditing ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "input",
                  {
                    className: "plm-input",
                    placeholder: "\u540D\u79F0\uFF08\u5982\uFF1A\u6893\u6E05\u3001\u5DE5\u4F5C\u642D\u6863\uFF09",
                    value: editBodyName,
                    onChange: (e) => setEditBodyName(e.target.value),
                    autoFocus: true
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "input",
                  {
                    className: "plm-input",
                    placeholder: "\u4E00\u53E5\u8BDD\u7B80\u4ECB\uFF08\u53EF\u9009\uFF09",
                    value: editBodyTagline,
                    onChange: (e) => setEditBodyTagline(e.target.value)
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "flex-end", gap: 6 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-sm", onClick: () => setEditingBodyId(""), children: "\u53D6\u6D88" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "button",
                  {
                    className: "plm-btn plm-btn-primary plm-btn-sm",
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
                    children: "\u4FDD\u5B58"
                  }
                )
              ] })
            ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { minWidth: 0 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, fontWeight: 600, fontSize: 14 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-dsh-dot", style: { background: b.color || "#2563eb" } }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: b.name }),
                  b.isDefault && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-pill plm-pill-ok", children: "\u9ED8\u8BA4" }),
                  b.mounted && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-pill", children: "\u5916\u90E8\u76EE\u5F55" })
                ] }),
                b.tagline && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 12.5, color: "var(--plm-fg-2)", marginTop: 3 }, children: b.tagline }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 11.5, color: "var(--plm-fg-3)", fontFamily: "var(--plm-mono)", marginTop: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: b.memoryDir })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 2, flexShrink: 0 }, children: [
                !isCurrent && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "button",
                  {
                    className: "plm-btn plm-btn-sm",
                    onClick: () => {
                      setActiveBodyId(b.id);
                      setActiveCenterBodyId(b.id);
                      setModal("");
                    },
                    children: "\u5207\u6362"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "button",
                  {
                    className: "plm-btn plm-btn-sm",
                    onClick: () => {
                      setEditingBodyId(b.id);
                      setEditBodyName(b.name || "");
                      setEditBodyTagline(b.tagline || "");
                    },
                    children: "\u6539\u540D"
                  }
                ),
                !b.isDefault && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "button",
                  {
                    className: "plm-btn plm-btn-sm",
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
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "button",
                  {
                    className: "plm-btn plm-btn-danger plm-btn-sm",
                    disabled: busy,
                    onClick: () => {
                      setDeleteTarget(b);
                      setDeleteStep(1);
                      setDeleteFilesFlag(false);
                      setDeleteConfirmInput("");
                    },
                    children: "\u5220\u9664"
                  }
                )
              ] })
            ] }) }, b.id);
          }) })
        ] }),
        modal === "bodies" && bodiesTab === "create" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 16 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "plm-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-field-label", children: "\u540D\u79F0" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "input",
              {
                className: "plm-input",
                placeholder: "\u7ED9 TA \u8D77\u4E2A\u540D\u5B57\uFF0C\u5982\uFF1A\u6893\u6E05\u3001\u5DE5\u4F5C\u642D\u6863",
                value: newBodyName,
                onChange: (e) => setNewBodyName(e.target.value),
                autoFocus: true
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "plm-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-field-label", children: "\u4E00\u53E5\u8BDD\u7B80\u4ECB\uFF08\u53EF\u9009\uFF09" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "input",
              {
                className: "plm-input",
                placeholder: "\u4EC5\u7528\u4E8E\u5C55\u793A\u533A\u5206\uFF0C\u53EF\u7559\u7A7A",
                value: newBodyTagline,
                onChange: (e) => setNewBodyTagline(e.target.value)
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "plm-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-field-label", children: "\u6027\u683C\u4E0E\u6C9F\u901A\u98CE\u683C\uFF08\u53EF\u9009\uFF09" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "textarea",
              {
                className: "plm-textarea",
                rows: 4,
                placeholder: "\u7559\u7A7A\u5219\u4E0D\u9884\u8BBE\u4EFB\u4F55\u6027\u683C\u9650\u5236\uFF0C\u5B8C\u5168\u4ECE\u65E5\u5E38\u5BF9\u8BDD\u4E2D\u81EA\u7136\u5F62\u6210",
                value: newBodyPersona,
                onChange: (e) => setNewBodyPersona(e.target.value)
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-field-hint", children: "\u521B\u5EFA\u540E\u4F1A\u521D\u59CB\u5316\u5E72\u51C0\u7684\u76EE\u5F55\u6846\u67B6\uFF08MEMORY.md\u3001\u7A7A\u767D persona.md \u4E0E human.md\uFF09\uFF0C\u521D\u59CB\u4E8B\u5B9E\u4E3A 0 \u6761\u3002" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { display: "flex", justifyContent: "flex-end", paddingTop: 4 }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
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
                  setNotice(`\u5DF2\u521B\u5EFA\u300C${created.agentName}\u300D`);
                } catch (err) {
                  setError(err.message);
                } finally {
                  setBusy(false);
                }
              },
              children: busy ? "\u521B\u5EFA\u4E2D\u2026" : "\u521B\u5EFA\u8BB0\u5FC6 AI"
            }
          ) })
        ] }),
        modal === "bodies" && bodiesTab === "mount" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 16 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "plm-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-field-label", children: "\u672C\u5730\u8BB0\u5FC6\u76EE\u5F55\u8DEF\u5F84" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "input",
              {
                className: "plm-input",
                placeholder: "\u4F8B\u5982\uFF1A~/Desktop/my-memory",
                value: mountPath,
                onChange: (e) => setMountPath(e.target.value),
                autoFocus: true
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-field-hint", children: "\u76F4\u63A5\u63A5\u5165\u672C\u5730\u5DF2\u6709\u7684\u8BB0\u5FC6\u6587\u4EF6\u5939\uFF0C\u4FDD\u7559\u539F\u6709\u7684 Markdown \u6587\u4EF6\u4E0E\u5168\u90E8 Git \u6F14\u5316\u5386\u53F2\u3002" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "plm-field", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-field-label", children: "\u663E\u793A\u540D\u79F0\uFF08\u53EF\u9009\uFF09" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "input",
              {
                className: "plm-input",
                placeholder: "\u7559\u7A7A\u5219\u81EA\u52A8\u4ECE persona.md \u8BC6\u522B",
                value: mountName,
                onChange: (e) => setMountName(e.target.value)
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { display: "flex", justifyContent: "flex-end", paddingTop: 4 }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              className: "plm-btn plm-btn-primary",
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
                  setNotice(`\u5DF2\u63A5\u5165\u672C\u5730\u8BB0\u5FC6\u5E93\u300C${mounted.agentName}\u300D`);
                } catch (err) {
                  setError(err.message);
                } finally {
                  setBusy(false);
                }
              },
              children: busy ? "\u63A5\u5165\u4E2D\u2026" : "\u63A5\u5165\u76EE\u5F55"
            }
          ) })
        ] })
      ] })
    ] }) })
  ] });
}

// plugin/client/SessionMemoryControls.jsx
var import_react3 = __toESM(require("react"), 1);
var import_react_dom3 = require("react-dom");
var import_jsx_runtime3 = require("react/jsx-runtime");
function useSessionMemory(sessionId) {
  const [, force] = (0, import_react3.useState)(0);
  (0, import_react3.useEffect)(() => {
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
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("svg", { width: "11", height: "11", viewBox: "0 0 12 12", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M3 4.5L6 7.5L9 4.5" }) });
}
function MemoryPopover({ anchorEl, placement = "down", onClose, children }) {
  const [pos, setPos] = (0, import_react3.useState)(null);
  const popRef = (0, import_react3.useRef)(null);
  (0, import_react3.useEffect)(() => {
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
  return (0, import_react_dom3.createPortal)(
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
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
  const [open, setOpen] = (0, import_react3.useState)(false);
  const [busy, setBusy] = (0, import_react3.useState)(false);
  const [errMsg, setErrMsg] = (0, import_react3.useState)("");
  const btnRef = (0, import_react3.useRef)(null);
  (0, import_react3.useEffect)(() => {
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
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
      "span",
      {
        className: `plm-dsh-readonly ${state.mode === "stateless" ? "is-stateless" : ""}`,
        title: "\u5BF9\u8BDD\u5DF2\u5F00\u59CB\uFF0C\u5982\u9700\u5207\u6362\u8BF7\u65B0\u5EFA\u5BF9\u8BDD",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "span",
            {
              className: `plm-dsh-dot ${state.mode === "stateless" ? "stateless" : ""}`,
              style: state.mode === "body" ? { background: state.bodyColor || "#2563eb" } : void 0
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: label })
        ]
      }
    );
  }
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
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
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "span",
            {
              className: `plm-dsh-dot ${state.mode === "stateless" ? "stateless" : ""}`,
              style: state.mode === "body" ? { background: state.bodyColor || "#2563eb" } : void 0
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: label }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ChevronDown, {})
        ]
      }
    ),
    open && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(MemoryPopover, { anchorEl: btnRef.current, placement: "down", onClose: () => setOpen(false), children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "plm-dsh-pop-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: "\u9009\u62E9\u8BB0\u5FC6" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "plm-dsh-pop-sub", children: "\u5F00\u59CB\u5BF9\u8BDD\u540E\u9501\u5B9A" })
      ] }),
      errMsg && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "plm-dsh-pop-err", children: errMsg }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "plm-dsh-pop-list", children: bodies.map((b) => {
        const active = state.mode === "body" && state.bodyId === b.id;
        return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
          "button",
          {
            type: "button",
            disabled: busy,
            className: `plm-dsh-pop-item ${active ? "active" : ""}`,
            onClick: () => selectMode({ mode: "body", bodyId: b.id }),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "plm-dsh-dot", style: { background: b.color || "#2563eb" } }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "plm-dsh-pop-item-main", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "plm-dsh-pop-item-title", children: [
                  b.name,
                  b.isDefault && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "plm-dsh-mini-badge", children: "\u9ED8\u8BA4" })
                ] }),
                b.tagline && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "plm-dsh-pop-item-desc", children: b.tagline })
              ] }),
              active && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "plm-dsh-check", children: "\u2713" })
            ]
          },
          b.id
        );
      }) }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "plm-dsh-pop-divider" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
        "button",
        {
          type: "button",
          disabled: busy,
          className: `plm-dsh-pop-item ${state.mode === "stateless" ? "active" : ""}`,
          onClick: () => selectMode({ mode: "stateless" }),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "plm-dsh-dot stateless" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "plm-dsh-pop-item-main", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "plm-dsh-pop-item-title", children: "\u65E0\u8BB0\u5FC6" }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "plm-dsh-pop-item-desc", children: "\u7EAF\u5BF9\u8BDD\uFF0C\u4E0D\u8BFB\u53D6\u4E5F\u4E0D\u8BB0\u5F55\u8BB0\u5FC6" })
            ] }),
            state.mode === "stateless" && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "plm-dsh-check", children: "\u2713" })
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
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
    "span",
    {
      className: `plm-dsh-readonly ${state.mode === "stateless" ? "is-stateless" : ""}`,
      title: state.mode === "body" ? `\u5F53\u524D\u7531\u300C${label}\u300D\u966A\u4F34\u8BB0\u5FC6\uFF0C\u5982\u9700\u5207\u6362\u8BF7\u65B0\u5EFA\u5BF9\u8BDD` : "\u5F53\u524D\u4E3A\u65E0\u8BB0\u5FC6\u5BF9\u8BDD\uFF0C\u5982\u9700\u542F\u7528\u8BB0\u5FC6\u8BF7\u65B0\u5EFA\u5BF9\u8BDD",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          "span",
          {
            className: `plm-dsh-dot ${state.mode === "stateless" ? "stateless" : ""}`,
            style: state.mode === "body" ? { background: state.bodyColor || "#2563eb" } : void 0
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: label })
      ]
    }
  );
}
function HeaderRecallBadge({ sessionId }) {
  const { state } = useSessionMemory(sessionId);
  const [open, setOpen] = (0, import_react3.useState)(false);
  const btnRef = (0, import_react3.useRef)(null);
  (0, import_react3.useEffect)(() => {
    if (!open || !sessionId) return;
    refreshSessionState(sessionId).catch(() => {
    });
  }, [open, sessionId]);
  if (state.mode !== "body") return null;
  const hits = (state.lastRecall?.hitsCount || 0) + (state.lastRecall?.factsCount || 0);
  if (hits === 0 && !open) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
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
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "plm-dsh-dot", style: { background: state.bodyColor || "#2563eb" } }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
            "\u60F3\u8D77 ",
            hits,
            " \u6761\u8BB0\u5FC6"
          ] })
        ]
      }
    ),
    open && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(MemoryPopover, { anchorEl: btnRef.current, placement: "down-right", onClose: () => setOpen(false), children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "plm-dsh-pop-head", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { display: "inline-flex", alignItems: "center", gap: 6 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "plm-dsh-dot", style: { background: state.bodyColor || "#2563eb" } }),
        state.bodyName,
        " \xB7 \u672C\u8F6E\u8BB0\u5FC6"
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "plm-dsh-recall-list", children: [
        (state.lastRecall?.facts || []).map((f) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "plm-dsh-recall-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "plm-dsh-recall-path", children: [
            "\u4E8B\u5B9E \xB7 ",
            f.subject,
            " \xB7 ",
            f.predicate
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "plm-dsh-recall-snippet", children: f.object })
        ] }, f.id)),
        (state.lastRecall?.results || []).map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "plm-dsh-recall-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "plm-dsh-recall-path", children: [
            r.path,
            " (L",
            r.lineStart,
            "-",
            r.lineEnd,
            ")"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "plm-dsh-recall-snippet", children: String(r.snippet || "").slice(0, 110) })
        ] }, `${r.path}:${r.lineStart}:${i}`))
      ] })
    ] })
  ] });
}

// raw-css:plugin/client/styles.css
var styles_default = '/* Palimpsest \xB7 \u745E\u58EB\u73B0\u4EE3\u4E3B\u4E49\u6781\u7B80\u6392\u7248\u7CFB\u7EDF\uFF08\u514B\u5236\u7559\u767D\u3001\u53BB\u6846\u5316\u8272\u9762\u5C42\u7EA7\u30018px \u7A7A\u95F4\u7F51\u683C\u3001\u96F6 AI \u7D2B\uFF09 */\n\n.plm-root,\n.plm-modal-backdrop,\n.plm-dsh-popover {\n  --plm-bg: var(--dsw-alias-bg-base, #ffffff);\n  --plm-surface: var(--dsw-alias-bg-subtle, #f6f7f8);\n  --plm-canvas: var(--dsw-alias-bg-subtle, #fafbfc);\n  --plm-dot: rgba(15, 23, 42, 0.14);\n  --plm-group-tint: rgba(15, 23, 42, 0.022);\n  --plm-group-stroke: rgba(15, 23, 42, 0.13);\n  --plm-core-plate-fill: rgba(37, 99, 235, 0.055);\n  --plm-core-plate-stroke: rgba(37, 99, 235, 0.24);\n  --plm-ground-shadow: rgba(15, 23, 42, 0.12);\n  --plm-node-ext: #334155;\n  --plm-node-ext-hi: #64748b;\n  --plm-node-core-hi: #60a5fa;\n  --plm-node-skill: #d97706;\n  --plm-node-skill-hi: #fbbf24;\n  --plm-node-ring: rgba(255, 255, 255, 0.85);\n  --plm-elevated: var(--dsw-alias-bg-elevated, #ffffff);\n  --plm-hover: var(--dsw-alias-interactive-bg-hover, rgba(15, 23, 42, 0.045));\n  --plm-hairline: var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.075));\n  --plm-border: var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.1));\n  --plm-border-strong: var(--dsw-alias-border-l3, rgba(15, 23, 42, 0.18));\n\n  --plm-fg: var(--dsw-alias-label-primary, #111318);\n  --plm-fg-2: var(--dsw-alias-label-secondary, #5a6070);\n  --plm-fg-3: var(--dsw-alias-label-tertiary, #9096a5);\n\n  --plm-primary: var(--dsw-alias-state-business-primary, #2563eb);\n  --plm-primary-soft: rgba(37, 99, 235, 0.08);\n  --plm-success: #15803d;\n  --plm-success-soft: rgba(22, 163, 74, 0.09);\n  --plm-warning: #b45309;\n  --plm-warning-soft: rgba(217, 119, 6, 0.1);\n  --plm-danger: #c81e1e;\n  --plm-danger-soft: rgba(220, 38, 38, 0.07);\n\n  --plm-heat-0: rgba(15, 23, 42, 0.06);\n  --plm-heat-1: rgba(37, 99, 235, 0.24);\n  --plm-heat-2: rgba(37, 99, 235, 0.46);\n  --plm-heat-3: rgba(37, 99, 235, 0.72);\n  --plm-heat-4: rgba(29, 78, 216, 0.96);\n\n  --plm-diff-add-bg: rgba(22, 163, 74, 0.09);\n  --plm-diff-add-fg: #166534;\n  --plm-diff-del-bg: rgba(220, 38, 38, 0.08);\n  --plm-diff-del-fg: #991b1b;\n\n  --plm-mono: "SF Mono", ui-monospace, Menlo, Monaco, Consolas, monospace;\n  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Helvetica Neue", sans-serif;\n  color: var(--plm-fg);\n  font-size: 13.5px;\n  line-height: 1.65;\n  -webkit-font-smoothing: antialiased;\n}\n\nbody[data-ds-dark-theme] .plm-root,\nbody[data-ds-dark-theme] .plm-modal-backdrop,\nbody[data-ds-dark-theme] .plm-dsh-popover,\n:root[data-theme="dark"] .plm-root,\n:root[data-theme="dark"] .plm-modal-backdrop,\n:root[data-theme="dark"] .plm-dsh-popover {\n  --plm-bg: var(--dsw-alias-bg-base, #141518);\n  --plm-surface: var(--dsw-alias-bg-subtle, #1b1c20);\n  --plm-canvas: #111216;\n  --plm-dot: rgba(255, 255, 255, 0.12);\n  --plm-group-tint: rgba(255, 255, 255, 0.024);\n  --plm-group-stroke: rgba(255, 255, 255, 0.14);\n  --plm-core-plate-fill: rgba(96, 165, 250, 0.08);\n  --plm-core-plate-stroke: rgba(96, 165, 250, 0.34);\n  --plm-ground-shadow: rgba(0, 0, 0, 0.45);\n  --plm-node-ext: #d4d8e2;\n  --plm-node-ext-hi: #ffffff;\n  --plm-node-core-hi: #93c5fd;\n  --plm-node-skill: #f59e0b;\n  --plm-node-skill-hi: #fde68a;\n  --plm-node-ring: rgba(255, 255, 255, 0.42);\n  --plm-elevated: var(--dsw-alias-bg-elevated, #202227);\n  --plm-hover: var(--dsw-alias-interactive-bg-hover, rgba(255, 255, 255, 0.06));\n  --plm-hairline: var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.08));\n  --plm-border: var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.11));\n  --plm-border-strong: var(--dsw-alias-border-l3, rgba(255, 255, 255, 0.18));\n\n  --plm-fg: var(--dsw-alias-label-primary, #eef0f4);\n  --plm-fg-2: var(--dsw-alias-label-secondary, #9ea4b2);\n  --plm-fg-3: var(--dsw-alias-label-tertiary, #686e7d);\n\n  --plm-primary: var(--dsw-alias-state-business-primary, #60a5fa);\n  --plm-primary-soft: rgba(96, 165, 250, 0.14);\n  --plm-success: #4ade80;\n  --plm-danger: #f87171;\n  --plm-danger-soft: rgba(248, 113, 113, 0.11);\n\n  --plm-heat-0: rgba(255, 255, 255, 0.07);\n  --plm-diff-add-bg: rgba(34, 197, 94, 0.12);\n  --plm-diff-add-fg: #86efac;\n  --plm-diff-del-bg: rgba(239, 68, 68, 0.12);\n  --plm-diff-del-fg: #fca5a5;\n}\n\n.plm-root {\n  height: 100%;\n  width: 100%;\n  display: flex;\n  flex-direction: column;\n  background: var(--plm-bg);\n  padding-top: var(--dsh-frame-top-clearance, 0px);\n  box-sizing: border-box;\n  overflow: hidden;\n  position: relative;\n}\n\n.plm-root *,\n.plm-modal-backdrop *,\n.plm-dsh-popover * {\n  box-sizing: border-box;\n}\n\n/* === 1. \u5355\u5C42\u514B\u5236\u9875\u5934 + \u65E0\u6846\u4E0B\u5212\u7EBF\u4E3B\u5BFC\u822A === */\n.plm-page-header {\n  padding: 28px 36px 0;\n  flex-shrink: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 20px;\n}\n\n.plm-page-top {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 24px;\n  flex-wrap: wrap;\n}\n\n.plm-identity {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  min-width: 0;\n}\n\n.plm-body-switcher {\n  display: inline-flex;\n  align-items: center;\n  gap: 10px;\n  padding: 2px 8px 2px 0;\n  margin-left: -2px;\n  border: none;\n  border-radius: 8px;\n  background: transparent;\n  color: var(--plm-fg);\n  cursor: pointer;\n  text-align: left;\n  font-family: inherit;\n  transition: background 120ms ease;\n}\n\n.plm-body-switcher:hover {\n  background: var(--plm-hover);\n  padding-left: 8px;\n  margin-left: -8px;\n}\n\n.plm-page-title {\n  font-size: 24px;\n  font-weight: 650;\n  letter-spacing: -0.028em;\n  line-height: 1.2;\n  margin: 0;\n}\n\n.plm-switcher-caret {\n  color: var(--plm-fg-3);\n  transition: transform 140ms ease, color 120ms ease;\n  flex-shrink: 0;\n}\n\n.plm-body-switcher:hover .plm-switcher-caret {\n  color: var(--plm-fg-2);\n}\n\n.plm-page-meta {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  font-size: 12.5px;\n  color: var(--plm-fg-3);\n  font-variant-numeric: tabular-nums;\n  flex-wrap: wrap;\n}\n\n.plm-page-actions {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding-top: 2px;\n  flex-shrink: 0;\n}\n\n/* \u65E0\u6846\u4E0B\u5212\u7EBF Tab \u680F */\n.plm-tabs {\n  display: flex;\n  align-items: center;\n  gap: 24px;\n  border-bottom: 1px solid var(--plm-hairline);\n}\n\n.plm-tab {\n  position: relative;\n  border: none;\n  background: transparent;\n  padding: 0 0 11px;\n  font-family: inherit;\n  font-size: 13.5px;\n  font-weight: 500;\n  color: var(--plm-fg-3);\n  cursor: pointer;\n  transition: color 120ms ease;\n  white-space: nowrap;\n}\n\n.plm-tab:hover {\n  color: var(--plm-fg);\n}\n\n.plm-tab.active {\n  color: var(--plm-fg);\n  font-weight: 600;\n}\n\n.plm-tab.active::after {\n  content: "";\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: -1px;\n  height: 2px;\n  background: var(--plm-fg);\n  border-radius: 2px;\n}\n\n/* === 2. \u514B\u5236\u6309\u94AE\u4F53\u7CFB\uFF08\u9ED8\u8BA4\u65E0\u6846\uFF0C\u4E3B\u64CD\u4F5C\u552F\u4E00\u9AD8\u5BF9\u6BD4\uFF09 === */\n.plm-btn {\n  border: none;\n  background: transparent;\n  color: var(--plm-fg-2);\n  border-radius: 8px;\n  padding: 7px 12px;\n  font-family: inherit;\n  font-size: 13px;\n  font-weight: 500;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  cursor: pointer;\n  white-space: nowrap;\n  transition: background 120ms ease, color 120ms ease, opacity 120ms ease;\n}\n\n.plm-btn:hover:not(:disabled) {\n  background: var(--plm-hover);\n  color: var(--plm-fg);\n}\n\n.plm-btn:disabled {\n  opacity: 0.38;\n  cursor: not-allowed;\n}\n\n.plm-btn-subtle {\n  background: var(--plm-surface);\n  color: var(--plm-fg);\n}\n\n.plm-btn-subtle:hover:not(:disabled) {\n  background: var(--plm-hover);\n}\n\n.plm-btn-primary {\n  background: var(--plm-fg);\n  color: var(--plm-bg);\n  padding: 7px 15px;\n  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.14);\n}\n\n.plm-btn-primary:hover:not(:disabled) {\n  background: var(--plm-fg);\n  color: var(--plm-bg);\n  opacity: 0.86;\n}\n\n.plm-btn-danger {\n  color: var(--plm-danger);\n  background: transparent;\n}\n\n.plm-btn-danger:hover:not(:disabled) {\n  background: var(--plm-danger-soft);\n  color: var(--plm-danger);\n}\n\n.plm-btn-danger-solid {\n  background: var(--plm-danger);\n  color: #ffffff;\n  padding: 7px 15px;\n}\n\n.plm-btn-danger-solid:hover:not(:disabled) {\n  background: var(--plm-danger);\n  color: #ffffff;\n  opacity: 0.9;\n}\n\n.plm-btn-sm {\n  padding: 4px 9px;\n  font-size: 12px;\n  border-radius: 6px;\n}\n\n.plm-badge-dot {\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  background: var(--plm-primary);\n  display: inline-block;\n}\n\n/* === 3. \u8F93\u5165\u63A7\u4EF6\uFF08\u8272\u9762\u4F18\u5148\uFF0C\u805A\u7126\u663E\u8272\uFF09 === */\n.plm-input,\n.plm-textarea,\n.plm-select {\n  width: 100%;\n  background: var(--plm-surface);\n  color: var(--plm-fg);\n  border: 1px solid transparent;\n  border-radius: 9px;\n  padding: 9px 12px;\n  font-family: inherit;\n  font-size: 13.2px;\n  line-height: 1.5;\n  outline: none;\n  transition: background 120ms ease, border-color 120ms ease;\n}\n\n.plm-input:focus,\n.plm-textarea:focus,\n.plm-select:focus {\n  background: var(--plm-bg);\n  border-color: var(--plm-border-strong);\n}\n\n.plm-input::placeholder,\n.plm-textarea::placeholder {\n  color: var(--plm-fg-3);\n}\n\n.plm-textarea {\n  font-family: inherit;\n  resize: vertical;\n  line-height: 1.65;\n}\n\n.plm-textarea-mono {\n  font-family: var(--plm-mono);\n  font-size: 12.6px;\n  line-height: 1.68;\n  background: var(--plm-bg);\n}\n\n/* === 4. \u4E3B\u5185\u5BB9\u5DE5\u4F5C\u533A\uFF0836px \u5BBD\u7559\u767D\uFF09 === */\n.plm-stage {\n  flex: 1;\n  min-height: 0;\n  padding: 24px 36px 28px;\n  display: flex;\n  flex-direction: column;\n  gap: 20px;\n  overflow: hidden;\n}\n\n.plm-overview-grid {\n  flex: 1;\n  min-height: 0;\n  display: grid;\n  grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr);\n  gap: 32px;\n  overflow: hidden;\n}\n\n.plm-pane {\n  min-width: 0;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n}\n\n/* === 5. 2.5D \u53E0\u4E66\u7ACB\u4F53\u7A7A\u95F4\u56FE\u8C31 + \u7CBE\u5BC6\u5FAE\u52A8\u6548 + \u56FE\u5F62\u5316\u6BDB\u73BB\u7483\u6D6E\u5C42 === */\n@keyframes plm-edge-flow {\n  from { stroke-dashoffset: 32; }\n  to { stroke-dashoffset: 0; }\n}\n\n@keyframes plm-node-ping {\n  0% {\n    transform: scale(1);\n    opacity: 0.65;\n  }\n  100% {\n    transform: scale(2.15);\n    opacity: 0;\n  }\n}\n\n@keyframes plm-core-float {\n  0%, 100% { transform: translateY(0px); }\n  50% { transform: translateY(-2.4px); }\n}\n\n.plm-graph-wrap {\n  position: relative;\n  flex: 1;\n  min-height: 0;\n  background-color: var(--plm-canvas);\n  background-image: radial-gradient(var(--plm-dot) 1.2px, transparent 1.2px);\n  background-size: 20px 20px;\n  border-radius: 14px;\n  box-shadow: inset 0 0 0 1px var(--plm-hairline);\n  overflow: hidden;\n  user-select: none;\n  perspective: 1200px;\n}\n\n.plm-graph-stage {\n  width: 100%;\n  height: 100%;\n  transform-style: preserve-3d;\n  transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);\n  will-change: transform;\n}\n\n.plm-graph-svg {\n  width: 100%;\n  height: 100%;\n  display: block;\n  cursor: grab;\n}\n\n.plm-graph-svg:active {\n  cursor: grabbing;\n}\n\n.plm-edge-pulse {\n  stroke-dasharray: 5 11;\n  animation: plm-edge-flow 1.35s linear infinite;\n}\n\n.plm-node-ping-ring {\n  transform-box: fill-box;\n  transform-origin: center;\n  animation: plm-node-ping 1.8s cubic-bezier(0.22, 1, 0.36, 1) infinite;\n}\n\n.plm-core-bob {\n  animation: plm-core-float 4.8s ease-in-out infinite;\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .plm-edge-pulse,\n  .plm-node-ping-ring,\n  .plm-core-bob {\n    animation: none;\n  }\n  .plm-graph-stage {\n    transition: none;\n  }\n}\n\n/* \u5DE6\u4E0A\u89D2\u6781\u7B80\u67B6\u6784\u72B6\u6001\u5FAE\u6761\uFF08\u5168\u90E8\u4E3A\u771F\u5B9E\u5B9E\u65F6\u6307\u6807\uFF09 */\n.plm-arch-hud {\n  position: absolute;\n  top: 12px;\n  left: 14px;\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  padding: 4px 10px;\n  border-radius: 99px;\n  background: color-mix(in srgb, var(--plm-elevated) 78%, transparent);\n  backdrop-filter: blur(10px);\n  -webkit-backdrop-filter: blur(10px);\n  box-shadow: inset 0 0 0 1px var(--plm-hairline);\n  font-family: var(--plm-mono);\n  font-size: 11px;\n  color: var(--plm-fg-3);\n  font-variant-numeric: tabular-nums;\n  pointer-events: none;\n  z-index: 2;\n}\n\n.plm-arch-hud-dot {\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  background: var(--plm-primary);\n}\n\n.plm-arch-hud-tag {\n  color: var(--plm-fg-2);\n  font-weight: 500;\n}\n\n.plm-legend-glass {\n  position: absolute;\n  left: 14px;\n  bottom: 14px;\n  background: color-mix(in srgb, var(--plm-elevated) 86%, transparent);\n  backdrop-filter: blur(14px);\n  -webkit-backdrop-filter: blur(14px);\n  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08), inset 0 0 0 1px var(--plm-hairline);\n  border-radius: 11px;\n  padding: 10px 14px;\n  display: grid;\n  grid-template-columns: repeat(3, auto);\n  gap: 18px;\n  font-size: 11px;\n  line-height: 1.45;\n  color: var(--plm-fg-2);\n  z-index: 2;\n}\n\n.plm-legend-col {\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n}\n\n.plm-legend-head {\n  font-size: 10px;\n  font-weight: 500;\n  color: var(--plm-fg-3);\n  letter-spacing: 0.04em;\n  margin-bottom: 1px;\n}\n\n.plm-legend-item {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  font-variant-numeric: tabular-nums;\n}\n\n.plm-zoom-stack {\n  position: absolute;\n  right: 14px;\n  bottom: 14px;\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  padding: 3px;\n  border-radius: 10px;\n  background: color-mix(in srgb, var(--plm-elevated) 88%, transparent);\n  backdrop-filter: blur(14px);\n  -webkit-backdrop-filter: blur(14px);\n  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08), inset 0 0 0 1px var(--plm-hairline);\n  z-index: 2;\n}\n\n.plm-zoom-btn {\n  min-width: 30px;\n  height: 28px;\n  padding: 0 5px;\n  border: none;\n  border-radius: 7px;\n  background: transparent;\n  color: var(--plm-fg-2);\n  cursor: pointer;\n  font-size: 14px;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  transition: background 110ms ease, color 110ms ease;\n}\n\n.plm-zoom-btn:hover {\n  background: var(--plm-hover);\n  color: var(--plm-fg);\n}\n\n.plm-zoom-btn.is-mode {\n  font-family: var(--plm-mono);\n  font-size: 10.5px;\n  font-weight: 600;\n  letter-spacing: -0.02em;\n  color: var(--plm-primary);\n  background: var(--plm-primary-soft);\n  margin-bottom: 2px;\n}\n\n.plm-zoom-btn.is-mode:hover {\n  background: var(--plm-primary-soft);\n  opacity: 0.88;\n}\n\n.plm-tooltip {\n  position: absolute;\n  top: 44px;\n  left: 14px;\n  max-width: 290px;\n  background: color-mix(in srgb, var(--plm-elevated) 95%, transparent);\n  backdrop-filter: blur(14px);\n  -webkit-backdrop-filter: blur(14px);\n  border-radius: 11px;\n  padding: 10px 13px;\n  font-size: 12px;\n  pointer-events: none;\n  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.14), inset 0 0 0 1px var(--plm-hairline);\n  z-index: 3;\n}\n\n/* === 6. \u6F14\u5316\u70ED\u529B\u56FE\uFF08\u542B Mon/Wed/Fri \u661F\u671F\u8F74 + 5 \u7EA7\u8272\u9636\uFF09 + \u53CC\u5708\u65F6\u95F4\u7EBF + \u624B\u98CE\u7434\u65E0\u6846 Diff === */\n.plm-history-root {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 18px;\n  overflow: hidden;\n}\n\n.plm-section-head {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 12px;\n  margin-bottom: 12px;\n}\n\n.plm-section-title {\n  font-size: 14.5px;\n  font-weight: 600;\n  letter-spacing: -0.015em;\n  color: var(--plm-fg);\n}\n\n.plm-section-meta {\n  font-size: 12px;\n  color: var(--plm-fg-3);\n  font-variant-numeric: tabular-nums;\n}\n\n.plm-heatmap-section {\n  flex-shrink: 0;\n}\n\n.plm-heatmap-grid {\n  display: flex;\n  align-items: flex-start;\n  gap: 8px;\n  overflow-x: auto;\n  padding-bottom: 2px;\n}\n\n.plm-heatmap-days {\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n  padding-top: 17px;\n  flex-shrink: 0;\n}\n\n.plm-heatmap-day-label {\n  height: 11px;\n  line-height: 11px;\n  font-size: 10px;\n  color: var(--plm-fg-3);\n  font-family: var(--plm-mono);\n  text-align: right;\n  width: 24px;\n}\n\n.plm-heatmap-cell {\n  width: 11px;\n  height: 11px;\n  border-radius: 2.5px;\n  background: var(--plm-heat-0);\n}\n.plm-heatmap-cell.l1 { background: var(--plm-heat-1); }\n.plm-heatmap-cell.l2 { background: var(--plm-heat-2); }\n.plm-heatmap-cell.l3 { background: var(--plm-heat-3); }\n.plm-heatmap-cell.l4 { background: var(--plm-heat-4); }\n\n.plm-heatmap-foot {\n  margin-top: 10px;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  font-size: 11.5px;\n  color: var(--plm-fg-3);\n  font-variant-numeric: tabular-nums;\n}\n\n.plm-heatmap-scale {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n}\n\n.plm-history-split {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  gap: 18px;\n  border-top: 1px solid var(--plm-hairline);\n  padding-top: 16px;\n  overflow: hidden;\n}\n\n.plm-commits {\n  width: 204px;\n  flex-shrink: 0;\n  overflow-y: auto;\n  padding-right: 10px;\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n\n.plm-commit-row {\n  position: relative;\n  width: 100%;\n  border: none;\n  background: transparent;\n  color: var(--plm-fg-2);\n  border-radius: 8px;\n  padding: 9px 10px 9px 28px;\n  text-align: left;\n  cursor: pointer;\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  flex-shrink: 0;\n  transition: background 110ms ease, color 110ms ease;\n}\n\n.plm-commit-row::before {\n  content: "";\n  position: absolute;\n  left: 13px;\n  top: 0;\n  bottom: 0;\n  width: 1px;\n  background: var(--plm-hairline);\n}\n\n.plm-commit-row:first-child::before {\n  top: 17px;\n}\n\n.plm-commit-row:last-child::before {\n  bottom: calc(100% - 17px);\n}\n\n.plm-commit-row:only-child::before {\n  display: none;\n}\n\n.plm-commit-row::after {\n  content: "";\n  position: absolute;\n  left: 10px;\n  top: 14px;\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: var(--plm-border-strong);\n  transition: background 140ms ease, box-shadow 140ms ease, transform 140ms ease;\n}\n\n.plm-commit-row:hover {\n  background: var(--plm-hover);\n  color: var(--plm-fg);\n}\n\n.plm-commit-row.active {\n  background: var(--plm-surface);\n  color: var(--plm-fg);\n}\n\n/* \u539F\u7248\u7EA7\u53CC\u5708\u9776\u5FC3\u9009\u4E2D\u6307\u793A\u70B9\uFF08\u5916\u73AF + \u9542\u7A7A\u5708 + \u5B9E\u5FC3\u5706\u5FC3\uFF09 */\n.plm-commit-row.active::after {\n  background: var(--plm-primary);\n  box-shadow: 0 0 0 2.5px var(--plm-surface), 0 0 0 4px var(--plm-primary);\n  transform: scale(0.95);\n}\n\n.plm-copy-hash-btn {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  border: none;\n  background: transparent;\n  color: var(--plm-fg-3);\n  font-family: var(--plm-mono);\n  font-size: 11.2px;\n  padding: 2px 6px;\n  border-radius: 6px;\n  cursor: pointer;\n  flex-shrink: 0;\n  transition: background 110ms ease, color 110ms ease;\n}\n\n.plm-copy-hash-btn:hover {\n  background: var(--plm-hover);\n  color: var(--plm-fg);\n}\n\n.plm-diff-pane {\n  flex: 1;\n  min-width: 0;\n  min-height: 0;\n  overflow-y: auto;\n  padding-left: 20px;\n  border-left: 1px solid var(--plm-hairline);\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n.plm-diff-meta {\n  flex-shrink: 0;\n  display: flex;\n  justify-content: space-between;\n  align-items: flex-start;\n  gap: 12px;\n  padding-bottom: 10px;\n  border-bottom: 1px solid var(--plm-hairline);\n}\n\n/* \u5173\u952E\u4FEE\u590D\uFF1Aflex-shrink: 0 \u5F7B\u5E95\u675C\u7EDD\u5B50\u9879\u88AB\u7EB5\u5411\u538B\u7F29\u906E\u6321\u6587\u5B57 */\n.plm-diff-item {\n  flex-shrink: 0;\n  border-radius: 10px;\n  background: var(--plm-surface);\n  overflow: hidden;\n}\n\n.plm-diff-item-head {\n  width: 100%;\n  border: none;\n  background: transparent;\n  color: var(--plm-fg);\n  padding: 9px 12px;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  cursor: pointer;\n  font-family: inherit;\n  text-align: left;\n  transition: background 110ms ease;\n}\n\n.plm-diff-item-head:hover {\n  background: var(--plm-hover);\n}\n\n.plm-diff-path {\n  font-family: var(--plm-mono);\n  font-size: 12px;\n  font-weight: 500;\n  color: var(--plm-fg);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.plm-diff-body {\n  border-top: 1px solid var(--plm-hairline);\n  background: var(--plm-bg);\n  padding: 4px 0;\n}\n\n.plm-diff-line {\n  display: flex;\n  font-family: var(--plm-mono);\n  font-size: 11.5px;\n  line-height: 1.6;\n  white-space: pre-wrap;\n  word-break: break-word;\n  padding-right: 12px;\n}\n.plm-diff-line.add { background: var(--plm-diff-add-bg); color: var(--plm-diff-add-fg); }\n.plm-diff-line.del { background: var(--plm-diff-del-bg); color: var(--plm-diff-del-fg); }\n.plm-diff-line.hunk { color: var(--plm-fg-3); padding: 3px 12px; font-size: 11px; }\n\n.plm-ln {\n  width: 30px;\n  flex-shrink: 0;\n  text-align: right;\n  padding-right: 6px;\n  color: var(--plm-fg-3);\n  user-select: none;\n}\n\n/* === 7. \u8BB0\u5FC6\u6587\u4EF6\u89C6\u56FE\uFF08\u6781\u7B80\u5DE6\u53F3\u5206\u680F\uFF09 === */\n.plm-files-layout {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  gap: 28px;\n  overflow: hidden;\n}\n\n.plm-files-sidebar {\n  width: 248px;\n  flex-shrink: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  min-height: 0;\n  overflow: hidden;\n}\n\n.plm-file-list {\n  flex: 1;\n  overflow-y: auto;\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n\n.plm-file-row {\n  width: 100%;\n  border: none;\n  border-radius: 9px;\n  padding: 9px 11px;\n  background: transparent;\n  color: var(--plm-fg-2);\n  text-align: left;\n  cursor: pointer;\n  flex-shrink: 0;\n  transition: background 110ms ease, color 110ms ease;\n}\n\n.plm-file-row:hover {\n  background: var(--plm-hover);\n  color: var(--plm-fg);\n}\n\n.plm-file-row.active {\n  background: var(--plm-surface);\n  color: var(--plm-fg);\n}\n\n.plm-file-reader {\n  flex: 1;\n  min-width: 0;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  border-left: 1px solid var(--plm-hairline);\n  padding-left: 28px;\n  overflow: hidden;\n}\n\n.plm-file-toolbar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding-bottom: 12px;\n  border-bottom: 1px solid var(--plm-hairline);\n  flex-shrink: 0;\n}\n\n/* \u8212\u9002 Markdown \u9605\u8BFB\u6392\u7248 */\n.plm-md-preview {\n  flex: 1;\n  overflow-y: auto;\n  padding: 20px 8px 40px 0;\n  max-width: 720px;\n  color: var(--plm-fg);\n  font-size: 14px;\n  line-height: 1.78;\n}\n.plm-md-preview h1 {\n  font-size: 20px;\n  font-weight: 650;\n  letter-spacing: -0.025em;\n  margin: 0 0 16px;\n}\n.plm-md-preview h2 {\n  font-size: 15.5px;\n  font-weight: 600;\n  margin: 24px 0 8px;\n}\n.plm-md-preview h3 {\n  font-size: 14px;\n  font-weight: 600;\n  margin: 18px 0 6px;\n  color: var(--plm-fg-2);\n}\n.plm-md-preview p {\n  margin: 0 0 12px;\n}\n.plm-md-preview ul,\n.plm-md-preview ol {\n  margin: 6px 0 14px;\n  padding-left: 20px;\n}\n.plm-md-preview li {\n  margin: 5px 0;\n}\n.plm-md-preview code {\n  font-family: var(--plm-mono);\n  font-size: 12.2px;\n  background: var(--plm-surface);\n  padding: 1px 6px;\n  border-radius: 5px;\n}\n.plm-md-preview pre {\n  font-family: var(--plm-mono);\n  font-size: 12.2px;\n  line-height: 1.6;\n  background: var(--plm-surface);\n  border-radius: 10px;\n  padding: 14px 16px;\n  overflow-x: auto;\n  margin: 12px 0 16px;\n}\n.plm-md-preview pre code {\n  background: none;\n  padding: 0;\n}\n.plm-md-preview blockquote {\n  margin: 12px 0;\n  padding: 4px 16px;\n  border-left: 2px solid var(--plm-border-strong);\n  color: var(--plm-fg-2);\n}\n.plm-fm-box {\n  font-family: var(--plm-mono);\n  font-size: 11.5px;\n  color: var(--plm-fg-3);\n  background: var(--plm-surface);\n  border-radius: 8px;\n  padding: 10px 14px;\n  margin-bottom: 20px;\n  white-space: pre-wrap;\n}\n\n/* \u6838\u5FC3\u5757\u5BB9\u91CF\u6761 */\n.plm-cap-bar {\n  height: 2px;\n  width: 100%;\n  border-radius: 99px;\n  background: var(--plm-hairline);\n  margin-top: 6px;\n  overflow: hidden;\n}\n.plm-cap-fill {\n  height: 100%;\n  border-radius: 99px;\n  background: var(--plm-fg-3);\n  transition: width 180ms ease;\n}\n.plm-cap-fill.warn { background: var(--plm-warning); }\n.plm-cap-fill.over { background: var(--plm-danger); }\n\n/* === 8. \u7EB8\u9762\u9605\u8BFB\u5BB9\u5668\uFF08\u5173\u952E\u4E8B\u5B9E / \u641C\u7D22\uFF09 === */\n.plm-reading-col {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  max-width: 840px;\n  width: 100%;\n  padding-right: 12px;\n}\n\n.plm-rule-list {\n  display: flex;\n  flex-direction: column;\n}\n\n.plm-rule-item {\n  padding: 16px 0;\n  border-bottom: 1px solid var(--plm-hairline);\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n.plm-rule-item:last-child {\n  border-bottom: none;\n}\n\n/* \u8F7B\u6807\u7B7E\uFF08\u65E0\u8FB9\u6846\u3001\u7EAF\u8272\u9762\uFF09 */\n.plm-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  font-size: 11px;\n  font-weight: 500;\n  padding: 1px 7px;\n  border-radius: 99px;\n  background: var(--plm-surface);\n  color: var(--plm-fg-2);\n}\n.plm-pill-ok { background: var(--plm-success-soft); color: var(--plm-success); }\n.plm-pill-info { background: var(--plm-primary-soft); color: var(--plm-primary); }\n\n/* === 9. \u745E\u58EB\u7A7A\u6001\u5F15\u5BFC === */\n.plm-empty-hero {\n  flex: 1;\n  display: flex;\n  flex-direction: column;\n  align-items: flex-start;\n  justify-content: center;\n  max-width: 500px;\n  margin: 0 auto;\n  padding: 40px 24px;\n}\n.plm-empty-hero h2 {\n  font-size: 22px;\n  font-weight: 650;\n  letter-spacing: -0.025em;\n  margin: 0 0 10px;\n}\n.plm-empty-hero p {\n  font-size: 13.5px;\n  color: var(--plm-fg-2);\n  line-height: 1.75;\n  margin: 0 0 24px;\n}\n\n/* === 10. \u8F7B\u91CF\u53F3\u4E0B\u89D2\u6D6E\u52A8 Toast === */\n.plm-toast {\n  position: fixed;\n  right: 28px;\n  bottom: 24px;\n  z-index: 1200;\n  max-width: 420px;\n  padding: 10px 16px;\n  border-radius: 10px;\n  background: var(--plm-fg);\n  color: var(--plm-bg);\n  font-size: 12.8px;\n  line-height: 1.5;\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.18);\n}\n.plm-toast.is-error {\n  background: var(--plm-danger);\n  color: #ffffff;\n}\n.plm-toast-close {\n  border: none;\n  background: transparent;\n  color: inherit;\n  opacity: 0.72;\n  cursor: pointer;\n  font-size: 12px;\n  padding: 0 2px;\n  flex-shrink: 0;\n}\n.plm-toast-close:hover {\n  opacity: 1;\n}\n\n/* === 11. \u6781\u7B80\u6A21\u6001\u5F39\u7A97\uFF08\u5BBD\u88D5\u7559\u767D\u3001\u65E0\u6846\u5206 Tab\uFF09 === */\n.plm-modal-backdrop {\n  position: fixed;\n  inset: 0;\n  background: rgba(15, 23, 42, 0.36);\n  backdrop-filter: blur(4px);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  z-index: 999;\n  padding: 24px;\n}\n\n.plm-modal {\n  width: 100%;\n  max-width: 620px;\n  max-height: 84vh;\n  background: var(--plm-elevated);\n  border-radius: 16px;\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.22);\n}\n\n.plm-modal-wide {\n  max-width: 820px;\n  max-height: 86vh;\n}\n\n.plm-modal-head {\n  padding: 22px 28px 0;\n  display: flex;\n  flex-direction: column;\n  gap: 16px;\n  flex-shrink: 0;\n}\n\n.plm-modal-head-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 16px;\n}\n\n.plm-modal-title {\n  font-size: 17px;\n  font-weight: 650;\n  letter-spacing: -0.02em;\n}\n\n.plm-modal-body {\n  padding: 22px 28px 28px;\n  overflow-y: auto;\n  flex: 1;\n  display: flex;\n  flex-direction: column;\n  gap: 18px;\n}\n\n.plm-field {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n\n.plm-field-label {\n  font-size: 12.5px;\n  font-weight: 500;\n  color: var(--plm-fg-2);\n}\n\n.plm-field-hint {\n  font-size: 12px;\n  color: var(--plm-fg-3);\n  line-height: 1.6;\n}\n\n.plm-danger-box {\n  background: var(--plm-danger-soft);\n  border-radius: 12px;\n  padding: 18px 20px;\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n/* \u5BFC\u5165\u5411\u5BFC\u4E13\u7528\uFF08\u53BB\u6846\u5316\u3001\u6E05\u6B65\u9AA4\uFF09 */\n.plm-steps {\n  display: inline-flex;\n  align-items: center;\n  gap: 18px;\n}\n.plm-step-item {\n  font-size: 12.5px;\n  color: var(--plm-fg-3);\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n}\n.plm-step-item.active {\n  color: var(--plm-fg);\n  font-weight: 600;\n}\n.plm-step-item.done {\n  color: var(--plm-fg-2);\n}\n.plm-step-num {\n  width: 18px;\n  height: 18px;\n  border-radius: 50%;\n  background: var(--plm-surface);\n  color: var(--plm-fg-3);\n  font-size: 11px;\n  font-variant-numeric: tabular-nums;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n}\n.plm-step-item.active .plm-step-num {\n  background: var(--plm-fg);\n  color: var(--plm-bg);\n}\n.plm-step-item.done .plm-step-num {\n  background: var(--plm-success-soft);\n  color: var(--plm-success);\n}\n\n.plm-dropzone {\n  min-height: 168px;\n  border: 1.5px dashed var(--plm-border-strong);\n  border-radius: 14px;\n  background: var(--plm-surface);\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  text-align: center;\n  padding: 28px;\n  cursor: pointer;\n  transition: border-color 140ms ease, background 140ms ease;\n}\n.plm-dropzone:hover {\n  border-color: var(--plm-fg-2);\n  background: var(--plm-hover);\n}\n\n.plm-surface-block {\n  background: var(--plm-surface);\n  border-radius: 12px;\n  padding: 16px 18px;\n}\n\n.plm-import-grid {\n  display: grid;\n  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);\n  gap: 18px;\n  flex: 1;\n  min-height: 300px;\n  max-height: 420px;\n  overflow: hidden;\n}\n.plm-import-list {\n  overflow-y: auto;\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  padding-right: 6px;\n}\n.plm-import-row {\n  display: flex;\n  align-items: flex-start;\n  gap: 10px;\n  padding: 9px 10px;\n  border-radius: 9px;\n  cursor: pointer;\n  flex-shrink: 0;\n  transition: background 110ms ease;\n}\n.plm-import-row:hover {\n  background: var(--plm-hover);\n}\n.plm-import-row.active {\n  background: var(--plm-surface);\n}\n.plm-import-preview {\n  overflow-y: auto;\n  border-radius: 12px;\n  padding: 16px;\n  background: var(--plm-surface);\n}\n.plm-preview-msg {\n  padding: 10px 12px;\n  border-radius: 9px;\n  background: var(--plm-elevated);\n}\n.plm-preview-msg.system {\n  background: transparent;\n  color: var(--plm-fg-3);\n  text-align: center;\n  padding: 4px 0;\n}\n\n.plm-progress-track {\n  width: 100%;\n  height: 4px;\n  border-radius: 99px;\n  background: var(--plm-hairline);\n  overflow: hidden;\n}\n.plm-progress-fill {\n  height: 100%;\n  border-radius: 99px;\n  background: var(--plm-fg);\n  transition: width 260ms ease;\n}\n\n/* === 12. DeepSeek Harness \u4FA7\u8FB9\u680F\u539F\u751F\u5BF9\u9F50\u5BFC\u5165\u6309\u94AE === */\n.plm-dsh-sidebar-action {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  width: 100%;\n  height: 32px;\n  padding: 0 10px;\n  border-radius: 8px;\n  border: none;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;\n  font-size: 13px;\n  font-weight: 500;\n  cursor: pointer;\n  text-align: left;\n  white-space: nowrap;\n  transition: background 120ms ease, color 120ms ease;\n}\n.plm-dsh-sidebar-action:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));\n  color: var(--dsw-alias-label-primary, #111318);\n}\n\n/* === 13. DeepSeek Harness \u5BF9\u8BDD\u754C\u9762\u539F\u751F\u63D2\u69FD\uFF08Portal \u6D6E\u5C42 + \u4E2D\u6027\u6781\u7B80\u80F6\u56CA\uFF09 === */\n.plm-dsh-trigger {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 28px;\n  padding: 0 9px;\n  border-radius: 7px;\n  border: none;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  font-family: inherit;\n  font-size: 12.5px;\n  font-weight: 500;\n  cursor: pointer;\n  white-space: nowrap;\n  transition: background 120ms ease, color 120ms ease;\n}\n.plm-dsh-trigger:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));\n  color: var(--dsw-alias-label-primary, #17191f);\n}\n.plm-dsh-trigger.is-stateless {\n  color: var(--dsw-alias-label-tertiary, #8c92a2);\n}\n.plm-dsh-trigger-hero {\n  height: 26px;\n  font-size: 13px;\n}\n\n.plm-dsh-header-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 26px;\n  padding: 0 10px;\n  border-radius: 99px;\n  border: none;\n  background: var(--dsw-alias-bg-subtle, rgba(15, 23, 42, 0.045));\n  color: var(--dsw-alias-label-primary, #17191f);\n  font-family: inherit;\n  font-size: 12px;\n  font-weight: 500;\n  cursor: pointer;\n  white-space: nowrap;\n  transition: background 120ms ease;\n}\n.plm-dsh-header-pill:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.07));\n}\n.plm-dsh-pill-count {\n  font-size: 11px;\n  padding: 0 5px;\n  border-radius: 99px;\n  background: var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.08));\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  font-variant-numeric: tabular-nums;\n}\n\n.plm-dsh-dot {\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  flex-shrink: 0;\n  background: #2563eb;\n}\n.plm-dsh-dot.stateless {\n  background: transparent;\n  border: 1.5px solid var(--dsw-alias-label-tertiary, #8c92a2);\n}\n\n.plm-dsh-popover {\n  position: fixed;\n  z-index: 9999;\n  width: 272px;\n  background: var(--dsw-alias-bg-elevated, #ffffff);\n  color: var(--dsw-alias-label-primary, #17191f);\n  border: 1px solid var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.09));\n  border-radius: 12px;\n  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.13);\n  padding: 6px;\n  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;\n  font-size: 12.5px;\n  line-height: 1.45;\n  box-sizing: border-box;\n}\nbody[data-ds-dark-theme] .plm-dsh-popover,\n:root[data-theme="dark"] .plm-dsh-popover {\n  background: var(--dsw-alias-bg-elevated, #212227);\n  color: var(--dsw-alias-label-primary, #eceef2);\n  border-color: var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.1));\n  box-shadow: 0 16px 38px rgba(0, 0, 0, 0.48);\n}\n\n.plm-dsh-pop-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 5px 8px 6px;\n  font-weight: 600;\n  font-size: 12.5px;\n}\n.plm-dsh-pop-sub {\n  font-weight: 400;\n  font-size: 11px;\n  color: var(--dsw-alias-label-tertiary, #8c92a2);\n}\n.plm-dsh-pop-section {\n  font-size: 11px;\n  color: var(--dsw-alias-label-tertiary, #8c92a2);\n  padding: 4px 8px 3px;\n}\n.plm-dsh-pop-list {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  max-height: 220px;\n  overflow-y: auto;\n}\n.plm-dsh-pop-item {\n  width: 100%;\n  display: flex;\n  align-items: center;\n  gap: 9px;\n  padding: 7px 9px;\n  border-radius: 8px;\n  border: none;\n  background: transparent;\n  color: inherit;\n  text-align: left;\n  cursor: pointer;\n  font-family: inherit;\n  transition: background 110ms ease;\n}\n.plm-dsh-pop-item:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 134, 150, 0.1));\n}\n.plm-dsh-pop-item.active {\n  background: var(--dsw-alias-bg-subtle, rgba(128, 134, 150, 0.12));\n}\n.plm-dsh-pop-item-main {\n  flex: 1;\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n}\n.plm-dsh-pop-item-title {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  font-size: 12.8px;\n  font-weight: 500;\n}\n.plm-dsh-pop-item-desc {\n  font-size: 11px;\n  color: var(--dsw-alias-label-tertiary, #8c92a2);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.plm-dsh-mini-badge {\n  font-size: 10px;\n  padding: 0 5px;\n  border-radius: 4px;\n  background: var(--dsw-alias-border-l2, rgba(128, 134, 150, 0.14));\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  font-weight: 500;\n}\n.plm-dsh-check {\n  font-size: 12px;\n  font-weight: 600;\n  color: var(--dsw-alias-state-business-primary, #2563eb);\n}\n.plm-dsh-pop-divider {\n  height: 1px;\n  background: var(--dsw-alias-border-l2, rgba(128, 134, 150, 0.14));\n  margin: 5px 6px;\n}\n.plm-dsh-pop-footer-btn {\n  width: 100%;\n  border: none;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  text-align: left;\n  padding: 7px 9px;\n  border-radius: 7px;\n  font-size: 12.2px;\n  font-family: inherit;\n  cursor: pointer;\n}\n.plm-dsh-pop-footer-btn:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 134, 150, 0.1));\n  color: var(--dsw-alias-label-primary, #17191f);\n}\n\n.plm-dsh-recall-empty {\n  padding: 12px 8px;\n  font-size: 12px;\n  color: var(--dsw-alias-label-tertiary, #8c92a2);\n  line-height: 1.55;\n}\n.plm-dsh-recall-list {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  max-height: 260px;\n  overflow-y: auto;\n  padding: 2px;\n}\n.plm-dsh-recall-card {\n  padding: 8px 10px;\n  border-radius: 8px;\n  background: var(--dsw-alias-bg-subtle, rgba(128, 134, 150, 0.08));\n}\n.plm-dsh-recall-path {\n  font-family: "SF Mono", ui-monospace, Menlo, monospace;\n  font-size: 11px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  margin-bottom: 3px;\n}\n.plm-dsh-recall-snippet {\n  font-size: 11.8px;\n  color: var(--dsw-alias-label-primary, #17191f);\n  display: -webkit-box;\n  -webkit-line-clamp: 3;\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n}\n\n.plm-dsh-readonly {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 26px;\n  padding: 0 8px;\n  border-radius: 7px;\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  font-family: inherit;\n  font-size: 12.2px;\n  font-weight: 500;\n  white-space: nowrap;\n  user-select: none;\n  cursor: default;\n}\n.plm-dsh-readonly.is-stateless {\n  color: var(--dsw-alias-label-tertiary, #8c92a2);\n}\n.plm-dsh-pop-err {\n  margin: 4px 6px 6px;\n  padding: 6px 8px;\n  border-radius: 7px;\n  background: rgba(220, 38, 38, 0.1);\n  color: #dc2626;\n  font-size: 11.5px;\n}\n\n@media (max-width: 920px) {\n  .plm-page-header {\n    padding: 20px 20px 0;\n  }\n  .plm-stage {\n    padding: 18px 20px 22px;\n  }\n  .plm-overview-grid {\n    grid-template-columns: 1fr;\n    overflow-y: auto;\n  }\n  .plm-import-grid {\n    grid-template-columns: 1fr;\n  }\n}\n';

// plugin/client/index.jsx
var import_jsx_runtime4 = require("react/jsx-runtime");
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
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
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
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("rect", { x: "3", y: "2.2", width: "10", height: "11.6", rx: "2" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M5.5 5.6h5" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M5.5 8.2h3.6" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("circle", { cx: "6.2", cy: "11", r: "0.9", fill: "currentColor", stroke: "none" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("circle", { cx: "9.8", cy: "11", r: "0.9", fill: "currentColor", stroke: "none" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M7.1 11h1.8" })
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
    disposers.push(
      ctx.slots.inject(
        "sidebar.session.action",
        () => ctx.slots.register(
          {
            name: "sidebar.session.action",
            id: "palimpsest-selective-import",
            order: 20,
            ...slotBase
          },
          SidebarImportAction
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
