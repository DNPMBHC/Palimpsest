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
        setError("\u5F53\u524D\u8F6F\u4EF6\u91CC\u8FD8\u6CA1\u6709\u53EF\u8BFB\u53D6\u7684\u5386\u53F2\u5BF9\u8BDD\uFF0C\u4F60\u53EF\u4EE5\u76F4\u63A5\u4ECE\u4E0A\u65B9\u4E0A\u4F20\u804A\u5929\u8BB0\u5F55\u538B\u7F29\u5305\u3002");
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
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-modal-head", style: { padding: "16px 24px" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-ed-kicker", children: "IMPORT & DISTILL" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 16.5, fontWeight: 650, letterSpacing: "-0.02em" }, children: "\u5BFC\u5165\u804A\u5929\u8BB0\u5F55" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-steps", children: [
            [1, "01 \u9009\u62E9\u6765\u6E90"],
            [2, "02 \u6311\u9009\u5BF9\u8BDD"],
            [3, "03 \u5BFC\u5165\u4E0E\u63D0\u53D6"]
          ].map(([n, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `plm-step-pill ${step === n ? "active" : step > n ? "done" : ""}`, children: label }, n)) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn plm-btn-ghost", disabled: job?.status === "running", onClick: onClose, children: "\u5173\u95ED" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-modal-body", style: { padding: "18px 24px 22px", minHeight: 430, display: "flex", flexDirection: "column", gap: 14 }, children: [
        error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { padding: "10px 14px", borderRadius: 8, border: "1px solid rgba(220,38,38,0.35)", background: "var(--plm-danger-soft)", color: "var(--plm-danger)", fontSize: 12.5 }, children: error }),
        step === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", flex: 1 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-ed-grid", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-ed-anchor-num", children: "01 / ARCHIVE" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-ed-anchor-title", children: "\u538B\u7F29\u5305\u6216\u6587\u4EF6" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-ed-anchor-desc", children: "\u652F\u6301 DeepSeek \u7F51\u9875\u7248\u5BFC\u51FA\u7684 .zip \u538B\u7F29\u5305\u3001ChatGPT \u5BFC\u51FA\u6587\u4EF6\uFF0C\u4EE5\u53CA Markdown / TXT\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "plm-dropzone", style: { minHeight: 168 }, children: [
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
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 14.5, fontWeight: 600, color: "var(--plm-fg)" }, children: parsing ? "\u6B63\u5728\u8BFB\u53D6\u538B\u7F29\u5305\u76EE\u5F55\u2026" : "\u70B9\u51FB\u9009\u62E9\u804A\u5929\u8BB0\u5F55\u538B\u7F29\u5305\uFF08.zip / .json / .md / .txt\uFF09" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 12.2, color: "var(--plm-fg-2)", marginTop: 6 }, children: "\u4E0B\u4E00\u6B65\u53EF\u9010\u6761\u9884\u89C8\u5E76\u52FE\u9009\uFF0C\u53EA\u5904\u7406\u4F60\u771F\u6B63\u60F3\u7559\u4E0B\u7684\u5BF9\u8BDD\uFF0C\u4E0D\u4F1A\u5168\u91CF\u704C\u5165" })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-ed-grid", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-ed-anchor-num", children: "02 / LOCAL" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-ed-anchor-title", children: "\u672C\u673A\u5DF2\u6709\u5BF9\u8BDD" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-ed-anchor-desc", children: "\u76F4\u63A5\u4ECE DeepSeek Harness \u5DF2\u4FDD\u5B58\u7684\u5386\u53F2\u5BF9\u8BDD\u4E2D\u6311\u9009\u51E0\u6BB5\uFF0C\u8865\u5145\u63D0\u53D6\u8BB0\u5FC6\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "14px 16px", borderRadius: 10, background: "var(--plm-subtle)", border: "1px solid var(--plm-border)" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 12.8, color: "var(--plm-fg-2)", lineHeight: 1.6 }, children: "\u5217\u51FA\u5F53\u524D\u8F6F\u4EF6\u5185\u7684\u5386\u53F2\u4F1A\u8BDD\uFF0C\u6309\u65F6\u95F4\u6392\u5E8F\u5E76\u8FC7\u6EE4\u566A\u97F3\u540E\u63D0\u53D6\u5173\u952E\u4FE1\u606F\u4E0E\u76F8\u5904\u9ED8\u5951\u3002" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "button",
                {
                  className: "plm-btn",
                  style: { flexShrink: 0 },
                  disabled: parsing,
                  onClick: loadDshSessions,
                  children: parsing ? "\u8BFB\u53D6\u4E2D\u2026" : "\u6D4F\u89C8\u5BF9\u8BDD\u5217\u8868"
                }
              )
            ] })
          ] })
        ] }),
        step === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 12, flex: 1, minHeight: 0 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 240 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "input",
                {
                  className: "plm-input",
                  style: { padding: "7px 11px" },
                  placeholder: `\u5728\u300C${uploadName}\u300D\u5171 ${conversations.length} \u6761\u5BF9\u8BDD\u4E2D\u641C\u7D22\u6807\u9898\u6216\u5173\u952E\u8BCD\u2026`,
                  value: search,
                  onChange: (e) => setSearch(e.target.value)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { style: { display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.2, color: "var(--plm-fg-2)", whiteSpace: "nowrap", cursor: "pointer" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { type: "checkbox", checked: hideImported, onChange: (e) => setHideImported(e.target.checked) }),
                "\u9690\u85CF\u5DF2\u63D0\u53D6"
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 6 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn", onClick: () => setSelectedIds(new Set(filteredConversations.map((c) => c.id))), children: "\u5168\u9009\u5F53\u524D" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn", onClick: () => setSelectedIds(/* @__PURE__ */ new Set()), children: "\u6E05\u7A7A" })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-import-grid", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-import-list", children: filteredConversations.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { color: "var(--plm-fg-3)", padding: 28, textAlign: "center" }, children: "\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u5BF9\u8BDD" }) : filteredConversations.map((c) => {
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
                        style: { marginTop: 3 },
                        checked,
                        onClick: (e) => e.stopPropagation(),
                        onChange: () => toggleSelect(c.id)
                      }
                    ),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { flex: 1, minWidth: 0 }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontWeight: 500, fontSize: 13.2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: c.title }),
                        c.alreadyImported && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "plm-tag", children: "\u5DF2\u63D0\u53D6" }),
                        c.isLong && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "plm-tag plm-tag-info", children: [
                          c.estimatedChunks,
                          " \u6BB5"
                        ] })
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { fontSize: 11.5, color: "var(--plm-fg-3)", marginTop: 2, fontVariantNumeric: "tabular-nums" }, children: [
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
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-import-preview", children: !previewId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { color: "var(--plm-fg-3)", padding: 32, textAlign: "center", fontSize: 12.5, lineHeight: 1.7 }, children: [
              "\u70B9\u51FB\u5DE6\u4FA7\u4EFB\u610F\u4E00\u6761\u5BF9\u8BDD",
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
              "\u5373\u53EF\u5FEB\u901F\u9884\u89C8\u9996\u5C3E\u5185\u5BB9\u518D\u51B3\u5B9A\u662F\u5426\u52FE\u9009"
            ] }) : previewLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { color: "var(--plm-fg-3)", padding: 32, textAlign: "center" }, children: "\u52A0\u8F7D\u9884\u89C8\u4E2D\u2026" }) : previewData ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { paddingBottom: 8, borderBottom: "1px solid var(--plm-border)" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontWeight: 600, fontSize: 14 }, children: previewData.title }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { fontSize: 11.5, color: "var(--plm-fg-3)", marginTop: 2 }, children: [
                  "\u5171 ",
                  previewData.messageCount,
                  " \u6761\u6D88\u606F \xB7 ",
                  formatDateShort(previewData.createdAt),
                  " \u2014 ",
                  formatDateShort(previewData.updatedAt)
                ] })
              ] }),
              (previewData.sample || []).map((m, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: `plm-preview-msg ${m.role}`, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 11, color: "var(--plm-fg-3)", marginBottom: 3, fontWeight: 500 }, children: m.role === "user" ? "\u6211" : m.role === "assistant" ? "AI" : "\u7701\u7565" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { whiteSpace: "pre-wrap", fontSize: 12.5, lineHeight: 1.6 }, children: [
                  String(m.text || "").slice(0, 320),
                  String(m.text || "").length > 320 ? "\u2026" : ""
                ] })
              ] }, idx))
            ] }) : null })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 10, borderTop: "1px solid var(--plm-border)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn", onClick: () => setStep(1), children: "\u2190 \u91CD\u9009\u6765\u6E90" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 12 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { fontSize: 12.5, color: "var(--plm-fg-2)", fontVariantNumeric: "tabular-nums" }, children: [
                "\u5DF2\u9009 ",
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: selectedIds.size }),
                " \u6761\u5BF9\u8BDD",
                selectedIds.size > 0 && ` \xB7 \u9884\u8BA1\u5206\u6BB5 ${totalEstimatedSegments} \u6BB5`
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
                  children: "\u4E0B\u4E00\u6B65\uFF1A\u914D\u7F6E\u5904\u7406 \u2192"
                }
              )
            ] })
          ] })
        ] }),
        step === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", flex: 1, gap: 6 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-ed-grid", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-ed-anchor-num", children: "01 / MEMORY" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-ed-anchor-title", children: "\u63D0\u53D6\u4E3A\u8BB0\u5FC6" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-ed-anchor-desc", children: "\u6309\u65F6\u95F4\u987A\u5E8F\u5206\u6BB5\u63D0\u70BC\u4FE1\u606F\u6838\u5FC3\u4E0E\u60C5\u611F\u6838\u5FC3\uFF0C\u5199\u5165\u6307\u5B9A\u8BB0\u5FC6 AI\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 12 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { style: { display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 500, cursor: bodies.length > 0 ? "pointer" : "not-allowed" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    type: "checkbox",
                    checked: extractToMemory,
                    disabled: job?.status === "running" || bodies.length === 0,
                    onChange: (e) => setExtractToMemory(e.target.checked)
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: bodies.length > 0 ? `\u5C06\u9009\u4E2D\u7684 ${selectedList.length} \u6761\u5BF9\u8BDD\uFF08\u7EA6 ${totalEstimatedSegments} \u6BB5\uFF09\u5206\u6790\u5E76\u5199\u5165\u8BB0\u5FC6 AI` : "\u5F53\u524D\u8FD8\u6CA1\u6709\u521B\u5EFA\u8BB0\u5FC6 AI\uFF08\u8BF7\u5148\u5728\u300C\u8BB0\u5FC6 \u2192 \u7BA1\u7406 AI\u300D\u4E2D\u65B0\u5EFA\uFF09" })
              ] }),
              extractToMemory && bodies.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { style: { display: "flex", flexDirection: "column", gap: 5 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 11.8, color: "var(--plm-fg-3)" }, children: "\u5199\u5165\u5230\u54EA\u4E2A\u8BB0\u5FC6 AI" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "select",
                    {
                      className: "plm-select",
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
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { style: { display: "flex", flexDirection: "column", gap: 5 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 11.8, color: "var(--plm-fg-3)" }, children: "\u65E0\u8BB0\u5FC6\u5DE5\u4F5C\u6A21\u578B" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                    "select",
                    {
                      className: "plm-select",
                      disabled: job?.status === "running",
                      value: selectedModelKey,
                      onChange: (e) => setSelectedModelKey(e.target.value),
                      children: [
                        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "__default__", children: modelsInfo.defaultSelection ? `\u5F53\u524D\u9ED8\u8BA4\uFF08${modelsInfo.defaultSelection.model}\uFF09` : "\u5F53\u524D\u9ED8\u8BA4\u6A21\u578B" }),
                        (modelsInfo.options || []).filter((o) => !o.isDefault).map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: `${o.provider}::${o.model}`, children: o.label }, `${o.provider}::${o.model}`))
                      ]
                    }
                  )
                ] })
              ] })
            ] })
          ] }),
          batchId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-ed-grid", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-ed-anchor-num", children: "02 / SESSIONS" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-ed-anchor-title", children: "\u4FDD\u5B58\u4E3A\u5BF9\u8BDD" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-ed-anchor-desc", children: "\u66FF\u4EE3\u5B98\u65B9\u5168\u91CF\u5BFC\u5165\uFF0C\u4EC5\u5C06\u52FE\u9009\u51FA\u7684\u5BF9\u8BDD\u5199\u5165\u5DE6\u4FA7\u5BF9\u8BDD\u5217\u8868\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { style: { display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 500, cursor: workspaces.length > 0 ? "pointer" : "not-allowed" }, children: [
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
                  " \u6761\u5BF9\u8BDD\u5BFC\u5165\u5230\u5DE6\u4FA7\u5386\u53F2\u5BF9\u8BDD\u5217\u8868"
                ] })
              ] }),
              saveToDshSessions && workspaces.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { style: { display: "flex", flexDirection: "column", gap: 5, maxWidth: 340 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 11.8, color: "var(--plm-fg-3)" }, children: "\u5BFC\u5165\u5230\u76EE\u6807\u5DE5\u4F5C\u533A" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "select",
                  {
                    className: "plm-select",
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
            ] })
          ] }),
          job && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-ed-grid", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-ed-anchor-num", children: "03 / STATUS" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-ed-anchor-title", children: job.status === "running" ? "\u5904\u7406\u8FDB\u5EA6" : job.status === "done" ? "\u5DF2\u5B8C\u6210" : "\u5904\u7406\u4E2D\u65AD" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "plm-ed-anchor-desc", style: { fontVariantNumeric: "tabular-nums" }, children: [
                pct,
                "%"
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-progress-track", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "plm-progress-fill", style: { width: `${pct}%` } }) }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 12.8, color: job.status === "error" ? "var(--plm-danger)" : "var(--plm-fg-2)" }, children: job.message }),
              job.status === "done" && job.result && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { paddingTop: 6, borderTop: "1px solid var(--plm-border)", display: "flex", flexDirection: "column", gap: 8 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 13.5, lineHeight: 1.65 }, children: job.result.summary }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { fontSize: 12, color: "var(--plm-fg-2)", display: "flex", gap: 14, flexWrap: "wrap", fontVariantNumeric: "tabular-nums" }, children: [
                  job.result.importedDshCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                    "\u5DF2\u5BFC\u5165\u5DE6\u4FA7\u5BF9\u8BDD\uFF1A",
                    job.result.importedDshCount,
                    " \u6761"
                  ] }),
                  job.result.writtenFiles?.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                    "\u66F4\u65B0\u8BB0\u5FC6\u6587\u4EF6\uFF1A",
                    job.result.writtenFiles.length,
                    " \u7BC7"
                  ] }),
                  job.result.factsWritten > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                    "\u65B0\u589E\u5173\u952E\u4E8B\u5B9E\uFF1A",
                    job.result.factsWritten,
                    " \u6761"
                  ] }),
                  job.result.momentsExtracted > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                    "\u60C5\u611F\u4E0E\u9ED8\u5951\uFF1A",
                    job.result.momentsExtracted,
                    " \u6761"
                  ] })
                ] })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, borderTop: "1px solid var(--plm-border)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn", disabled: job?.status === "running", onClick: () => setStep(2), children: "\u2190 \u8FD4\u56DE\u4FEE\u6539\u52FE\u9009" }),
            job?.status === "done" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "plm-btn plm-btn-primary", onClick: onClose, children: "\u5B8C\u6210" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                className: "plm-btn plm-btn-primary",
                disabled: job?.status === "running" || !extractToMemory && !saveToDshSessions,
                onClick: startExtract,
                children: job?.status === "running" ? "\u6B63\u5728\u5904\u7406\u2026" : "\u5F00\u59CB\u5BFC\u5165\u4E0E\u5904\u7406"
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
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "button",
      {
        type: "button",
        className: "plm-dsh-sidebar-action",
        onClick: () => setOpen(true),
        title: "\u5BFC\u5165\u804A\u5929\u8BB0\u5F55\uFF08\u652F\u6301\u6311\u9009\u7279\u5B9A\u5BF9\u8BDD\u5E76\u63D0\u53D6\u4E3A\u8BB0\u5FC6\uFF09",
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: "14", height: "14", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 2.5v7.5" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5.2 7.2L8 10l2.8-2.8" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M2.5 11.5v1a1 1 0 001 1h9a1 1 0 001-1v-1" })
        ] })
      }
    ),
    open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImportWizardModal, { onClose: () => setOpen(false) })
  ] });
}

// plugin/client/MemoryCenter.jsx
var import_jsx_runtime2 = require("react/jsx-runtime");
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
  const [zoom, setZoom] = (0, import_react2.useState)(1);
  const [pan, setPan] = (0, import_react2.useState)({ x: 0, y: 0 });
  const [hoveredId, setHoveredId] = (0, import_react2.useState)(null);
  const dragRef = (0, import_react2.useRef)(null);
  const layout = (0, import_react2.useMemo)(() => computeGraphLayout(graph?.nodes || []), [graph]);
  const edges = graph?.edges || [];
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
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-graph-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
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
          layout.boxes.map((b) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("g", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("text", { x: b.x + 2, y: b.y - 8, fill: "var(--plm-fg-3)", fontSize: "10.5", fontWeight: "600", letterSpacing: "0.08em", children: b.name }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: "4", fill: "transparent", stroke: "var(--plm-border)", strokeWidth: "1" })
          ] }, b.name)),
          edges.map((e, i) => {
            const s = layout.nodeMap.get(e.source);
            const t = layout.nodeMap.get(e.target);
            if (!s || !t) return null;
            const hl = hoveredId && (e.source === hoveredId || e.target === hoveredId);
            const dim = hoveredId && !hl;
            return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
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
            return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
              "g",
              {
                "data-node": n.id,
                transform: `translate(${n.x}, ${n.y})`,
                style: { cursor: "pointer", opacity: dim ? 0.25 : 1, transition: "opacity 140ms ease" },
                onMouseEnter: () => setHoveredId(n.id),
                onMouseLeave: () => setHoveredId(null),
                onClick: () => n.isMarkdown && onOpenFile?.(n.path),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { r: n.r, fill: nodeColor(n.tier), stroke: "var(--plm-bg)", strokeWidth: "1.6" }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("text", { y: n.r + 13, textAnchor: "middle", fill: "var(--plm-fg-2)", fontSize: "9.8", fontFamily: "var(--plm-mono)", children: shortLabel })
                ]
              },
              n.id
            );
          })
        ]
      }
    ),
    hovered && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-tooltip", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontWeight: 600, fontFamily: "var(--plm-mono)" }, children: hovered.path }),
      hovered.description && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { color: "var(--plm-fg-2)", marginTop: 3 }, children: hovered.description }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { color: "var(--plm-fg-3)", marginTop: 4, fontSize: 11 }, children: [
        hovered.tier === "core" ? "\u6838\u5FC3\u8BB0\u5FC6" : hovered.tier === "skill" ? "\u6280\u80FD" : "\u5916\u90E8\u8BB0\u5FC6",
        " \xB7 ",
        hovered.chars,
        " \u5B57\u7B26"
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-legend", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 4 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { color: "var(--plm-fg-3)", fontSize: 10 }, children: "\u5C42\u7EA7" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { width: 8, height: 8, borderRadius: "50%", background: "var(--plm-primary)" } }),
          "\u6838\u5FC3"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { width: 8, height: 8, borderRadius: "50%", background: "var(--plm-fg-2)" } }),
          "\u5916\u90E8"
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 4 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { color: "var(--plm-fg-3)", fontSize: 10 }, children: "\u7BC7\u5E45" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5927\u5706 \u2265 10k" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5C0F\u5706 < 2k" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 4 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { color: "var(--plm-fg-3)", fontSize: 10 }, children: "\u8FDE\u7EBF" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5B9E\u7EBF \xB7 \u5F15\u7528" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u865A\u7EBF \xB7 \u7D22\u5F15" })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-zoom-stack", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-zoom-btn", onClick: () => setZoom((z) => Math.min(2.6, +(z * 1.2).toFixed(2))), children: "+" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-zoom-btn", onClick: () => setZoom((z) => Math.max(0.45, +(z / 1.2).toFixed(2))), children: "\u2212" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-zoom-btn", onClick: () => {
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }, title: "\u91CD\u7F6E\u89C6\u91CE", children: "\u2316" })
    ] })
  ] });
}
function HistoryPanel({ bodyId, history, onRefresh, onOpenFile, onRollbackFile }) {
  const commits = history?.commits || [];
  const [selectedHash, setSelectedHash] = (0, import_react2.useState)(commits[0]?.hash || "");
  const [diff, setDiff] = (0, import_react2.useState)(null);
  const [rollingBack, setRollingBack] = (0, import_react2.useState)("");
  (0, import_react2.useEffect)(() => {
    if (commits.length > 0 && (!selectedHash || !commits.some((c) => c.hash === selectedHash))) {
      setSelectedHash(commits[0].hash);
    }
  }, [commits, selectedHash]);
  (0, import_react2.useEffect)(() => {
    if (!selectedHash) return;
    palimpsestRpc("memory:commitDiff", { bodyId, hash: selectedHash }).then(setDiff).catch(() => setDiff(null));
  }, [bodyId, selectedHash]);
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
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-card", style: { display: "flex", flexDirection: "column", height: "100%" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-heatmap-box", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontWeight: 600 }, children: "\u6700\u8FD1\u8BB0\u5FC6\u6F14\u5316" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-ghost", style: { padding: "3px 8px" }, onClick: onRefresh, children: "\u5237\u65B0" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { display: "flex", gap: 3, overflowX: "auto" }, children: weeks.map((w, i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 3 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { height: 13, fontSize: 10, color: "var(--plm-fg-3)" }, children: w.label }),
        w.cells.map((c) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: `plm-heatmap-cell l${c.level}`, title: `${c.date}\uFF1A${c.count} \u6B21\u6F14\u5316` }, c.date))
      ] }, i)) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { marginTop: 8, fontSize: 11.5, color: "var(--plm-fg-3)", display: "flex", justifyContent: "space-between" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
          "\u8FC7\u53BB 6 \u4E2A\u6708\u5171 ",
          history?.totalLast6Months ?? commits.length,
          " \u6B21\u6F14\u5316"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5C11 \xB7 \xB7 \xB7 \u591A" })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-history-body", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-commits", children: commits.map((c) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: `plm-commit-row ${selectedHash === c.hash ? "active" : ""}`, onClick: () => setSelectedHash(c.hash), children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 12.2, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: c.message }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 11, color: "var(--plm-fg-3)", marginTop: 2 }, children: c.relativeTime })
      ] }, c.hash)) }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-diff-pane", children: diff && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { paddingBottom: 8, borderBottom: "1px solid var(--plm-border)", display: "flex", justifyContent: "space-between", gap: 8 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontWeight: 600 }, children: diff.message }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 11.5, color: "var(--plm-fg-3)", marginTop: 2 }, children: [
              diff.author,
              " \xB7 ",
              diff.relativeTime
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-tag", style: { fontFamily: "var(--plm-mono)", height: "fit-content" }, children: diff.shortHash })
        ] }),
        (diff.files || []).map((f) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-diff-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-diff-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { cursor: "pointer" }, onClick: () => onOpenFile?.(f.path), children: f.path }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { display: "inline-flex", alignItems: "center", gap: 8 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { color: "var(--plm-success)" }, children: [
                "+",
                f.additions
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { color: "var(--plm-danger)" }, children: [
                "-",
                f.deletions
              ] }),
              f.status !== "deleted" && onRollbackFile && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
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
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { children: f.lines.slice(0, 200).map((ln, idx) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: `plm-diff-line ${ln.type}`, children: ln.type === "hunk" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: ln.text }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-ln", children: ln.oldNum ?? "" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-ln", children: ln.newNum ?? "" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { width: 14, textAlign: "center", flexShrink: 0 }, children: ln.type === "add" ? "+" : ln.type === "del" ? "-" : " " }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: ln.text })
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
  const pendingDreams = dreams.filter((d) => d.status === "pending_review");
  const currentBodyColor = status?.color || "#2563eb";
  const isEmpty = Boolean(status?.empty || status && bodies.length === 0);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-root", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("nav", { className: "plm-body-strip", "aria-label": "\u5207\u6362\u8BB0\u5FC6 AI", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-body-strip-label", children: "\u8BB0\u5FC6 AI" }),
      bodies.map((b) => {
        const active = b.id === activeBodyId && !isEmpty;
        return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
          "button",
          {
            type: "button",
            className: `plm-body-tab ${active ? "active" : ""}`,
            onClick: () => {
              setActiveBodyId(b.id);
              setActiveCenterBodyId(b.id);
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-dsh-dot", style: { background: b.color || "#2563eb" } }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: b.name }),
              b.isDefault && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-body-tab-count", children: "\u9ED8\u8BA4" }),
              typeof b.filesCount === "number" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "plm-body-tab-count", children: [
                "\xB7 ",
                b.filesCount
              ] })
            ]
          },
          b.id
        );
      }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "button",
        {
          type: "button",
          className: "plm-body-tab",
          style: { marginLeft: "auto", color: "var(--plm-fg-3)" },
          onClick: () => {
            resetDeleteFlow();
            setModal("bodies");
          },
          children: "+ \u65B0\u5EFA / \u7BA1\u7406 AI"
        }
      )
    ] }),
    isEmpty ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-empty-hero", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-ed-kicker", children: "00 / MEMORY SPACE" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h2", { children: "\u8FD8\u6CA1\u6709\u8BB0\u5FC6 AI" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { children: "\u6BCF\u4E2A\u8BB0\u5FC6 AI \u90FD\u62E5\u6709\u81EA\u5DF1\u72EC\u7ACB\u7684\u4EBA\u683C\u3001\u5173\u7CFB\u8BB0\u5FC6\u548C\u5386\u53F2\u65F6\u95F4\u7EBF\u3002\u4F60\u53EF\u4EE5\u521B\u5EFA\u4E00\u4E2A\u65B0\u7684\u8BB0\u5FC6 AI\uFF0C\u6216\u76F4\u63A5\u5BFC\u5165\u672C\u5730\u5DF2\u6709\u7684\u8BB0\u5FC6\u76EE\u5F55\u3002" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", gap: 10 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "button",
          {
            className: "plm-btn plm-btn-primary",
            onClick: () => {
              resetDeleteFlow();
              setModal("bodies");
            },
            children: "\u521B\u5EFA\u6216\u5BFC\u5165\u7B2C\u4E00\u4E2A\u8BB0\u5FC6 AI"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn", onClick: () => setModal("import"), children: "\u5BFC\u5165\u804A\u5929\u8BB0\u5F55" })
      ] })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("header", { className: "plm-ed-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-ed-kicker", style: { display: "flex", alignItems: "center", gap: 7 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-dsh-dot", style: { background: currentBodyColor } }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: status?.mounted ? "MOUNTED MEMORY" : "MEMORY PROFILE" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\xB7" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { fontVariantNumeric: "tabular-nums" }, children: [
              status?.filesCount || 0,
              " \u7BC7\u8BB0\u5FC6 \xB7 ",
              status?.factsStats?.active || 0,
              " \u6761\u4E8B\u5B9E",
              status?.overLimitCount > 0 ? ` \xB7 ${status.overLimitCount} \u7BC7\u8D85\u957F` : ""
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h1", { className: "plm-ed-h1", children: status?.agentName || "\u9ED8\u8BA4\u8BB0\u5FC6\u52A9\u624B" }),
          status?.tagline && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-ed-lead", children: status.tagline })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-actions", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-seg", children: [
            ["graph", "\u5173\u7CFB\u56FE"],
            ["files", "\u8BB0\u5FC6\u6587\u4EF6"],
            ["facts", "\u5173\u952E\u4E8B\u5B9E"],
            ["recall", "\u641C\u7D22\u8BB0\u5FC6"]
          ].map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: `plm-seg-btn ${mode === k ? "active" : ""}`, onClick: () => setMode(k), children: label }, k)) }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn", onClick: () => setModal("import"), children: "\u5BFC\u5165\u8BB0\u5FC6" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              className: `plm-btn ${feedbackList.length > 0 || pendingDreams.length > 0 ? "plm-btn-primary" : ""}`,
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
              children: feedbackList.length > 0 ? `\u6574\u7406\u8BB0\u5FC6 (${feedbackList.length})` : "\u6574\u7406\u8BB0\u5FC6"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              className: "plm-btn",
              onClick: () => {
                resetDeleteFlow();
                setModal("bodies");
              },
              children: "\u7BA1\u7406 AI"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-body", children: [
        error && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-card", style: { padding: "10px 14px", borderColor: "var(--plm-danger)", color: "var(--plm-danger)" }, children: error }),
        notice && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-card", style: { padding: "8px 14px", borderColor: "var(--plm-success)", color: "var(--plm-success)", display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: notice }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-ghost", style: { padding: "2px 6px" }, onClick: () => setNotice(""), children: "\u77E5\u9053\u4E86" })
        ] }),
        mode === "graph" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-split", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-col", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(GraphCanvas, { graph, onOpenFile: (p) => openFile(p, true) }) }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-col", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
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
        mode === "files" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-split", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-card", style: { width: 280, flexShrink: 0, display: "flex", flexDirection: "column", overflow: "hidden" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { padding: "8px 10px", borderBottom: "1px solid var(--plm-border)", display: "flex", gap: 6 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "input",
                {
                  className: "plm-input",
                  style: { padding: "5px 8px", fontSize: 12.2 },
                  placeholder: "\u7B5B\u9009\u8BB0\u5FC6\u6587\u4EF6\u2026",
                  value: fileFilter,
                  onChange: (e) => setFileFilter(e.target.value)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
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
            creatingFile && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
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
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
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
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-primary", style: { padding: "4px 9px" }, type: "submit", disabled: busy, children: "\u5EFA" })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { flex: 1, overflowY: "auto", padding: 8, display: "flex", flexDirection: "column", gap: 3 }, children: files.filter((f) => f.isMarkdown).filter((f) => !fileFilter.trim() || f.path.toLowerCase().includes(fileFilter.toLowerCase()) || (f.description || "").toLowerCase().includes(fileFilter.toLowerCase())).map((f) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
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
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontFamily: "var(--plm-mono)", fontSize: 12.2, fontWeight: selectedPath === f.path ? 600 : 400, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: f.path }),
                    f.tier === "core" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-tag", style: { fontSize: 10, padding: "0 5px" }, children: "\u6838\u5FC3" })
                  ] }),
                  f.description && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 11.2, color: "var(--plm-fg-3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: 2 }, children: f.description }),
                  f.limit && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { marginTop: 4 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 10.5, color: f.overLimit ? "var(--plm-danger)" : "var(--plm-fg-3)", fontVariantNumeric: "tabular-nums" }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5BB9\u91CF" }),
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
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-card", style: { flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { padding: "10px 14px", borderBottom: "1px solid var(--plm-border)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontFamily: "var(--plm-mono)", fontWeight: 600 }, children: selectedPath || "\u672A\u9009\u62E9\u6587\u4EF6" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-seg", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: `plm-seg-btn ${fileView === "preview" ? "active" : ""}`, onClick: () => setFileView("preview"), children: "\u9605\u8BFB" }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: `plm-seg-btn ${fileView === "edit" ? "active" : ""}`, onClick: () => setFileView("edit"), children: "\u7F16\u8F91" })
                ] }),
                fileView === "edit" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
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
            fileView === "preview" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(SimpleMarkdownPreview, { text: content }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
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
        mode === "facts" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-card", style: { flex: 1, overflowY: "auto", padding: "18px 24px", display: "flex", flexDirection: "column", gap: 6 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", paddingBottom: 14, borderBottom: "1px solid var(--plm-border)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-ed-kicker", children: "TEMPORAL FACTS" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 16, fontWeight: 600, letterSpacing: "-0.015em" }, children: "\u5173\u952E\u4E8B\u5B9E\u4E0E\u53D8\u5316\u8BB0\u5F55" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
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
          facts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { color: "var(--plm-fg-3)", padding: 36, textAlign: "center" }, children: "\u6682\u65E0\u8BB0\u5F55\u7684\u5173\u952E\u4E8B\u5B9E\u3002" }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-rule-list", children: facts.map((f) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "div",
            {
              className: "plm-rule-item",
              style: { opacity: f.status === "superseded" ? 0.55 : 1 },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", gap: 8, alignItems: "center" }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: 11, fontFamily: "var(--plm-mono)", color: f.status === "active" ? "var(--plm-success)" : "var(--plm-fg-3)" }, children: f.status === "active" ? "\u25CF \u6700\u65B0" : "\u25CB \u5DF2\u66F4\u65B0" }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { style: { fontSize: 14 }, children: f.subject }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { color: "var(--plm-fg-3)" }, children: "\xB7" }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { color: "var(--plm-fg-2)" }, children: f.predicate })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { fontSize: 11.5, color: "var(--plm-fg-3)", fontFamily: "var(--plm-mono)" }, children: [
                    f.valid_from || f.recorded_at?.slice(0, 10),
                    f.valid_to ? ` \u2192 ${f.valid_to}` : " \u2192 \u81F3\u4ECA"
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 13.5, lineHeight: 1.65, textDecoration: f.status === "superseded" ? "line-through" : "none" }, children: f.object }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 11.5, color: "var(--plm-fg-3)" }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { cursor: "pointer", color: "var(--plm-primary)", fontFamily: "var(--plm-mono)" }, onClick: () => openFile(f.source_path, true), children: [
                  "\u6765\u6E90\uFF1A",
                  f.source_path
                ] }) })
              ]
            },
            f.id
          )) })
        ] }),
        mode === "recall" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { flex: 1, minHeight: 0, display: "flex", flexDirection: "column", gap: 12 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "form",
            {
              className: "plm-card",
              style: { padding: "12px 16px", display: "flex", gap: 10 },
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
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-card", style: { flex: 1, overflowY: "auto", padding: "16px 24px", display: "flex", flexDirection: "column", gap: 6 }, children: [
            !recallRes && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { color: "var(--plm-fg-3)", textAlign: "center", padding: 40 }, children: "\u8F93\u5165\u5173\u952E\u8BCD\u6216\u95EE\u9898\uFF0C\u7ACB\u523B\u68C0\u7D22 TA \u8BB0\u5F97\u7684\u7247\u6BB5\u3002" }),
            recallRes && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 12, borderBottom: "1px solid var(--plm-border)", fontSize: 12, color: "var(--plm-fg-2)", fontVariantNumeric: "tabular-nums" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                  "\u627E\u5230 ",
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: recallRes.results?.length || 0 }),
                  " \u6761\u76F8\u5173\u8BB0\u5FC6"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { fontFamily: "var(--plm-mono)", color: "var(--plm-fg-3)" }, children: [
                  recallRes.debug?.elapsedMs,
                  " ms"
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-rule-list", children: (recallRes.results || []).map((r, idx) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-rule-item", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }, children: [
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
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn", style: { padding: "3px 9px" }, onClick: () => openFile(r.path, true), children: "\u67E5\u770B\u539F\u6587" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 13, lineHeight: 1.65, color: "var(--plm-fg-2)", whiteSpace: "pre-wrap", paddingLeft: 24 }, children: r.snippet })
              ] }, idx)) })
            ] })
          ] })
        ] })
      ] })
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
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 12 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { style: { fontSize: 15 }, children: modal === "organize" ? "\u6574\u7406\u8BB0\u5FC6" : "\u7BA1\u7406\u8BB0\u5FC6 AI" }),
          modal === "organize" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-seg", children: [
            ["audit", `\u6839\u56E0\u4E0E\u4EBA\u8BBE\u677E\u7ED1${feedbackList.length > 0 ? ` (${feedbackList.length})` : ""}`],
            ["lint", "\u683C\u5F0F\u68C0\u67E5"],
            ["history", "\u6574\u7406\u5386\u53F2"]
          ].map(([k, lbl]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: `plm-seg-btn ${organizeTab === k ? "active" : ""}`, onClick: () => setOrganizeTab(k), children: lbl }, k)) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-ghost", onClick: () => setModal(""), children: "\u5173\u95ED" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-modal-body", children: [
        modal === "organize" && organizeTab === "audit" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 14 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 12.5, color: "var(--plm-fg-2)", lineHeight: 1.6, background: "var(--plm-subtle)", padding: "10px 12px", borderRadius: 9 }, children: [
            "\u7531",
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: "\u65E0\u8BB0\u5FC6\u7684\u5BA2\u89C2\u5DE5\u4F5C AI" }),
            "\u6765\u68C0\u67E5\u5F53\u524D\u4EBA\u8BBE\u4E0E\u8BB0\u5FC6\uFF1A\u4E0D\u53EA\u662F\u8BB0\u4E0B\u201C\u4F60\u4E0D\u559C\u6B22\u4EC0\u4E48\u201D\uFF0C\u800C\u662F\u53CD\u5411\u627E\u51FA",
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: "\u4E3A\u4EC0\u4E48 TA \u4F1A\u90A3\u6837\u8BF4\u8BDD" }),
            "\uFF0C\u5220\u9664\u8FC7\u65F6\u6216\u51B2\u7A81\u7684\u6B7B\u677F\u89C4\u5219\uFF0C\u4E3A\u4EBA\u8BBE\u677E\u7ED1\u3002"
          ] }),
          feedbackList.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontWeight: 600, fontSize: 13 }, children: [
              "\u5F85\u5904\u7406\u7684\u98CE\u683C\u53CD\u9988\u7EBF\u7D22\uFF08",
              feedbackList.length,
              "\uFF09"
            ] }),
            feedbackList.map((fb) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { padding: "8px 10px", borderRadius: 8, border: "1px solid var(--plm-border)", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 12.5 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { children: fb.issue }),
                fb.context && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 11.5, color: "var(--plm-fg-3)", marginTop: 2 }, children: [
                  "\u8BED\u5883\uFF1A",
                  fb.context
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "button",
                {
                  className: "plm-btn plm-btn-ghost",
                  style: { padding: "2px 7px", fontSize: 11.5 },
                  onClick: async () => {
                    await palimpsestRpc("curator:deleteFeedback", { bodyId: activeBodyId, id: fb.id });
                    loadAll(activeBodyId);
                  },
                  children: "\u79FB\u9664"
                }
              )
            ] }, fb.id))
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { style: { display: "flex", flexDirection: "column", gap: 5 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: 12.5, fontWeight: 500 }, children: "\u89C9\u5F97 TA \u6700\u8FD1\u54EA\u91CC\u8BF4\u8BDD\u522B\u626D\u6216\u4E0D\u8212\u670D\uFF1F\uFF08\u53EF\u9009\uFF0C\u7559\u7A7A\u4E5F\u4F1A\u4E3B\u52A8\u6392\u67E5\u50F5\u786C\u89C4\u5219\uFF09" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "textarea",
                {
                  className: "plm-textarea",
                  rows: 2,
                  placeholder: "\u4F8B\u5982\uFF1A\u6700\u8FD1\u804A\u65E5\u5E38\u65F6\u592A\u7231\u7ED9\u5EFA\u8BAE\u548C\u8BF4\u6559\u4E86\uFF0C\u6216\u8005\u8BED\u6C14\u592A\u7AEF\u7740\u4E0D\u591F\u81EA\u7136\u2026",
                  value: auditNote,
                  onChange: (e) => setAuditNote(e.target.value)
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { style: { display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.2, color: "var(--plm-fg-2)" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u5DE5\u4F5C\u6A21\u578B\uFF1A" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                  "select",
                  {
                    className: "plm-select",
                    style: { width: "auto", padding: "5px 9px" },
                    value: auditModelKey,
                    onChange: (e) => setAuditModelKey(e.target.value),
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "__default__", children: modelsInfo.defaultSelection ? `\u5F53\u524D\u9ED8\u8BA4\uFF08${modelsInfo.defaultSelection.model}\uFF09` : "\u5F53\u524D\u9ED8\u8BA4\u6A21\u578B" }),
                      (modelsInfo.options || []).filter((o) => !o.isDefault).map((o) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: `${o.provider}::${o.model}`, children: o.label }, `${o.provider}::${o.model}`))
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "button",
                {
                  className: "plm-btn plm-btn-primary",
                  style: { marginLeft: "auto" },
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
                      setNotice(`\u6839\u56E0\u6574\u7406\u5B8C\u6210\uFF1A${rep.summary}`);
                      await loadAll(activeBodyId);
                    } catch (err) {
                      setError(err.message);
                    } finally {
                      setBusy(false);
                    }
                  },
                  children: busy ? "\u6B63\u5728\u5206\u6790\u6839\u56E0\u5E76\u677E\u7ED1\u4EBA\u8BBE\u2026" : "\u7528\u65E0\u8BB0\u5FC6 AI \u5206\u6790\u6839\u56E0\u5E76\u4F18\u5316"
                }
              )
            ] }),
            dshSessions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("details", { style: { fontSize: 12, color: "var(--plm-fg-2)" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("summary", { style: { cursor: "pointer" }, children: [
                "\u9644\u52A0\u6700\u8FD1\u89C9\u5F97\u522B\u626D\u7684\u5BF9\u8BDD\u7247\u6BB5\u4F9B\u5BF9\u7167\u5206\u6790\uFF08\u5DF2\u9009 ",
                auditSessionIds.size,
                " \u6761\uFF0C\u6700\u591A 3 \u6761\uFF09"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { marginTop: 8, display: "flex", flexDirection: "column", gap: 4, maxHeight: 150, overflowY: "auto" }, children: dshSessions.map((s) => {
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
            ] })
          ] }),
          auditReports.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { borderTop: "1px solid var(--plm-border)", paddingTop: 12, display: "flex", flexDirection: "column", gap: 10 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontWeight: 600, fontSize: 13 }, children: "\u6700\u8FD1\u6839\u56E0\u8BCA\u65AD\u62A5\u544A" }),
            auditReports.slice(0, 6).map((rep) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-card", style: { padding: 12, display: "flex", flexDirection: "column", gap: 8 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: rep.summary }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { fontSize: 11, color: "var(--plm-fg-3)", whiteSpace: "nowrap" }, children: rep.createdAt?.slice(0, 10) })
              ] }),
              (rep.rootCauses || []).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 4 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 11.5, color: "var(--plm-fg-3)" }, children: "\u627E\u5230\u7684\u6839\u56E0\uFF1A" }),
                rep.rootCauses.map((rc, i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 12.2, padding: "6px 9px", borderRadius: 7, background: "var(--plm-subtle)" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { style: { fontFamily: "var(--plm-mono)", fontSize: 11, color: "var(--plm-fg-2)" }, children: [
                    "[",
                    rc.file,
                    "]"
                  ] }),
                  " ",
                  rc.quote && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                    "\u300C",
                    rc.quote,
                    "\u300D\u2014 "
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: rc.reason })
                ] }, i))
              ] }),
              (rep.changes || []).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" }, children: rep.changes.map((ch, i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "plm-tag", children: [
                ch.type === "remove" ? "\u5220\u9664" : ch.type === "soften" ? "\u8F6F\u5316" : "\u91CD\u7EC4",
                " \xB7 ",
                ch.file,
                "\uFF1A",
                ch.explanation
              ] }, i)) })
            ] }, rep.id))
          ] })
        ] }),
        modal === "organize" && organizeTab === "lint" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: lintReport ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("strong", { children: [
              "\u5065\u5EB7\u8BC4\u5206\uFF1A",
              lintReport.score,
              " / 100"
            ] }),
            lintReport.issues.some((i) => i.fixable) && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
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
          lintReport.issues.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { color: "var(--plm-success)" }, children: "\u5168\u90E8\u8BB0\u5FC6\u6587\u4EF6\u683C\u5F0F\u826F\u597D\uFF0C\u65E0\u9700\u4FEE\u590D\u3002" }) : lintReport.issues.map((iss) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { padding: "8px 10px", borderRadius: 8, background: "var(--plm-subtle)", fontSize: 12.5 }, children: iss.message }, iss.id))
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { color: "var(--plm-fg-3)" }, children: "\u6B63\u5728\u68C0\u67E5\u8BB0\u5FC6\u683C\u5F0F\u2026" }) }),
        modal === "organize" && organizeTab === "history" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 12 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { style: { color: "var(--plm-fg-2)", fontSize: 12.5 }, children: "\u79BB\u7EBF\u5FEB\u901F\u89C4\u8303\u6574\u7406\uFF08\u4E0D\u6D88\u8017\u6A21\u578B\u989D\u5EA6\uFF09\uFF0C\u6539\u52A8\u5747\u4FDD\u5B58\u5728\u7248\u672C\u5386\u53F2\u4E2D\u53EF\u968F\u65F6\u6062\u590D" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "button",
              {
                className: "plm-btn",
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
                children: busy ? "\u6574\u7406\u4E2D\u2026" : "\u8FD0\u884C\u4E00\u6B21\u683C\u5F0F\u6574\u7406"
              }
            )
          ] }),
          dreams.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { color: "var(--plm-fg-3)", padding: 16 }, children: "\u6682\u65E0\u6574\u7406\u8BB0\u5F55\u3002" }),
          dreams.map((d) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-card", style: { padding: 12 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: d.summary || d.id }),
                " ",
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-tag", children: d.status === "merged" ? "\u5DF2\u6574\u7406" : d.status === "pending_review" ? "\u5F85\u786E\u8BA4" : d.status === "no_changes" ? "\u65E0\u9700\u53D8\u66F4" : d.status })
              ] }),
              d.status === "pending_review" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", gap: 6 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-danger", onClick: async () => {
                  await palimpsestRpc("dream:reject", { bodyId: activeBodyId, runId: d.id });
                  loadAll(activeBodyId);
                }, children: "\u653E\u5F03" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-primary", onClick: async () => {
                  await palimpsestRpc("dream:approve", { bodyId: activeBodyId, runId: d.id });
                  loadAll(activeBodyId);
                }, children: "\u5E94\u7528\u66F4\u6539" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 12, color: "var(--plm-fg-3)", marginTop: 4 }, children: [
              "\u66F4\u65B0 ",
              d.files?.length || 0,
              " \u7BC7\u8BB0\u5FC6"
            ] })
          ] }, d.id))
        ] }),
        modal === "bodies" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 4 }, children: [
          deleteTarget && deleteStep > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-danger-box", style: { marginBottom: 14 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-ed-kicker", style: { color: "var(--plm-danger)" }, children: deleteStep === 1 ? "CONFIRM 1 / 2" : "FINAL CONFIRM 2 / 2" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { style: { fontSize: 15, color: "var(--plm-danger)" }, children: deleteStep === 1 ? `\u51C6\u5907\u5220\u9664\u8BB0\u5FC6 AI\u300C${deleteTarget.name}\u300D` : `\u6700\u7EC8\u786E\u8BA4\uFF1A\u5373\u5C06\u5220\u9664\u300C${deleteTarget.name}\u300D` })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn", onClick: resetDeleteFlow, children: "\u53D6\u6D88" })
            ] }),
            deleteStep === 1 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 12.8, color: "var(--plm-fg)", lineHeight: 1.6 }, children: [
                "\u76EE\u5F55\uFF1A",
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("code", { style: { fontFamily: "var(--plm-mono)", fontSize: 11.8 }, children: deleteTarget.memoryDir })
              ] }),
              !deleteTarget.mounted ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { style: { display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12.8, cursor: "pointer" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "input",
                  {
                    type: "checkbox",
                    checked: deleteFilesFlag,
                    onChange: (e) => setDeleteFilesFlag(e.target.checked)
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u540C\u65F6\u6C38\u4E45\u5220\u9664\u78C1\u76D8\u4E0A\u7684\u8BB0\u5FC6\u6587\u4EF6\u4E0E\u5386\u53F2\uFF08\u4E0D\u53EF\u6062\u590D\uFF09" })
              ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 12, color: "var(--plm-fg-2)" }, children: "\u8FD9\u662F\u5916\u90E8\u5BFC\u5165\u7684\u672C\u5730\u76EE\u5F55\uFF0C\u51FA\u4E8E\u5B89\u5168\u4FDD\u62A4\u4EC5\u4ECE\u5217\u8868\u79FB\u9664\uFF0C\u4E0D\u4F1A\u5220\u9664\u4F60\u78C1\u76D8\u4E0A\u7684\u539F\u59CB\u6587\u4EF6\u5939\u3002" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "flex-end", gap: 8 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn", onClick: resetDeleteFlow, children: "\u5148\u4E0D\u5220" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn plm-btn-danger", onClick: () => setDeleteStep(2), children: "\u4E0B\u4E00\u6B65\uFF1A\u8F93\u5165\u540D\u79F0\u786E\u8BA4 \u2192" })
              ] })
            ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { fontSize: 12.8, color: "var(--plm-fg)", lineHeight: 1.6 }, children: [
                "\u8BF7\u8F93\u5165\u5B8C\u6574\u7684\u8BB0\u5FC6 AI \u540D\u79F0 ",
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: deleteTarget.name }),
                " \u4EE5\u5B8C\u6210\u4E8C\u6B21\u786E\u8BA4",
                deleteFilesFlag ? "\uFF08\u5C06\u540C\u65F6\u5220\u9664\u78C1\u76D8\u8BB0\u5FC6\u6587\u4EF6\uFF09" : "\uFF08\u4EC5\u4ECE\u5217\u8868\u79FB\u9664\uFF0C\u4FDD\u7559\u672C\u5730\u6587\u4EF6\uFF09",
                "\uFF1A"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "input",
                {
                  className: "plm-input",
                  placeholder: `\u8BF7\u8F93\u5165\uFF1A${deleteTarget.name}`,
                  value: deleteConfirmInput,
                  onChange: (e) => setDeleteConfirmInput(e.target.value),
                  autoFocus: true
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "flex-end", gap: 8 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn", onClick: () => setDeleteStep(1), children: "\u2190 \u8FD4\u56DE\u4E0A\u4E00\u6B65" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "button",
                  {
                    className: "plm-btn plm-btn-danger",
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
                        setNotice(`\u5DF2\u5220\u9664\u8BB0\u5FC6 AI\u300C${removedName}\u300D${res.filesDeleted ? "\uFF08\u5DF2\u6E05\u7406\u78C1\u76D8\u6587\u4EF6\uFF09" : "\uFF08\u5DF2\u4FDD\u7559\u672C\u5730\u6587\u4EF6\uFF09"}`);
                        await loadAll(nextId);
                      } catch (err) {
                        setError(err.message);
                      } finally {
                        setBusy(false);
                      }
                    },
                    children: busy ? "\u5220\u9664\u4E2D\u2026" : "\u6C38\u4E45\u786E\u8BA4\u5220\u9664"
                  }
                )
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-ed-grid", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-ed-anchor-num", children: "01 / PROFILES" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-ed-anchor-title", children: "\u5DF2\u6709\u8BB0\u5FC6 AI" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-ed-anchor-desc", children: "\u6BCF\u4E2A\u8BB0\u5FC6 AI \u62E5\u6709\u72EC\u7ACB\u7684\u8BB0\u5FC6\u5E93\u3002\u65B0\u5EFA\u5BF9\u8BDD\u9ED8\u8BA4\u4F7F\u7528\u6807\u8BB0\u300C\u9ED8\u8BA4\u300D\u7684 AI\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-rule-list", children: bodies.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { color: "var(--plm-fg-3)", padding: "12px 0" }, children: "\u6682\u65E0\u8BB0\u5FC6 AI\uFF0C\u8BF7\u5728\u4E0B\u65B9\u65B0\u5EFA\u6216\u5BFC\u5165\u3002" }) : bodies.map((b) => {
              const isEditing = editingBodyId === b.id;
              return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-rule-item", children: isEditing ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", gap: 8 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                    "input",
                    {
                      className: "plm-input",
                      placeholder: "\u81EA\u5B9A\u4E49\u540D\u79F0\uFF08\u5982\uFF1A\u6893\u6E05\u3001\u5DE5\u4F5C\u642D\u6863\uFF09",
                      value: editBodyName,
                      onChange: (e) => setEditBodyName(e.target.value),
                      autoFocus: true
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                    "input",
                    {
                      className: "plm-input",
                      placeholder: "\u4E00\u53E5\u8BDD\u4ECB\u7ECD\uFF08\u53EF\u9009\uFF09",
                      value: editBodyTagline,
                      onChange: (e) => setEditBodyTagline(e.target.value)
                    }
                  )
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "flex-end", gap: 6 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "plm-btn", onClick: () => setEditingBodyId(""), children: "\u53D6\u6D88" }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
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
              ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { minWidth: 0 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, fontWeight: 600, fontSize: 14 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-dsh-dot", style: { background: b.color || "#2563eb" } }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: b.name }),
                    b.isDefault && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-tag plm-tag-ok", children: "\u9ED8\u8BA4" }),
                    b.mounted && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "plm-tag", children: "\u672C\u5730\u5BFC\u5165" })
                  ] }),
                  b.tagline && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 12.2, color: "var(--plm-fg-2)", marginTop: 2 }, children: b.tagline }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { fontSize: 11, color: "var(--plm-fg-3)", fontFamily: "var(--plm-mono)", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: b.memoryDir })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", gap: 6, flexShrink: 0 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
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
                  !b.isDefault && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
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
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                    "button",
                    {
                      className: "plm-btn",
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
                      className: "plm-btn plm-btn-danger",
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
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-ed-grid", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-ed-anchor-num", children: "02 / CREATE" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-ed-anchor-title", children: "\u65B0\u5EFA\u8BB0\u5FC6 AI" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-ed-anchor-desc", children: "\u4ECE\u96F6\u521B\u5EFA\u4E00\u4E2A\u72EC\u7ACB\u4EBA\u683C\u4E0E\u4E13\u5C5E\u8BB0\u5FC6\u5E93\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", gap: 8 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { className: "plm-input", placeholder: "\u7ED9 TA \u8D77\u4E2A\u540D\u5B57\uFF08\u5982\uFF1A\u6893\u6E05\u3001\u5DE5\u4F5C\u642D\u6863\uFF09", value: newBodyName, onChange: (e) => setNewBodyName(e.target.value) }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { className: "plm-input", placeholder: "\u4E00\u53E5\u8BDD\u4ECB\u7ECD\uFF08\u53EF\u9009\uFF09", value: newBodyTagline, onChange: (e) => setNewBodyTagline(e.target.value) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "textarea",
                {
                  className: "plm-textarea",
                  rows: 3,
                  placeholder: "\u6027\u683C\u4E0E\u6C9F\u901A\u98CE\u683C\u8BF4\u660E\uFF08\u53EF\u9009\uFF09",
                  value: newBodyPersona,
                  onChange: (e) => setNewBodyPersona(e.target.value)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { display: "flex", justifyContent: "flex-end" }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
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
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "plm-ed-grid", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-ed-anchor-num", children: "03 / MOUNT" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-ed-anchor-title", children: "\u5BFC\u5165\u672C\u5730\u8BB0\u5FC6\u5E93" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "plm-ed-anchor-desc", children: "\u76F4\u63A5\u63A5\u5165\u672C\u5730\u5DF2\u6709\u7684\u8BB0\u5FC6\u6587\u4EF6\u5939\uFF0C\u4FDD\u7559\u539F\u6709\u5168\u90E8\u5386\u53F2\u8BB0\u5F55\u3002" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", gap: 8 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { className: "plm-input", placeholder: "\u672C\u5730\u8DEF\u5F84\uFF0C\u5982 ~/Desktop/my-memory", value: mountPath, onChange: (e) => setMountPath(e.target.value) }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { className: "plm-input", style: { width: 170, flexShrink: 0 }, placeholder: "\u81EA\u5B9A\u4E49\u540D\u5B57\uFF08\u53EF\u9009\uFF09", value: mountName, onChange: (e) => setMountName(e.target.value) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { style: { display: "flex", justifyContent: "flex-end" }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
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
                  children: busy ? "\u5BFC\u5165\u4E2D\u2026" : "\u5BFC\u5165\u76EE\u5F55"
                }
              ) })
            ] })
          ] })
        ] })
      ] })
    ] }) })
  ] });
}

// plugin/client/SessionMemoryControls.jsx
var import_react3 = __toESM(require("react"), 1);
var import_react_dom2 = require("react-dom");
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
  return (0, import_react_dom2.createPortal)(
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
var styles_default = '/* Palimpsest \xB7 \u745E\u58EB\u7F16\u8F91\u90E8\u7F51\u683C\u6392\u7248 + DeepSeek Harness \u539F\u751F\u4E2D\u6027\u4EE4\u724C\uFF08\u540C\u65F6\u8986\u76D6 Portal \u5F39\u7A97\uFF0C\u96F6 AI \u7D2B\uFF09 */\n\n.plm-root,\n.plm-modal-backdrop,\n.plm-dsh-popover {\n  --plm-bg: var(--dsw-alias-bg-base, #ffffff);\n  --plm-subtle: var(--dsw-alias-bg-subtle, #f7f8fa);\n  --plm-elevated: var(--dsw-alias-bg-elevated, #ffffff);\n  --plm-hover: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.042));\n  --plm-border: var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.09));\n  --plm-border-strong: var(--dsw-alias-border-l3, rgba(15, 23, 42, 0.16));\n  --plm-fg: var(--dsw-alias-label-primary, #141518);\n  --plm-fg-2: var(--dsw-alias-label-secondary, #555b69);\n  --plm-fg-3: var(--dsw-alias-label-tertiary, #8b91a0);\n  --plm-primary: var(--dsw-alias-state-business-primary, #2563eb);\n  --plm-primary-soft: rgba(37, 99, 235, 0.09);\n  --plm-canvas: var(--dsw-alias-bg-subtle, #fafbfc);\n  --plm-dot: rgba(128, 134, 150, 0.22);\n  --plm-success: #16a34a;\n  --plm-success-soft: rgba(22, 163, 74, 0.11);\n  --plm-warning: #d97706;\n  --plm-warning-soft: rgba(217, 119, 6, 0.11);\n  --plm-danger: #dc2626;\n  --plm-danger-soft: rgba(220, 38, 38, 0.1);\n\n  --plm-heat-0: rgba(128, 134, 150, 0.12);\n  --plm-heat-1: rgba(59, 130, 246, 0.28);\n  --plm-heat-2: rgba(59, 130, 246, 0.5);\n  --plm-heat-3: rgba(37, 99, 235, 0.74);\n  --plm-heat-4: rgba(29, 78, 216, 0.96);\n\n  --plm-diff-add-bg: rgba(34, 197, 94, 0.13);\n  --plm-diff-add-fg: #15803d;\n  --plm-diff-del-bg: rgba(239, 68, 68, 0.12);\n  --plm-diff-del-fg: #b91c1c;\n\n  --plm-mono: "SF Mono", ui-monospace, Menlo, Monaco, Consolas, monospace;\n  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Helvetica Neue", sans-serif;\n  color: var(--plm-fg);\n  font-size: 13.5px;\n  line-height: 1.62;\n  -webkit-font-smoothing: antialiased;\n}\n\n.plm-root {\n  height: 100%;\n  width: 100%;\n  display: flex;\n  flex-direction: column;\n  background: var(--plm-bg);\n  padding-top: var(--dsh-frame-top-clearance, 0px);\n  box-sizing: border-box;\n  overflow: hidden;\n}\n\nbody[data-ds-dark-theme] .plm-root,\nbody[data-ds-dark-theme] .plm-modal-backdrop,\nbody[data-ds-dark-theme] .plm-dsh-popover,\n:root[data-theme="dark"] .plm-root,\n:root[data-theme="dark"] .plm-modal-backdrop,\n:root[data-theme="dark"] .plm-dsh-popover {\n  --plm-bg: var(--dsw-alias-bg-base, #141518);\n  --plm-subtle: var(--dsw-alias-bg-subtle, #1b1c20);\n  --plm-elevated: var(--dsw-alias-bg-elevated, #202227);\n  --plm-hover: var(--dsw-alias-interactive-bg-hover, rgba(255, 255, 255, 0.06));\n  --plm-border: var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.09));\n  --plm-border-strong: var(--dsw-alias-border-l3, rgba(255, 255, 255, 0.16));\n  --plm-fg: var(--dsw-alias-label-primary, #eceef2);\n  --plm-fg-2: var(--dsw-alias-label-secondary, #a0a6b4);\n  --plm-fg-3: var(--dsw-alias-label-tertiary, #6d7382);\n  --plm-primary: var(--dsw-alias-state-business-primary, #60a5fa);\n  --plm-primary-soft: rgba(96, 165, 250, 0.14);\n  --plm-canvas: #121316;\n  --plm-dot: rgba(255, 255, 255, 0.1);\n  --plm-diff-add-fg: #86efac;\n  --plm-diff-del-fg: #fca5a5;\n}\n\n.plm-root *,\n.plm-modal-backdrop *,\n.plm-dsh-popover * {\n  box-sizing: border-box;\n}\n\n.plm-header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 14px 22px 12px;\n  border-bottom: 1px solid var(--plm-border);\n  flex-shrink: 0;\n  flex-wrap: wrap;\n}\n\n.plm-title-row {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n}\n\n.plm-title {\n  font-size: 16px;\n  font-weight: 600;\n  letter-spacing: -0.015em;\n}\n\n.plm-meta-pill {\n  font-size: 12px;\n  color: var(--plm-fg-2);\n  padding: 2px 9px;\n  border-radius: 99px;\n  background: var(--plm-subtle);\n  border: 1px solid var(--plm-border);\n  font-variant-numeric: tabular-nums;\n}\n\n.plm-actions {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n\n.plm-seg {\n  display: inline-flex;\n  background: var(--plm-subtle);\n  border: 1px solid var(--plm-border);\n  border-radius: 9px;\n  padding: 2px;\n  gap: 2px;\n}\n\n.plm-seg-btn {\n  border: none;\n  background: transparent;\n  color: var(--plm-fg-2);\n  padding: 5px 11px;\n  font-size: 12.5px;\n  font-weight: 500;\n  border-radius: 7px;\n  cursor: pointer;\n  transition: background 120ms ease, color 120ms ease;\n}\n\n.plm-seg-btn.active {\n  background: var(--plm-elevated);\n  color: var(--plm-fg);\n  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);\n}\n\n.plm-btn {\n  border: 1px solid var(--plm-border);\n  background: var(--plm-elevated);\n  color: var(--plm-fg);\n  border-radius: 8px;\n  padding: 6px 12px;\n  font-size: 12.5px;\n  font-weight: 500;\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  cursor: pointer;\n  transition: background 120ms ease, border-color 120ms ease;\n}\n\n.plm-btn:hover:not(:disabled) {\n  background: var(--plm-hover);\n  border-color: var(--plm-border-strong);\n}\n\n.plm-btn:disabled {\n  opacity: 0.45;\n  cursor: not-allowed;\n}\n\n.plm-btn-primary {\n  background: var(--plm-fg);\n  color: var(--plm-bg);\n  border-color: var(--plm-fg);\n}\n\n.plm-btn-primary:hover:not(:disabled) {\n  opacity: 0.88;\n  background: var(--plm-fg);\n}\n\n.plm-btn-danger {\n  background: var(--plm-danger-soft);\n  border-color: rgba(220, 38, 38, 0.3);\n  color: var(--plm-danger);\n}\n\n.plm-btn-ghost {\n  border-color: transparent;\n  background: transparent;\n  color: var(--plm-fg-2);\n}\n\n.plm-body {\n  flex: 1;\n  min-height: 0;\n  padding: 16px 22px 20px;\n  display: flex;\n  flex-direction: column;\n  gap: 14px;\n  overflow: hidden;\n}\n\n.plm-split {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  gap: 14px;\n  overflow: hidden;\n}\n\n.plm-col {\n  flex: 1 1 50%;\n  min-width: 0;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n}\n\n.plm-card {\n  background: var(--plm-elevated);\n  border: 1px solid var(--plm-border);\n  border-radius: 12px;\n  overflow: hidden;\n}\n\n.plm-input,\n.plm-textarea,\n.plm-select {\n  width: 100%;\n  background: var(--plm-bg);\n  color: var(--plm-fg);\n  border: 1px solid var(--plm-border-strong);\n  border-radius: 8px;\n  padding: 8px 11px;\n  font-family: inherit;\n  font-size: 13px;\n  outline: none;\n}\n\n.plm-input:focus,\n.plm-textarea:focus,\n.plm-select:focus {\n  border-color: var(--plm-primary);\n}\n\n.plm-textarea {\n  font-family: var(--plm-mono);\n  font-size: 12.5px;\n  line-height: 1.6;\n  resize: vertical;\n}\n\n/* \u8212\u9002 Markdown \u9605\u8BFB\u6392\u7248\uFF08Letta / Notion \u98CE\u683C\u4E2D\u6027\u5C42\u7EA7\uFF09 */\n.plm-md-preview {\n  flex: 1;\n  overflow-y: auto;\n  padding: 20px 26px 32px;\n  color: var(--plm-fg);\n  font-size: 14px;\n  line-height: 1.72;\n}\n.plm-md-preview h1 {\n  font-size: 20px;\n  font-weight: 650;\n  letter-spacing: -0.02em;\n  margin: 0 0 14px;\n  padding-bottom: 8px;\n  border-bottom: 1px solid var(--plm-border);\n}\n.plm-md-preview h2 {\n  font-size: 16px;\n  font-weight: 600;\n  margin: 20px 0 8px;\n}\n.plm-md-preview h3 {\n  font-size: 14.5px;\n  font-weight: 600;\n  margin: 16px 0 6px;\n  color: var(--plm-fg-2);\n}\n.plm-md-preview p {\n  margin: 0 0 10px;\n}\n.plm-md-preview ul,\n.plm-md-preview ol {\n  margin: 6px 0 12px;\n  padding-left: 20px;\n}\n.plm-md-preview li {\n  margin: 4px 0;\n}\n.plm-md-preview code {\n  font-family: var(--plm-mono);\n  font-size: 12.2px;\n  background: var(--plm-subtle);\n  border: 1px solid var(--plm-border);\n  padding: 1px 5px;\n  border-radius: 5px;\n}\n.plm-md-preview pre {\n  font-family: var(--plm-mono);\n  font-size: 12px;\n  line-height: 1.55;\n  background: var(--plm-subtle);\n  border: 1px solid var(--plm-border);\n  border-radius: 9px;\n  padding: 12px 14px;\n  overflow-x: auto;\n  margin: 10px 0 14px;\n}\n.plm-md-preview pre code {\n  background: none;\n  border: none;\n  padding: 0;\n}\n.plm-md-preview blockquote {\n  margin: 10px 0;\n  padding: 6px 14px;\n  border-left: 3px solid var(--plm-border-strong);\n  color: var(--plm-fg-2);\n  background: var(--plm-subtle);\n  border-radius: 0 6px 6px 0;\n}\n.plm-fm-box {\n  font-family: var(--plm-mono);\n  font-size: 11.5px;\n  color: var(--plm-fg-2);\n  background: var(--plm-subtle);\n  border: 1px solid var(--plm-border);\n  border-radius: 8px;\n  padding: 8px 12px;\n  margin-bottom: 16px;\n  white-space: pre-wrap;\n}\n\n/* \u70B9\u9635\u56FE\u8C31\u753B\u5E03 */\n.plm-graph-wrap {\n  position: relative;\n  flex: 1;\n  min-height: 0;\n  background-color: var(--plm-canvas);\n  background-image: radial-gradient(var(--plm-dot) 1.2px, transparent 1.2px);\n  background-size: 20px 20px;\n  border-radius: 12px;\n  border: 1px solid var(--plm-border);\n  overflow: hidden;\n  user-select: none;\n}\n\n.plm-graph-svg {\n  width: 100%;\n  height: 100%;\n  display: block;\n  cursor: grab;\n}\n\n.plm-graph-svg:active {\n  cursor: grabbing;\n}\n\n.plm-legend {\n  position: absolute;\n  left: 14px;\n  bottom: 14px;\n  background: color-mix(in srgb, var(--plm-elevated) 92%, transparent);\n  backdrop-filter: blur(8px);\n  border: 1px solid var(--plm-border);\n  border-radius: 10px;\n  padding: 9px 12px;\n  display: grid;\n  grid-template-columns: repeat(3, auto);\n  gap: 16px;\n  font-size: 11px;\n  color: var(--plm-fg-2);\n}\n\n.plm-zoom-stack {\n  position: absolute;\n  right: 14px;\n  bottom: 14px;\n  display: flex;\n  flex-direction: column;\n  border: 1px solid var(--plm-border);\n  border-radius: 8px;\n  overflow: hidden;\n  background: var(--plm-elevated);\n}\n\n.plm-zoom-btn {\n  width: 28px;\n  height: 28px;\n  border: none;\n  background: transparent;\n  color: var(--plm-fg);\n  cursor: pointer;\n  font-size: 14px;\n}\n\n.plm-zoom-btn + .plm-zoom-btn {\n  border-top: 1px solid var(--plm-border);\n}\n\n.plm-zoom-btn:hover {\n  background: var(--plm-hover);\n}\n\n.plm-tooltip {\n  position: absolute;\n  top: 12px;\n  left: 12px;\n  max-width: 300px;\n  background: var(--plm-elevated);\n  border: 1px solid var(--plm-border-strong);\n  border-radius: 10px;\n  padding: 9px 12px;\n  font-size: 12px;\n  pointer-events: none;\n  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.14);\n}\n\n/* \u70ED\u529B\u56FE + \u65F6\u95F4\u7EBF + \u884C\u53F7 Diff */\n.plm-heatmap-box {\n  padding: 14px 16px 12px;\n  border-bottom: 1px solid var(--plm-border);\n}\n\n.plm-heatmap-cell {\n  width: 11px;\n  height: 11px;\n  border-radius: 2.5px;\n  background: var(--plm-heat-0);\n}\n.plm-heatmap-cell.l1 { background: var(--plm-heat-1); }\n.plm-heatmap-cell.l2 { background: var(--plm-heat-2); }\n.plm-heatmap-cell.l3 { background: var(--plm-heat-3); }\n.plm-heatmap-cell.l4 { background: var(--plm-heat-4); }\n\n.plm-history-body {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  overflow: hidden;\n}\n\n.plm-commits {\n  width: 220px;\n  flex-shrink: 0;\n  border-right: 1px solid var(--plm-border);\n  overflow-y: auto;\n  padding: 8px;\n}\n\n.plm-commit-row {\n  width: 100%;\n  border: none;\n  background: transparent;\n  color: var(--plm-fg-2);\n  border-radius: 8px;\n  padding: 8px 8px 8px 22px;\n  text-align: left;\n  cursor: pointer;\n  position: relative;\n  display: block;\n}\n\n.plm-commit-row::before {\n  content: "";\n  position: absolute;\n  left: 10px;\n  top: 0;\n  bottom: 0;\n  width: 1px;\n  background: var(--plm-border);\n}\n\n.plm-commit-row::after {\n  content: "";\n  position: absolute;\n  left: 7px;\n  top: 13px;\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: var(--plm-border-strong);\n}\n\n.plm-commit-row.active {\n  background: var(--plm-subtle);\n  color: var(--plm-fg);\n}\n\n.plm-commit-row.active::after {\n  background: var(--plm-primary);\n}\n\n.plm-diff-pane {\n  flex: 1;\n  min-width: 0;\n  overflow-y: auto;\n  padding: 12px 14px;\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n.plm-diff-card {\n  border: 1px solid var(--plm-border);\n  border-radius: 9px;\n  overflow: hidden;\n  background: var(--plm-canvas);\n}\n\n.plm-diff-head {\n  padding: 7px 11px;\n  background: var(--plm-subtle);\n  border-bottom: 1px solid var(--plm-border);\n  font-family: var(--plm-mono);\n  font-size: 12px;\n  display: flex;\n  justify-content: space-between;\n}\n\n.plm-diff-line {\n  display: flex;\n  font-family: var(--plm-mono);\n  font-size: 11.8px;\n  line-height: 1.55;\n  white-space: pre-wrap;\n  word-break: break-all;\n  padding-right: 10px;\n}\n.plm-diff-line.add { background: var(--plm-diff-add-bg); color: var(--plm-diff-add-fg); }\n.plm-diff-line.del { background: var(--plm-diff-del-bg); color: var(--plm-diff-del-fg); }\n.plm-diff-line.hunk { background: var(--plm-subtle); color: var(--plm-fg-3); padding: 2px 10px; }\n\n.plm-ln {\n  width: 34px;\n  flex-shrink: 0;\n  text-align: right;\n  padding-right: 7px;\n  color: var(--plm-fg-3);\n  user-select: none;\n}\n\n.plm-tag {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  font-size: 11.5px;\n  padding: 2px 8px;\n  border-radius: 99px;\n  border: 1px solid var(--plm-border);\n  background: var(--plm-subtle);\n  color: var(--plm-fg-2);\n}\n.plm-tag-ok { background: var(--plm-success-soft); color: var(--plm-success); border-color: transparent; }\n.plm-tag-warn { background: var(--plm-warning-soft); color: var(--plm-warning); border-color: transparent; }\n.plm-tag-info { background: var(--plm-primary-soft); color: var(--plm-primary); border-color: transparent; }\n\n.plm-modal-backdrop {\n  position: fixed;\n  inset: 0;\n  background: rgba(0, 0, 0, 0.45);\n  backdrop-filter: blur(3px);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  z-index: 999;\n  padding: 20px;\n}\n\n.plm-modal {\n  width: 100%;\n  max-width: 820px;\n  max-height: 84vh;\n  background: var(--plm-elevated);\n  border: 1px solid var(--plm-border-strong);\n  border-radius: 14px;\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.28);\n}\n\n.plm-modal-head {\n  padding: 14px 18px;\n  border-bottom: 1px solid var(--plm-border);\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n}\n\n.plm-modal-body {\n  padding: 16px 18px;\n  overflow-y: auto;\n  flex: 1;\n}\n\n/* === DeepSeek Harness \u5BF9\u8BDD\u754C\u9762\u539F\u751F\u63D2\u69FD\uFF08Portal \u6D6E\u5C42 + \u4E2D\u6027\u6781\u7B80\u80F6\u56CA\uFF09 === */\n.plm-dsh-trigger {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 28px;\n  padding: 0 9px;\n  border-radius: 7px;\n  border: none;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  font-family: inherit;\n  font-size: 12.5px;\n  font-weight: 500;\n  cursor: pointer;\n  white-space: nowrap;\n  transition: background 120ms ease, color 120ms ease;\n}\n.plm-dsh-trigger:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));\n  color: var(--dsw-alias-label-primary, #17191f);\n}\n.plm-dsh-trigger.is-stateless {\n  color: var(--dsw-alias-label-tertiary, #8c92a2);\n}\n.plm-dsh-trigger-hero {\n  height: 26px;\n  font-size: 13px;\n}\n\n.plm-dsh-header-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 26px;\n  padding: 0 9px;\n  border-radius: 99px;\n  border: 1px solid var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.1));\n  background: var(--dsw-alias-bg-subtle, rgba(15, 23, 42, 0.03));\n  color: var(--dsw-alias-label-primary, #17191f);\n  font-family: inherit;\n  font-size: 12px;\n  font-weight: 500;\n  cursor: pointer;\n  white-space: nowrap;\n  transition: background 120ms ease, border-color 120ms ease;\n}\n.plm-dsh-header-pill:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.06));\n}\n.plm-dsh-pill-count {\n  font-size: 11px;\n  padding: 0 5px;\n  border-radius: 99px;\n  background: var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.09));\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  font-variant-numeric: tabular-nums;\n}\n\n.plm-dsh-dot {\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  flex-shrink: 0;\n  background: #2563eb;\n}\n.plm-dsh-dot.stateless {\n  background: transparent;\n  border: 1.5px solid var(--dsw-alias-label-tertiary, #8c92a2);\n}\n\n.plm-dsh-popover {\n  position: fixed;\n  z-index: 9999;\n  width: 276px;\n  background: var(--dsw-alias-bg-elevated, #ffffff);\n  color: var(--dsw-alias-label-primary, #17191f);\n  border: 1px solid var(--dsw-alias-border-l3, rgba(15, 23, 42, 0.14));\n  border-radius: 12px;\n  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.14);\n  padding: 8px;\n  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;\n  font-size: 12.5px;\n  line-height: 1.45;\n  box-sizing: border-box;\n}\nbody[data-ds-dark-theme] .plm-dsh-popover,\n:root[data-theme="dark"] .plm-dsh-popover {\n  background: var(--dsw-alias-bg-elevated, #212227);\n  color: var(--dsw-alias-label-primary, #eceef2);\n  border-color: var(--dsw-alias-border-l3, rgba(255, 255, 255, 0.14));\n  box-shadow: 0 16px 38px rgba(0, 0, 0, 0.48);\n}\n\n.plm-dsh-pop-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 4px 8px 6px;\n  font-weight: 600;\n  font-size: 12.5px;\n}\n.plm-dsh-pop-sub {\n  font-weight: 400;\n  font-size: 11px;\n  color: var(--dsw-alias-label-tertiary, #8c92a2);\n}\n.plm-dsh-pop-section {\n  font-size: 11px;\n  color: var(--dsw-alias-label-tertiary, #8c92a2);\n  padding: 4px 8px 3px;\n}\n.plm-dsh-pop-list {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  max-height: 220px;\n  overflow-y: auto;\n}\n.plm-dsh-pop-item {\n  width: 100%;\n  display: flex;\n  align-items: center;\n  gap: 9px;\n  padding: 7px 8px;\n  border-radius: 8px;\n  border: none;\n  background: transparent;\n  color: inherit;\n  text-align: left;\n  cursor: pointer;\n  font-family: inherit;\n  transition: background 110ms ease;\n}\n.plm-dsh-pop-item:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 134, 150, 0.1));\n}\n.plm-dsh-pop-item.active {\n  background: var(--dsw-alias-bg-subtle, rgba(128, 134, 150, 0.13));\n}\n.plm-dsh-pop-item-main {\n  flex: 1;\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n}\n.plm-dsh-pop-item-title {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  font-size: 12.8px;\n  font-weight: 500;\n}\n.plm-dsh-pop-item-desc {\n  font-size: 11px;\n  color: var(--dsw-alias-label-tertiary, #8c92a2);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.plm-dsh-mini-badge {\n  font-size: 10px;\n  padding: 0 5px;\n  border-radius: 4px;\n  background: var(--dsw-alias-border-l2, rgba(128, 134, 150, 0.15));\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  font-weight: 500;\n}\n.plm-dsh-check {\n  font-size: 12px;\n  font-weight: 600;\n  color: var(--dsw-alias-state-business-primary, #2563eb);\n}\n.plm-dsh-pop-divider {\n  height: 1px;\n  background: var(--dsw-alias-border-l2, rgba(128, 134, 150, 0.16));\n  margin: 6px 4px;\n}\n.plm-dsh-pop-toggle {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 5px 8px;\n  font-size: 12.2px;\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  cursor: pointer;\n}\n.plm-dsh-pop-footer-btn {\n  width: 100%;\n  border: none;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  text-align: left;\n  padding: 6px 8px;\n  border-radius: 7px;\n  font-size: 12px;\n  font-family: inherit;\n  cursor: pointer;\n}\n.plm-dsh-pop-footer-btn:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 134, 150, 0.1));\n  color: var(--dsw-alias-label-primary, #17191f);\n}\n\n.plm-dsh-recall-empty {\n  padding: 12px 8px;\n  font-size: 12px;\n  color: var(--dsw-alias-label-tertiary, #8c92a2);\n  line-height: 1.55;\n}\n.plm-dsh-recall-list {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  max-height: 260px;\n  overflow-y: auto;\n  padding: 2px;\n}\n.plm-dsh-recall-card {\n  padding: 7px 9px;\n  border-radius: 8px;\n  background: var(--dsw-alias-bg-subtle, rgba(128, 134, 150, 0.08));\n  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 134, 150, 0.14));\n}\n.plm-dsh-recall-path {\n  font-family: "SF Mono", ui-monospace, Menlo, monospace;\n  font-size: 11px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  margin-bottom: 3px;\n}\n.plm-dsh-recall-snippet {\n  font-size: 11.8px;\n  color: var(--dsw-alias-label-primary, #17191f);\n  display: -webkit-box;\n  -webkit-line-clamp: 3;\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n}\n\n/* \u6838\u5FC3\u5757\u5BB9\u91CF\u8FDB\u5EA6\u6761 */\n.plm-cap-bar {\n  height: 3px;\n  width: 100%;\n  border-radius: 99px;\n  background: var(--plm-border);\n  margin-top: 5px;\n  overflow: hidden;\n}\n.plm-cap-fill {\n  height: 100%;\n  border-radius: 99px;\n  background: var(--plm-fg-3);\n  transition: width 180ms ease;\n}\n.plm-cap-fill.warn {\n  background: var(--plm-warning);\n}\n.plm-cap-fill.over {\n  background: var(--plm-danger);\n}\n\n.plm-dsh-readonly {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 26px;\n  padding: 0 8px;\n  border-radius: 7px;\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  font-family: inherit;\n  font-size: 12.2px;\n  font-weight: 500;\n  white-space: nowrap;\n  user-select: none;\n  cursor: default;\n}\n.plm-dsh-readonly.is-stateless {\n  color: var(--dsw-alias-label-tertiary, #8c92a2);\n}\n.plm-dsh-pop-err {\n  margin: 4px 6px 6px;\n  padding: 6px 8px;\n  border-radius: 7px;\n  background: rgba(220, 38, 38, 0.1);\n  color: #dc2626;\n  font-size: 11.5px;\n}\n\n/* === \u4E09\u9636\u6BB5\u5BFC\u5165\u5411\u5BFC\u4E0E\u6839\u56E0\u8BCA\u7597\u5F39\u7A97\uFF08\u4E2D\u6027\u65E0\u7D2B\uFF0C\u539F\u751F\u98CE\u683C\uFF09 === */\n.plm-dsh-sidebar-action {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 26px;\n  height: 26px;\n  border-radius: 6px;\n  border: none;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary, #5a6070);\n  cursor: pointer;\n  transition: background 120ms ease, color 120ms ease;\n}\n.plm-dsh-sidebar-action:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.06));\n  color: var(--dsw-alias-label-primary, #17191f);\n}\n\n.plm-modal-wide {\n  width: min(860px, 94vw);\n  max-height: 86vh;\n}\n.plm-steps {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n}\n.plm-step-pill {\n  font-size: 11.5px;\n  padding: 2px 8px;\n  border-radius: 99px;\n  color: var(--plm-fg-3);\n  background: var(--plm-subtle);\n  border: 1px solid var(--plm-border);\n}\n.plm-step-pill.active {\n  color: var(--plm-bg);\n  background: var(--plm-fg);\n  border-color: var(--plm-fg);\n}\n.plm-step-pill.done {\n  color: var(--plm-success);\n  border-color: rgba(22, 163, 74, 0.35);\n}\n\n.plm-dropzone {\n  flex: 1;\n  min-height: 240px;\n  border: 1.5px dashed var(--plm-border-strong);\n  border-radius: 12px;\n  background: var(--plm-subtle);\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  text-align: center;\n  padding: 28px;\n  cursor: pointer;\n  transition: border-color 140ms ease, background 140ms ease;\n}\n.plm-dropzone:hover {\n  border-color: var(--plm-primary);\n  background: var(--plm-hover);\n}\n\n.plm-import-grid {\n  display: flex;\n  gap: 12px;\n  flex: 1;\n  min-height: 310px;\n  max-height: 440px;\n  overflow: hidden;\n}\n.plm-import-list {\n  flex: 1 1 52%;\n  overflow-y: auto;\n  border: 1px solid var(--plm-border);\n  border-radius: 10px;\n  padding: 6px;\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n}\n.plm-import-row {\n  display: flex;\n  align-items: flex-start;\n  gap: 9px;\n  padding: 8px 10px;\n  border-radius: 8px;\n  cursor: pointer;\n  transition: background 110ms ease;\n}\n.plm-import-row:hover {\n  background: var(--plm-hover);\n}\n.plm-import-row.active {\n  background: var(--plm-subtle);\n}\n.plm-import-preview {\n  flex: 1 1 48%;\n  overflow-y: auto;\n  border: 1px solid var(--plm-border);\n  border-radius: 10px;\n  padding: 12px;\n  background: var(--plm-canvas);\n}\n.plm-preview-msg {\n  padding: 8px 10px;\n  border-radius: 8px;\n  background: var(--plm-elevated);\n  border: 1px solid var(--plm-border);\n}\n.plm-preview-msg.system {\n  background: transparent;\n  border-style: dashed;\n  color: var(--plm-fg-3);\n  text-align: center;\n}\n\n.plm-progress-track {\n  width: 100%;\n  height: 6px;\n  border-radius: 99px;\n  background: var(--plm-border);\n  overflow: hidden;\n}\n.plm-progress-fill {\n  height: 100%;\n  border-radius: 99px;\n  background: var(--plm-fg);\n  transition: width 260ms ease;\n}\n\n/* === \u745E\u58EB\u7F16\u8F91\u90E8\u7F51\u683C\u6392\u7248\uFF08\u5DE6\u951A\u53F3\u6587\u3001\u7EC6\u7EBF\u79E9\u5E8F\u3001\u6E05\u6670\u4E09\u9636\u5B57\u91CD\u4E0E\u5BBD\u88D5\u7559\u767D\uFF09 === */\n.plm-body-strip {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 10px 24px;\n  border-bottom: 1px solid var(--plm-border);\n  background: var(--plm-bg);\n  flex-shrink: 0;\n  overflow-x: auto;\n}\n.plm-body-strip-label {\n  font-size: 11px;\n  letter-spacing: 0.06em;\n  color: var(--plm-fg-3);\n  margin-right: 4px;\n  white-space: nowrap;\n}\n.plm-body-tab {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  padding: 5px 11px;\n  border-radius: 7px;\n  border: 1px solid transparent;\n  background: transparent;\n  color: var(--plm-fg-2);\n  font-family: inherit;\n  font-size: 13px;\n  font-weight: 500;\n  cursor: pointer;\n  white-space: nowrap;\n  transition: background 120ms ease, color 120ms ease, border-color 120ms ease;\n}\n.plm-body-tab:hover {\n  background: var(--plm-hover);\n  color: var(--plm-fg);\n}\n.plm-body-tab.active {\n  background: var(--plm-subtle);\n  border-color: var(--plm-border-strong);\n  color: var(--plm-fg);\n  font-weight: 600;\n}\n.plm-body-tab-count {\n  font-size: 11px;\n  color: var(--plm-fg-3);\n  font-variant-numeric: tabular-nums;\n}\n\n.plm-ed-head {\n  padding: 18px 24px 14px;\n  border-bottom: 1px solid var(--plm-border);\n  display: flex;\n  align-items: flex-end;\n  justify-content: space-between;\n  gap: 16px;\n  flex-wrap: wrap;\n  flex-shrink: 0;\n}\n.plm-ed-kicker {\n  font-family: var(--plm-mono);\n  font-size: 11px;\n  letter-spacing: 0.06em;\n  color: var(--plm-fg-3);\n  margin-bottom: 3px;\n}\n.plm-ed-h1 {\n  font-size: 19px;\n  font-weight: 650;\n  letter-spacing: -0.025em;\n  line-height: 1.25;\n  color: var(--plm-fg);\n  margin: 0;\n}\n.plm-ed-lead {\n  font-size: 12.5px;\n  color: var(--plm-fg-2);\n  margin-top: 3px;\n}\n\n/* \u5DE6\u951A\u53F3\u6587\uFF08\u53C2\u8003 Step \u2014 001 \u4E0E\u7F16\u8F91\u90E8\u89C4\u6574\u6805\u683C\uFF09 */\n.plm-ed-grid {\n  display: grid;\n  grid-template-columns: 150px minmax(0, 1fr);\n  gap: 16px 24px;\n  padding: 18px 0;\n  border-top: 1px solid var(--plm-border);\n  align-items: start;\n}\n.plm-ed-grid:first-child {\n  border-top: none;\n  padding-top: 4px;\n}\n.plm-ed-anchor-num {\n  font-family: var(--plm-mono);\n  font-size: 11px;\n  color: var(--plm-fg-3);\n  letter-spacing: 0.06em;\n}\n.plm-ed-anchor-title {\n  font-size: 14px;\n  font-weight: 600;\n  color: var(--plm-fg);\n  margin-top: 2px;\n  letter-spacing: -0.01em;\n}\n.plm-ed-anchor-desc {\n  font-size: 12px;\n  color: var(--plm-fg-3);\n  margin-top: 4px;\n  line-height: 1.55;\n}\n\n/* \u7EC6\u7EBF\u5217\u8868\uFF08\u62D2\u7EDD\u76D2\u5B50\u5957\u76D2\u5B50\uFF09 */\n.plm-rule-list {\n  display: flex;\n  flex-direction: column;\n}\n.plm-rule-item {\n  padding: 14px 4px;\n  border-bottom: 1px solid var(--plm-border);\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n.plm-rule-item:last-child {\n  border-bottom: none;\n}\n\n/* \u4E8C\u6B21\u786E\u8BA4\u5220\u9664\u9762\u677F */\n.plm-danger-box {\n  border: 1px solid rgba(220, 38, 38, 0.35);\n  background: var(--plm-danger-soft);\n  border-radius: 10px;\n  padding: 16px 18px;\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n/* \u7A7A\u6001\u5F15\u5BFC */\n.plm-empty-hero {\n  flex: 1;\n  display: flex;\n  flex-direction: column;\n  align-items: flex-start;\n  justify-content: center;\n  max-width: 560px;\n  margin: 0 auto;\n  padding: 36px 28px;\n}\n.plm-empty-hero h2 {\n  font-size: 22px;\n  font-weight: 650;\n  letter-spacing: -0.025em;\n  margin: 8px 0 10px;\n}\n.plm-empty-hero p {\n  font-size: 13.5px;\n  color: var(--plm-fg-2);\n  line-height: 1.7;\n  margin: 0 0 22px;\n}\n\n@media (max-width: 680px) {\n  .plm-ed-grid {\n    grid-template-columns: 1fr;\n    gap: 10px;\n  }\n}\n';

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
