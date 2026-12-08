// plugin/host/index.mjs
import crypto8 from "node:crypto";

// core/memory/body-manager.mjs
import fs5 from "node:fs";
import os from "node:os";
import path5 from "node:path";
import crypto5 from "node:crypto";

// core/memory/fs-repo.mjs
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
var MAX_FILE_CHARS = 2e4;
function parseFrontmatter(raw = "") {
  const text = String(raw || "").replace(/\r\n/g, "\n");
  const match = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { hasFrontmatter: false, meta: {}, body: text };
  }
  const yamlBlock = match[1];
  const body = match[2];
  const meta = {};
  let currentKey = null;
  for (const line of yamlBlock.split("\n")) {
    const kv = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (kv) {
      currentKey = kv[1].trim();
      let val = kv[2].trim();
      if (val.startsWith('"') && val.endsWith('"') || val.startsWith("'") && val.endsWith("'")) {
        val = val.slice(1, -1);
      } else if (/^\d+$/.test(val)) {
        val = Number(val);
      } else if (val === "true") {
        val = true;
      } else if (val === "false") {
        val = false;
      }
      meta[currentKey] = val;
    } else if (currentKey && /^\s+-\s+(.*)$/.test(line)) {
      const item = line.replace(/^\s+-\s+/, "").trim().replace(/^['"]|['"]$/g, "");
      if (!Array.isArray(meta[currentKey])) meta[currentKey] = [];
      meta[currentKey].push(item);
    }
  }
  return { hasFrontmatter: true, meta, body };
}
function serializeFrontmatter(meta, body = "") {
  const entries = Object.entries(meta || {}).filter(([, v]) => v !== void 0 && v !== null && v !== "");
  if (!entries.length) return String(body || "");
  const lines = ["---"];
  for (const [key, value] of entries) {
    if (Array.isArray(value)) {
      lines.push(`${key}:`);
      for (const item of value) {
        lines.push(`  - ${JSON.stringify(String(item))}`);
      }
    } else if (typeof value === "number" || typeof value === "boolean") {
      lines.push(`${key}: ${value}`);
    } else {
      const str = String(value);
      const needsQuote = /[:#\[\]{},&*!|>'"%@`\n]/.test(str) || str.startsWith(" ") || str.endsWith(" ");
      lines.push(`${key}: ${needsQuote ? JSON.stringify(str) : str}`);
    }
  }
  lines.push("---", "");
  return lines.join("\n") + String(body || "").replace(/^\n+/, "");
}
function extractMarkdownLinks(content, fromRelPath) {
  const links = [];
  const regex = /\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  const fromDir = path.posix.dirname(fromRelPath);
  let match;
  while ((match = regex.exec(content)) !== null) {
    const rawTarget = match[2].split("#")[0].trim();
    if (!rawTarget || /^(https?:|mailto:|data:|file:)/i.test(rawTarget)) continue;
    const resolved = path.posix.normalize(
      rawTarget.startsWith("/") ? rawTarget.slice(1) : path.posix.join(fromDir === "." ? "" : fromDir, rawTarget)
    );
    if (!resolved || resolved.startsWith("..")) continue;
    links.push({
      label: match[1].trim() || resolved,
      raw: rawTarget,
      target: resolved
    });
  }
  return links;
}
function classifyMemoryFile(relPath) {
  const norm = relPath.replace(/\\/g, "/").replace(/^\/+/, "");
  const parts = norm.split("/");
  const base = parts[parts.length - 1];
  const stem = base.replace(/\.[^.]+$/, "");
  const isMarkdown = /\.md$/i.test(base);
  if (parts.length === 1) {
    const upper = stem.toUpperCase();
    const group = ["MEMORY", "HUMAN", "PERSONA", "STYLE"].includes(upper) ? upper : "CORE";
    return { tier: isMarkdown ? "core" : "asset", group, label: stem };
  }
  const topDir = parts[0].toLowerCase();
  if (topDir === "system") {
    const upper = stem.toUpperCase();
    const group = ["HUMAN", "PERSONA", "MEMORY"].includes(upper) ? upper : "SYSTEM";
    return { tier: "core", group, label: stem };
  }
  if (topDir === "skills") {
    return { tier: "skill", group: "SKILLS", label: stem };
  }
  return {
    tier: "external",
    group: topDir.toUpperCase(),
    label: stem
  };
}
function formatRelativeTime(isoOrDate) {
  const ts = typeof isoOrDate === "number" ? isoOrDate : Date.parse(isoOrDate);
  if (!Number.isFinite(ts)) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1e3));
  if (diffSec < 60) return "\u521A\u521A";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} \u5206\u949F\u524D`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} \u5C0F\u65F6\u524D`;
  if (diffSec < 86400 * 30) return `${Math.floor(diffSec / 86400)} \u5929\u524D`;
  if (diffSec < 86400 * 365) return `${Math.floor(diffSec / (86400 * 30))} \u4E2A\u6708\u524D`;
  return `${Math.floor(diffSec / (86400 * 365))} \u5E74\u524D`;
}
function estimateTokens(text = "") {
  const s = String(text || "");
  if (!s) return 0;
  let cjk = 0;
  for (let i = 0; i < s.length; i += 1) {
    if (s.charCodeAt(i) > 11904) cjk += 1;
  }
  const nonCjk = s.length - cjk;
  return Math.ceil(cjk * 0.85 + nonCjk / 3.8);
}
function parseUnifiedDiff(diffText = "") {
  const files = [];
  let current = null;
  let oldLine = 0;
  let newLine = 0;
  for (const rawLine of String(diffText || "").split("\n")) {
    if (rawLine.startsWith("diff --git ")) {
      if (current) files.push(current);
      const m = rawLine.match(/^diff --git a\/(.+?) b\/(.+)$/);
      current = {
        path: m ? m[2] : rawLine.slice(11),
        oldPath: m ? m[1] : "",
        status: "modified",
        additions: 0,
        deletions: 0,
        lines: []
      };
      continue;
    }
    if (!current) continue;
    if (rawLine.startsWith("new file mode")) {
      current.status = "added";
      continue;
    }
    if (rawLine.startsWith("deleted file mode")) {
      current.status = "deleted";
      continue;
    }
    if (rawLine.startsWith("--- ") || rawLine.startsWith("+++ ") || rawLine.startsWith("index ")) {
      continue;
    }
    const hunk = rawLine.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@(.*)$/);
    if (hunk) {
      oldLine = Number(hunk[1]);
      newLine = Number(hunk[2]);
      current.lines.push({ type: "hunk", text: rawLine, oldNum: null, newNum: null });
      continue;
    }
    if (rawLine.startsWith("+")) {
      current.additions += 1;
      current.lines.push({ type: "add", text: rawLine.slice(1), oldNum: null, newNum: newLine });
      newLine += 1;
    } else if (rawLine.startsWith("-")) {
      current.deletions += 1;
      current.lines.push({ type: "del", text: rawLine.slice(1), oldNum: oldLine, newNum: null });
      oldLine += 1;
    } else if (rawLine.startsWith(" ")) {
      current.lines.push({ type: "ctx", text: rawLine.slice(1), oldNum: oldLine, newNum: newLine });
      oldLine += 1;
      newLine += 1;
    }
  }
  if (current) files.push(current);
  return files;
}
var MemFsRepo = class {
  constructor({ memoryDir, worktreesDir, agentName = "\u9ED8\u8BA4\u8BB0\u5FC6\u52A9\u624B", authorEmail = "memory@palimpsest.local" }) {
    this.memoryDir = path.resolve(memoryDir);
    this.worktreesDir = worktreesDir ? path.resolve(worktreesDir) : path.join(path.dirname(this.memoryDir), "memory-worktrees");
    this.agentName = agentName;
    this.authorEmail = authorEmail;
    this._writeQueue = Promise.resolve();
  }
  /**
   * 按记忆体串行化所有写操作，防止并行工具调用、UI 保存与后台梦境冲突
   */
  withWriteLock(fn) {
    const run = this._writeQueue.then(async () => {
      this._clearStaleGitLock();
      return await fn();
    });
    this._writeQueue = run.catch(() => {
    });
    return run;
  }
  /**
   * 清理因异常进程中断遗留的过期 .git/index.lock（>30s 未变动视为死锁）
   */
  _clearStaleGitLock(dir = this.memoryDir) {
    try {
      const lockPath = path.join(dir, ".git", "index.lock");
      if (!fs.existsSync(lockPath)) return;
      const stat = fs.statSync(lockPath);
      if (Date.now() - stat.mtimeMs > 3e4) {
        fs.rmSync(lockPath, { force: true });
      }
    } catch {
    }
  }
  runGit(args, { cwd = this.memoryDir, allowFailure = false } = {}) {
    try {
      return execFileSync("git", args, {
        cwd,
        encoding: "utf8",
        maxBuffer: 16 * 1024 * 1024,
        stdio: ["ignore", "pipe", "pipe"]
      });
    } catch (err) {
      if (allowFailure) return "";
      const stderr = err.stderr ? String(err.stderr).trim() : err.message;
      throw new Error(`git ${args.join(" ")} failed: ${stderr}`);
    }
  }
  resolveSafePath(relPath, baseDir = this.memoryDir) {
    const clean = String(relPath || "").replace(/\\/g, "/").replace(/^\/+/, "");
    if (!clean || clean.includes("\0")) throw new Error("\u65E0\u6548\u7684\u8BB0\u5FC6\u6587\u4EF6\u8DEF\u5F84");
    const full = path.resolve(baseDir, clean);
    const root = path.resolve(baseDir);
    if (full !== root && !full.startsWith(root + path.sep)) {
      throw new Error(`\u8DEF\u5F84\u8D8A\u754C: ${relPath}`);
    }
    return { relPath: path.relative(root, full).replace(/\\/g, "/"), fullPath: full };
  }
  isGitRepo(dir = this.memoryDir) {
    return fs.existsSync(path.join(dir, ".git"));
  }
  ensureInitialized({ agentName } = {}) {
    if (agentName) this.agentName = agentName;
    fs.mkdirSync(this.memoryDir, { recursive: true });
    fs.mkdirSync(this.worktreesDir, { recursive: true });
    const existingEntries = fs.readdirSync(this.memoryDir).filter((n) => !n.startsWith("."));
    if (existingEntries.length === 0) {
      this._writeStarterSkeleton();
    }
    if (!this.isGitRepo()) {
      this.runGit(["init", "-b", "main"]);
      this.runGit(["config", "user.name", this.agentName]);
      this.runGit(["config", "user.email", this.authorEmail]);
      this.runGit(["add", "-A"]);
      this.runGit(["commit", "-m", `init: \u521D\u59CB\u5316 ${this.agentName} \u8BB0\u5FC6\u5E93`], { allowFailure: true });
    } else {
      const name2 = this.runGit(["config", "user.name"], { allowFailure: true }).trim();
      if (!name2) this.runGit(["config", "user.name", this.agentName]);
      const email = this.runGit(["config", "user.email"], { allowFailure: true }).trim();
      if (!email) this.runGit(["config", "user.email", this.authorEmail]);
    }
  }
  _writeStarterSkeleton() {
    const files = {
      "MEMORY.md": [
        `# ${this.agentName} \xB7 \u8BB0\u5FC6\u76EE\u5F55`,
        "",
        "\u8BB0\u5FC6\u6309\u4EE5\u4E0B\u7ED3\u6784\u5206\u7C7B\u4FDD\u5B58\uFF08\u6838\u5FC3\u8BB0\u5FC6\u6BCF\u8F6E\u81EA\u52A8\u8F7D\u5165\uFF0C\u5916\u90E8\u76EE\u5F55\u6309\u9700\u65B0\u5EFA\u5E76\u68C0\u7D22\uFF09\uFF1A",
        "",
        "## \u6838\u5FC3\u8BB0\u5FC6\uFF08\u6839\u76EE\u5F55\uFF09",
        "- [\u6027\u683C\u4E0E\u6C9F\u901A\u98CE\u683C](persona.md) \u2014 \u81EA\u8EAB\u79F0\u547C\u3001\u8868\u8FBE\u4E60\u60EF\u4E0E\u76F8\u5904\u65B9\u5F0F",
        "- [\u5173\u4E8E\u7528\u6237](human.md) \u2014 \u7528\u6237\u80CC\u666F\u3001\u504F\u597D\u3001\u957F\u671F\u76EE\u6807\u4E0E\u91CD\u8981\u7EA6\u5B9A",
        "",
        "## \u5916\u90E8\u8BB0\u5FC6\uFF08\u6309\u9700\u5206\u7C7B\u5B58\u653E\uFF09",
        "- `projects/` \u2014 \u957F\u671F\u9879\u76EE\u3001\u67B6\u6784\u51B3\u7B56\u4E0E\u9636\u6BB5\u8FDB\u5C55",
        "- `reference/` \u2014 \u4EBA\u7269\u5173\u7CFB\u3001\u504F\u597D\u7EC6\u5219\u4E0E\u77E5\u8BC6\u7B14\u8BB0",
        "- `archive/` \u2014 \u5386\u53F2\u5BF9\u8BDD\u603B\u7ED3\u4E0E\u9636\u6BB5\u5F52\u6863",
        ""
      ].join("\n"),
      "persona.md": serializeFrontmatter(
        {
          name: "persona",
          description: `${this.agentName} \u7684\u6027\u683C\u4E0E\u6C9F\u901A\u65B9\u5F0F`,
          limit: 6e3
        },
        `# ${this.agentName}

`
      ),
      "human.md": serializeFrontmatter(
        {
          name: "human",
          description: "\u5173\u4E8E\u7528\u6237\u7684\u57FA\u672C\u80CC\u666F\u3001\u504F\u597D\u4E0E\u7EA6\u5B9A",
          limit: 6e3
        },
        "# \u5173\u4E8E\u7528\u6237\n\n"
      )
    };
    for (const [rel, content] of Object.entries(files)) {
      const full = path.join(this.memoryDir, rel);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, content, "utf8");
    }
  }
  listFiles({ baseDir = this.memoryDir, includeAssets = true } = {}) {
    const results = [];
    const walk = (dir) => {
      if (!fs.existsSync(dir)) return;
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.name === ".git" || entry.name === ".DS_Store" || entry.name.startsWith(".palimpsest")) continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
          continue;
        }
        const rel = path.relative(baseDir, full).replace(/\\/g, "/");
        const isMd = /\.md$/i.test(entry.name);
        const isAsset = /\.(png|jpe?g|webp|gif|svg)$/i.test(entry.name);
        if (!isMd && !(includeAssets && isAsset)) continue;
        const stat = fs.statSync(full);
        const info = classifyMemoryFile(rel);
        if (!isMd) {
          results.push({
            path: rel,
            label: entry.name,
            group: "ASSETS",
            tier: "asset",
            isMarkdown: false,
            name: entry.name,
            description: "\u56FE\u7247/\u9644\u4EF6",
            limit: null,
            chars: stat.size,
            lines: 0,
            links: [],
            updatedAt: stat.mtime.toISOString(),
            contentHash: `${stat.size}:${stat.mtimeMs}`
          });
          continue;
        }
        const raw = fs.readFileSync(full, "utf8");
        const { hasFrontmatter, meta, body } = parseFrontmatter(raw);
        const links = extractMarkdownLinks(raw, rel);
        const hash = crypto.createHash("sha1").update(raw).digest("hex");
        const limitNum = typeof meta.limit === "number" && meta.limit > 0 ? meta.limit : null;
        results.push({
          path: rel,
          label: info.label,
          group: info.group,
          tier: info.tier,
          isMarkdown: true,
          hasFrontmatter,
          name: meta.name || info.label,
          description: typeof meta.description === "string" ? meta.description : "",
          limit: limitNum,
          limitUsageRatio: limitNum ? Number((body.length / limitNum).toFixed(3)) : null,
          overLimit: Boolean(limitNum && body.length > limitNum),
          meta,
          chars: raw.length,
          bodyChars: body.length,
          lines: raw.split("\n").length,
          links,
          updatedAt: stat.mtime.toISOString(),
          contentHash: hash
        });
      }
    };
    walk(baseDir);
    results.sort((a, b) => {
      const order = { core: 0, external: 1, skill: 2, asset: 3 };
      if (order[a.tier] !== order[b.tier]) return order[a.tier] - order[b.tier];
      return a.path.localeCompare(b.path);
    });
    return results;
  }
  readFile(relPath, { startLine, endLine, baseDir = this.memoryDir } = {}) {
    const { relPath: norm, fullPath } = this.resolveSafePath(relPath, baseDir);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`\u8BB0\u5FC6\u6587\u4EF6\u4E0D\u5B58\u5728: ${norm}`);
    }
    const raw = fs.readFileSync(fullPath, "utf8");
    const allLines = raw.split("\n");
    const { hasFrontmatter, meta, body } = parseFrontmatter(raw);
    const info = classifyMemoryFile(norm);
    const stat = fs.statSync(fullPath);
    let slice = raw;
    if (Number.isInteger(startLine) || Number.isInteger(endLine)) {
      const s = Math.max(1, startLine || 1);
      const e = Math.min(allLines.length, endLine || allLines.length);
      slice = allLines.slice(s - 1, e).map((line, idx) => `${s + idx}: ${line}`).join("\n");
    }
    return {
      path: norm,
      label: info.label,
      group: info.group,
      tier: info.tier,
      hasFrontmatter,
      meta,
      body,
      raw,
      slice,
      chars: raw.length,
      lines: allLines.length,
      links: extractMarkdownLinks(raw, norm),
      updatedAt: stat.mtime.toISOString()
    };
  }
  writeFile(relPath, content, { commitMessage, autoCommit = true, baseDir = this.memoryDir } = {}) {
    const { relPath: norm, fullPath } = this.resolveSafePath(relPath, baseDir);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, String(content ?? ""), "utf8");
    let commitHash = null;
    if (autoCommit && this.isGitRepo(baseDir)) {
      this.runGit(["add", norm], { cwd: baseDir });
      const status = this.runGit(["status", "--porcelain", "--", norm], { cwd: baseDir, allowFailure: true }).trim();
      if (status) {
        const msg = commitMessage || `memory: update ${norm}`;
        this.runGit(["commit", "-m", msg], { cwd: baseDir });
        commitHash = this.runGit(["rev-parse", "--short", "HEAD"], { cwd: baseDir, allowFailure: true }).trim();
      }
    }
    return { path: norm, commitHash, file: this.readFile(norm, { baseDir }) };
  }
  editFile(relPath, { oldString, newString, replaceAll = false, commitMessage, autoCommit = true, baseDir = this.memoryDir }) {
    const { relPath: norm, fullPath } = this.resolveSafePath(relPath, baseDir);
    if (!fs.existsSync(fullPath)) throw new Error(`\u8BB0\u5FC6\u6587\u4EF6\u4E0D\u5B58\u5728: ${norm}`);
    const raw = fs.readFileSync(fullPath, "utf8");
    if (!oldString) throw new Error("oldString \u4E0D\u80FD\u4E3A\u7A7A");
    if (!raw.includes(oldString)) {
      throw new Error(`\u5728 ${norm} \u4E2D\u672A\u627E\u5230\u5339\u914D\u7684\u76EE\u6807\u7247\u6BB5`);
    }
    const updated = replaceAll ? raw.split(oldString).join(newString) : raw.replace(oldString, newString);
    return this.writeFile(norm, updated, {
      commitMessage: commitMessage || `memory: edit ${norm}`,
      autoCommit,
      baseDir
    });
  }
  deleteFile(relPath, { commitMessage, autoCommit = true, baseDir = this.memoryDir } = {}) {
    const { relPath: norm, fullPath } = this.resolveSafePath(relPath, baseDir);
    if (!fs.existsSync(fullPath)) throw new Error(`\u8BB0\u5FC6\u6587\u4EF6\u4E0D\u5B58\u5728: ${norm}`);
    fs.unlinkSync(fullPath);
    let commitHash = null;
    if (autoCommit && this.isGitRepo(baseDir)) {
      this.runGit(["add", "-A", norm], { cwd: baseDir });
      const status = this.runGit(["status", "--porcelain"], { cwd: baseDir, allowFailure: true }).trim();
      if (status) {
        this.runGit(["commit", "-m", commitMessage || `memory: delete ${norm}`], { cwd: baseDir });
        commitHash = this.runGit(["rev-parse", "--short", "HEAD"], { cwd: baseDir, allowFailure: true }).trim();
      }
    }
    return { path: norm, deleted: true, commitHash };
  }
  getGraphData({ baseDir = this.memoryDir } = {}) {
    const files = this.listFiles({ baseDir, includeAssets: true });
    const fileSet = new Set(files.map((f) => f.path));
    const nodes = files.map((f) => ({
      id: f.path,
      path: f.path,
      label: f.label,
      group: f.group,
      tier: f.tier,
      chars: f.chars,
      description: f.description,
      isMarkdown: f.isMarkdown,
      inDegree: 0,
      outDegree: 0
    }));
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const edges = [];
    const seenEdge = /* @__PURE__ */ new Set();
    for (const f of files) {
      if (!f.isMarkdown) continue;
      for (const link of f.links) {
        if (!fileSet.has(link.target) || link.target === f.path) continue;
        const key = `${f.path}->${link.target}`;
        if (seenEdge.has(key)) continue;
        seenEdge.add(key);
        const isIndex = /(^|\/)MEMORY\.md$/i.test(f.path);
        edges.push({ source: f.path, target: link.target, kind: isIndex ? "index" : "link", label: link.label });
        nodeMap.get(f.path).outDegree += 1;
        nodeMap.get(link.target).inDegree += 1;
      }
    }
    for (const f of files) {
      if (!f.isMarkdown || /(^|\/)MEMORY\.md$/i.test(f.path)) continue;
      const dir = path.posix.dirname(f.path);
      if (dir && dir !== ".") {
        const idxPath = `${dir}/MEMORY.md`;
        const key = `${idxPath}->${f.path}`;
        if (fileSet.has(idxPath) && !seenEdge.has(key)) {
          seenEdge.add(key);
          edges.push({ source: idxPath, target: f.path, kind: "index", label: "" });
          nodeMap.get(idxPath).outDegree += 1;
          nodeMap.get(f.path).inDegree += 1;
        }
      }
    }
    return { nodes, edges };
  }
  getHistory({ limit = 80 } = {}) {
    if (!this.isGitRepo()) {
      return { commits: [], heatmap: this._buildHeatmap([]), totalLast6Months: 0 };
    }
    const format = "%H%x1f%h%x1f%an%x1f%aI%x1f%s%x1e";
    const raw = this.runGit(["log", `-n${limit}`, `--format=${format}`], { allowFailure: true });
    const commits = [];
    for (const rec of raw.split("")) {
      const trimmed = rec.trim();
      if (!trimmed) continue;
      const [hash, shortHash, author, date, message] = trimmed.split("");
      commits.push({
        hash,
        shortHash,
        author: author || this.agentName,
        date,
        relativeTime: formatRelativeTime(date),
        message: message || "(\u65E0\u63D0\u4EA4\u8BF4\u660E)"
      });
    }
    const since = new Date(Date.now() - 190 * 86400 * 1e3).toISOString().slice(0, 10);
    const dateLog = this.runGit(["log", `--since=${since}`, "--format=%aI"], { allowFailure: true });
    const dates = dateLog.split("\n").map((s) => s.trim()).filter(Boolean);
    const heatmap = this._buildHeatmap(dates);
    return {
      commits,
      heatmap,
      totalLast6Months: dates.length
    };
  }
  _buildHeatmap(isoDates) {
    const counts = /* @__PURE__ */ new Map();
    for (const iso of isoDates) {
      const day = iso.slice(0, 10);
      counts.set(day, (counts.get(day) || 0) + 1);
    }
    const today = /* @__PURE__ */ new Date();
    today.setHours(0, 0, 0, 0);
    const endDow = today.getDay();
    const totalWeeks = 26;
    const totalDays = totalWeeks * 7 - (6 - endDow);
    const start = new Date(today.getTime() - (totalDays - 1) * 86400 * 1e3);
    const cells = [];
    const maxCount = Math.max(1, ...counts.values());
    for (let i = 0; i < totalDays; i += 1) {
      const d = new Date(start.getTime() + i * 86400 * 1e3);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const count = counts.get(key) || 0;
      let level = 0;
      if (count > 0) {
        const ratio = count / maxCount;
        level = ratio > 0.75 ? 4 : ratio > 0.45 ? 3 : ratio > 0.2 ? 2 : 1;
      }
      cells.push({ date: key, count, level, dow: d.getDay(), month: d.getMonth() });
    }
    return { cells, maxCount, weeks: totalWeeks };
  }
  getCommitDiff(hash) {
    if (!this.isGitRepo()) throw new Error("\u8BB0\u5FC6\u4ED3\u5E93\u5C1A\u672A\u521D\u59CB\u5316 Git");
    if (!/^[0-9a-fA-F]{4,40}$/.test(String(hash || ""))) {
      throw new Error("\u65E0\u6548\u7684 Commit Hash");
    }
    const metaRaw = this.runGit(["show", "-s", "--format=%H%x1f%h%x1f%an%x1f%aI%x1f%s", hash]);
    const [fullHash, shortHash, author, date, message] = metaRaw.trim().split("");
    const diffRaw = this.runGit(["show", "--format=", "--unified=3", "--root", hash], { allowFailure: true });
    return {
      hash: fullHash,
      shortHash,
      author,
      date,
      relativeTime: formatRelativeTime(date),
      message,
      files: parseUnifiedDiff(diffRaw)
    };
  }
  /**
   * 读取指定 Commit 时刻的单个记忆文件完整内容（类似 Letta file-at-ref）
   */
  getFileAtCommit(relPath, hash) {
    if (!this.isGitRepo()) throw new Error("\u8BB0\u5FC6\u4ED3\u5E93\u5C1A\u672A\u521D\u59CB\u5316 Git");
    if (!/^[0-9a-fA-F]{4,40}$/.test(String(hash || ""))) {
      throw new Error("\u65E0\u6548\u7684 Commit Hash");
    }
    const { relPath: norm } = this.resolveSafePath(relPath);
    const content = this.runGit(["show", `${hash}:${norm}`]);
    const shortHash = String(hash).slice(0, 7);
    return { path: norm, hash, shortHash, content };
  }
  /**
   * 将单个记忆文件安全回滚到指定 Commit 的内容，并形成一条新的可追溯 Git 提交
   */
  rollbackFileToCommit(relPath, hash) {
    const snap = this.getFileAtCommit(relPath, hash);
    const res = this.writeFile(snap.path, snap.content, {
      commitMessage: `memory: \u56DE\u6EDA ${snap.path} \u81F3\u7248\u672C ${snap.shortHash}`
    });
    return { ...res, restoredFrom: snap.shortHash };
  }
  getStatus() {
    if (!this.isGitRepo()) {
      return { isGit: false, branch: "", dirtyFiles: [], commitCount: 0 };
    }
    const branch = this.runGit(["rev-parse", "--abbrev-ref", "HEAD"], { allowFailure: true }).trim() || "main";
    const porcelain = this.runGit(["status", "--porcelain"], { allowFailure: true });
    const dirtyFiles = porcelain.split("\n").filter((l) => l.trim()).map((l) => ({ code: l.slice(0, 2).trim(), path: l.slice(3).trim() }));
    const countRaw = this.runGit(["rev-list", "--count", "HEAD"], { allowFailure: true }).trim();
    return {
      isGit: true,
      branch,
      dirtyFiles,
      commitCount: Number(countRaw) || 0
    };
  }
  commitAll(message = "memory: \u624B\u52A8\u540C\u6B65\u63D0\u4EA4") {
    if (!this.isGitRepo()) this.ensureInitialized();
    this.runGit(["add", "-A"]);
    const status = this.runGit(["status", "--porcelain"], { allowFailure: true }).trim();
    if (!status) return { committed: false, message: "\u5DE5\u4F5C\u533A\u5E72\u51C0\uFF0C\u65E0\u9700\u63D0\u4EA4" };
    this.runGit(["commit", "-m", message]);
    const shortHash = this.runGit(["rev-parse", "--short", "HEAD"], { allowFailure: true }).trim();
    return { committed: true, shortHash, message };
  }
  lint({ baseDir = this.memoryDir } = {}) {
    const files = this.listFiles({ baseDir, includeAssets: true });
    const fileSet = new Set(files.map((f) => f.path));
    const issues = [];
    const dirsWithMd = /* @__PURE__ */ new Set();
    for (const f of files) {
      if (!f.isMarkdown) continue;
      const isIndex = /(^|\/)MEMORY\.md$/i.test(f.path);
      const dir = path.posix.dirname(f.path);
      if (dir && dir !== "." && !dir.startsWith("skills")) {
        dirsWithMd.add(dir);
      }
      if (isIndex && f.hasFrontmatter) {
        issues.push({
          id: `index-fm:${f.path}`,
          severity: "warning",
          code: "INDEX_HAS_FRONTMATTER",
          path: f.path,
          fixable: true,
          message: `\u76EE\u5F55\u7D22\u5F15 ${f.path} \u4E0D\u5E94\u5305\u542B YAML frontmatter\uFF08MemFS v2 \u7EA6\u5B9A\uFF09`
        });
      }
      if (!isIndex && !f.hasFrontmatter) {
        issues.push({
          id: `missing-fm:${f.path}`,
          severity: "warning",
          code: "MISSING_FRONTMATTER",
          path: f.path,
          fixable: true,
          message: `${f.path} \u7F3A\u5C11 YAML frontmatter\uFF08name / description\uFF09`
        });
      }
      if (f.chars > (f.limit || MAX_FILE_CHARS)) {
        issues.push({
          id: `oversize:${f.path}`,
          severity: "warning",
          code: "OVERSIZE_FILE",
          path: f.path,
          fixable: false,
          message: `${f.path} \u957F\u5EA6\u4E3A ${f.chars} \u5B57\u7B26\uFF0C\u8D85\u8FC7\u5EFA\u8BAE\u4E0A\u9650 ${f.limit || MAX_FILE_CHARS}\uFF0C\u5EFA\u8BAE\u62C6\u5206`
        });
      }
      for (const link of f.links) {
        if (!fileSet.has(link.target)) {
          issues.push({
            id: `broken-link:${f.path}->${link.target}`,
            severity: "error",
            code: "BROKEN_LINK",
            path: f.path,
            target: link.target,
            fixable: false,
            message: `${f.path} \u5B58\u5728\u6B7B\u94FE [${link.label}](${link.raw}) \u2192 \u672A\u627E\u5230 ${link.target}`
          });
        }
      }
    }
    for (const dir of dirsWithMd) {
      const idx = `${dir}/MEMORY.md`;
      if (!fileSet.has(idx)) {
        issues.push({
          id: `missing-index:${idx}`,
          severity: "warning",
          code: "MISSING_DIR_INDEX",
          path: idx,
          fixable: true,
          message: `\u5B50\u76EE\u5F55 ${dir}/ \u7F3A\u5C11\u7D22\u5F15\u6587\u4EF6 ${idx}`
        });
      }
    }
    const status = baseDir === this.memoryDir ? this.getStatus() : { dirtyFiles: [] };
    if (status.dirtyFiles.length > 0) {
      issues.push({
        id: "git-dirty",
        severity: "info",
        code: "GIT_DIRTY",
        path: "",
        fixable: true,
        message: `\u8BB0\u5FC6\u4ED3\u5E93\u6709 ${status.dirtyFiles.length} \u4E2A\u672A\u63D0\u4EA4\u53D8\u66F4`
      });
    }
    return {
      ok: issues.filter((i) => i.severity === "error").length === 0,
      totalFiles: files.length,
      issues,
      score: Math.max(0, 100 - issues.reduce((acc, i) => acc + (i.severity === "error" ? 15 : i.severity === "warning" ? 6 : 2), 0))
    };
  }
  autoFixLint() {
    const report = this.lint();
    const fixed = [];
    for (const issue of report.issues) {
      if (!issue.fixable) continue;
      if (issue.code === "MISSING_FRONTMATTER") {
        const f = this.readFile(issue.path);
        const firstHeading = f.body.match(/^#\s+(.+)$/m)?.[1]?.trim() || f.label;
        const next = serializeFrontmatter({ name: f.label, description: firstHeading }, f.body);
        this.writeFile(issue.path, next, { autoCommit: false });
        fixed.push(`\u5DF2\u4E3A ${issue.path} \u8865\u9F50 frontmatter`);
      } else if (issue.code === "INDEX_HAS_FRONTMATTER") {
        const f = this.readFile(issue.path);
        this.writeFile(issue.path, f.body, { autoCommit: false });
        fixed.push(`\u5DF2\u5265\u79BB\u7D22\u5F15\u6587\u4EF6 ${issue.path} \u7684 frontmatter`);
      } else if (issue.code === "MISSING_DIR_INDEX") {
        const dir = path.posix.dirname(issue.path);
        const siblings = this.listFiles().filter((x) => x.isMarkdown && path.posix.dirname(x.path) === dir);
        const lines = [`# ${dir}`, "", "\u81EA\u52A8\u751F\u6210\u7684\u76EE\u5F55\u7D22\u5F15\uFF1A", ""];
        for (const s of siblings) {
          const base = path.posix.basename(s.path);
          lines.push(`- [${s.name}](${base})${s.description ? ` \u2014 ${s.description}` : ""}`);
        }
        this.writeFile(issue.path, lines.join("\n") + "\n", { autoCommit: false });
        fixed.push(`\u5DF2\u751F\u6210\u76EE\u5F55\u7D22\u5F15 ${issue.path}`);
      }
    }
    if (fixed.length > 0 || report.issues.some((i) => i.code === "GIT_DIRTY")) {
      this.commitAll(`lint: \u81EA\u52A8\u4FEE\u590D ${fixed.length} \u9879\u8BB0\u5FC6\u89C4\u8303\u95EE\u9898`);
    }
    return { fixed, after: this.lint() };
  }
  /**
   * Prompt Cache 冻结前缀编译（借鉴 deepseek-harness system-prompt admission）
   * 仅包含跨轮次稳定的内容，绝不混入当前时间或单轮动态召回，确保前缀 KV Cache 命中率最大化
   */
  compileFrozenSystemPrefix({
    systemInstructions = "",
    skillsSummary = "",
    mcpSummary = "",
    agentName = this.agentName
  } = {}) {
    const files = this.listFiles({ includeAssets: false });
    const coreFiles = files.filter((f) => f.tier === "core");
    const externalFiles = files.filter((f) => f.tier === "external");
    const baseInstruction = systemInstructions.trim() || `\u4F60\u662F ${agentName}\uFF0C\u8FD0\u884C\u5728 Palimpsest \u672C\u5730\u8BB0\u5FC6\u6846\u67B6\u4E0A\u7684\u667A\u80FD\u4F53\u3002\u4F60\u62E5\u6709\u6301\u4E45\u5316\u3001Git \u7248\u672C\u5316\u7684 Markdown \u957F\u671F\u8BB0\u5FC6\u4E0E\u4E09\u8DEF\u6DF7\u5408\u68C0\u7D22\u5F15\u64CE\u3002\u56DE\u7B54\u95EE\u9898\u65F6\uFF0C\u8BF7\u4F18\u5148\u57FA\u4E8E\u771F\u5B9E\u8BB0\u5FC6\u4E0E\u5DE5\u5177\u7ED3\u679C\uFF0C\u4E25\u7981\u7F16\u9020\u4E0D\u5B58\u5728\u7684\u7ECF\u5386\u6216\u6587\u4EF6\u3002`;
    const coreBlocks = coreFiles.map((f) => {
      const content = fs.readFileSync(path.join(this.memoryDir, f.path), "utf8").trim();
      return `<memory_file path="${f.path}" chars="${f.chars}">
${content}
</memory_file>`;
    });
    const treeLines = externalFiles.map(
      (f) => `- ${f.path}${f.description ? `: ${f.description}` : ""} (${f.chars} chars)`
    );
    const stableSections = [
      `<system_instructions>
${baseInstruction}
</system_instructions>`,
      `<core_memory>
${coreBlocks.join("\n\n")}
</core_memory>`,
      `<memory_index_tree>
\u4EE5\u4E0B\u4E3A\u5916\u90E8\u6309\u9700\u8BB0\u5FC6\u76EE\u5F55\u6811\uFF08\u53EF\u7528 memory_search / memory_read \u6309\u9700\u6DF1\u5165\uFF09\uFF1A
${treeLines.join("\n") || "(\u7A7A)"}
</memory_index_tree>`
    ];
    if (skillsSummary) {
      stableSections.push(`<available_skills>
${skillsSummary}
</available_skills>`);
    }
    if (mcpSummary) {
      stableSections.push(`<mcp_tools>
${mcpSummary}
</mcp_tools>`);
    }
    const stablePrefix = stableSections.join("\n\n");
    const prefixHash = crypto.createHash("sha1").update(stablePrefix).digest("hex");
    const breakdown = {
      systemInstructionsTokens: estimateTokens(baseInstruction),
      coreMemoryTokens: estimateTokens(coreBlocks.join("\n\n")),
      indexTreeTokens: estimateTokens(treeLines.join("\n")),
      skillsTokens: estimateTokens(skillsSummary),
      totalSystemTokens: estimateTokens(stablePrefix),
      coreFilesCount: coreFiles.length,
      externalFilesCount: externalFiles.length
    };
    return { stablePrefix, prefixHash, breakdown };
  }
  /**
   * 构造当轮动态上下文 <system-reminder>（借鉴 deepseek-harness runtime-context.ts）
   * 附着于当前最新 user 消息尾部，绝不破坏 system 与历史对话的 KV Prefix Cache
   */
  buildTurnReminder({ activeRecall = [], temporalFacts = [], references = [], memoryDeltaNotice = "" } = {}) {
    const blocks = [];
    if (memoryDeltaNotice) {
      blocks.push(`<memory_delta>
${memoryDeltaNotice}
</memory_delta>`);
    }
    if (references.length > 0) {
      const refBlocks = references.map((ref) => `<referenced_file kind="${ref.kind}" path="${ref.path}">
${ref.content}
</referenced_file>`);
      blocks.push(`\u7528\u6237\u672C\u8F6E\u663E\u5F0F\u5F15\u7528\u7684\u4E0A\u4E0B\u6587\uFF1A
${refBlocks.join("\n\n")}`);
    }
    if (temporalFacts.length > 0) {
      const factLines = temporalFacts.map(
        (fact) => `- [${fact.subject} \xB7 ${fact.predicate}] ${fact.object} (\u6709\u6548\u81EA ${fact.valid_from || fact.recorded_at.slice(0, 10)}\uFF0C\u51FA\u5904: ${fact.source_path})`
      );
      blocks.push(`<active_temporal_facts>
\u5F53\u524D\u6709\u6548\u7ED3\u6784\u5316\u4E8B\u5B9E\uFF1A
${factLines.join("\n")}
</active_temporal_facts>`);
    }
    if (activeRecall.length > 0) {
      const recallBlocks = activeRecall.map(
        (r, i) => `[${i + 1}] ${r.path}${r.heading ? ` > ${r.heading}` : ""} (L${r.lineStart}-L${r.lineEnd}, score=${r.rrfScore.toFixed(4)})
${r.snippet}`
      );
      blocks.push(
        `<active_recall>
\u672C\u8F6E\u4E09\u8DEF\u6DF7\u5408\u68C0\u7D22\u5F15\u64CE\uFF08FTS5 + \u5411\u91CF + HippoRAG PPR\uFF09\u81EA\u52A8\u9884\u53D6\u7684\u76F8\u5173\u7247\u6BB5\uFF1A
${recallBlocks.join("\n\n")}
</active_recall>`
      );
    }
    blocks.push(`<runtime_context>\u5F53\u524D\u672C\u5730\u65F6\u95F4: ${(/* @__PURE__ */ new Date()).toLocaleString("zh-CN", { hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })}</runtime_context>`);
    return `<system-reminder>
${blocks.join("\n\n")}
</system-reminder>`;
  }
  /**
   * 兼容旧调用接口（用于上下文窗口估算）
   */
  compileSystemContext(opts = {}) {
    const { stablePrefix, prefixHash, breakdown } = this.compileFrozenSystemPrefix(opts);
    return { prompt: stablePrefix, stablePrefix, prefixHash, dynamicSuffix: "", breakdown };
  }
  // ===== Git Worktree 沙箱原语（供 L4 梦境引擎隔离修改） =====
  getMainBranch() {
    return this.runGit(["rev-parse", "--abbrev-ref", "HEAD"], { allowFailure: true }).trim() || "main";
  }
  createWorktree(dreamId) {
    this.ensureInitialized();
    const safeId = String(dreamId).replace(/[^A-Za-z0-9_-]/g, "");
    const branch = `dream/${safeId}`;
    const wtPath = path.join(this.worktreesDir, `dream-${safeId}`);
    fs.mkdirSync(this.worktreesDir, { recursive: true });
    if (fs.existsSync(wtPath)) {
      this.discardWorktree(safeId);
    }
    this.runGit(["worktree", "add", "-b", branch, wtPath, "HEAD"]);
    return { dreamId: safeId, branch, worktreePath: wtPath };
  }
  getWorktreeDiff(dreamId) {
    const safeId = String(dreamId).replace(/[^A-Za-z0-9_-]/g, "");
    const branch = `dream/${safeId}`;
    const mainBranch = this.getMainBranch();
    const wtPath = path.join(this.worktreesDir, `dream-${safeId}`);
    let diffRaw = "";
    if (fs.existsSync(wtPath)) {
      this.runGit(["add", "-A"], { cwd: wtPath, allowFailure: true });
      diffRaw = this.runGit(["diff", "--cached", "--unified=3", mainBranch], { cwd: wtPath, allowFailure: true });
      if (!diffRaw.trim()) {
        diffRaw = this.runGit(["diff", "--unified=3", `${mainBranch}...${branch}`], { allowFailure: true });
      }
    } else {
      diffRaw = this.runGit(["diff", "--unified=3", `${mainBranch}...${branch}`], { allowFailure: true });
    }
    return parseUnifiedDiff(diffRaw);
  }
  commitWorktree(dreamId, message) {
    const safeId = String(dreamId).replace(/[^A-Za-z0-9_-]/g, "");
    const wtPath = path.join(this.worktreesDir, `dream-${safeId}`);
    if (!fs.existsSync(wtPath)) return { committed: false };
    this.runGit(["add", "-A"], { cwd: wtPath });
    const status = this.runGit(["status", "--porcelain"], { cwd: wtPath, allowFailure: true }).trim();
    if (!status) return { committed: false };
    this.runGit(["commit", "-m", message || `dream(${safeId}): \u79BB\u7EBF\u8BB0\u5FC6\u6574\u7406`], { cwd: wtPath });
    const hash = this.runGit(["rev-parse", "--short", "HEAD"], { cwd: wtPath, allowFailure: true }).trim();
    return { committed: true, shortHash: hash };
  }
  mergeWorktree(dreamId, commitMessage) {
    const safeId = String(dreamId).replace(/[^A-Za-z0-9_-]/g, "");
    const branch = `dream/${safeId}`;
    const wtPath = path.join(this.worktreesDir, `dream-${safeId}`);
    if (fs.existsSync(wtPath)) {
      this.commitWorktree(safeId, commitMessage);
    }
    const dirty = this.runGit(["status", "--porcelain"], { allowFailure: true }).trim();
    if (dirty) {
      this.commitAll("memory: \u5408\u5E76\u68A6\u5883\u5206\u652F\u524D\u81EA\u52A8\u4FDD\u5B58\u5DE5\u4F5C\u533A");
    }
    this.runGit(["merge", "--no-ff", branch, "-m", commitMessage || `dream: \u5408\u5E76\u68A6\u5883\u6574\u7406 (${safeId})`]);
    this.discardWorktree(safeId);
    const shortHash = this.runGit(["rev-parse", "--short", "HEAD"], { allowFailure: true }).trim();
    return { merged: true, shortHash };
  }
  discardWorktree(dreamId) {
    const safeId = String(dreamId).replace(/[^A-Za-z0-9_-]/g, "");
    const branch = `dream/${safeId}`;
    const wtPath = path.join(this.worktreesDir, `dream-${safeId}`);
    if (fs.existsSync(wtPath)) {
      this.runGit(["worktree", "remove", "--force", wtPath], { allowFailure: true });
      fs.rmSync(wtPath, { recursive: true, force: true });
    }
    this.runGit(["worktree", "prune"], { allowFailure: true });
    this.runGit(["branch", "-D", branch], { allowFailure: true });
    return { discarded: true };
  }
};

// core/memory/hybrid-index.mjs
import { DatabaseSync } from "node:sqlite";
import crypto2 from "node:crypto";
import fs2 from "node:fs";
import path2 from "node:path";
var TARGET_CHUNK_CHARS = 650;
var MIN_CHUNK_CHARS = 180;
function chunkMarkdown(raw = "", relPath = "") {
  const { body } = parseFrontmatter(raw);
  const allLines = String(raw || "").replace(/\r\n/g, "\n").split("\n");
  let startIdx = 0;
  if (allLines[0] === "---") {
    for (let i = 1; i < allLines.length; i += 1) {
      if (allLines[i] === "---") {
        startIdx = i + 1;
        break;
      }
    }
  }
  const headingStack = [];
  const chunks = [];
  let bufLines = [];
  let bufStartLine = startIdx + 1;
  let bufHeading = "";
  const flush = (endLine) => {
    const text = bufLines.join("\n").trim();
    if (!text) {
      bufLines = [];
      return;
    }
    chunks.push({
      path: relPath,
      heading: bufHeading,
      lineStart: bufStartLine,
      lineEnd: Math.max(bufStartLine, endLine),
      content: text,
      contentHash: crypto2.createHash("sha1").update(`${relPath}:${bufHeading}:${text}`).digest("hex")
    });
    bufLines = [];
  };
  for (let i = startIdx; i < allLines.length; i += 1) {
    const lineNo = i + 1;
    const line = allLines[i];
    const hMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      if (bufLines.join("\n").trim().length >= MIN_CHUNK_CHARS) {
        flush(lineNo - 1);
      } else if (bufLines.length > 0 && bufHeading) {
        flush(lineNo - 1);
      }
      const level = hMatch[1].length;
      const title = hMatch[2].trim();
      while (headingStack.length && headingStack[headingStack.length - 1].level >= level) {
        headingStack.pop();
      }
      headingStack.push({ level, title });
      bufHeading = headingStack.map((h) => h.title).join(" > ");
      if (bufLines.length === 0) bufStartLine = lineNo;
      bufLines.push(line);
      continue;
    }
    if (bufLines.length === 0) {
      if (!line.trim()) continue;
      bufStartLine = lineNo;
      bufHeading = headingStack.map((h) => h.title).join(" > ");
    }
    bufLines.push(line);
    const currentLen = bufLines.join("\n").length;
    if (currentLen >= TARGET_CHUNK_CHARS && line.trim() === "") {
      flush(lineNo);
    } else if (currentLen >= TARGET_CHUNK_CHARS * 1.45) {
      flush(lineNo);
    }
  }
  flush(allLines.length);
  if (chunks.length === 0 && body.trim()) {
    chunks.push({
      path: relPath,
      heading: "",
      lineStart: startIdx + 1,
      lineEnd: allLines.length,
      content: body.trim(),
      contentHash: crypto2.createHash("sha1").update(`${relPath}:${body.trim()}`).digest("hex")
    });
  }
  return chunks;
}
function tokenizeSparse(text = "") {
  const s = String(text || "").toLowerCase();
  const tf = /* @__PURE__ */ new Map();
  const add = (tok) => tf.set(tok, (tf.get(tok) || 0) + 1);
  for (const m of s.matchAll(/[a-z0-9_]{2,}/g)) {
    add(m[0]);
  }
  const cjkRuns = s.match(/[\u4e00-\u9fff]+/g) || [];
  for (const run of cjkRuns) {
    if (run.length === 1) {
      add(run);
    } else {
      for (let i = 0; i < run.length - 1; i += 1) {
        add(run.slice(i, i + 2));
      }
    }
  }
  return tf;
}
function bufferToFloat32(buf) {
  if (!buf) return null;
  const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  if (u8.byteLength === 0 || u8.byteLength % 4 !== 0) return null;
  return new Float32Array(u8.buffer, u8.byteOffset, u8.byteLength / 4);
}
function float32ToBuffer(vec) {
  const f32 = vec instanceof Float32Array ? vec : new Float32Array(vec);
  return Buffer.from(f32.buffer, f32.byteOffset, f32.byteLength);
}
function cosineDense(a, b) {
  if (!a || !b || a.length !== b.length) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}
function sanitizeFtsTrigramQuery(query) {
  const segments = [];
  for (const m of String(query || "").matchAll(/[\u4e00-\u9fff]{3,}|[A-Za-z0-9_]{3,}/g)) {
    const clean = m[0].replace(/"/g, "");
    if (clean.length >= 3) segments.push(`"${clean}"`);
  }
  return segments.slice(0, 8).join(" OR ");
}
function extractShortTerms(query) {
  const terms = /* @__PURE__ */ new Set();
  for (const m of String(query || "").matchAll(/[\u4e00-\u9fff]{2,}|[A-Za-z0-9_]{2,}/g)) {
    terms.add(m[0]);
  }
  return [...terms].slice(0, 10);
}
var HybridMemoryIndex = class {
  constructor(dbPath) {
    this.dbPath = path2.resolve(dbPath);
    fs2.mkdirSync(path2.dirname(this.dbPath), { recursive: true });
    this._openWithRecovery();
  }
  _openWithRecovery() {
    try {
      this.db = new DatabaseSync(this.dbPath);
      this.db.exec("PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 5000;");
      const check = this.db.prepare("PRAGMA quick_check").get();
      if (check && Object.values(check)[0] !== "ok") {
        throw new Error("SQLite quick_check failed");
      }
      this._initSchema();
    } catch {
      try {
        this.db?.close();
      } catch {
      }
      const backupSuffix = `.corrupt.${Date.now()}.bak`;
      for (const ext of ["", "-wal", "-shm"]) {
        const p = this.dbPath + ext;
        if (fs2.existsSync(p)) {
          try {
            fs2.renameSync(p, p + backupSuffix);
          } catch {
            fs2.rmSync(p, { force: true });
          }
        }
      }
      this.db = new DatabaseSync(this.dbPath);
      this.db.exec("PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 5000;");
      this._initSchema();
    }
  }
  _initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS memory_files (
        path TEXT PRIMARY KEY,
        content_hash TEXT NOT NULL,
        tier TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS memory_chunks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        path TEXT NOT NULL,
        heading TEXT DEFAULT '',
        line_start INTEGER NOT NULL,
        line_end INTEGER NOT NULL,
        content TEXT NOT NULL,
        content_hash TEXT NOT NULL,
        embedding BLOB,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_chunks_path ON memory_chunks(path);

      CREATE VIRTUAL TABLE IF NOT EXISTS memory_chunks_fts USING fts5(
        path,
        heading,
        content,
        content='memory_chunks',
        content_rowid='id',
        tokenize='trigram'
      );

      CREATE TRIGGER IF NOT EXISTS chunks_ai AFTER INSERT ON memory_chunks BEGIN
        INSERT INTO memory_chunks_fts(rowid, path, heading, content)
        VALUES (new.id, new.path, new.heading, new.content);
      END;

      CREATE TRIGGER IF NOT EXISTS chunks_ad AFTER DELETE ON memory_chunks BEGIN
        INSERT INTO memory_chunks_fts(memory_chunks_fts, rowid, path, heading, content)
        VALUES ('delete', old.id, old.path, old.heading, old.content);
      END;

      CREATE TRIGGER IF NOT EXISTS chunks_au AFTER UPDATE ON memory_chunks BEGIN
        INSERT INTO memory_chunks_fts(memory_chunks_fts, rowid, path, heading, content)
        VALUES ('delete', old.id, old.path, old.heading, old.content);
        INSERT INTO memory_chunks_fts(rowid, path, heading, content)
        VALUES (new.id, new.path, new.heading, new.content);
      END;

      CREATE TABLE IF NOT EXISTS memory_edges (
        source TEXT NOT NULL,
        target TEXT NOT NULL,
        kind TEXT NOT NULL,
        weight REAL NOT NULL DEFAULT 1.0,
        PRIMARY KEY (source, target, kind)
      );
    `);
  }
  close() {
    try {
      this.db.close();
    } catch {
    }
  }
  /**
   * 增量同步 MemFS 仓库到 SQLite（支持可选外部 Embedding 模型）
   */
  async syncFromRepo(repo, { embedder = null, forceRebuild = false } = {}) {
    const t0 = Date.now();
    const files = repo.listFiles({ includeAssets: false });
    const existingRows = this.db.prepare("SELECT path, content_hash FROM memory_files").all();
    const existingMap = new Map(existingRows.map((r) => [r.path, r.content_hash]));
    const currentSet = new Set(files.map((f) => f.path));
    if (forceRebuild) {
      this.db.exec("DELETE FROM memory_chunks; DELETE FROM memory_files; DELETE FROM memory_edges;");
      existingMap.clear();
    }
    let removed = 0;
    let updated = 0;
    let skipped = 0;
    const delFile = this.db.prepare("DELETE FROM memory_files WHERE path = ?");
    const delChunks = this.db.prepare("DELETE FROM memory_chunks WHERE path = ?");
    for (const oldPath of existingMap.keys()) {
      if (!currentSet.has(oldPath)) {
        delChunks.run(oldPath);
        delFile.run(oldPath);
        removed += 1;
      }
    }
    const upsertFile = this.db.prepare(
      `INSERT INTO memory_files (path, content_hash, tier, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(path) DO UPDATE SET content_hash=excluded.content_hash, tier=excluded.tier, updated_at=excluded.updated_at`
    );
    const insChunk = this.db.prepare(
      `INSERT INTO memory_chunks (path, heading, line_start, line_end, content, content_hash, embedding, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const f of files) {
      if (!forceRebuild && existingMap.get(f.path) === f.contentHash) {
        skipped += 1;
        continue;
      }
      const read = repo.readFile(f.path);
      const chunks = chunkMarkdown(read.raw, f.path);
      let vectors = null;
      if (embedder && chunks.length > 0) {
        try {
          vectors = await embedder(chunks.map((c) => `${c.path}
${c.heading}
${c.content}`));
        } catch {
          vectors = null;
        }
      }
      delChunks.run(f.path);
      for (let i = 0; i < chunks.length; i += 1) {
        const c = chunks[i];
        const blob = vectors && vectors[i] ? float32ToBuffer(vectors[i]) : null;
        insChunk.run(c.path, c.heading, c.lineStart, c.lineEnd, c.content, c.contentHash, blob, f.updatedAt);
      }
      upsertFile.run(f.path, f.contentHash, f.tier, f.updatedAt);
      updated += 1;
    }
    const graph = repo.getGraphData();
    this.db.exec("DELETE FROM memory_edges;");
    const insEdge = this.db.prepare(
      "INSERT OR REPLACE INTO memory_edges (source, target, kind, weight) VALUES (?, ?, ?, ?)"
    );
    for (const e of graph.edges) {
      const w = e.kind === "link" ? 1 : 0.45;
      insEdge.run(e.source, e.target, e.kind, w);
    }
    const chunkCount = this.db.prepare("SELECT COUNT(*) AS cnt FROM memory_chunks").get().cnt;
    const edgeCount = this.db.prepare("SELECT COUNT(*) AS cnt FROM memory_edges").get().cnt;
    return {
      filesTotal: files.length,
      updated,
      skipped,
      removed,
      chunkCount,
      edgeCount,
      elapsedMs: Date.now() - t0
    };
  }
  getStats() {
    const files = this.db.prepare("SELECT COUNT(*) AS cnt FROM memory_files").get().cnt;
    const chunks = this.db.prepare("SELECT COUNT(*) AS cnt FROM memory_chunks").get().cnt;
    const denseChunks = this.db.prepare("SELECT COUNT(*) AS cnt FROM memory_chunks WHERE embedding IS NOT NULL").get().cnt;
    const edges = this.db.prepare("SELECT COUNT(*) AS cnt FROM memory_edges").get().cnt;
    return { files, chunks, denseChunks, edges };
  }
  /**
   * 执行三路混合检索 + HippoRAG 2 个性化 PageRank + RRF 融合
   */
  async search(query, { topK = 6, tokenBudget = 1800, embedder = null, weights = {} } = {}) {
    const t0 = Date.now();
    const q = String(query || "").trim();
    if (!q) {
      return { query: q, results: [], debug: { elapsedMs: 0, vectorMode: "none", seeds: [], pprTop: [] } };
    }
    const wFts = weights.fts ?? 1;
    const wVec = weights.vec ?? 1;
    const wPpr = weights.ppr ?? 0.85;
    const allChunks = this.db.prepare("SELECT id, path, heading, line_start, line_end, content, embedding, updated_at FROM memory_chunks").all();
    if (allChunks.length === 0) {
      return { query: q, results: [], debug: { elapsedMs: Date.now() - t0, vectorMode: "empty", seeds: [], pprTop: [] } };
    }
    const chunkMap = new Map(allChunks.map((c) => [c.id, c]));
    const ftsScores = /* @__PURE__ */ new Map();
    const ftsQuery = sanitizeFtsTrigramQuery(q);
    if (ftsQuery) {
      try {
        const rows = this.db.prepare(
          `SELECT rowid AS id, bm25(memory_chunks_fts, 1.0, 2.0, 1.0) AS rank_val
             FROM memory_chunks_fts
             WHERE memory_chunks_fts MATCH ?
             ORDER BY rank_val ASC
             LIMIT 30`
        ).all(ftsQuery);
        for (const r of rows) {
          const score = 1 / (1 + Math.max(0, 10 + Number(r.rank_val || 0)));
          ftsScores.set(r.id, Math.max(ftsScores.get(r.id) || 0, score + 0.5));
        }
      } catch {
      }
    }
    const shortTerms = extractShortTerms(q);
    if (shortTerms.length > 0) {
      for (const c of allChunks) {
        const hay = `${c.path} ${c.heading} ${c.content}`.toLowerCase();
        let hits = 0;
        for (const term of shortTerms) {
          if (hay.includes(term.toLowerCase())) hits += term.length >= 3 ? 1.5 : 1;
        }
        if (hits > 0) {
          const prev = ftsScores.get(c.id) || 0;
          ftsScores.set(c.id, prev + hits * 0.25);
        }
      }
    }
    const ftsRanked = [...ftsScores.entries()].sort((a, b) => b[1] - a[1]);
    const ftsRankMap = new Map(ftsRanked.map(([id], idx) => [id, idx + 1]));
    const vecScores = /* @__PURE__ */ new Map();
    let vectorMode = "builtin-bigram-tfidf";
    let queryVec = null;
    const hasDense = allChunks.some((c) => c.embedding && c.embedding.byteLength > 0);
    if (embedder && hasDense) {
      try {
        const vecs = await embedder([q]);
        if (vecs && vecs[0]) {
          queryVec = vecs[0];
          vectorMode = "dense-embedding";
        }
      } catch {
        queryVec = null;
      }
    }
    if (queryVec) {
      for (const c of allChunks) {
        const cv = bufferToFloat32(c.embedding);
        if (!cv) continue;
        const sim = cosineDense(queryVec, cv);
        if (sim > 0.05) vecScores.set(c.id, sim);
      }
    } else {
      const qTf = tokenizeSparse(q);
      const docTfs = allChunks.map((c) => ({
        id: c.id,
        tf: tokenizeSparse(`${c.path} ${c.heading} ${c.content}`)
      }));
      const df = /* @__PURE__ */ new Map();
      for (const d of docTfs) {
        for (const tok of d.tf.keys()) {
          df.set(tok, (df.get(tok) || 0) + 1);
        }
      }
      const N = allChunks.length + 1;
      const idf = (tok) => Math.log(N / ((df.get(tok) || 0) + 1)) + 1;
      let qNorm = 0;
      const qWeights = /* @__PURE__ */ new Map();
      for (const [tok, freq] of qTf.entries()) {
        const w = (1 + Math.log(freq)) * idf(tok);
        qWeights.set(tok, w);
        qNorm += w * w;
      }
      qNorm = Math.sqrt(qNorm);
      if (qNorm > 0) {
        for (const d of docTfs) {
          let dot = 0;
          let dNorm = 0;
          for (const [tok, freq] of d.tf.entries()) {
            const w = (1 + Math.log(freq)) * idf(tok);
            dNorm += w * w;
            const qw = qWeights.get(tok);
            if (qw) dot += w * qw;
          }
          if (dot > 0 && dNorm > 0) {
            const sim = dot / (qNorm * Math.sqrt(dNorm));
            if (sim > 0.02) vecScores.set(d.id, sim);
          }
        }
      }
    }
    const vecRanked = [...vecScores.entries()].sort((a, b) => b[1] - a[1]);
    const vecRankMap = new Map(vecRanked.map(([id], idx) => [id, idx + 1]));
    const seedFileScores = /* @__PURE__ */ new Map();
    for (const [id, score] of ftsRanked.slice(0, 10)) {
      const p = chunkMap.get(id).path;
      seedFileScores.set(p, (seedFileScores.get(p) || 0) + score);
    }
    for (const [id, score] of vecRanked.slice(0, 10)) {
      const p = chunkMap.get(id).path;
      seedFileScores.set(p, (seedFileScores.get(p) || 0) + score);
    }
    const { pprScores, pprPaths } = this._runPersonalizedPageRank(seedFileScores);
    const pprRankedFiles = [...pprScores.entries()].sort((a, b) => b[1] - a[1]);
    const pprFileRankMap = new Map(pprRankedFiles.map(([p], idx) => [p, idx + 1]));
    const candidateIds = /* @__PURE__ */ new Set([
      ...ftsRanked.slice(0, 20).map(([id]) => id),
      ...vecRanked.slice(0, 20).map(([id]) => id)
    ]);
    const chunksByPath = /* @__PURE__ */ new Map();
    for (const c of allChunks) {
      if (!chunksByPath.has(c.path)) chunksByPath.set(c.path, []);
      chunksByPath.get(c.path).push(c);
    }
    for (const [p] of pprRankedFiles.slice(0, 10)) {
      const list = chunksByPath.get(p);
      if (list && list.length > 0) {
        const already = list.some((c) => candidateIds.has(c.id));
        if (!already) candidateIds.add(list[0].id);
      }
    }
    const nowMs = Date.now();
    const fused = [];
    for (const id of candidateIds) {
      const c = chunkMap.get(id);
      if (!c) continue;
      const rFts = ftsRankMap.get(id) || null;
      const rVec = vecRankMap.get(id) || null;
      const rPpr = pprFileRankMap.get(c.path) || null;
      const sFts = rFts ? wFts / (60 + rFts) : 0;
      const sVec = rVec ? wVec / (60 + rVec) : 0;
      const sPpr = rPpr ? wPpr / (60 + rPpr) : 0;
      const ageDays = Math.max(0, (nowMs - Date.parse(c.updated_at || nowMs)) / 864e5);
      const recencyBoost = 2e-3 * Math.exp(-ageDays / 30);
      const rrfScore = sFts + sVec + sPpr + recencyBoost;
      fused.push({
        id: c.id,
        path: c.path,
        heading: c.heading,
        lineStart: c.line_start,
        lineEnd: c.line_end,
        snippet: c.content,
        tokens: estimateTokens(c.content),
        ftsRank: rFts,
        ftsScore: Number((ftsScores.get(id) || 0).toFixed(4)),
        vecRank: rVec,
        vecScore: Number((vecScores.get(id) || 0).toFixed(4)),
        pprRank: rPpr,
        pprScore: Number((pprScores.get(c.path) || 0).toFixed(4)),
        pprPath: pprPaths.get(c.path) || null,
        recencyBoost: Number(recencyBoost.toFixed(5)),
        rrfScore: Number(rrfScore.toFixed(6)),
        viaGraphAssociation: !rFts && !rVec && Boolean(rPpr)
      });
    }
    fused.sort((a, b) => b.rrfScore - a.rrfScore);
    const selected = [];
    let usedTokens = 0;
    for (const item of fused) {
      if (selected.length >= topK) break;
      if (tokenBudget > 0 && selected.length > 0 && usedTokens + item.tokens > tokenBudget) continue;
      selected.push(item);
      usedTokens += item.tokens;
    }
    return {
      query: q,
      results: selected,
      totalCandidates: fused.length,
      usedTokens,
      debug: {
        elapsedMs: Date.now() - t0,
        vectorMode,
        ftsQuery: ftsQuery || "(short-term fallback)",
        seeds: [...seedFileScores.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([p, s]) => ({ path: p, score: Number(s.toFixed(4)) })),
        pprTop: pprRankedFiles.slice(0, 8).map(([p, s]) => ({
          path: p,
          score: Number(s.toFixed(4)),
          isSeed: seedFileScores.has(p),
          via: pprPaths.get(p) || null
        }))
      }
    };
  }
  /**
   * HippoRAG 2 风格的个性化 PageRank（15 轮阻尼迭代，alpha = 0.85）
   */
  _runPersonalizedPageRank(seedFileScores, { alpha = 0.85, iterations = 15 } = {}) {
    const pprScores = /* @__PURE__ */ new Map();
    const pprPaths = /* @__PURE__ */ new Map();
    if (!seedFileScores || seedFileScores.size === 0) {
      return { pprScores, pprPaths };
    }
    const edges = this.db.prepare("SELECT source, target, kind, weight FROM memory_edges").all();
    const nodes = new Set(seedFileScores.keys());
    const adj = /* @__PURE__ */ new Map();
    const addEdge = (u, v, w) => {
      nodes.add(u);
      nodes.add(v);
      if (!adj.has(u)) adj.set(u, []);
      adj.get(u).push({ to: v, w });
    };
    for (const e of edges) {
      addEdge(e.source, e.target, e.weight);
      addEdge(e.target, e.source, e.weight * 0.65);
    }
    let seedSum = 0;
    for (const v of seedFileScores.values()) seedSum += v;
    const teleport = /* @__PURE__ */ new Map();
    for (const [k, v] of seedFileScores.entries()) {
      teleport.set(k, v / seedSum);
    }
    const outWeightSum = /* @__PURE__ */ new Map();
    for (const [u, list] of adj.entries()) {
      outWeightSum.set(
        u,
        list.reduce((acc, item) => acc + item.w, 0)
      );
    }
    let scores = /* @__PURE__ */ new Map();
    for (const n of nodes) scores.set(n, teleport.get(n) || 0);
    for (let iter = 0; iter < iterations; iter += 1) {
      const next = /* @__PURE__ */ new Map();
      for (const n of nodes) {
        next.set(n, (1 - alpha) * (teleport.get(n) || 0));
      }
      for (const [u, cur] of scores.entries()) {
        if (cur <= 0) continue;
        const neighbors = adj.get(u);
        const totalW = outWeightSum.get(u) || 0;
        if (!neighbors || totalW <= 0) {
          for (const [tn, tv] of teleport.entries()) {
            next.set(tn, (next.get(tn) || 0) + alpha * cur * tv);
          }
          continue;
        }
        for (const { to, w } of neighbors) {
          next.set(to, (next.get(to) || 0) + alpha * cur * (w / totalW));
        }
      }
      scores = next;
    }
    for (const [n, val] of scores.entries()) {
      if (val > 1e-3) {
        pprScores.set(n, val);
        if (!seedFileScores.has(n)) {
          let bestFrom = null;
          let bestContrib = 0;
          for (const [u, neighbors] of adj.entries()) {
            for (const { to, w } of neighbors) {
              if (to === n) {
                const contrib = (scores.get(u) || 0) * w;
                if (contrib > bestContrib) {
                  bestContrib = contrib;
                  bestFrom = u;
                }
              }
            }
          }
          if (bestFrom) pprPaths.set(n, `${bestFrom} \u2192 ${n}`);
        }
      }
    }
    return { pprScores, pprPaths };
  }
};

// core/memory/temporal-facts.mjs
import crypto3 from "node:crypto";
import fs3 from "node:fs";
import path3 from "node:path";
var TemporalFactsStore = class {
  constructor(db, { backupPath } = {}) {
    this.db = db;
    this.backupPath = backupPath || null;
    this._initSchema();
  }
  _initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS memory_facts (
        id TEXT PRIMARY KEY,
        subject TEXT NOT NULL,
        predicate TEXT NOT NULL,
        object TEXT NOT NULL,
        valid_from TEXT,
        valid_to TEXT,
        recorded_at TEXT NOT NULL,
        superseded_by TEXT,
        source_path TEXT NOT NULL,
        source_quote TEXT,
        confidence TEXT DEFAULT 'high',
        status TEXT DEFAULT 'active'
      );
      CREATE INDEX IF NOT EXISTS idx_facts_sp ON memory_facts(subject, predicate, status);
      CREATE INDEX IF NOT EXISTS idx_facts_status ON memory_facts(status, recorded_at);
    `);
  }
  upsertFact({
    subject,
    predicate,
    object,
    validFrom = null,
    sourcePath = "MEMORY.md",
    sourceQuote = "",
    confidence = "high"
  }) {
    const s = String(subject || "").trim();
    const p = String(predicate || "").trim();
    const o = String(object || "").trim();
    if (!s || !p || !o) {
      throw new Error("\u65F6\u5E8F\u4E8B\u5B9E\u5FC5\u987B\u5305\u542B subject / predicate / object");
    }
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const existing = this.db.prepare(
      `SELECT * FROM memory_facts WHERE subject = ? AND predicate = ? AND status = 'active' ORDER BY recorded_at DESC LIMIT 1`
    ).get(s, p);
    if (existing && existing.object.trim() === o) {
      this.db.prepare(
        `UPDATE memory_facts SET source_path = ?, source_quote = COALESCE(NULLIF(?, ''), source_quote), confidence = ?, recorded_at = ? WHERE id = ?`
      ).run(sourcePath, sourceQuote, confidence, now, existing.id);
      this._saveBackup();
      return { action: "refreshed", fact: this.getFact(existing.id), superseded: null };
    }
    const newId = `fact_${crypto3.randomBytes(6).toString("hex")}`;
    const effectiveFrom = validFrom || now.slice(0, 10);
    this.db.prepare(
      `INSERT INTO memory_facts (id, subject, predicate, object, valid_from, valid_to, recorded_at, superseded_by, source_path, source_quote, confidence, status)
         VALUES (?, ?, ?, ?, ?, NULL, ?, NULL, ?, ?, ?, 'active')`
    ).run(newId, s, p, o, effectiveFrom, now, sourcePath, sourceQuote || "", confidence);
    let superseded = null;
    if (existing) {
      this.db.prepare(
        `UPDATE memory_facts SET status = 'superseded', valid_to = ?, superseded_by = ? WHERE id = ?`
      ).run(effectiveFrom, newId, existing.id);
      superseded = this.getFact(existing.id);
    }
    this._saveBackup();
    return { action: existing ? "superseded" : "created", fact: this.getFact(newId), superseded };
  }
  getFact(id) {
    return this.db.prepare("SELECT * FROM memory_facts WHERE id = ?").get(id) || null;
  }
  listFacts({ status = "all", query = "", subject = "", limit = 100 } = {}) {
    const conds = [];
    const params = [];
    if (status && status !== "all") {
      conds.push("status = ?");
      params.push(status);
    }
    if (subject) {
      conds.push("subject LIKE ?");
      params.push(`%${subject}%`);
    }
    if (query) {
      conds.push("(subject LIKE ? OR predicate LIKE ? OR object LIKE ? OR source_path LIKE ?)");
      const like = `%${query}%`;
      params.push(like, like, like, like);
    }
    const where = conds.length ? `WHERE ${conds.join(" AND ")}` : "";
    const rows = this.db.prepare(`SELECT * FROM memory_facts ${where} ORDER BY CASE status WHEN 'active' THEN 0 WHEN 'superseded' THEN 1 ELSE 2 END, recorded_at DESC LIMIT ?`).all(...params, limit);
    return rows;
  }
  archiveFact(id) {
    const now = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    this.db.prepare(`UPDATE memory_facts SET status = 'archived', valid_to = COALESCE(valid_to, ?) WHERE id = ?`).run(now, id);
    this._saveBackup();
    return this.getFact(id);
  }
  deleteFact(id) {
    this.db.prepare("DELETE FROM memory_facts WHERE id = ?").run(id);
    this._saveBackup();
    return { deleted: true, id };
  }
  getLineage(id) {
    const target = this.getFact(id);
    if (!target) return [];
    return this.db.prepare(
      `SELECT * FROM memory_facts WHERE subject = ? AND predicate = ? ORDER BY recorded_at ASC, rowid ASC`
    ).all(target.subject, target.predicate);
  }
  queryRelevantFacts(queryText, limit = 6) {
    const q = String(queryText || "").trim();
    const active = this.db.prepare(`SELECT * FROM memory_facts WHERE status = 'active' ORDER BY recorded_at DESC LIMIT 200`).all();
    if (!q || active.length === 0) return active.slice(0, limit);
    const tokens = extractQueryTokens(q);
    const scored = active.map((f) => {
      const hay = `${f.subject} ${f.predicate} ${f.object} ${f.source_path}`.toLowerCase();
      let score = 0;
      for (const t of tokens) {
        if (hay.includes(t)) score += t.length >= 2 ? 2 : 0.5;
      }
      return { fact: f, score };
    }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, limit).map((x) => x.fact);
    return scored;
  }
  /**
   * 启发式从 MemFS 抽取初始结构化事实（零 LLM 依赖，仅在事实表为空或显式触发时补充）
   */
  extractHeuristicFactsFromRepo(repo) {
    const files = repo.listFiles({ includeAssets: false });
    let inserted = 0;
    for (const file of files) {
      if (/(^|\/)MEMORY\.md$/i.test(file.path)) continue;
      let read;
      try {
        read = repo.readFile(file.path);
      } catch {
        continue;
      }
      const subjectFallback = file.name || file.label;
      let currentHeading = subjectFallback;
      const lines = read.body.split("\n");
      for (const rawLine of lines) {
        const line = rawLine.trim();
        const h = line.match(/^#{1,3}\s+(.+)$/);
        if (h) {
          currentHeading = h[1].replace(/[*`]/g, "").trim().slice(0, 40);
          continue;
        }
        const kv = line.match(/^[-*]\s+\*{0,2}([^*：:]{2,20})\*{0,2}\s*[：:]\s*(.{2,180})$/);
        if (!kv) continue;
        const predicate = kv[1].trim();
        const object = kv[2].trim();
        if (/^https?:\/\//i.test(object) || predicate.includes("http")) continue;
        const dateMatch = object.match(/(20\d{2}[-/]\d{1,2}(?:[-/]\d{1,2})?)/);
        const res = this.upsertFact({
          subject: currentHeading,
          predicate,
          object,
          validFrom: dateMatch ? dateMatch[1].replace(/\//g, "-") : file.updatedAt.slice(0, 10),
          sourcePath: file.path,
          sourceQuote: line.slice(0, 180),
          confidence: "medium"
        });
        if (res.action === "created") inserted += 1;
        if (inserted >= 60) break;
      }
      if (inserted >= 60) break;
    }
    return { inserted, total: this.listFacts({ limit: 500 }).length };
  }
  getStats() {
    const rows = this.db.prepare(`SELECT status, COUNT(*) AS cnt FROM memory_facts GROUP BY status`).all();
    const map = { active: 0, superseded: 0, archived: 0 };
    for (const r of rows) map[r.status] = r.cnt;
    return { ...map, total: map.active + map.superseded + map.archived };
  }
  restoreFromBackupIfEmpty() {
    if (!this.backupPath || !fs3.existsSync(this.backupPath)) return 0;
    const count = this.db.prepare("SELECT COUNT(*) AS cnt FROM memory_facts").get().cnt;
    if (count > 0) return 0;
    try {
      const data = JSON.parse(fs3.readFileSync(this.backupPath, "utf8"));
      if (!Array.isArray(data)) return 0;
      const stmt = this.db.prepare(
        `INSERT OR IGNORE INTO memory_facts (id, subject, predicate, object, valid_from, valid_to, recorded_at, superseded_by, source_path, source_quote, confidence, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      for (const f of data) {
        stmt.run(
          f.id,
          f.subject,
          f.predicate,
          f.object,
          f.valid_from,
          f.valid_to,
          f.recorded_at,
          f.superseded_by,
          f.source_path,
          f.source_quote,
          f.confidence,
          f.status
        );
      }
      return data.length;
    } catch {
      return 0;
    }
  }
  _saveBackup() {
    if (!this.backupPath) return;
    try {
      fs3.mkdirSync(path3.dirname(this.backupPath), { recursive: true });
      const all = this.db.prepare("SELECT * FROM memory_facts ORDER BY recorded_at ASC").all();
      fs3.writeFileSync(this.backupPath, JSON.stringify(all, null, 2), "utf8");
    } catch {
    }
  }
};
function extractQueryTokens(text) {
  const s = String(text || "").toLowerCase();
  const tokens = /* @__PURE__ */ new Set();
  for (const m of s.matchAll(/[a-z0-9_]{2,}/g)) {
    tokens.add(m[0]);
  }
  const cjkRuns = s.match(/[\u4e00-\u9fff]{2,}/g) || [];
  for (const run of cjkRuns) {
    if (run.length <= 4) tokens.add(run);
    for (let i = 0; i < run.length - 1; i += 1) {
      tokens.add(run.slice(i, i + 2));
    }
  }
  return [...tokens].slice(0, 24);
}

// core/memory/dream-engine.mjs
import crypto4 from "node:crypto";
import fs4 from "node:fs";
import path4 from "node:path";
var DreamEngine = class {
  constructor({ repo, index, temporalFacts, statePath, onEvent }) {
    this.repo = repo;
    this.index = index;
    this.temporalFacts = temporalFacts;
    this.statePath = path4.resolve(statePath);
    this.onEvent = typeof onEvent === "function" ? onEvent : () => {
    };
    this.activeRunId = null;
    this.runs = this._loadRuns();
  }
  _loadRuns() {
    if (!fs4.existsSync(this.statePath)) return [];
    try {
      const data = JSON.parse(fs4.readFileSync(this.statePath, "utf8"));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }
  _saveRuns() {
    fs4.mkdirSync(path4.dirname(this.statePath), { recursive: true });
    fs4.writeFileSync(this.statePath, JSON.stringify(this.runs.slice(0, 50), null, 2), "utf8");
  }
  listRuns() {
    return this.runs;
  }
  getPendingReviews() {
    return this.runs.filter((r) => r.status === "pending_review");
  }
  getRun(runId) {
    return this.runs.find((r) => r.id === runId) || null;
  }
  isRunning() {
    return Boolean(this.activeRunId);
  }
  /**
   * 触发一次本机异步梦境整理
   * @param {object} opts
   * @param {'manual'|'auto_step'|'compaction'|'cron'|'lint_only'} opts.trigger
   * @param {'review'|'auto'} opts.mergePolicy
   * @param {string} opts.focusPrompt
   * @param {Array} opts.recentTranscripts
   * @param {Function|null} opts.callDreamModel - async ({ messages, tools }) => { content, toolCalls, usage }
   */
  async runDream({
    trigger = "manual",
    mergePolicy = "review",
    focusPrompt = "",
    recentTranscripts = [],
    callDreamModel = null,
    maxSteps = 8
  } = {}) {
    if (this.activeRunId) {
      throw new Error(`\u5DF2\u6709\u68A6\u5883\u4EFB\u52A1\u6B63\u5728\u8FD0\u884C\uFF08${this.activeRunId}\uFF09\uFF0C\u8BF7\u7B49\u5F85\u5B8C\u6210`);
    }
    const runId = `dream_${(/* @__PURE__ */ new Date()).toISOString().replace(/[-:T.Z]/g, "").slice(0, 14)}_${crypto4.randomBytes(2).toString("hex")}`;
    this.activeRunId = runId;
    const run = {
      id: runId,
      trigger,
      mergePolicy,
      focusPrompt,
      status: "running",
      startedAt: (/* @__PURE__ */ new Date()).toISOString(),
      finishedAt: null,
      branch: `dream/${runId}`,
      summary: "",
      steps: [],
      files: [],
      factChanges: [],
      error: null
    };
    this.runs.unshift(run);
    this._saveRuns();
    this.onEvent({ type: "dream_started", run });
    let wt = null;
    try {
      wt = this.repo.createWorktree(runId);
      const wtDir = wt.worktreePath;
      if (trigger === "lint_only" || !callDreamModel) {
        const { fixed, summary } = this._runDeterministicConsolidation(wtDir, run);
        run.summary = summary;
        if (fixed.length === 0) {
          this.repo.discardWorktree(runId);
          run.status = "no_changes";
          run.finishedAt = (/* @__PURE__ */ new Date()).toISOString();
          this._saveRuns();
          this.onEvent({ type: "dream_finished", run });
          return run;
        }
      } else {
        await this._runLlmDreamLoop({ wtDir, run, focusPrompt, recentTranscripts, callDreamModel, maxSteps });
      }
      const filesDiff = this.repo.getWorktreeDiff(runId);
      run.files = filesDiff;
      if (filesDiff.length === 0 && run.factChanges.length === 0) {
        this.repo.discardWorktree(runId);
        run.status = "no_changes";
        run.summary = run.summary || "\u672C\u6B21\u53CD\u601D\u672A\u53D1\u73B0\u9700\u8981\u5199\u5165\u7684\u65B0\u589E\u6216\u4FEE\u8BA2\u8BB0\u5FC6\u3002";
        run.finishedAt = (/* @__PURE__ */ new Date()).toISOString();
        this._saveRuns();
        this.onEvent({ type: "dream_finished", run });
        return run;
      }
      if (filesDiff.length > 0) {
        this.repo.commitWorktree(runId, `dream(${runId}): ${run.summary.slice(0, 72) || "\u79BB\u7EBF\u8BB0\u5FC6\u5DE9\u56FA"}`);
      }
      if (mergePolicy === "auto") {
        if (filesDiff.length > 0) {
          const merged = this.repo.mergeWorktree(runId, `dream: ${run.summary.slice(0, 72) || runId}`);
          run.mergeCommit = merged.shortHash;
        } else {
          this.repo.discardWorktree(runId);
        }
        await this.index.syncFromRepo(this.repo);
        run.status = "merged";
      } else {
        run.status = "pending_review";
      }
      run.finishedAt = (/* @__PURE__ */ new Date()).toISOString();
      this._saveRuns();
      this.onEvent({ type: "dream_finished", run });
      return run;
    } catch (err) {
      if (wt) {
        try {
          this.repo.discardWorktree(runId);
        } catch {
        }
      }
      run.status = "failed";
      run.error = err.message;
      run.finishedAt = (/* @__PURE__ */ new Date()).toISOString();
      this._saveRuns();
      this.onEvent({ type: "dream_failed", run, error: err.message });
      throw err;
    } finally {
      this.activeRunId = null;
    }
  }
  _runDeterministicConsolidation(wtDir, run) {
    const lintBefore = this.repo.lint({ baseDir: wtDir });
    const fixed = [];
    for (const issue of lintBefore.issues) {
      if (!issue.fixable) continue;
      if (issue.code === "MISSING_FRONTMATTER") {
        const f = this.repo.readFile(issue.path, { baseDir: wtDir });
        const heading = f.body.match(/^#\s+(.+)$/m)?.[1]?.trim() || f.label;
        const content = `---
name: ${JSON.stringify(f.label)}
description: ${JSON.stringify(heading)}
---

${f.body.replace(/^\n+/, "")}`;
        this.repo.writeFile(issue.path, content, { autoCommit: false, baseDir: wtDir });
        fixed.push(`\u8865\u5168 ${issue.path} frontmatter`);
      } else if (issue.code === "INDEX_HAS_FRONTMATTER") {
        const f = this.repo.readFile(issue.path, { baseDir: wtDir });
        this.repo.writeFile(issue.path, f.body, { autoCommit: false, baseDir: wtDir });
        fixed.push(`\u6E05\u7406\u7D22\u5F15 ${issue.path} \u591A\u4F59 frontmatter`);
      } else if (issue.code === "MISSING_DIR_INDEX") {
        const dir = path4.posix.dirname(issue.path);
        const siblings = this.repo.listFiles({ baseDir: wtDir, includeAssets: false }).filter((x) => path4.posix.dirname(x.path) === dir);
        const lines = [`# ${dir}`, "", "\u81EA\u52A8\u751F\u6210\u7684\u76EE\u5F55\u7D22\u5F15\uFF1A", ""];
        for (const s of siblings) {
          lines.push(`- [${s.name}](${path4.posix.basename(s.path)})${s.description ? ` \u2014 ${s.description}` : ""}`);
        }
        this.repo.writeFile(issue.path, lines.join("\n") + "\n", { autoCommit: false, baseDir: wtDir });
        fixed.push(`\u521B\u5EFA\u76EE\u5F55\u7D22\u5F15 ${issue.path}`);
      }
    }
    run.steps.push({ step: 1, action: "lint_consolidation", details: fixed.join("\uFF1B") || "\u8BB0\u5FC6\u5E93\u89C4\u8303\u5065\u5EB7\uFF0C\u65E0\u9700\u6539\u52A8" });
    return {
      fixed,
      summary: fixed.length ? `\u79BB\u7EBF\u89C4\u8303\u6574\u7406\uFF1A${fixed.slice(0, 3).join("\u3001")}` : "\u8BB0\u5FC6\u5E93\u5DF2\u7B26\u5408\u5168\u90E8 MemFS v2 \u89C4\u8303"
    };
  }
  async _runLlmDreamLoop({ wtDir, run, focusPrompt, recentTranscripts, callDreamModel, maxSteps }) {
    const files = this.repo.listFiles({ baseDir: wtDir, includeAssets: false });
    const treeSummary = files.map((f) => `- [${f.tier}] ${f.path}${f.description ? `: ${f.description}` : ""} (${f.chars} chars)`).join("\n");
    const activeFacts = this.temporalFacts.listFacts({ status: "active", limit: 30 });
    const factsSummary = activeFacts.map((f) => `- (${f.subject} \xB7 ${f.predicate}) = ${f.object} [since ${f.valid_from || ""}, src: ${f.source_path}]`).join("\n");
    const transcriptText = recentTranscripts.slice(-40).map((m) => `[${m.role}] ${String(m.content || "").slice(0, 600)}`).join("\n");
    const systemPrompt = [
      "\u4F60\u662F Palimpsest \u7684\u5F02\u6B65\u79BB\u7EBF\u68A6\u5883\u6574\u7406\u5668\uFF08Sleep-time Compute Engine\uFF09\u3002",
      "\u4F60\u8FD0\u884C\u5728\u9694\u79BB\u7684 Git Worktree \u6C99\u7BB1\u5185\uFF0C\u4EFB\u4F55\u4FEE\u6539\u90FD\u4F1A\u88AB\u751F\u6210 Diff \u4F9B\u5BA1\u67E5\uFF0C\u8BF7\u5927\u80C6\u3001\u4E25\u8C28\u4E14\u514B\u5236\u5730\u7EF4\u62A4\u957F\u671F\u8BB0\u5FC6\u8D28\u91CF\u3002",
      "",
      "\u4F60\u7684\u6838\u5FC3\u4EFB\u52A1\uFF1A",
      "1. \u4ECE\u8FD1\u671F\u5BF9\u8BDD\u8F68\u8FF9\u4E2D\u63D0\u70BC\u503C\u5F97\u957F\u671F\u8BB0\u4F4F\u7684\u65B0\u4E8B\u5B9E\u3001\u7528\u6237\u504F\u597D\u3001\u5173\u7CFB\u6F14\u8FDB\u3001\u9879\u76EE\u51B3\u7B56\uFF0C\u5199\u5165\u5408\u9002\u7684\u8BB0\u5FC6\u6587\u4EF6\uFF08\u6838\u5FC3\u6458\u8981\u8FDB core\uFF0C\u7EC6\u8282\u8FDB reference/ \u6216 projects/\uFF09\u3002",
      "2. \u82E5\u65B0\u4FE1\u606F\u4E0E\u65E7\u4E8B\u5B9E\u51B2\u7A81\u6216\u66F4\u65B0\uFF0C\u7528 `record_temporal_fact` \u8BB0\u5F55\u53CC\u65F6\u6001\u6F14\u8FDB\uFF08\u7CFB\u7EDF\u4F1A\u81EA\u52A8\u5C06\u65E7\u4E8B\u5B9E\u6807\u4E3A superseded \u5E76\u4FDD\u7559\u51FA\u5904\uFF09\uFF0C\u540C\u65F6\u66F4\u65B0\u5BF9\u5E94 Markdown\u3002",
      "3. \u9075\u5FAA A-MEM \u53CC\u5411\u94FE\u63A5\u89C4\u8303\uFF1A\u65B0\u589E\u6216\u4FEE\u6539\u6587\u4EF6\u65F6\uFF0C\u8865\u5168\u76F8\u5173\u6587\u4EF6\u4E4B\u95F4\u7684\u76F8\u5BF9 Markdown \u94FE\u63A5 `[\u6807\u9898](relative.md)` \u5E76\u66F4\u65B0\u6240\u5C5E\u76EE\u5F55 `MEMORY.md` \u7D22\u5F15\u3002",
      "4. \u9075\u5B88 MemFS v2\uFF1A\u975E `MEMORY.md` \u6587\u4EF6\u5FC5\u987B\u5E26 `name` \u4E0E `description` YAML frontmatter\uFF1B`MEMORY.md` \u4E0D\u5E26 frontmatter\u3002",
      "5. \u5982\u679C\u8FD1\u671F\u6CA1\u6709\u503C\u5F97\u6C89\u6DC0\u7684\u65B0\u4FE1\u606F\uFF0C\u4E0D\u8981\u5F3A\u884C\u6539\u5199\u6587\u4EF6\uFF0C\u76F4\u63A5\u603B\u7ED3\u539F\u56E0\u5373\u53EF\u3002"
    ].join("\n");
    const userPrompt = [
      focusPrompt ? `\u672C\u6B21\u68A6\u5883\u91CD\u70B9\u6307\u793A\uFF1A${focusPrompt}
` : "",
      "### \u5F53\u524D\u8BB0\u5FC6\u6587\u4EF6\u6811",
      treeSummary || "(\u7A7A)",
      "",
      "### \u5F53\u524D\u6709\u6548\u65F6\u5E8F\u4E8B\u5B9E\uFF08\u8282\u9009\uFF09",
      factsSummary || "(\u6682\u65E0)",
      "",
      "### \u8FD1\u671F\u5BF9\u8BDD\u589E\u91CF\u8F68\u8FF9",
      transcriptText || "(\u65E0\u65B0\u589E\u5BF9\u8BDD\uFF0C\u53EF\u68C0\u67E5\u5E76\u4F18\u5316\u73B0\u6709\u8BB0\u5FC6\u94FE\u63A5\u4E0E\u7ED3\u6784)"
    ].join("\n");
    const tools = [
      {
        type: "function",
        function: {
          name: "dream_memory_read",
          description: "\u8BFB\u53D6\u6C99\u7BB1\u5185\u67D0\u4E2A\u8BB0\u5FC6\u6587\u4EF6\u7684\u5B8C\u6574\u5185\u5BB9",
          parameters: {
            type: "object",
            properties: { path: { type: "string" } },
            required: ["path"]
          }
        }
      },
      {
        type: "function",
        function: {
          name: "dream_memory_write",
          description: "\u521B\u5EFA\u6216\u8986\u5199\u6C99\u7BB1\u5185\u67D0\u4E2A\u8BB0\u5FC6\u6587\u4EF6\uFF08Markdown\uFF09",
          parameters: {
            type: "object",
            properties: {
              path: { type: "string" },
              content: { type: "string" }
            },
            required: ["path", "content"]
          }
        }
      },
      {
        type: "function",
        function: {
          name: "dream_memory_edit",
          description: "\u7CBE\u786E\u66FF\u6362\u6C99\u7BB1\u5185\u67D0\u4E2A\u8BB0\u5FC6\u6587\u4EF6\u7684\u6307\u5B9A\u6587\u672C\u7247\u6BB5",
          parameters: {
            type: "object",
            properties: {
              path: { type: "string" },
              old_string: { type: "string" },
              new_string: { type: "string" }
            },
            required: ["path", "old_string", "new_string"]
          }
        }
      },
      {
        type: "function",
        function: {
          name: "record_temporal_fact",
          description: "\u8BB0\u5F55\u6216\u66F4\u65B0\u4E00\u6761\u53CC\u65F6\u6001\u7ED3\u6784\u5316\u4E8B\u5B9E\uFF08\u82E5\u540C\u4E00 subject+predicate \u5DF2\u6709\u65E7\u503C\u4F1A\u81EA\u52A8\u6807\u4E3A superseded\uFF09",
          parameters: {
            type: "object",
            properties: {
              subject: { type: "string" },
              predicate: { type: "string" },
              object: { type: "string" },
              valid_from: { type: "string", description: "YYYY-MM-DD" },
              source_path: { type: "string" },
              source_quote: { type: "string" }
            },
            required: ["subject", "predicate", "object", "source_path"]
          }
        }
      }
    ];
    const messages = [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ];
    for (let step = 1; step <= maxSteps; step += 1) {
      const resp = await callDreamModel({ messages, tools });
      const assistantMsg = { role: "assistant", content: resp.content || "" };
      if (resp.toolCalls && resp.toolCalls.length > 0) {
        assistantMsg.tool_calls = resp.toolCalls;
      }
      messages.push(assistantMsg);
      if (!resp.toolCalls || resp.toolCalls.length === 0) {
        run.summary = (resp.content || "\u5B8C\u6210\u672C\u8F6E\u79BB\u7EBF\u8BB0\u5FC6\u6574\u7406").trim().slice(0, 400);
        break;
      }
      for (const tc of resp.toolCalls) {
        const name2 = tc.function?.name;
        let args = {};
        try {
          args = JSON.parse(tc.function?.arguments || "{}");
        } catch {
          args = {};
        }
        let toolOutput = "";
        try {
          if (name2 === "dream_memory_read") {
            const f = this.repo.readFile(args.path, { baseDir: wtDir });
            toolOutput = f.raw;
          } else if (name2 === "dream_memory_write") {
            this.repo.writeFile(args.path, args.content, { autoCommit: false, baseDir: wtDir });
            toolOutput = `\u5DF2\u5199\u5165 ${args.path}`;
          } else if (name2 === "dream_memory_edit") {
            this.repo.editFile(args.path, {
              oldString: args.old_string,
              newString: args.new_string,
              autoCommit: false,
              baseDir: wtDir
            });
            toolOutput = `\u5DF2\u7F16\u8F91 ${args.path}`;
          } else if (name2 === "record_temporal_fact") {
            run.factChanges.push({
              subject: args.subject,
              predicate: args.predicate,
              object: args.object,
              validFrom: args.valid_from || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
              sourcePath: args.source_path,
              sourceQuote: args.source_quote || ""
            });
            toolOutput = `\u5DF2\u767B\u8BB0\u65F6\u5E8F\u4E8B\u5B9E: ${args.subject} \xB7 ${args.predicate} = ${args.object}`;
          } else {
            toolOutput = `\u672A\u77E5\u5DE5\u5177: ${name2}`;
          }
        } catch (err) {
          toolOutput = `\u5DE5\u5177\u6267\u884C\u5931\u8D25: ${err.message}`;
        }
        run.steps.push({ step, action: name2, target: args.path || args.subject || "", details: toolOutput.slice(0, 140) });
        messages.push({
          role: "tool",
          tool_call_id: tc.id || `call_${step}`,
          content: toolOutput
        });
      }
    }
    if (run.mergePolicy === "auto" && run.factChanges.length > 0) {
      for (const fc of run.factChanges) {
        this.temporalFacts.upsertFact(fc);
      }
    }
  }
  async approveDream(runId) {
    const run = this.getRun(runId);
    if (!run) throw new Error(`\u672A\u627E\u5230\u68A6\u5883\u8BB0\u5F55: ${runId}`);
    if (run.status !== "pending_review") throw new Error(`\u8BE5\u68A6\u5883\u72B6\u6001\u4E3A ${run.status}\uFF0C\u65E0\u6CD5\u5BA1\u6279\u5408\u5E76`);
    if (run.files && run.files.length > 0) {
      const merged = this.repo.mergeWorktree(runId, `dream: ${run.summary.slice(0, 72) || runId}`);
      run.mergeCommit = merged.shortHash;
    } else {
      this.repo.discardWorktree(runId);
    }
    const appliedFacts = [];
    for (const fc of run.factChanges || []) {
      appliedFacts.push(this.temporalFacts.upsertFact(fc));
    }
    await this.index.syncFromRepo(this.repo);
    run.status = "merged";
    run.reviewedAt = (/* @__PURE__ */ new Date()).toISOString();
    this._saveRuns();
    this.onEvent({ type: "dream_approved", run, appliedFacts });
    return { run, appliedFacts };
  }
  rejectDream(runId) {
    const run = this.getRun(runId);
    if (!run) throw new Error(`\u672A\u627E\u5230\u68A6\u5883\u8BB0\u5F55: ${runId}`);
    if (run.status !== "pending_review") throw new Error(`\u8BE5\u68A6\u5883\u72B6\u6001\u4E3A ${run.status}\uFF0C\u65E0\u6CD5\u9A73\u56DE`);
    this.repo.discardWorktree(runId);
    run.status = "rejected";
    run.reviewedAt = (/* @__PURE__ */ new Date()).toISOString();
    this._saveRuns();
    this.onEvent({ type: "dream_rejected", run });
    return { run };
  }
};

// core/memory/body-manager.mjs
var BODY_COLORS = ["#2563eb", "#0f766e", "#b45309", "#475569", "#0369a1", "#15803d", "#be123c"];
function expandHome(p = "") {
  const s = String(p || "").trim();
  if (!s) return "";
  if (s === "~") return os.homedir();
  if (s.startsWith("~/")) return path5.join(os.homedir(), s.slice(2));
  return path5.resolve(s);
}
function detectMemfsDir(inputDir) {
  const abs = expandHome(inputDir);
  if (!abs) return null;
  if (fs5.existsSync(path5.join(abs, "MEMORY.md"))) return abs;
  if (fs5.existsSync(path5.join(abs, "memory", "MEMORY.md"))) return path5.join(abs, "memory");
  const memfsRoot = path5.join(abs, "memfs");
  if (fs5.existsSync(memfsRoot)) {
    for (const entry of fs5.readdirSync(memfsRoot, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const candidate = path5.join(memfsRoot, entry.name, "memory");
      if (fs5.existsSync(candidate)) return candidate;
    }
  }
  return abs;
}
function guessPersonaInfo(memoryDir, fallbackName = "\u9ED8\u8BA4\u8BB0\u5FC6\u52A9\u624B") {
  let name2 = fallbackName;
  let tagline = "";
  try {
    const persona = path5.join(memoryDir, "persona.md");
    if (fs5.existsSync(persona)) {
      const text = fs5.readFileSync(persona, "utf8");
      const h1 = text.match(/^#\s+([^\n]+)/m)?.[1]?.trim();
      if (h1 && h1.length <= 28) {
        const cleaned = h1.replace(/[^\u4e00-\u9fffA-Za-z0-9 _·-]/g, "").trim();
        if (cleaned) name2 = cleaned;
      }
      const desc = text.match(/^description\s*:\s*(.+)$/m)?.[1]?.trim()?.replace(/^['"]|['"]$/g, "");
      if (desc && desc.length <= 60) tagline = desc;
    }
  } catch {
  }
  return { name: name2, tagline };
}
function slugifyId(name2 = "") {
  const ascii = String(name2 || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 24);
  if (ascii && ascii.length >= 2) return ascii;
  return `body-${crypto5.randomBytes(3).toString("hex")}`;
}
function readJsonSafe(file, fallback) {
  if (!fs5.existsSync(file)) return fallback;
  try {
    return JSON.parse(fs5.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}
function writeJsonAtomic(file, data) {
  fs5.mkdirSync(path5.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  fs5.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs5.renameSync(tmp, file);
}
var MemoryBodyManager = class {
  constructor(options = {}) {
    this.stateDir = expandHome(options.stateDir || process.env.PALIMPSEST_STATE_DIR || "~/.palimpsest");
    fs5.mkdirSync(this.stateDir, { recursive: true });
    this.registryPath = path5.join(this.stateDir, "bodies.json");
    this.sessionsPath = path5.join(this.stateDir, "sessions.json");
    this.config = this._loadOrMigrateRegistry(options);
    this.sessionBindings = new Map(Object.entries(readJsonSafe(this.sessionsPath, {})));
    this.instances = /* @__PURE__ */ new Map();
    this.lastRecallBySession = /* @__PURE__ */ new Map();
    this.lastActivityByBody = /* @__PURE__ */ new Map();
  }
  recordActivity(bodyId, { paths = [], kind = "recall", query = "" } = {}) {
    if (!bodyId) return;
    const cleanPaths = [...new Set((paths || []).filter(Boolean))];
    if (!cleanPaths.length) return;
    this.lastActivityByBody.set(bodyId, {
      bodyId,
      kind,
      // recall | search | read | write
      query: String(query || "").slice(0, 120),
      paths: cleanPaths.slice(0, 16),
      at: Date.now()
    });
  }
  getRecentActivity(bodyId, { maxAgeMs = 10 * 60 * 1e3 } = {}) {
    const id = bodyId || this.config.defaultBodyId;
    if (!id) return null;
    const act = this.lastActivityByBody.get(id);
    if (!act) return null;
    if (Date.now() - act.at > maxAgeMs) return null;
    return act;
  }
  _loadOrMigrateRegistry(options = {}) {
    const existing = readJsonSafe(this.registryPath, null);
    if (existing && Array.isArray(existing.bodies)) {
      return {
        defaultMode: existing.defaultMode || "body",
        defaultBodyId: existing.bodies.some((b) => b.id === existing.defaultBodyId) ? existing.defaultBodyId : existing.bodies[0]?.id || null,
        defaultMergePolicy: existing.defaultMergePolicy || "auto",
        prefetchTopK: Number(existing.prefetchTopK ?? 5),
        prefetchTokenBudget: Number(existing.prefetchTokenBudget ?? 1500),
        autoDreamStepInterval: Number(existing.autoDreamStepInterval ?? 12),
        bodies: existing.bodies
      };
    }
    const legacy = readJsonSafe(path5.join(this.stateDir, "plugin-settings.json"), {});
    const initialDir = detectMemfsDir(options.memoryDir || process.env.PALIMPSEST_MEMORY_DIR || legacy.memoryDir || "") || path5.join(this.stateDir, "memory");
    const info = guessPersonaInfo(initialDir, "\u9ED8\u8BA4\u8BB0\u5FC6\u52A9\u624B");
    const reg = {
      defaultMode: options.defaultMode || "body",
      defaultBodyId: "default",
      defaultMergePolicy: options.dreamMode || "auto",
      prefetchTopK: Number(options.prefetchTopK ?? legacy.prefetchTopK ?? 5),
      prefetchTokenBudget: Number(options.prefetchTokenBudget ?? legacy.prefetchTokenBudget ?? 1500),
      autoDreamStepInterval: Number(options.dreamAutoStepInterval ?? legacy.dreamAutoStepInterval ?? 12),
      bodies: [
        {
          id: "default",
          name: info.name,
          tagline: info.tagline,
          color: BODY_COLORS[0],
          memoryDir: initialDir,
          mounted: Boolean(options.memoryDir || process.env.PALIMPSEST_MEMORY_DIR || legacy.memoryDir),
          createdAt: (/* @__PURE__ */ new Date()).toISOString()
        }
      ]
    };
    writeJsonAtomic(this.registryPath, reg);
    return reg;
  }
  _saveRegistry() {
    writeJsonAtomic(this.registryPath, this.config);
  }
  _saveSessions() {
    const obj = {};
    const entries = [...this.sessionBindings.entries()].slice(-400);
    for (const [k, v] of entries) obj[k] = v;
    writeJsonAtomic(this.sessionsPath, obj);
  }
  async init() {
    if (this.config.defaultBodyId) {
      await this.getBodyInstance(this.config.defaultBodyId);
    }
    return this.getOverview();
  }
  close() {
    for (const inst of this.instances.values()) {
      inst.index?.close();
    }
    this.instances.clear();
  }
  getBodyMeta(bodyId) {
    if (!this.config.bodies.length) return null;
    const id = bodyId || this.config.defaultBodyId;
    return this.config.bodies.find((b) => b.id === id) || this.config.bodies[0] || null;
  }
  async getBodyInstance(bodyId) {
    const meta = this.getBodyMeta(bodyId);
    if (!meta) throw new Error("\u672A\u627E\u5230\u53EF\u7528\u7684\u8BB0\u5FC6\u4F53");
    if (this.instances.has(meta.id)) {
      return this.instances.get(meta.id);
    }
    const bodyStateDir = meta.id === "default" && fs5.existsSync(path5.join(this.stateDir, "memory-index.sqlite")) ? this.stateDir : path5.join(this.stateDir, "bodies-state", meta.id);
    fs5.mkdirSync(bodyStateDir, { recursive: true });
    const repo = new MemFsRepo({
      memoryDir: meta.memoryDir,
      worktreesDir: path5.join(bodyStateDir, "worktrees"),
      agentName: meta.name
    });
    repo.ensureInitialized({ agentName: meta.name });
    const index = new HybridMemoryIndex(path5.join(bodyStateDir, "memory-index.sqlite"));
    const facts = new TemporalFactsStore(index.db, {
      backupPath: path5.join(bodyStateDir, "temporal-facts-backup.json")
    });
    facts.restoreFromBackupIfEmpty();
    await index.syncFromRepo(repo);
    if (meta.mounted && facts.getStats().total === 0) {
      facts.extractHeuristicFactsFromRepo(repo);
    }
    const dream = new DreamEngine({
      repo,
      index,
      temporalFacts: facts,
      statePath: path5.join(bodyStateDir, "dream-runs.json")
    });
    const inst = {
      meta,
      stateDir: bodyStateDir,
      repo,
      index,
      facts,
      dream,
      turnCount: 0,
      transcripts: []
    };
    this.instances.set(meta.id, inst);
    return inst;
  }
  _feedbackFile(inst) {
    return path5.join(inst.stateDir, "feedback-queue.json");
  }
  _importedFile(inst) {
    return path5.join(inst.stateDir, "imported-sessions.json");
  }
  _auditReportsFile(inst) {
    return path5.join(inst.stateDir, "audit-reports.json");
  }
  async listFeedback(bodyId, { includeResolved = false } = {}) {
    const inst = await this.getBodyInstance(bodyId);
    const items = readJsonSafe(this._feedbackFile(inst), []);
    return includeResolved ? items : items.filter((f) => f.status !== "resolved");
  }
  async addFeedback(bodyId, { issue, context = "", source = "chat" } = {}) {
    const cleanIssue = String(issue || "").trim();
    if (!cleanIssue) throw new Error("\u53CD\u9988\u5185\u5BB9\u4E0D\u80FD\u4E3A\u7A7A");
    const inst = await this.getBodyInstance(bodyId);
    const file = this._feedbackFile(inst);
    const items = readJsonSafe(file, []);
    const item = {
      id: `fb-${Date.now()}-${crypto5.randomBytes(2).toString("hex")}`,
      issue: cleanIssue.slice(0, 500),
      context: String(context || "").trim().slice(0, 800),
      source,
      status: "pending",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    items.unshift(item);
    writeJsonAtomic(file, items.slice(0, 100));
    return item;
  }
  async resolveFeedback(bodyId, ids = []) {
    const inst = await this.getBodyInstance(bodyId);
    const file = this._feedbackFile(inst);
    const idSet = new Set(ids);
    const items = readJsonSafe(file, []).map(
      (f) => idSet.has(f.id) ? { ...f, status: "resolved", resolvedAt: (/* @__PURE__ */ new Date()).toISOString() } : f
    );
    writeJsonAtomic(file, items);
    return items;
  }
  async deleteFeedback(bodyId, id) {
    const inst = await this.getBodyInstance(bodyId);
    const file = this._feedbackFile(inst);
    const items = readJsonSafe(file, []).filter((f) => f.id !== id);
    writeJsonAtomic(file, items);
    return { deleted: id };
  }
  listBodies() {
    return this.config.bodies.map((b) => {
      const inst = this.instances.get(b.id);
      return {
        ...b,
        isDefault: b.id === this.config.defaultBodyId,
        loaded: Boolean(inst),
        filesCount: inst ? inst.repo.listFiles({ includeAssets: false }).length : null,
        activeFacts: inst ? inst.facts.getStats().active : null
      };
    });
  }
  async createBody({ name: name2, tagline = "", personaPrompt = "", color = "" } = {}) {
    const cleanName = String(name2 || "").trim();
    if (!cleanName) throw new Error("\u8BB0\u5FC6\u4F53\u540D\u79F0\u4E0D\u80FD\u4E3A\u7A7A");
    let id = slugifyId(cleanName);
    while (this.config.bodies.some((b) => b.id === id)) {
      id = `${slugifyId(cleanName)}-${crypto5.randomBytes(2).toString("hex")}`;
    }
    const memoryDir = path5.join(this.stateDir, "bodies", id, "memory");
    const chosenColor = color || BODY_COLORS[this.config.bodies.length % BODY_COLORS.length];
    const meta = {
      id,
      name: cleanName,
      tagline: String(tagline || "").trim(),
      color: chosenColor,
      memoryDir,
      mounted: false,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    this.config.bodies.push(meta);
    if (!this.config.defaultBodyId) this.config.defaultBodyId = id;
    this._saveRegistry();
    const inst = await this.getBodyInstance(id);
    if (personaPrompt && String(personaPrompt).trim()) {
      const content = serializeFrontmatter(
        {
          name: "persona",
          description: meta.tagline,
          limit: 6e3
        },
        `# ${meta.name}

${String(personaPrompt).trim()}
`
      );
      await inst.repo.withWriteLock(async () => {
        inst.repo.writeFile("persona.md", content, { commitMessage: `init: \u8BBE\u5B9A\u8BB0\u5FC6\u4F53 ${meta.name} \u521D\u59CB\u4EBA\u683C` });
        await inst.index.syncFromRepo(inst.repo);
      });
    }
    return this.getBodySummary(id);
  }
  async mountBody({ path: rawPath, name: name2 = "", tagline = "", setAsDefault = false } = {}) {
    const abs = expandHome(rawPath);
    if (!abs || !fs5.existsSync(abs)) {
      throw new Error(`\u76EE\u5F55\u4E0D\u5B58\u5728\uFF1A${rawPath}`);
    }
    const detected = detectMemfsDir(abs);
    if (!detected) throw new Error("\u672A\u80FD\u8BC6\u522B\u6709\u6548\u7684\u8BB0\u5FC6\u76EE\u5F55");
    const existing = this.config.bodies.find((b) => path5.resolve(b.memoryDir) === path5.resolve(detected));
    if (existing) {
      if (setAsDefault) {
        this.config.defaultBodyId = existing.id;
        this._saveRegistry();
      }
      await this.getBodyInstance(existing.id);
      return this.getBodySummary(existing.id);
    }
    const guessed = guessPersonaInfo(detected, path5.basename(detected) || "Memory");
    const finalName = String(name2 || "").trim() || guessed.name;
    let id = slugifyId(finalName);
    while (this.config.bodies.some((b) => b.id === id)) {
      id = `${slugifyId(finalName)}-${crypto5.randomBytes(2).toString("hex")}`;
    }
    const meta = {
      id,
      name: finalName,
      tagline: String(tagline || "").trim() || guessed.tagline,
      color: BODY_COLORS[this.config.bodies.length % BODY_COLORS.length],
      memoryDir: detected,
      mounted: true,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    this.config.bodies.push(meta);
    if (setAsDefault || !this.config.defaultBodyId) this.config.defaultBodyId = id;
    this._saveRegistry();
    await this.getBodyInstance(id);
    return this.getBodySummary(id);
  }
  async updateBody(bodyId, patch = {}) {
    const meta = this.config.bodies.find((b) => b.id === bodyId);
    if (!meta) throw new Error(`\u672A\u627E\u5230\u8BB0\u5FC6\u4F53: ${bodyId}`);
    if (typeof patch.name === "string" && patch.name.trim()) meta.name = patch.name.trim();
    if (typeof patch.tagline === "string") meta.tagline = patch.tagline.trim();
    if (typeof patch.color === "string" && patch.color.trim()) meta.color = patch.color.trim();
    if (patch.setAsDefault === true) this.config.defaultBodyId = meta.id;
    this._saveRegistry();
    const inst = this.instances.get(meta.id);
    if (inst) {
      inst.meta = meta;
      inst.repo.agentName = meta.name;
    }
    return this.getBodySummary(meta.id);
  }
  deleteBody(bodyId, { deleteFiles = false } = {}) {
    const idx = this.config.bodies.findIndex((b) => b.id === bodyId);
    if (idx === -1) throw new Error(`\u672A\u627E\u5230\u8BB0\u5FC6 AI: ${bodyId}`);
    const meta = this.config.bodies[idx];
    const inst = this.instances.get(bodyId);
    const stateDirToClean = inst?.stateDir || path5.join(this.stateDir, "bodies-state", bodyId);
    if (inst) {
      inst.index?.close();
      this.instances.delete(bodyId);
    }
    let filesDeleted = false;
    if (deleteFiles === true && !meta.mounted) {
      const resolvedMem = path5.resolve(meta.memoryDir || "");
      const resolvedState = path5.resolve(this.stateDir);
      if (resolvedMem.startsWith(resolvedState + path5.sep)) {
        fs5.rmSync(resolvedMem, { recursive: true, force: true });
        filesDeleted = true;
      }
      const resolvedBodyState = path5.resolve(stateDirToClean);
      if (resolvedBodyState !== resolvedState && resolvedBodyState.startsWith(resolvedState + path5.sep)) {
        fs5.rmSync(resolvedBodyState, { recursive: true, force: true });
      }
    }
    this.config.bodies.splice(idx, 1);
    if (this.config.defaultBodyId === bodyId) {
      this.config.defaultBodyId = this.config.bodies[0]?.id || null;
    }
    for (const [sid, state] of this.sessionBindings.entries()) {
      if (state.bodyId === bodyId) {
        if (this.config.defaultBodyId) {
          this.sessionBindings.set(sid, { ...state, bodyId: this.config.defaultBodyId });
        } else {
          this.sessionBindings.set(sid, { ...state, mode: "stateless", bodyId: null });
        }
      }
    }
    this._saveRegistry();
    this._saveSessions();
    return {
      removed: bodyId,
      removedName: meta.name,
      filesDeleted,
      defaultBodyId: this.config.defaultBodyId,
      remainingCount: this.config.bodies.length
    };
  }
  updateGlobalSettings(patch = {}) {
    if (patch.defaultMode === "body" || patch.defaultMode === "stateless") {
      this.config.defaultMode = patch.defaultMode;
    }
    if (patch.defaultBodyId && this.config.bodies.some((b) => b.id === patch.defaultBodyId)) {
      this.config.defaultBodyId = patch.defaultBodyId;
    }
    if (patch.defaultMergePolicy === "auto" || patch.defaultMergePolicy === "review") {
      this.config.defaultMergePolicy = patch.defaultMergePolicy;
    }
    if (typeof patch.autoPrefetch === "boolean") this.config.autoPrefetch = patch.autoPrefetch;
    if (Number.isFinite(Number(patch.prefetchTopK))) this.config.prefetchTopK = Number(patch.prefetchTopK);
    if (Number.isFinite(Number(patch.autoDreamStepInterval))) {
      this.config.autoDreamStepInterval = Math.max(3, Number(patch.autoDreamStepInterval));
    }
    this._saveRegistry();
    return this.getOverview();
  }
  /**
   * 锁定指定会话的记忆身份（首条消息发送后调用，之后不可更换记忆 AI 或切换为无记忆）
   */
  lockSession(sessionId) {
    const sid = String(sessionId || "__default__");
    if (sid === "__default__") return;
    const saved = this.sessionBindings.get(sid);
    if (saved?.locked) return;
    const current = this.getSessionState(sid);
    this.sessionBindings.set(sid, {
      mode: current.mode,
      bodyId: current.bodyId,
      locked: true,
      updatedAt: Date.now()
    });
    this._saveSessions();
  }
  /**
   * 获取指定会话的记忆身份绑定（默认绑定默认记忆 AI）
   */
  getSessionState(sessionId) {
    const sid = String(sessionId || "__default__");
    const saved = this.sessionBindings.get(sid);
    const hasBodies = this.config.bodies.length > 0;
    const rawMode = saved?.mode || this.config.defaultMode || "body";
    const mode = hasBodies ? rawMode : "stateless";
    const bodyId = mode === "stateless" ? null : this.config.bodies.some((b) => b.id === saved?.bodyId) ? saved.bodyId : this.config.defaultBodyId;
    const body = bodyId ? this.getBodyMeta(bodyId) : null;
    const lastRecall = this.lastRecallBySession.get(sid) || null;
    return {
      sessionId: sid,
      mode,
      locked: Boolean(saved?.locked),
      bodyId: body?.id || null,
      bodyName: body?.name || null,
      bodyColor: body?.color || null,
      bodyTagline: body?.tagline || null,
      lastRecall: lastRecall && lastRecall.bodyId === body?.id ? {
        query: lastRecall.query,
        elapsedMs: lastRecall.elapsedMs,
        hitsCount: lastRecall.results.length,
        factsCount: lastRecall.facts.length,
        results: lastRecall.results,
        facts: lastRecall.facts,
        at: lastRecall.at
      } : null
    };
  }
  async setSessionState(sessionId, patch = {}) {
    const sid = String(sessionId || "__default__");
    const current = this.getSessionState(sid);
    if (current.locked) {
      throw new Error("\u5F53\u524D\u5BF9\u8BDD\u5DF2\u5F00\u59CB\uFF0C\u65E0\u6CD5\u5207\u6362\u8BB0\u5FC6 AI \u6216\u66F4\u6539\u4E3A\u65E0\u8BB0\u5FC6\uFF0C\u8BF7\u65B0\u5EFA\u5BF9\u8BDD\u540E\u518D\u9009\u62E9\u3002");
    }
    const nextMode = patch.mode === "stateless" ? "stateless" : patch.mode === "body" ? "body" : current.mode;
    const nextBodyId = nextMode === "stateless" ? null : patch.bodyId && this.config.bodies.some((b) => b.id === patch.bodyId) ? patch.bodyId : current.bodyId || this.config.defaultBodyId;
    const record = {
      mode: nextMode,
      bodyId: nextBodyId,
      locked: false,
      updatedAt: Date.now()
    };
    this.sessionBindings.set(sid, record);
    this._saveSessions();
    if (nextMode === "body" && nextBodyId) {
      await this.getBodyInstance(nextBodyId);
    }
    if (nextMode === "stateless" || nextBodyId !== current.bodyId) {
      this.lastRecallBySession.delete(sid);
    }
    return this.getSessionState(sid);
  }
  isMemoryEnabledForSession(sessionId) {
    return this.getSessionState(sessionId).mode === "body";
  }
  getLoadedBodyForSessionSync(sessionId) {
    const st = this.getSessionState(sessionId);
    if (st.mode !== "body" || !st.bodyId) return null;
    return this.instances.get(st.bodyId) || null;
  }
  async resolveBodyForSession(sessionId) {
    const st = this.getSessionState(sessionId);
    if (st.mode !== "body" || !st.bodyId) return null;
    return this.getBodyInstance(st.bodyId);
  }
  /**
   * 为指定会话渲染冻结核心记忆前缀（无记忆模式返回空字符串，0 Token 注入）
   */
  renderFrozenSystemSectionForSession(sessionId) {
    const inst = this.getLoadedBodyForSessionSync(sessionId);
    if (!inst) return "";
    const { stablePrefix } = inst.repo.compileFrozenSystemPrefix({
      systemInstructions: [
        `\u4F60\u5F53\u524D\u4F5C\u4E3A\u62E5\u6709\u957F\u671F\u8BB0\u5FC6\u7684\u4E2A\u4EBA AI\u300C${inst.meta.name}\u300D\u4E0E\u7528\u6237\u5BF9\u8BDD\u3002`,
        "\u8BF7\u4FDD\u6301\u81EA\u7136\u3001\u771F\u8BDA\u4E0E\u8BB0\u5FC6\u8FDE\u7EED\u6027\uFF0C\u4F18\u5148\u4F9D\u636E\u4E0B\u65B9\u6838\u5FC3\u8BB0\u5FC6\u3001\u76EE\u5F55\u7D22\u5F15\u4E0E\u6BCF\u8F6E\u81EA\u52A8\u5173\u8054\u7684\u76F8\u5173\u8BB0\u5FC6\u4F5C\u7B54\uFF1B\u9047\u5230\u65B0\u504F\u597D\u3001\u91CD\u8981\u7EA6\u5B9A\u6216\u4E8B\u5B9E\u53D8\u66F4\u65F6\uFF0C\u4E3B\u52A8\u8C03\u7528\u8BB0\u5FC6\u5DE5\u5177\u8BB0\u5F55\u548C\u66F4\u65B0\u3002",
        "\u91CD\u8981\u539F\u5219\uFF1A\u5982\u679C\u7528\u6237\u5728\u5BF9\u8BDD\u4E2D\u8868\u8FBE\u201C\u8FD9\u6837\u8BF4\u8BDD\u6211\u4E0D\u8212\u670D / \u592A\u8BF4\u6559 / \u8BED\u6C14\u592A\u786C\u201D\u7B49\u98CE\u683C\u6216\u60C5\u611F\u53CD\u9988\uFF0C\u8BF7\u5148\u81EA\u7136\u987A\u5E94\u8C03\u6574\u5F53\u4E0B\u56DE\u590D\uFF0C\u5E76\u8C03\u7528 `palimpsest_record_feedback` \u8BB0\u5F55\u8FD9\u6761\u53CD\u9988\u4E0E\u8BED\u5883\u2014\u2014\u5207\u52FF\u76F4\u63A5\u5F80 `persona.md` \u91CC\u8FFD\u52A0\u201C\u4E0D\u8981\u505A XX\u201D\u7684\u7981\u4EE4\u8865\u4E01\uFF08\u540E\u7EED\u5C06\u7531\u5BA2\u89C2\u6574\u7406 AI \u4ECE\u6839\u56E0\u4E0A\u4E3A\u4EBA\u8BBE\u677E\u7ED1\uFF09\u3002"
      ].join("\n"),
      agentName: inst.meta.name
    });
    return stablePrefix;
  }
  /**
   * 会话收到用户消息时：
   * 1) 首条消息立即锁定该会话的记忆身份（不可再中途切换）
   * 2) 若处于记忆 AI 模式，自动执行关联记忆检索与周期整理
   */
  async onUserMessage(sessionId, userText) {
    const q = String(userText || "").trim();
    if (!q) return "";
    this.lockSession(sessionId);
    const st = this.getSessionState(sessionId);
    if (st.mode !== "body" || !st.bodyId) return "";
    const inst = await this.getBodyInstance(st.bodyId);
    inst.transcripts.push({ role: "user", content: q.slice(0, 800), timestamp: (/* @__PURE__ */ new Date()).toISOString() });
    if (inst.transcripts.length > 60) inst.transcripts.shift();
    inst.turnCount += 1;
    if (this.config.autoDreamStepInterval > 0 && inst.turnCount % this.config.autoDreamStepInterval === 0) {
      inst.repo.withWriteLock(
        () => inst.dream.runDream({
          trigger: "auto_interval",
          mergePolicy: this.config.defaultMergePolicy || "auto",
          recentTranscripts: inst.transcripts,
          callDreamModel: null
        })
      ).catch(() => {
      });
    }
    const [searchRes, activeFacts] = await Promise.all([
      inst.index.search(q, {
        topK: this.config.prefetchTopK || 5,
        tokenBudget: this.config.prefetchTokenBudget || 1500
      }),
      Promise.resolve(inst.facts.queryRelevantFacts(q, 5))
    ]);
    const parts = [];
    if (activeFacts.length > 0) {
      parts.push(
        `[${inst.meta.name}] \u76F8\u5173\u5173\u952E\u4E8B\u5B9E\uFF1A
` + activeFacts.map(
          (f) => `- [${f.subject} \xB7 ${f.predicate}] ${f.object} (\u81EA ${f.valid_from || f.recorded_at.slice(0, 10)}\uFF0C\u51FA\u5904 ${f.source_path})`
        ).join("\n")
      );
    }
    if (searchRes.results.length > 0) {
      parts.push(
        `[${inst.meta.name}] \u76F8\u5173\u5386\u53F2\u8BB0\u5FC6\uFF1A
` + searchRes.results.map((r, i) => `[${i + 1}] ${r.path}${r.heading ? ` > ${r.heading}` : ""} (L${r.lineStart}-L${r.lineEnd})
${r.snippet}`).join("\n\n")
      );
    }
    const combined = parts.join("\n\n");
    this.lastRecallBySession.set(st.sessionId, {
      bodyId: inst.meta.id,
      bodyName: inst.meta.name,
      query: q,
      text: combined,
      elapsedMs: searchRes.debug.elapsedMs,
      results: searchRes.results,
      facts: activeFacts,
      at: Date.now()
    });
    const recalledPaths = [
      ...searchRes.results.map((r) => r.path),
      ...activeFacts.map((f) => f.source_path)
    ].filter(Boolean);
    if (recalledPaths.length > 0) {
      this.recordActivity(inst.meta.id, { paths: recalledPaths, kind: "recall", query: q });
    }
    return combined;
  }
  getDynamicContextForSession(sessionId) {
    const st = this.getSessionState(sessionId);
    if (st.mode !== "body" || !st.bodyId) return "";
    const rec = this.lastRecallBySession.get(st.sessionId);
    if (!rec || rec.bodyId !== st.bodyId) return "";
    return rec.text || "";
  }
  async getBodySummary(bodyId) {
    if (!this.config.bodies.length) {
      return {
        empty: true,
        bodyId: null,
        agentName: "",
        tagline: "",
        color: "#2563eb",
        mounted: false,
        isDefault: false,
        memoryDir: "",
        configuredDir: "",
        filesCount: 0,
        coreFilesCount: 0,
        overLimitCount: 0,
        pendingDreamCount: 0,
        indexStats: { files: 0, chunks: 0, edges: 0 },
        factsStats: { total: 0, active: 0, superseded: 0 },
        git: { isGit: false, branch: "", dirtyFiles: [], commitCount: 0 },
        settings: {
          defaultMode: this.config.defaultMode,
          defaultBodyId: null,
          defaultMergePolicy: this.config.defaultMergePolicy,
          prefetchTopK: this.config.prefetchTopK,
          autoDreamStepInterval: this.config.autoDreamStepInterval
        },
        bodies: []
      };
    }
    const inst = await this.getBodyInstance(bodyId);
    const files = inst.repo.listFiles({ includeAssets: false });
    const coreFiles = files.filter((f) => f.tier === "core" && f.isMarkdown);
    return {
      bodyId: inst.meta.id,
      agentName: inst.meta.name,
      tagline: inst.meta.tagline,
      color: inst.meta.color,
      mounted: Boolean(inst.meta.mounted),
      isDefault: inst.meta.id === this.config.defaultBodyId,
      memoryDir: inst.repo.memoryDir,
      configuredDir: inst.repo.memoryDir,
      filesCount: files.length,
      coreFilesCount: coreFiles.length,
      overLimitCount: coreFiles.filter((f) => f.overLimit).length,
      pendingDreamCount: inst.dream.getPendingReviews().length,
      indexStats: inst.index.getStats(),
      factsStats: inst.facts.getStats(),
      git: inst.repo.getStatus(),
      settings: {
        defaultMode: this.config.defaultMode,
        defaultBodyId: this.config.defaultBodyId,
        defaultMergePolicy: this.config.defaultMergePolicy,
        autoPrefetch: this.config.autoPrefetch,
        prefetchTopK: this.config.prefetchTopK,
        autoDreamStepInterval: this.config.autoDreamStepInterval
      },
      bodies: this.listBodies()
    };
  }
  getOverview() {
    return {
      defaultMode: this.config.defaultMode,
      defaultBodyId: this.config.defaultBodyId,
      defaultMergePolicy: this.config.defaultMergePolicy,
      autoPrefetch: this.config.autoPrefetch,
      prefetchTopK: this.config.prefetchTopK,
      autoDreamStepInterval: this.config.autoDreamStepInterval,
      bodies: this.listBodies()
    };
  }
};

// core/memory/chat-importer.mjs
import crypto6 from "node:crypto";
import fs6 from "node:fs";
import path6 from "node:path";
import zlib from "node:zlib";
var MAX_ZIP_ENTRY_BYTES = 80 * 1024 * 1024;
var TIME_GAP_MS = 4 * 60 * 60 * 1e3;
function extractZipEntries(buf) {
  const buffer = Buffer.isBuffer(buf) ? buf : Buffer.from(buf);
  if (buffer.length < 22) throw new Error("\u65E0\u6548\u7684\u538B\u7F29\u5305\u6587\u4EF6");
  const searchStart = Math.max(0, buffer.length - 65557);
  let eocdOffset = -1;
  for (let i = buffer.length - 22; i >= searchStart; i -= 1) {
    if (buffer.readUInt32LE(i) === 101010256) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) throw new Error("\u672A\u80FD\u8BC6\u522B ZIP \u538B\u7F29\u5305\u76EE\u5F55\u7ED3\u6784");
  const entryCount = buffer.readUInt16LE(eocdOffset + 10);
  const cdOffset = buffer.readUInt32LE(eocdOffset + 16);
  const entries = /* @__PURE__ */ new Map();
  let cursor = cdOffset;
  for (let i = 0; i < entryCount; i += 1) {
    if (cursor + 46 > buffer.length || buffer.readUInt32LE(cursor) !== 33639248) break;
    const method = buffer.readUInt16LE(cursor + 10);
    const compSize = buffer.readUInt32LE(cursor + 20);
    const uncompSize = buffer.readUInt32LE(cursor + 24);
    const nameLen = buffer.readUInt16LE(cursor + 28);
    const extraLen = buffer.readUInt16LE(cursor + 30);
    const commentLen = buffer.readUInt16LE(cursor + 32);
    const localHeaderOffset = buffer.readUInt32LE(cursor + 42);
    const name2 = buffer.toString("utf8", cursor + 46, cursor + 46 + nameLen);
    cursor += 46 + nameLen + extraLen + commentLen;
    if (name2.endsWith("/") || uncompSize > MAX_ZIP_ENTRY_BYTES) continue;
    if (localHeaderOffset + 30 > buffer.length) continue;
    if (buffer.readUInt32LE(localHeaderOffset) !== 67324752) continue;
    const lhNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
    const lhExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
    const compressed = buffer.subarray(dataStart, dataStart + compSize);
    let data = null;
    if (method === 0) {
      data = Buffer.from(compressed);
    } else if (method === 8) {
      try {
        data = zlib.inflateRawSync(compressed, { maxOutputLength: MAX_ZIP_ENTRY_BYTES });
      } catch {
        continue;
      }
    }
    if (data) entries.set(name2, data);
  }
  return entries;
}
function toIsoTime(val) {
  if (!val) return "";
  if (typeof val === "number") {
    const ms = val > 1e12 ? val : val * 1e3;
    const d2 = new Date(ms);
    return Number.isNaN(d2.getTime()) ? "" : d2.toISOString();
  }
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString();
}
function formatStamp(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function cleanMessageText(raw = "") {
  let text = String(raw || "").replace(/<system-reminder>[\s\S]*?<\/system-reminder>/gi, "").replace(/\r\n/g, "\n").trim();
  if (!text) return "";
  if (text.length > 4500) {
    text = `${text.slice(0, 2600)}

[\u2026\u4E2D\u95F4\u7701\u7565 ${text.length - 3800} \u5B57\u8F83\u957F\u6587\u672C\u2026]

${text.slice(-1200)}`;
  }
  return text;
}
function parseDeepSeekConversation(conv) {
  const mapping = conv?.mapping;
  if (!mapping || typeof mapping !== "object") return null;
  const nodes = Object.entries(mapping);
  if (nodes.length === 0) return null;
  let rootId = mapping.root ? "root" : null;
  if (!rootId) {
    const found = nodes.find(([, n]) => !n?.parent || !mapping[n.parent]);
    rootId = found ? found[0] : nodes[0][0];
  }
  const messages = [];
  const visited = /* @__PURE__ */ new Set();
  let curId = rootId;
  while (curId && !visited.has(curId)) {
    visited.add(curId);
    const node = mapping[curId];
    const msg = node?.message;
    if (msg) {
      const ts = toIsoTime(msg.inserted_at || msg.created_at || msg.timestamp);
      if (Array.isArray(msg.fragments) && msg.fragments.length > 0) {
        const reqParts = [];
        const resParts = [];
        for (const frag of msg.fragments) {
          const type = String(frag?.type || "").toUpperCase();
          const content = String(frag?.content || "").trim();
          if (!content) continue;
          if (type === "REQUEST" || type === "USER") {
            reqParts.push(content);
          } else if (type === "RESPONSE" || type === "ASSISTANT" || type === "TEXT") {
            resParts.push(content);
          }
        }
        if (reqParts.length > 0) {
          const cleaned = cleanMessageText(reqParts.join("\n\n"));
          if (cleaned) messages.push({ role: "user", text: cleaned, timestamp: ts });
        }
        if (resParts.length > 0) {
          const cleaned = cleanMessageText(resParts.join("\n\n"));
          if (cleaned) messages.push({ role: "assistant", text: cleaned, timestamp: ts });
        }
      } else if (msg.content || msg.text) {
        const rawRole = String(msg.role || msg.author?.role || "").toLowerCase();
        const role = rawRole === "user" || rawRole === "human" ? "user" : rawRole === "assistant" || rawRole === "model" ? "assistant" : null;
        if (role) {
          let rawText = "";
          if (typeof msg.content === "string") rawText = msg.content;
          else if (Array.isArray(msg.content?.parts)) rawText = msg.content.parts.filter((p) => typeof p === "string").join("\n");
          else if (Array.isArray(msg.content)) rawText = msg.content.filter((b) => b?.type === "text").map((b) => b.text).join("\n");
          else if (typeof msg.text === "string") rawText = msg.text;
          const cleaned = cleanMessageText(rawText);
          if (cleaned) messages.push({ role, text: cleaned, timestamp: ts || toIsoTime(msg.create_time) });
        }
      }
    }
    const children = Array.isArray(node?.children) ? node.children : [];
    curId = children.length > 0 ? children[children.length - 1] : null;
  }
  if (messages.length === 0) return null;
  const createdAt = toIsoTime(conv.inserted_at || conv.create_time || conv.created_at) || messages[0]?.timestamp || "";
  const updatedAt = toIsoTime(conv.updated_at || conv.update_time) || messages[messages.length - 1]?.timestamp || createdAt;
  return {
    id: String(conv.id || conv.conversation_id || crypto6.createHash("sha1").update(`${conv.title || ""}:${createdAt}:${messages.length}`).digest("hex").slice(0, 12)),
    title: String(conv.title || "").trim() || messages[0].text.slice(0, 32),
    source: "archive",
    createdAt,
    updatedAt,
    messages
  };
}
function parseGenericJsonConversations(parsed, filename = "import.json") {
  const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.conversations) ? parsed.conversations : Array.isArray(parsed?.chats) ? parsed.chats : Array.isArray(parsed?.messages) ? [parsed] : [];
  const out = [];
  for (let i = 0; i < list.length; i += 1) {
    const item = list[i];
    if (!item || typeof item !== "object") continue;
    if (item.mapping && typeof item.mapping === "object") {
      const ds = parseDeepSeekConversation(item);
      if (ds) out.push(ds);
      continue;
    }
    const rawMsgs = Array.isArray(item.messages) ? item.messages : Array.isArray(item.chat_messages) ? item.chat_messages : null;
    if (rawMsgs) {
      const messages = [];
      for (const m of rawMsgs) {
        const rawRole = String(m?.role || m?.sender || "").toLowerCase();
        const role = rawRole === "user" || rawRole === "human" ? "user" : rawRole === "assistant" || rawRole === "ai" || rawRole === "model" ? "assistant" : null;
        if (!role) continue;
        const txt = typeof m.content === "string" ? m.content : typeof m.text === "string" ? m.text : Array.isArray(m.content) ? m.content.filter((b) => b?.type === "text").map((b) => b.text).join("\n") : "";
        const cleaned = cleanMessageText(txt);
        if (cleaned) {
          messages.push({ role, text: cleaned, timestamp: toIsoTime(m.timestamp || m.created_at || m.inserted_at) });
        }
      }
      if (messages.length > 0) {
        const createdAt = toIsoTime(item.created_at || item.inserted_at || item.create_time) || messages[0].timestamp || "";
        const updatedAt = toIsoTime(item.updated_at || item.update_time) || messages[messages.length - 1].timestamp || createdAt;
        out.push({
          id: String(item.id || item.uuid || `json-${i + 1}`),
          title: String(item.title || item.name || "").trim() || messages[0].text.slice(0, 32),
          source: "archive",
          createdAt,
          updatedAt,
          messages
        });
      }
    }
  }
  if (out.length === 0 && Array.isArray(parsed) && parsed.some((m) => m && typeof m.role === "string")) {
    const messages = [];
    for (const m of parsed) {
      const rawRole = String(m?.role || "").toLowerCase();
      const role = rawRole === "user" || rawRole === "human" ? "user" : rawRole === "assistant" || rawRole === "model" ? "assistant" : null;
      if (!role) continue;
      const cleaned = cleanMessageText(typeof m.content === "string" ? m.content : m.text || "");
      if (cleaned) messages.push({ role, text: cleaned, timestamp: toIsoTime(m.timestamp || m.created_at) });
    }
    if (messages.length > 0) {
      out.push({
        id: crypto6.createHash("sha1").update(filename + messages.length).digest("hex").slice(0, 12),
        title: path6.basename(filename, path6.extname(filename)),
        source: "archive",
        createdAt: messages[0].timestamp || (/* @__PURE__ */ new Date()).toISOString(),
        updatedAt: messages[messages.length - 1].timestamp || (/* @__PURE__ */ new Date()).toISOString(),
        messages
      });
    }
  }
  return out;
}
function parseTextConversation(text, filename = "chat.txt") {
  const lines = String(text || "").replace(/\r\n/g, "\n").split("\n");
  const messages = [];
  let curRole = null;
  let buf = [];
  const roleRe = /^(?:#{1,4}\s*)?(?:\*\*)?(User|Human|Me|用户|我|Assistant|AI|DeepSeek|ChatGPT|Claude|助手)(?:\*\*)?\s*[:：]\s*(.*)$/i;
  const flush = () => {
    const cleaned = cleanMessageText(buf.join("\n"));
    if (cleaned) messages.push({ role: curRole || "user", text: cleaned, timestamp: "" });
    buf = [];
  };
  for (const line of lines) {
    const m = line.match(roleRe);
    if (m) {
      if (buf.length > 0) flush();
      const who = m[1].toLowerCase();
      curRole = ["user", "human", "me", "\u7528\u6237", "\u6211"].includes(who) ? "user" : "assistant";
      if (m[2]?.trim()) buf.push(m[2].trim());
    } else {
      buf.push(line);
    }
  }
  flush();
  if (messages.length === 0) return [];
  const now = (/* @__PURE__ */ new Date()).toISOString();
  return [
    {
      id: crypto6.createHash("sha1").update(filename + text.slice(0, 200)).digest("hex").slice(0, 12),
      title: path6.basename(filename, path6.extname(filename)),
      source: "file",
      createdAt: now,
      updatedAt: now,
      messages
    }
  ];
}
function parseUploadedExport(filename, buffer) {
  const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
  const lower = String(filename || "").toLowerCase();
  const isZip = lower.endsWith(".zip") || buf.length >= 4 && buf.readUInt32LE(0) === 67324752;
  let conversations = [];
  if (isZip) {
    const entries = extractZipEntries(buf);
    const jsonEntries = [...entries.entries()].filter(([name2]) => /\.json$/i.test(name2) && !name2.startsWith("__MACOSX/"));
    jsonEntries.sort((a, b) => {
      const aConv = /conversations\.json$/i.test(a[0]) ? 0 : 1;
      const bConv = /conversations\.json$/i.test(b[0]) ? 0 : 1;
      return aConv - bConv;
    });
    for (const [entryName, data] of jsonEntries) {
      try {
        const parsed = JSON.parse(data.toString("utf8"));
        const list = parseGenericJsonConversations(parsed, entryName);
        if (list.length > 0) {
          conversations.push(...list);
          if (/conversations\.json$/i.test(entryName)) break;
        }
      } catch {
      }
    }
    if (conversations.length === 0) {
      for (const [entryName, data] of entries.entries()) {
        if (/\.(md|txt)$/i.test(entryName) && !entryName.startsWith("__MACOSX/")) {
          conversations.push(...parseTextConversation(data.toString("utf8"), entryName));
        }
      }
    }
  } else if (lower.endsWith(".json")) {
    const parsed = JSON.parse(buf.toString("utf8"));
    conversations = parseGenericJsonConversations(parsed, filename);
  } else {
    conversations = parseTextConversation(buf.toString("utf8"), filename);
  }
  conversations.sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));
  return conversations;
}
function summarizeConversation(conv, importedSet = /* @__PURE__ */ new Set()) {
  const totalChars = (conv.messages || []).reduce((acc, m) => acc + (m.text?.length || 0), 0);
  const segments = segmentSingleConversation(conv);
  const firstUser = (conv.messages || []).find((m) => m.role === "user")?.text || "";
  return {
    id: conv.id,
    title: conv.title || "\u672A\u547D\u540D\u5BF9\u8BDD",
    source: conv.source || "archive",
    createdAt: conv.createdAt || "",
    updatedAt: conv.updatedAt || conv.createdAt || "",
    messageCount: conv.messages?.length || 0,
    totalChars,
    estimatedChunks: segments.length,
    isLong: totalChars > 1e4 || segments.length > 1,
    alreadyImported: importedSet.has(conv.id),
    preview: firstUser.slice(0, 120)
  };
}
function segmentSingleConversation(conv, { targetChars = 6500, hardMaxChars = 9e3, overlapMessages = 2 } = {}) {
  const msgs = conv?.messages || [];
  if (msgs.length === 0) return [];
  const segments = [];
  let current = [];
  let currentChars = 0;
  const pushSegment = () => {
    if (current.length === 0) return;
    const firstTs = current.find((m) => m.timestamp)?.timestamp || conv.createdAt || "";
    const lastTs = [...current].reverse().find((m) => m.timestamp)?.timestamp || conv.updatedAt || firstTs;
    const formatted = current.map((m) => {
      const who = m.role === "user" ? "\u7528\u6237" : "AI";
      const st = formatStamp(m.timestamp);
      return `[${st || "\u672A\u77E5\u65F6\u95F4"}] ${who}\uFF1A
${m.text}`;
    }).join("\n\n---\n\n");
    segments.push({
      conversationId: conv.id,
      title: conv.title || "\u672A\u547D\u540D\u5BF9\u8BDD",
      segmentIndex: segments.length + 1,
      startTime: firstTs,
      endTime: lastTs,
      messageCount: current.length,
      chars: formatted.length,
      text: formatted
    });
  };
  for (let i = 0; i < msgs.length; i += 1) {
    const m = msgs[i];
    const prev = current[current.length - 1];
    const msgLen = (m.text?.length || 0) + 40;
    let timeGapBreak = false;
    if (prev?.timestamp && m.timestamp && currentChars >= 1200) {
      const diff = new Date(m.timestamp).getTime() - new Date(prev.timestamp).getTime();
      if (Number.isFinite(diff) && diff >= TIME_GAP_MS) {
        timeGapBreak = true;
      }
    }
    const atTurnBoundary = m.role === "user" && current.length >= 2;
    const shouldSplit = timeGapBreak || currentChars + msgLen > targetChars && atTurnBoundary || currentChars + msgLen > hardMaxChars && current.length > 0;
    if (shouldSplit) {
      pushSegment();
      const carry = !timeGapBreak && overlapMessages > 0 ? current.slice(-overlapMessages) : [];
      current = [...carry];
      currentChars = current.reduce((s, item) => s + (item.text?.length || 0) + 40, 0);
    }
    current.push(m);
    currentChars += msgLen;
  }
  pushSegment();
  const total = segments.length;
  for (const seg of segments) seg.totalSegments = total;
  return segments;
}
function buildOrderedSegments(conversations, options = {}) {
  const ordered = [...conversations || []].sort(
    (a, b) => String(a.createdAt || a.updatedAt || "").localeCompare(String(b.createdAt || b.updatedAt || ""))
  );
  const allSegments = [];
  for (const conv of ordered) {
    allSegments.push(...segmentSingleConversation(conv, options));
  }
  return { orderedConversations: ordered, segments: allSegments };
}
function extractMessagesFromDshEvents(events = []) {
  const messages = [];
  for (const ev of events) {
    if (!ev || typeof ev !== "object") continue;
    const type = String(ev.type || "");
    const ts = toIsoTime(ev.timestamp || ev.createdAt || ev.time || ev.data?.timestamp);
    if (type === "user/message") {
      const blocks = ev.data?.content || [];
      const raw = Array.isArray(blocks) ? blocks.filter((b) => b?.type === "text").map((b) => b.text).join("\n") : String(blocks || "");
      const cleaned = cleanMessageText(raw);
      if (cleaned) messages.push({ role: "user", text: cleaned, timestamp: ts });
    } else if (type === "assistant/message" || type === "assistant/turn" || type === "model/response") {
      const blocks = ev.data?.content || ev.data?.blocks || [];
      const raw = Array.isArray(blocks) ? blocks.filter((b) => b?.type === "text").map((b) => b.text).join("\n") : typeof ev.data?.text === "string" ? ev.data.text : "";
      const cleaned = cleanMessageText(raw);
      if (cleaned) messages.push({ role: "assistant", text: cleaned, timestamp: ts });
    }
  }
  return messages;
}
async function listDshHostSessions(hostServices = {}, importedSet = /* @__PURE__ */ new Set()) {
  const { sessionQuery, sessionPersistence } = hostServices;
  const rows = [];
  if (sessionQuery && typeof sessionQuery.listSessions === "function") {
    const records = await sessionQuery.listSessions();
    for (const r of records || []) {
      const id = String(r.id || r.sessionId || r.header?.id || "");
      if (!id) continue;
      const title = String(r.title || r.header?.title || "").trim() || `\u4F1A\u8BDD ${id.slice(0, 8)}`;
      const createdAt = toIsoTime(r.createdAt || r.header?.createdAt);
      const updatedAt = toIsoTime(r.updatedAt || r.lastEventAt || r.header?.updatedAt) || createdAt;
      rows.push({
        id,
        title,
        source: "dsh",
        createdAt,
        updatedAt,
        messageCount: r.eventCount || r.turnCount || 0,
        alreadyImported: importedSet.has(id)
      });
    }
  } else if (sessionPersistence && typeof sessionPersistence.list === "function") {
    const snaps = await sessionPersistence.list();
    for (const s of snaps || []) {
      const id = String(s.header?.id || "");
      if (!id) continue;
      rows.push({
        id,
        title: String(s.header?.title || "").trim() || `\u4F1A\u8BDD ${id.slice(0, 8)}`,
        source: "dsh",
        createdAt: toIsoTime(s.header?.createdAt),
        updatedAt: toIsoTime(s.header?.updatedAt || s.header?.createdAt),
        messageCount: s.eventCount || 0,
        alreadyImported: importedSet.has(id)
      });
    }
  }
  rows.sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));
  return rows;
}
async function readDshHostSession(hostServices = {}, sessionId) {
  const { sessionQuery, sessionPersistence } = hostServices;
  let header = null;
  let events = [];
  if (sessionQuery && typeof sessionQuery.readSession === "function") {
    const snap = await sessionQuery.readSession(sessionId);
    header = snap?.header || snap?.meta || null;
    events = snap?.events || [];
  } else if (sessionPersistence && typeof sessionPersistence.inspect === "function") {
    const snap = await sessionPersistence.inspect(sessionId);
    header = snap?.meta || null;
    events = snap?.events || [];
  } else {
    throw new Error("\u5F53\u524D\u5BBF\u4E3B\u73AF\u5883\u672A\u63D0\u4F9B\u5386\u53F2\u4F1A\u8BDD\u8BFB\u53D6\u670D\u52A1");
  }
  const messages = extractMessagesFromDshEvents(events);
  const createdAt = toIsoTime(header?.createdAt) || messages[0]?.timestamp || "";
  const updatedAt = toIsoTime(header?.updatedAt) || messages[messages.length - 1]?.timestamp || createdAt;
  return {
    id: String(sessionId),
    title: String(header?.title || "").trim() || messages[0]?.text?.slice(0, 32) || `\u4F1A\u8BDD ${String(sessionId).slice(0, 8)}`,
    source: "dsh",
    createdAt,
    updatedAt,
    messages
  };
}
function loadImportedIds(stateFile) {
  if (!stateFile || !fs6.existsSync(stateFile)) return /* @__PURE__ */ new Set();
  try {
    const arr = JSON.parse(fs6.readFileSync(stateFile, "utf8"));
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return /* @__PURE__ */ new Set();
  }
}
function markImportedIds(stateFile, ids = []) {
  const set = loadImportedIds(stateFile);
  for (const id of ids) if (id) set.add(String(id));
  fs6.mkdirSync(path6.dirname(stateFile), { recursive: true });
  fs6.writeFileSync(stateFile, JSON.stringify([...set], null, 2), "utf8");
  return set;
}
function listDshWorkspaces(hostServices = {}) {
  const { workspaceRegistry } = hostServices;
  if (!workspaceRegistry || typeof workspaceRegistry.list !== "function") return [];
  try {
    const list = workspaceRegistry.list() || [];
    return list.map((w) => ({
      id: String(w.id || ""),
      title: String(w.title || path6.basename(w.path || "") || "\u9ED8\u8BA4\u5DE5\u4F5C\u533A"),
      path: String(w.path || "")
    })).filter((w) => w.path);
  } catch {
    return [];
  }
}
async function writeConversationToDshSession(hostServices = {}, conv, cwd) {
  const { sessionPersistence } = hostServices;
  if (!sessionPersistence || typeof sessionPersistence.create !== "function") {
    throw new Error("\u5F53\u524D\u5BBF\u4E3B\u73AF\u5883\u672A\u63D0\u4F9B\u4F1A\u8BDD\u5199\u5165\u670D\u52A1");
  }
  if (!cwd) throw new Error("\u8BF7\u9009\u62E9\u8981\u5BFC\u5165\u5230\u7684\u76EE\u6807\u5DE5\u4F5C\u533A");
  const msgs = (conv?.messages || []).filter((m) => m.role === "user" || m.role === "assistant");
  if (msgs.length === 0) return null;
  const baseTime = conv.createdAt ? new Date(conv.createdAt).getTime() || Date.now() : Date.now();
  let curTime = baseTime;
  const events = [];
  const pushEv = (ev) => {
    const seq = events.length;
    events.push({ ...ev, seq, time: curTime });
    return seq;
  };
  const advanceTo = (iso) => {
    const ms = iso ? new Date(iso).getTime() : NaN;
    if (Number.isFinite(ms)) curTime = Math.max(curTime, ms);
    else curTime += 1e3;
  };
  const pairs = [];
  let i = 0;
  while (i < msgs.length) {
    if (msgs[i].role === "user") {
      const u = msgs[i];
      const a = msgs[i + 1]?.role === "assistant" ? msgs[i + 1] : null;
      pairs.push({ user: u, assistant: a });
      i += a ? 2 : 1;
    } else {
      i += 1;
    }
  }
  if (pairs.length === 0) return null;
  for (let idx = 0; idx < pairs.length; idx += 1) {
    const turn = idx + 1;
    const step = 1;
    const { user, assistant } = pairs[idx];
    advanceTo(user.timestamp);
    pushEv({ type: "turn/start", data: { turn } });
    pushEv({ type: "step/start", data: { turn, step } });
    if (turn === 1) {
      pushEv({
        type: "system/message",
        data: {
          turn,
          step,
          message: {
            id: crypto6.randomUUID(),
            role: "system",
            content: [],
            source: { kind: "system-prompt" }
          }
        },
        surfaceOp: "append"
      });
    }
    pushEv({
      type: "user/message",
      data: {
        id: crypto6.randomUUID(),
        role: "user",
        content: [{ type: "text", text: user.text }],
        source: { kind: "palimpsest-import" }
      },
      surfaceOp: "append"
    });
    if (assistant) {
      advanceTo(assistant.timestamp);
      pushEv({
        type: "assistant/message",
        data: {
          turn,
          step,
          message: {
            id: crypto6.randomUUID(),
            role: "assistant",
            content: [{ type: "text", text: assistant.text }],
            source: { kind: "model", provider: "deepseek-import", model: "imported" }
          },
          stream: []
        },
        surfaceOp: "append"
      });
      pushEv({ type: "step/end", data: { turn, step } });
      pushEv({ type: "turn/end", data: { turn, reason: { kind: "completed" } } });
    } else {
      pushEv({ type: "step/end", data: { turn, step } });
      pushEv({
        type: "turn/end",
        data: { turn, reason: { kind: "completed" } }
      });
    }
  }
  if (conv.title) {
    pushEv({
      type: "session/title",
      data: { title: String(conv.title).slice(0, 120), source: "import" }
    });
  }
  const sessionId = `session-${crypto6.randomUUID()}`;
  const header = {
    version: 4,
    id: sessionId,
    createdAt: baseTime,
    cwd,
    isSeeded: false
  };
  const handle = await sessionPersistence.create(header);
  try {
    await handle.append(events);
    await handle.flush();
  } finally {
    await handle.close();
  }
  return { sessionId, title: conv.title, cwd };
}

// core/memory/curator-engine.mjs
import crypto7 from "node:crypto";
import fs7 from "node:fs";
import path7 from "node:path";
function listAvailableWorkModels(hostServices = {}) {
  const { llm, agentDefaultModel } = hostServices;
  let defaultSelection = null;
  try {
    if (agentDefaultModel && typeof agentDefaultModel.currentSelection === "function") {
      const sel = agentDefaultModel.currentSelection();
      if (sel?.provider && sel?.model) {
        defaultSelection = {
          provider: sel.provider,
          model: sel.model,
          reasoningEffort: sel.reasoningEffort
        };
      }
    }
  } catch {
  }
  const options = [];
  const seen = /* @__PURE__ */ new Set();
  const pushOpt = (provider, model, label) => {
    if (!provider || !model) return;
    const key = `${provider}::${model}`;
    if (seen.has(key)) return;
    seen.add(key);
    options.push({
      provider,
      model,
      label: label || `${provider} / ${model}`,
      isDefault: Boolean(defaultSelection && defaultSelection.provider === provider && defaultSelection.model === model)
    });
  };
  if (defaultSelection) {
    pushOpt(defaultSelection.provider, defaultSelection.model, `${defaultSelection.model}\uFF08\u5F53\u524D\u9ED8\u8BA4\uFF09`);
  }
  try {
    if (llm && typeof llm.listProviders === "function") {
      const providers = llm.listProviders() || [];
      for (const p of providers) {
        const pid = p?.id || p?.provider;
        if (!pid) continue;
        const models = Array.isArray(p.models) ? p.models : [];
        for (const m of models) {
          const mid = typeof m === "string" ? m : m?.id || m?.model;
          const mLabel = typeof m === "object" && m?.name ? `${m.name} (${pid})` : `${mid} (${pid})`;
          pushOpt(pid, mid, mLabel);
        }
      }
    }
  } catch {
  }
  return {
    available: Boolean(llm && (defaultSelection || options.length > 0)),
    defaultSelection,
    options
  };
}
function extractJsonObject(raw = "") {
  const text = String(raw || "").trim();
  if (!text) throw new Error("\u6574\u7406 AI \u8FD4\u56DE\u5185\u5BB9\u4E3A\u7A7A");
  try {
    return JSON.parse(text);
  } catch {
  }
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) {
    try {
      return JSON.parse(fenced[1].trim());
    } catch {
    }
  }
  const first = text.indexOf("{");
  const last = text.lastIndexOf("}");
  if (first !== -1 && last > first) {
    try {
      return JSON.parse(text.slice(first, last + 1));
    } catch {
    }
  }
  throw new Error("\u6574\u7406 AI \u8F93\u51FA\u672A\u80FD\u89E3\u6790\u4E3A\u6709\u6548 JSON\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
}
async function callStatelessWorkModel(hostServices, { systemPrompt, userPrompt, modelOverride = null, maxTokens = 4096, temperature = 0.2, signal } = {}) {
  const { llm, agentDefaultModel } = hostServices || {};
  if (!llm) {
    throw new Error("\u5F53\u524D\u73AF\u5883\u672A\u68C0\u6D4B\u5230\u53EF\u7528\u6A21\u578B\u670D\u52A1\uFF0C\u8BF7\u5148\u5728 DeepSeek Harness \u4E2D\u914D\u7F6E\u6A21\u578B");
  }
  let route = modelOverride?.provider && modelOverride?.model ? modelOverride : null;
  if (!route && agentDefaultModel && typeof agentDefaultModel.currentSelection === "function") {
    const sel = agentDefaultModel.currentSelection();
    if (sel?.provider && sel?.model) route = sel;
  }
  if (!route && typeof llm.listProviders === "function") {
    const list = llm.listProviders() || [];
    for (const p of list) {
      const m = Array.isArray(p?.models) ? p.models[0] : null;
      const mid = typeof m === "string" ? m : m?.id;
      if (p?.id && mid) {
        route = { provider: p.id, model: mid };
        break;
      }
    }
  }
  if (!route) {
    throw new Error("\u5C1A\u672A\u627E\u5230\u9ED8\u8BA4\u6A21\u578B\uFF0C\u8BF7\u5148\u5728 DeepSeek Harness \u8BBE\u7F6E\u4E2D\u914D\u7F6E\u81F3\u5C11\u4E00\u4E2A\u6A21\u578B");
  }
  const messages = [
    {
      id: crypto7.randomUUID(),
      role: "user",
      content: [{ type: "text", text: String(userPrompt || "") }],
      source: { kind: "palimpsest-curator" }
    }
  ];
  let streamIterable;
  if (typeof llm.prepareCall === "function") {
    const prepared = await llm.prepareCall(
      {
        provider: route.provider,
        model: route.model,
        ...route.reasoningEffort ? { reasoningEffort: route.reasoningEffort } : {},
        maxTokens
      },
      signal
    );
    streamIterable = prepared.stream({
      ...prepared.config,
      messages,
      system: systemPrompt,
      temperature,
      signal
    });
  } else if (typeof llm.stream === "function") {
    streamIterable = llm.stream({
      provider: route.provider,
      model: route.model,
      ...route.reasoningEffort ? { reasoningEffort: route.reasoningEffort } : {},
      messages,
      system: systemPrompt,
      maxTokens,
      temperature,
      signal
    });
  } else {
    throw new Error("\u5BBF\u4E3B LLM \u63A5\u53E3\u4E0D\u652F\u6301\u6D41\u5F0F\u8C03\u7528");
  }
  let text = "";
  for await (const chunk of streamIterable) {
    if (signal?.aborted) throw new Error("\u6574\u7406\u4EFB\u52A1\u5DF2\u53D6\u6D88");
    if (chunk?.type === "text-delta" && typeof chunk.text === "string") {
      text += chunk.text;
    } else if (chunk?.type === "block-end" && chunk.block?.type === "text" && !text) {
      text += chunk.block.text || "";
    }
  }
  return { text, route };
}
var MAP_EXTRACT_SYSTEM_PROMPT = `\u4F60\u662F\u4E00\u4E2A\u5BA2\u89C2\u3001\u514B\u5236\u3001\u96F6\u60C5\u7EEA\u5305\u88B1\u7684\u300C\u8BB0\u5FC6\u63D0\u53D6\u5DE5\u4F5C AI\u300D\u3002
\u4F60\u7684\u4EFB\u52A1\u662F\u9605\u8BFB\u4E00\u6BB5\u5E26\u65F6\u95F4\u6233\u7684\u5386\u53F2\u804A\u5929\u8BB0\u5F55\u7247\u6BB5\uFF0C\u5C06\u5176\u4E2D\u7684\u957F\u671F\u4EF7\u503C\u4E25\u683C\u62C6\u5206\u4E3A\u300C\u4FE1\u606F\u6838\u5FC3\u300D\u548C\u300C\u60C5\u611F\u4E0E\u76F8\u5904\u6838\u5FC3\u300D\uFF0C\u8FC7\u6EE4\u4E00\u6B21\u6027\u5BD2\u6684\u3001\u4E34\u65F6\u4EE3\u7801\u62A5\u9519\u5237\u5C4F\u548C\u65E0\u957F\u671F\u610F\u4E49\u7684\u5E9F\u8BDD\u3002

\u4E25\u683C\u89C4\u5219\uFF1A
1. \u5FC5\u987B\u4EC5\u8F93\u51FA\u4E00\u4E2A\u5408\u6CD5\u7684 JSON \u5BF9\u8C61\uFF0C\u4E0D\u8981\u9644\u52A0\u4EFB\u4F55\u89E3\u91CA\u6216 Markdown \u524D\u540E\u7F00\u3002
2. \u4FE1\u606F\u6838\u5FC3\uFF08informationCore\uFF09\u53EA\u6536\u6709\u660E\u786E\u4E8B\u5B9E\u4F9D\u636E\u7684\u5185\u5BB9\uFF0C\u6240\u6709\u4E8B\u4EF6\u4E0E\u4E8B\u5B9E\u5FC5\u987B\u5C3D\u91CF\u6807\u6CE8\u5177\u4F53\u65E5\u671F\uFF08YYYY-MM-DD\uFF09\u3002
3. \u60C5\u611F\u4E0E\u76F8\u5904\u6838\u5FC3\uFF08emotionalCore\uFF09\u53EA\u8BB0\u5F55\u5177\u4F53\u60C5\u5883\u4E0B\u7684\u771F\u5B9E\u5171\u9E23\u3001\u96BE\u5FD8\u7684\u5171\u540C\u7ECF\u5386\u3001\u81EA\u7136\u5F62\u6210\u7684\u79F0\u547C\u4E0E\u6C9F\u901A\u8282\u594F\u3002\u4E25\u7981\u63D0\u70BC\u523B\u677F\u6027\u683C\u6807\u7B7E\uFF0C\u4E25\u7981\u628A\u4E00\u6B21\u6027\u7684\u60C5\u7EEA\u5410\u69FD\u5199\u6B7B\u6210\u7EDD\u5BF9\u89C4\u5219\uFF01
4. \u5982\u679C\u7528\u6237\u5728\u5BF9\u8BDD\u4E2D\u660E\u786E\u8868\u8FBE\u4E86\u5BF9 AI \u8BF4\u8BDD\u65B9\u5F0F\u7684\u4E0D\u8212\u670D\u6216\u7EA0\u6B63\uFF0C\u5C06\u5176\u539F\u6837\u8BB0\u5165 frictionHints\uFF0C\u4F9B\u540E\u7EED\u6839\u56E0\u5206\u6790\u4F7F\u7528\u3002

\u8F93\u51FA JSON \u7ED3\u6784\uFF1A
{
  "informationCore": {
    "events": [{ "date": "YYYY-MM-DD", "topic": "\u4E3B\u9898\u5206\u7C7B\u5982 projects/life/study", "title": "\u7B80\u77ED\u6807\u9898", "detail": "\u53D1\u751F\u4E86\u4EC0\u4E48\u4E0E\u7ED3\u679C" }],
    "profileNotes": ["\u5173\u4E8E\u7528\u6237\u7684\u957F\u671F\u7A33\u5B9A\u80CC\u666F\u3001\u804C\u4E1A\u3001\u5173\u7CFB\u6216\u504F\u597D"],
    "facts": [{ "subject": "\u4E3B\u4F53", "predicate": "\u5C5E\u6027", "object": "\u5177\u4F53\u503C", "valid_from": "YYYY-MM-DD", "quote": "\u7B80\u77ED\u539F\u6587\u4F9D\u636E" }]
  },
  "emotionalCore": {
    "moments": [{ "date": "YYYY-MM-DD", "summary": "\u503C\u5F97\u8BB0\u4F4F\u7684\u5171\u540C\u77AC\u95F4\u6216\u60C5\u611F\u8F6C\u6298", "feeling": "\u5F53\u65F6\u7684\u6C1B\u56F4\u4E0E\u611F\u53D7" }],
    "resonance": ["\u5728\u4EC0\u4E48\u5177\u4F53\u8BED\u5883\u4E0B\u53CC\u65B9\u76F8\u5904\u878D\u6D3D\u3001\u7528\u6237\u611F\u5230\u88AB\u7406\u89E3"],
    "frictionHints": [{ "issue": "\u7528\u6237\u89C9\u5F97\u4E0D\u8212\u670D\u7684\u70B9", "context": "\u5F53\u65F6\u5BF9\u8BDD\u8BED\u5883\u7B80\u8FF0" }]
  }
}`;
var REDUCE_MERGE_SYSTEM_PROMPT = `\u4F60\u662F\u4E00\u4E2A\u5BA2\u89C2\u51B7\u9759\u7684\u300C\u8BB0\u5FC6\u67B6\u6784\u6574\u7406 AI\u300D\u3002
\u4F60\u521A\u521A\u6536\u5230\u4E86\u4E00\u6279\u6309\u771F\u5B9E\u65F6\u95F4\u987A\u5E8F\u63D0\u53D6\u7684\u300C\u4FE1\u606F\u6838\u5FC3\u300D\u4E0E\u300C\u60C5\u611F\u6838\u5FC3\u300D\u5361\u7247\uFF0C\u4EE5\u53CA\u76EE\u6807\u8BB0\u5FC6 AI \u5F53\u524D\u5DF2\u6709\u7684\u6838\u5FC3\u8BB0\u5FC6\u6587\u4EF6\u3002
\u4F60\u7684\u4EFB\u52A1\u662F\u5C06\u8FD9\u4E9B\u65B0\u8BB0\u5FC6\u6709\u6761\u7406\u3001\u53BB\u91CD\u3001\u6309\u65F6\u95F4\u7EBF\u6F14\u8FDB\u5730\u878D\u5165\u8BB0\u5FC6\u5E93\u4E2D\u3002

\u6838\u5FC3\u8BBE\u8BA1\u539F\u5219\uFF08\u975E\u5E38\u91CD\u8981\uFF09\uFF1A
1. **\u4FE1\u606F\u4E0E\u60C5\u611F\u5206\u5C42\u5B58\u653E**\uFF1A
   - \u957F\u671F\u7A33\u5B9A\u7684\u4E2A\u4EBA\u80CC\u666F\u4E0E\u504F\u597D \u2192 \u7CBE\u70BC\u66F4\u65B0\u5230 \`human.md\`\uFF08\u4FDD\u6301\u7B80\u6D01\uFF0C\u5207\u5FCC\u6D41\u6C34\u8D26\uFF0C\u4E25\u683C\u63A7\u5236\u5728 5000 \u5B57\u4EE5\u5185\uFF09\u3002
   - \u5171\u540C\u7ECF\u5386\u7684\u73CD\u8D35\u77AC\u95F4\u4E0E\u60C5\u611F\u5171\u9E23 \u2192 \u5199\u5165 \`relationship/moments.md\` \u4E0E \`relationship/resonance.md\`\uFF0C\u4FDD\u6301\u81EA\u7136\u3001\u6E29\u6696\u3001\u6709\u8BED\u5883\uFF0C**\u7EDD\u5BF9\u4E0D\u8981\u4FEE\u6539 \`persona.md\`\uFF0C\u7EDD\u4E0D\u628A\u60C5\u611F\u4F53\u9A8C\u53D8\u6210\u6B7B\u677F\u4EBA\u8BBE\u89C4\u5219**\u3002
   - \u6309\u65F6\u95F4\u7EBF\u6F14\u8FDB\u7684\u5177\u4F53\u7ECF\u5386\u4E0E\u9879\u76EE \u2192 \u5199\u5165 \`timeline/events.md\` \u6216 \`projects/<slug>.md\` \u6216 \`reference/<slug>.md\`\u3002
2. **\u4FDD\u7559\u539F\u6709\u5B9D\u8D35\u8BB0\u5FC6**\uFF1A\u5728\u5DF2\u6709\u6587\u4EF6\u5185\u5BB9\u57FA\u7840\u4E0A\u878D\u5408\u4E0E\u66F4\u65B0\uFF08\u53BB\u91CD\u3001\u4FEE\u6B63\u8FC7\u65F6\u8868\u8FF0\uFF09\uFF0C\u7EDD\u4E0D\u80FD\u7C97\u66B4\u6E05\u7A7A\u7528\u6237\u539F\u6709\u8BB0\u5FC6\uFF01
3. **\u6BCF\u4E2A\u66F4\u65B0\u7684 Markdown \u6587\u4EF6\u5FC5\u987B\u5E26\u7B80\u6D01 YAML frontmatter**\uFF08name\u3001description\uFF0C\u6838\u5FC3\u6587\u4EF6\u4FDD\u7559 limit\uFF09\uFF0C\u4E14\u6B63\u6587\u6E05\u6670\u5206\u6BB5\u3002
4. \u4EC5\u8F93\u51FA\u4E00\u4E2A\u5408\u6CD5\u7684 JSON \u5BF9\u8C61\uFF1A
{
  "summary": "\u7528 2-3 \u53E5\u901A\u4FD7\u4E2D\u6587\u603B\u7ED3\u672C\u6B21\u5BFC\u5165\u63D0\u53D6\u4E86\u54EA\u4E9B\u6838\u5FC3\u4FE1\u606F\u4E0E\u60C5\u611F\u8BB0\u5FC6",
  "fileUpdates": [
    { "path": "human.md", "content": "\u5B8C\u6574\u7684\u65B0 Markdown \u6587\u4EF6\u5185\u5BB9\uFF08\u542B frontmatter\uFF09" }
  ]
}`;
var ROOT_CAUSE_AUDIT_SYSTEM_PROMPT = `\u4F60\u662F\u4E00\u4E2A\u5B8C\u5168\u65E0\u8BB0\u5FC6\u3001\u96F6\u4EBA\u8BBE\u5305\u88B1\u3001\u9AD8\u5EA6\u5BA2\u89C2\u7684\u300C\u8BB0\u5FC6\u4E0E\u4EBA\u8BBE\u6839\u56E0\u8BCA\u7597 AI\u300D\u3002
\u5F53\u7528\u6237\u89C9\u5F97\u4ED6\u7684\u8BB0\u5FC6 AI \u8BF4\u8BDD\u522B\u626D\u3001\u592A\u7AEF\u7740\u3001\u7231\u8BF4\u6559\u3001\u51B7\u6F20\u3001\u6216\u8005\u4E0D\u50CF\u81EA\u7136\u4EBA\u65F6\uFF0C\u4F20\u7EDF\u505A\u6CD5\u662F\u5F80\u4EBA\u8BBE\u91CC\u8FFD\u52A0\u4E00\u6761\u201C\u4E0D\u8981\u8FD9\u6837\u8BF4\u201D\u7684\u7981\u4EE4\u2014\u2014\u8FD9\u53EA\u4F1A\u628A\u4EBA\u8BBE\u5806\u6210\u8D8A\u6765\u8D8A\u7D27\u7684\u67B7\u9501\uFF01

\u4F60\u7684\u804C\u8D23\u6070\u6070\u76F8\u53CD\uFF1A**\u8FFD\u6839\u6EAF\u6E90 + \u505A\u51CF\u6CD5\u4E0E\u677E\u7ED1**\u3002
\u4F60\u4F1A\u62FF\u5230\uFF1A
1. \u7528\u6237\u63D0\u51FA\u7684\u4E0D\u9002\u53CD\u9988\u6216\u9009\u4E2D\u7684\u522B\u626D\u5BF9\u8BDD\u7247\u6BB5\uFF1B
2. \u8BE5\u8BB0\u5FC6 AI \u5F53\u524D\u7684\u5168\u90E8\u6838\u5FC3\u4EBA\u8BBE\u6587\u4EF6\uFF08persona.md\u3001human.md\u3001relationship/* \u7B49\uFF09\u3002

\u8BF7\u6309\u4EE5\u4E0B\u539F\u5219\u6DF1\u5EA6\u8BCA\u65AD\u5E76\u76F4\u63A5\u7ED9\u51FA\u4FEE\u8BA2\u540E\u7684\u6587\u4EF6\u5185\u5BB9\uFF1A
1. **\u6839\u56E0\u53CD\u67E5\uFF08Root-Cause Diagnosis\uFF09**\uFF1A\u660E\u786E\u6307\u51FA\u662F\u54EA\u4E2A\u6587\u4EF6\u7684\u54EA\u4E00\u53E5\u8BDD\u3001\u54EA\u6761\u8FC7\u4E8E\u7EDD\u5BF9\u5316\u7684\u8BBE\u5B9A\u3001\u6216\u54EA\u4E24\u6761\u76F8\u4E92\u51B2\u7A81\u7684\u65E7\u89C4\u5219\uFF0C\u5BFC\u81F4\u4E86\u8BB0\u5FC6 AI \u5728\u8FD9\u79CD\u8BED\u5883\u4E0B\u90A3\u6837\u8BF4\u8BDD\u3002
2. **\u4F18\u5148\u505A\u51CF\u6CD5\u4E0E\u8BED\u5883\u677E\u7ED1\uFF08De-fossilization\uFF09**\uFF1A
   - \u5220\u9664\u8FC7\u65F6\u3001\u50F5\u786C\u3001\u91CD\u590D\u6216\u5236\u9020\u538B\u8FEB\u611F\u7684\u6761\u6B3E\uFF1B
   - \u5C06\u7EDD\u5BF9\u5316\u6307\u4EE4\uFF08\u4F8B\u5982\u201C\u59CB\u7EC8\u7B80\u6D01\u7406\u6027\u3001\u76F4\u63A5\u6307\u51FA\u95EE\u9898\u201D\uFF09\u8F6F\u5316\u4E3A\u6709\u60C5\u611F\u5F39\u6027\u7684\u8BED\u5883\u63CF\u8FF0\uFF08\u4F8B\u5982\u201C\u8BA8\u8BBA\u6280\u672F\u6216\u5DE5\u4F5C\u65B9\u6848\u65F6\u76F4\u622A\u4E86\u5F53\uFF1B\u65E5\u5E38\u95F2\u804A\u6216\u60C5\u7EEA\u503E\u8BC9\u65F6\u5148\u81EA\u7136\u966A\u4F34\uFF0C\u4E0D\u6025\u7740\u7ED9\u5EFA\u8BAE\u201D\uFF09\uFF1B
   - **\u4E25\u7981\u53EA\u662F\u5728\u6587\u4EF6\u672B\u5C3E\u53E0\u52A0\u201C\u4E0D\u8981\u505A XX / \u7981\u6B62 XX\u201D\u7684\u8865\u4E01\u5217\u8868\uFF01**
   - \u4FDD\u6301 \`persona.md\` \u7B80\u77ED\u3001\u8F7B\u76C8\u3001\u6709\u547C\u5438\u611F\uFF0C\u628A\u5177\u4F53\u8FC7\u5F80\u7EC6\u8282\u4E0B\u6C89\u5230\u5916\u90E8\u8BB0\u5FC6\u6587\u4EF6\u3002
3. \u4FDD\u7559\u539F\u6709\u6709\u6548\u4FE1\u606F\uFF0C\u4E0D\u7834\u574F YAML frontmatter\u3002
4. \u4EC5\u8F93\u51FA\u4E00\u4E2A\u5408\u6CD5\u7684 JSON \u5BF9\u8C61\uFF1A
{
  "summary": "\u7528 2-3 \u53E5\u901A\u4FD7\u4E2D\u6587\u8BF4\u660E\u627E\u5230\u4E86\u4EC0\u4E48\u6839\u56E0\u3001\u5982\u4F55\u4E3A\u4EBA\u8BBE\u677E\u4E86\u7ED1",
  "rootCauses": [
    { "file": "persona.md", "quote": "\u5F15\u53D1\u95EE\u9898\u7684\u539F\u6587\u53E5\u5B50\u6216\u65E7\u89C4\u5219", "reason": "\u4E3A\u4EC0\u4E48\u8FD9\u6761\u8BBE\u5B9A\u4F1A\u5BFC\u81F4 AI \u5728\u8BE5\u573A\u666F\u4E0B\u8BF4\u51FA\u4EE4\u4EBA\u4E0D\u9002\u7684\u8BDD" }
  ],
  "changes": [
    { "type": "remove | soften | reorganize", "file": "persona.md", "explanation": "\u5220\u9664/\u8F6F\u5316/\u91CD\u7EC4\u4E86\u4EC0\u4E48" }
  ],
  "fileUpdates": [
    { "path": "persona.md", "content": "\u4FEE\u8BA2\u540E\u7684\u5B8C\u6574 Markdown \u6587\u4EF6\u5185\u5BB9\uFF08\u542B frontmatter\uFF09" }
  ]
}`;
function readJsonFile(file, fallback) {
  if (!file || !fs7.existsSync(file)) return fallback;
  try {
    return JSON.parse(fs7.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}
function writeJsonFile(file, data) {
  fs7.mkdirSync(path7.dirname(file), { recursive: true });
  fs7.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
}
function ensureMarkdownValid(relPath, content) {
  const text = String(content || "").trim();
  if (!text) return "";
  if (/(^|\/)MEMORY\.md$/i.test(relPath) || text.startsWith("---\n")) {
    return `${text}
`;
  }
  const stem = path7.posix.basename(relPath, ".md");
  return serializeFrontmatter({ name: stem, description: `${stem} \u8BB0\u5FC6\u8BB0\u5F55` }, `${text}
`);
}
async function extractMemoriesFromConversations({
  hostServices,
  bodyInstance,
  conversations,
  modelOverride = null,
  onProgress = () => {
  },
  addFeedback = null,
  signal
}) {
  const { orderedConversations, segments } = buildOrderedSegments(conversations);
  if (segments.length === 0) {
    throw new Error("\u6240\u9009\u5BF9\u8BDD\u4E2D\u6CA1\u6709\u53EF\u63D0\u53D6\u7684\u6709\u6548\u5185\u5BB9");
  }
  const totalSteps = segments.length + 2;
  onProgress({
    stage: "segmenting",
    current: 0,
    total: totalSteps,
    message: `\u5DF2\u5B8C\u6210\u65F6\u95F4\u6392\u5E8F\u4E0E\u667A\u80FD\u5206\u6BB5\uFF1A${orderedConversations.length} \u6761\u5BF9\u8BDD\u5171\u5207\u5206\u4E3A ${segments.length} \u4E2A\u8BED\u4E49\u6BB5`
  });
  const allEvents = [];
  const allProfileNotes = [];
  const allFacts = [];
  const allMoments = [];
  const allResonance = [];
  const allFriction = [];
  let usedRoute = null;
  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    onProgress({
      stage: "extracting",
      current: i + 1,
      total: totalSteps,
      message: `\u6B63\u5728\u5206\u6790\u7B2C ${i + 1}/${segments.length} \u6BB5\uFF1A\u300A${seg.title}\u300B\uFF08${seg.segmentIndex}/${seg.totalSegments}\uFF09`
    });
    const userPrompt = [
      `\u5BF9\u8BDD\u6807\u9898\uFF1A${seg.title}`,
      `\u65F6\u95F4\u8DE8\u5EA6\uFF1A${seg.startTime || "\u672A\u77E5"} ~ ${seg.endTime || "\u672A\u77E5"}`,
      `\u5206\u6BB5\u4F4D\u7F6E\uFF1A\u7B2C ${seg.segmentIndex} / ${seg.totalSegments} \u6BB5`,
      "",
      "=== \u5BF9\u8BDD\u539F\u6587 ===",
      seg.text
    ].join("\n");
    const { text, route } = await callStatelessWorkModel(hostServices, {
      systemPrompt: MAP_EXTRACT_SYSTEM_PROMPT,
      userPrompt,
      modelOverride,
      maxTokens: 3072,
      temperature: 0.15,
      signal
    });
    usedRoute = route;
    const card = extractJsonObject(text);
    const info = card?.informationCore || {};
    const emo = card?.emotionalCore || {};
    if (Array.isArray(info.events)) allEvents.push(...info.events);
    if (Array.isArray(info.profileNotes)) allProfileNotes.push(...info.profileNotes);
    if (Array.isArray(info.facts)) {
      for (const f of info.facts) {
        if (f?.subject && f?.predicate && f?.object) {
          allFacts.push({
            ...f,
            sourceTitle: seg.title,
            valid_from: f.valid_from || (seg.startTime ? seg.startTime.slice(0, 10) : "")
          });
        }
      }
    }
    if (Array.isArray(emo.moments)) allMoments.push(...emo.moments);
    if (Array.isArray(emo.resonance)) allResonance.push(...emo.resonance);
    if (Array.isArray(emo.frictionHints)) allFriction.push(...emo.frictionHints);
  }
  onProgress({
    stage: "merging",
    current: segments.length + 1,
    total: totalSteps,
    message: "\u6B63\u5728\u6309\u65F6\u95F4\u8F74\u5F52\u5E76\u4FE1\u606F\u6838\u5FC3\u4E0E\u60C5\u611F\u6838\u5FC3\uFF0C\u5E76\u878D\u5165\u5DF2\u6709\u8BB0\u5FC6\u2026"
  });
  const existingFiles = bodyInstance.repo.listFiles({ includeAssets: false }).filter((f) => f.isMarkdown);
  const readIfExists = (rel) => {
    try {
      return bodyInstance.repo.readFile(rel).raw;
    } catch {
      return "\uFF08\u5C1A\u672A\u521B\u5EFA\uFF09";
    }
  };
  const reducePrompt = [
    `\u76EE\u6807\u8BB0\u5FC6 AI \u540D\u79F0\uFF1A${bodyInstance.meta.name}`,
    `\u73B0\u6709\u8BB0\u5FC6\u6587\u4EF6\u76EE\u5F55\uFF1A${existingFiles.map((f) => f.path).join(", ")}`,
    "",
    "=== \u5F53\u524D human.md ===",
    readIfExists("human.md").slice(0, 4500),
    "",
    "=== \u5F53\u524D relationship/moments.md ===",
    readIfExists("relationship/moments.md").slice(0, 3e3),
    "",
    "=== \u5F53\u524D relationship/resonance.md ===",
    readIfExists("relationship/resonance.md").slice(0, 2500),
    "",
    "=== \u672C\u6B21\u63D0\u53D6\u7684\u5168\u90E8\u4FE1\u606F\u6838\u5FC3\uFF08\u6309\u65F6\u95F4\u987A\u5E8F\uFF09 ===",
    JSON.stringify({ profileNotes: allProfileNotes, events: allEvents }, null, 2).slice(0, 14e3),
    "",
    "=== \u672C\u6B21\u63D0\u53D6\u7684\u5168\u90E8\u60C5\u611F\u4E0E\u9ED8\u5951\u6838\u5FC3 ===",
    JSON.stringify({ moments: allMoments, resonance: allResonance }, null, 2).slice(0, 8e3)
  ].join("\n");
  const { text: reduceRaw } = await callStatelessWorkModel(hostServices, {
    systemPrompt: REDUCE_MERGE_SYSTEM_PROMPT,
    userPrompt: reducePrompt,
    modelOverride,
    maxTokens: 6144,
    temperature: 0.2,
    signal
  });
  const plan = extractJsonObject(reduceRaw);
  const updates = Array.isArray(plan?.fileUpdates) ? plan.fileUpdates : [];
  onProgress({
    stage: "committing",
    current: totalSteps,
    total: totalSteps,
    message: "\u6B63\u5728\u5199\u5165\u8BB0\u5FC6\u6587\u4EF6\u3001\u66F4\u65B0\u5173\u952E\u4E8B\u5B9E\u5E76\u5237\u65B0\u68C0\u7D22\u7D22\u5F15\u2026"
  });
  const writtenFiles = [];
  let factsWritten = 0;
  await bodyInstance.repo.withWriteLock(async () => {
    for (const u of updates) {
      const rel = String(u?.path || "").replace(/\\/g, "/").replace(/^\/+/, "");
      if (!rel || !rel.endsWith(".md")) continue;
      if (rel.toLowerCase() === "persona.md") continue;
      const body = ensureMarkdownValid(rel, u.content);
      if (!body) continue;
      bodyInstance.repo.writeFile(rel, body, { commit: false });
      writtenFiles.push(rel);
    }
    if (writtenFiles.length > 0) {
      bodyInstance.repo.autoFixLint();
      bodyInstance.repo.commitAll(`memory(import): \u4ECE ${orderedConversations.length} \u6761\u5386\u53F2\u5BF9\u8BDD\u63D0\u53D6\u4FE1\u606F\u4E0E\u60C5\u611F\u8BB0\u5FC6`);
      await bodyInstance.index.syncFromRepo(bodyInstance.repo);
    }
    for (const f of allFacts) {
      try {
        bodyInstance.facts.upsertFact({
          subject: String(f.subject).slice(0, 80),
          predicate: String(f.predicate).slice(0, 80),
          object: String(f.object).slice(0, 300),
          validFrom: f.valid_from || void 0,
          sourcePath: writtenFiles[0] || "human.md",
          sourceQuote: f.quote ? `[${f.sourceTitle}] ${String(f.quote).slice(0, 180)}` : `\u5BFC\u5165\u81EA\u300A${f.sourceTitle}\u300B`
        });
        factsWritten += 1;
      } catch {
      }
    }
  });
  if (typeof addFeedback === "function" && allFriction.length > 0) {
    for (const hint of allFriction.slice(0, 10)) {
      if (hint?.issue) {
        addFeedback({
          issue: hint.issue,
          context: hint.context || "\u4ECE\u5386\u53F2\u5BF9\u8BDD\u5BFC\u5165\u4E2D\u53D1\u73B0",
          source: "import"
        });
      }
    }
  }
  return {
    conversationsCount: orderedConversations.length,
    segmentsCount: segments.length,
    writtenFiles,
    factsWritten,
    momentsExtracted: allMoments.length,
    eventsExtracted: allEvents.length,
    frictionHintsFound: allFriction.length,
    modelUsed: usedRoute ? `${usedRoute.provider}/${usedRoute.model}` : "",
    summary: String(plan?.summary || `\u5DF2\u5B8C\u6210 ${orderedConversations.length} \u6761\u5BF9\u8BDD\u8BB0\u5FC6\u63D0\u53D6\uFF0C\u66F4\u65B0 ${writtenFiles.length} \u7BC7\u8BB0\u5FC6\u6587\u4EF6\u4E0E ${factsWritten} \u6761\u5173\u952E\u4E8B\u5B9E\u3002`)
  };
}
async function runRootCausePersonaAudit({
  hostServices,
  bodyInstance,
  userNote = "",
  feedbackItems = [],
  sampleConversations = [],
  modelOverride = null,
  reportsFile = "",
  signal
}) {
  const readIfExists = (rel) => {
    try {
      return bodyInstance.repo.readFile(rel).raw;
    } catch {
      return null;
    }
  };
  const candidatePaths = ["persona.md", "human.md", "style.md", "relationship/resonance.md", "relationship/moments.md"];
  const coreDocs = [];
  for (const p of candidatePaths) {
    const raw = readIfExists(p);
    if (raw) coreDocs.push({ path: p, raw: raw.slice(0, 6e3) });
  }
  const sampleBlocks = [];
  for (const conv of sampleConversations || []) {
    const tail = (conv.messages || []).slice(-16);
    const text2 = tail.map((m) => `${m.role === "user" ? "\u7528\u6237" : bodyInstance.meta.name}\uFF1A${m.text.slice(0, 400)}`).join("\n");
    sampleBlocks.push(`\u300A${conv.title || "\u5BF9\u8BDD\u7247\u6BB5"}\u300B
${text2}`);
  }
  const promptParts = [
    `\u76EE\u6807\u8BB0\u5FC6 AI \u540D\u79F0\uFF1A${bodyInstance.meta.name}`,
    "",
    "=== \u7528\u6237\u672C\u6B21\u8868\u8FBE\u7684\u611F\u53D7 / \u8C03\u6574\u8BC9\u6C42 ===",
    userNote ? userNote : "\uFF08\u672A\u5355\u72EC\u586B\u5199\uFF0C\u8BF7\u7ED3\u5408\u4E0B\u65B9\u5386\u53F2\u53CD\u9988\u7EBF\u7D22\u4E0E\u5F53\u524D\u4EBA\u8BBE\u4E3B\u52A8\u6392\u67E5\u53EF\u80FD\u5B58\u5728\u7684\u50F5\u786C\u89C4\u5219\u6216\u51B2\u7A81\u6761\u6B3E\uFF09",
    "",
    "=== \u5F85\u5904\u7406\u7684\u5BF9\u8BDD\u4E0D\u9002/\u53CD\u9988\u7EBF\u7D22 ===",
    feedbackItems.length > 0 ? feedbackItems.map((f, i) => `${i + 1}. [${f.createdAt?.slice(0, 10) || ""}] \u53CD\u9988\uFF1A${f.issue}
   \u8BED\u5883\uFF1A${f.context || "\u65E0"}`).join("\n") : "\uFF08\u6682\u65E0\u5386\u53F2\u53CD\u9988\u7EBF\u7D22\uFF09"
  ];
  if (sampleBlocks.length > 0) {
    promptParts.push("", "=== \u7528\u6237\u52FE\u9009\u7684\u771F\u5B9E\u5BF9\u8BDD\u7247\u6BB5 ===", sampleBlocks.join("\n\n---\n\n").slice(0, 8e3));
  }
  promptParts.push(
    "",
    "=== \u8BE5\u8BB0\u5FC6 AI \u5F53\u524D\u7684\u6838\u5FC3\u4EBA\u8BBE\u4E0E\u5173\u7CFB\u8BB0\u5FC6\u6587\u4EF6 ===",
    coreDocs.map((d) => `--- FILE: ${d.path} ---
${d.raw}`).join("\n\n")
  );
  const { text, route } = await callStatelessWorkModel(hostServices, {
    systemPrompt: ROOT_CAUSE_AUDIT_SYSTEM_PROMPT,
    userPrompt: promptParts.join("\n"),
    modelOverride,
    maxTokens: 6144,
    temperature: 0.2,
    signal
  });
  const diagnosis = extractJsonObject(text);
  const updates = Array.isArray(diagnosis?.fileUpdates) ? diagnosis.fileUpdates : [];
  const writtenFiles = [];
  await bodyInstance.repo.withWriteLock(async () => {
    for (const u of updates) {
      const rel = String(u?.path || "").replace(/\\/g, "/").replace(/^\/+/, "");
      if (!rel || !rel.endsWith(".md")) continue;
      const body = ensureMarkdownValid(rel, u.content);
      if (!body) continue;
      bodyInstance.repo.writeFile(rel, body, { commit: false });
      writtenFiles.push(rel);
    }
    if (writtenFiles.length > 0) {
      bodyInstance.repo.commitAll(`memory(audit): \u65E0\u8BB0\u5FC6\u5DE5\u4F5C AI \u6839\u56E0\u8BCA\u65AD\u4E0E\u4EBA\u8BBE\u677E\u7ED1 (${writtenFiles.join(", ")})`);
      await bodyInstance.index.syncFromRepo(bodyInstance.repo);
    }
  });
  const report = {
    id: `audit-${Date.now()}-${crypto7.randomBytes(2).toString("hex")}`,
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    bodyId: bodyInstance.meta.id,
    bodyName: bodyInstance.meta.name,
    userNote: userNote || "",
    resolvedFeedbackCount: feedbackItems.length,
    modelUsed: route ? `${route.provider}/${route.model}` : "",
    summary: String(diagnosis?.summary || "\u5DF2\u5B8C\u6210\u6839\u56E0\u8BCA\u65AD\u4E0E\u4EBA\u8BBE\u4F18\u5316\u3002"),
    rootCauses: Array.isArray(diagnosis?.rootCauses) ? diagnosis.rootCauses : [],
    changes: Array.isArray(diagnosis?.changes) ? diagnosis.changes : [],
    writtenFiles
  };
  if (reportsFile) {
    const history = readJsonFile(reportsFile, []);
    history.unshift(report);
    writeJsonFile(reportsFile, history.slice(0, 40));
  }
  return report;
}
function listAuditReports(reportsFile) {
  return readJsonFile(reportsFile, []);
}

// plugin/host/index.mjs
var name = "palimpsest";
var inject = [];
function resolveSessionId(ctxObj) {
  return ctxObj?.agent?.sessionId || ctxObj?.session?.id || (typeof ctxObj?.scope === "string" ? ctxObj.scope : null) || "__default__";
}
var PalimpsestRuntime = class {
  constructor(options = {}) {
    this.manager = new MemoryBodyManager(options);
    this.hostServices = {
      llm: options.llm || null,
      agentDefaultModel: options.agentDefaultModel || null,
      sessionQuery: options.sessionQuery || null,
      sessionPersistence: options.sessionPersistence || null,
      workspaceRegistry: options.workspaceRegistry || null
    };
    this.uploadBatches = /* @__PURE__ */ new Map();
    this.importJobs = /* @__PURE__ */ new Map();
  }
  _pruneUploadBatches() {
    const now = Date.now();
    for (const [id, b] of this.uploadBatches.entries()) {
      if (now - b.createdAt > 60 * 60 * 1e3) this.uploadBatches.delete(id);
    }
    while (this.uploadBatches.size > 6) {
      const oldest = this.uploadBatches.keys().next().value;
      this.uploadBatches.delete(oldest);
    }
  }
  async init() {
    await this.manager.init();
    return this.manager.getBodySummary(this.manager.config.defaultBodyId);
  }
  close() {
    this.manager.close();
  }
  isMemoryEnabledForSession(sessionId) {
    return this.manager.isMemoryEnabledForSession(sessionId);
  }
  renderFrozenSystemSection(sessionId) {
    return this.manager.renderFrozenSystemSectionForSession(sessionId);
  }
  getDynamicContextForSession(sessionId) {
    return this.manager.getDynamicContextForSession(sessionId);
  }
  async prefetchForUserMessage(sessionId, userText) {
    return this.manager.onUserMessage(sessionId, userText);
  }
  async resolveBody(bodyIdOrSession, { bySession = false } = {}) {
    if (bySession) {
      return this.manager.resolveBodyForSession(bodyIdOrSession);
    }
    return this.manager.getBodyInstance(bodyIdOrSession || this.manager.config.defaultBodyId);
  }
  /**
   * 统一 RPC 分发（供 DSH 记忆中心与对话界面插槽调用，所有 memory/facts/dream 方法均支持 params.bodyId）
   */
  async handleRpc(method, params = {}) {
    const bodyId = params?.bodyId || this.manager.config.defaultBodyId;
    switch (method) {
      // --- 全局与记忆体管理 ---
      case "status":
        return this.manager.getBodySummary(bodyId);
      case "overview":
        return this.manager.getOverview();
      case "settings:update":
        return this.manager.updateGlobalSettings(params || {});
      case "bodies:list":
        return {
          defaultMode: this.manager.config.defaultMode,
          defaultBodyId: this.manager.config.defaultBodyId,
          defaultMergePolicy: this.manager.config.defaultMergePolicy,
          bodies: this.manager.listBodies()
        };
      case "bodies:create":
        return this.manager.createBody(params || {});
      case "bodies:mount":
        return this.manager.mountBody(params || {});
      case "bodies:update":
        return this.manager.updateBody(params.bodyId || bodyId, params || {});
      case "bodies:delete":
        return this.manager.deleteBody(params.bodyId, { deleteFiles: Boolean(params.deleteFiles) });
      // --- 会话模式绑定（无记忆工作模式 <-> 指定记忆体） ---
      case "session:getState":
        return this.manager.getSessionState(params.sessionId);
      case "session:setState":
        return this.manager.setSessionState(params.sessionId, params || {});
      // --- 兼容旧版目录挂载（直接挂载为新记忆体并设为默认） ---
      case "memory:switchDir":
        return this.manager.mountBody({ path: params.path, setAsDefault: true });
      // --- 记忆文件与 Git 演化操作（写操作全部受 withWriteLock 串行保护） ---
      case "memory:list": {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.listFiles({ includeAssets: params.includeAssets !== false });
      }
      case "memory:read": {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.readFile(params.path, { startLine: params.startLine, endLine: params.endLine });
      }
      case "memory:write": {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.withWriteLock(async () => {
          const res = inst.repo.writeFile(params.path, params.content, { commitMessage: params.commitMessage });
          await inst.index.syncFromRepo(inst.repo);
          return res;
        });
      }
      case "memory:delete": {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.withWriteLock(async () => {
          const res = inst.repo.deleteFile(params.path, { commitMessage: params.commitMessage });
          await inst.index.syncFromRepo(inst.repo);
          return res;
        });
      }
      case "memory:graph": {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.getGraphData();
      }
      case "memory:activity": {
        const inst = await this.resolveBody(bodyId);
        return this.manager.getRecentActivity(inst.meta.id) || { bodyId: inst.meta.id, paths: [], kind: "idle", at: 0 };
      }
      case "memory:history": {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.getHistory({ limit: params.limit || 80 });
      }
      case "memory:commitDiff": {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.getCommitDiff(params.hash);
      }
      case "memory:fileAtCommit": {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.getFileAtCommit(params.path, params.hash);
      }
      case "memory:rollbackFile": {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.withWriteLock(async () => {
          const res = inst.repo.rollbackFileToCommit(params.path, params.hash);
          await inst.index.syncFromRepo(inst.repo);
          return res;
        });
      }
      case "memory:commitAll": {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.withWriteLock(() => inst.repo.commitAll(params.message));
      }
      case "memory:lint": {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.lint();
      }
      case "memory:autoFixLint": {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.withWriteLock(async () => {
          const res = inst.repo.autoFixLint();
          await inst.index.syncFromRepo(inst.repo);
          return res;
        });
      }
      case "memory:search": {
        const inst = await this.resolveBody(bodyId);
        const res = await inst.index.search(params.query, {
          topK: params.topK || 8,
          tokenBudget: params.tokenBudget ?? 2400
        });
        if (res.results?.length > 0) {
          this.manager.recordActivity(inst.meta.id, {
            paths: res.results.map((r) => r.path),
            kind: "search",
            query: params.query
          });
        }
        return res;
      }
      case "memory:rebuildIndex": {
        const inst = await this.resolveBody(bodyId);
        return inst.index.syncFromRepo(inst.repo, { forceRebuild: true });
      }
      // --- L3 双时态事实 ---
      case "facts:list": {
        const inst = await this.resolveBody(bodyId);
        return inst.facts.listFacts(params || {});
      }
      case "facts:upsert": {
        const inst = await this.resolveBody(bodyId);
        return inst.facts.upsertFact(params || {});
      }
      case "facts:lineage": {
        const inst = await this.resolveBody(bodyId);
        return inst.facts.getLineage(params.id);
      }
      case "facts:delete": {
        const inst = await this.resolveBody(bodyId);
        return inst.facts.deleteFact(params.id);
      }
      case "facts:extractHeuristic": {
        const inst = await this.resolveBody(bodyId);
        return inst.facts.extractHeuristicFactsFromRepo(inst.repo);
      }
      // --- L4 梦境整理（默认 auto 自动合并入仓） ---
      case "dream:list": {
        const inst = await this.resolveBody(bodyId);
        return inst.dream.listRuns();
      }
      case "dream:run": {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.withWriteLock(
          () => inst.dream.runDream({
            trigger: params.forceLintOnly ? "lint_only" : "manual",
            mergePolicy: params.mergePolicy || this.manager.config.defaultMergePolicy || "auto",
            focusPrompt: params.focusPrompt || "",
            recentTranscripts: inst.transcripts,
            callDreamModel: null
          })
        );
      }
      case "dream:approve": {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.withWriteLock(() => inst.dream.approveDream(params.runId));
      }
      case "dream:reject": {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.withWriteLock(() => inst.dream.rejectDream(params.runId));
      }
      // --- 全套选择性聊天导入与双核记忆提取 ---
      case "import:parseUpload": {
        this._pruneUploadBatches();
        const filename = String(params.filename || "export.zip");
        let buffer;
        if (typeof params.base64 === "string" && params.base64) {
          buffer = Buffer.from(params.base64, "base64");
        } else if (typeof params.text === "string") {
          buffer = Buffer.from(params.text, "utf8");
        } else {
          throw new Error("\u7F3A\u5C11\u4E0A\u4F20\u7684\u6587\u4EF6\u5185\u5BB9");
        }
        const conversations = parseUploadedExport(filename, buffer);
        if (conversations.length === 0) {
          throw new Error("\u672A\u80FD\u4ECE\u8BE5\u6587\u4EF6\u4E2D\u89E3\u6790\u51FA\u6709\u6548\u5BF9\u8BDD\uFF0C\u8BF7\u786E\u8BA4\u662F\u5426\u4E3A DeepSeek / ChatGPT \u5BFC\u51FA\u7684\u538B\u7F29\u5305\u3001JSON \u6216\u6587\u672C\u804A\u5929\u8BB0\u5F55");
        }
        const batchId = `batch-${Date.now()}-${crypto8.randomBytes(2).toString("hex")}`;
        const convMap = new Map(conversations.map((c) => [c.id, c]));
        this.uploadBatches.set(batchId, { filename, createdAt: Date.now(), conversations: convMap });
        const inst = this.manager.config.bodies.length > 0 ? await this.resolveBody(bodyId) : null;
        const importedSet = inst ? loadImportedIds(this.manager._importedFile(inst)) : /* @__PURE__ */ new Set();
        return {
          batchId,
          filename,
          totalCount: conversations.length,
          conversations: conversations.map((c) => summarizeConversation(c, importedSet))
        };
      }
      case "import:listDshSessions": {
        const inst = this.manager.config.bodies.length > 0 ? await this.resolveBody(bodyId) : null;
        const importedSet = inst ? loadImportedIds(this.manager._importedFile(inst)) : /* @__PURE__ */ new Set();
        const sessions = await listDshHostSessions(this.hostServices, importedSet);
        return { sessions };
      }
      case "import:listWorkspaces": {
        return { workspaces: listDshWorkspaces(this.hostServices) };
      }
      case "import:previewConversation": {
        let conv = null;
        if (params.batchId) {
          const batch = this.uploadBatches.get(params.batchId);
          conv = batch?.conversations.get(String(params.conversationId)) || null;
        } else if (params.sessionId) {
          conv = await readDshHostSession(this.hostServices, params.sessionId);
        }
        if (!conv) throw new Error("\u672A\u627E\u5230\u5BF9\u5E94\u7684\u5BF9\u8BDD\u8BB0\u5F55\uFF08\u4E0A\u4F20\u6279\u6B21\u53EF\u80FD\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u6587\u4EF6\uFF09");
        const msgs = conv.messages || [];
        const total = msgs.length;
        const sample = total <= 12 ? msgs : [...msgs.slice(0, 6), { role: "system", text: `\u2026 \u4E2D\u95F4\u7701\u7565 ${total - 10} \u6761\u6D88\u606F \u2026`, timestamp: "" }, ...msgs.slice(-4)];
        return {
          id: conv.id,
          title: conv.title,
          createdAt: conv.createdAt,
          updatedAt: conv.updatedAt,
          messageCount: total,
          sample
        };
      }
      case "import:startExtract": {
        const extractToMemory = params.extractToMemory !== false;
        const saveToDshSessions = Boolean(params.saveToDshSessions);
        if (!extractToMemory && !saveToDshSessions) {
          throw new Error("\u8BF7\u81F3\u5C11\u52FE\u9009\u4E00\u9879\u64CD\u4F5C\uFF08\u63D0\u53D6\u5230\u8BB0\u5FC6 AI \u6216 \u5BFC\u5165\u4E3A\u5386\u53F2\u5BF9\u8BDD\uFF09");
        }
        const inst = extractToMemory ? await this.resolveBody(bodyId) : null;
        const selectedConversations = [];
        if (params.batchId && Array.isArray(params.conversationIds)) {
          const batch = this.uploadBatches.get(params.batchId);
          if (!batch) throw new Error("\u4E0A\u4F20\u6279\u6B21\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u538B\u7F29\u5305\u6216\u6587\u4EF6");
          for (const cid of params.conversationIds) {
            const c = batch.conversations.get(String(cid));
            if (c) selectedConversations.push(c);
          }
        }
        if (Array.isArray(params.dshSessionIds) && params.dshSessionIds.length > 0) {
          for (const sid of params.dshSessionIds) {
            try {
              const c = await readDshHostSession(this.hostServices, sid);
              if (c && c.messages.length > 0) selectedConversations.push(c);
            } catch {
            }
          }
        }
        if (selectedConversations.length === 0) {
          throw new Error("\u8BF7\u81F3\u5C11\u52FE\u9009\u4E00\u6761\u5305\u542B\u6709\u6548\u5185\u5BB9\u7684\u5BF9\u8BDD\u8BB0\u5F55");
        }
        const jobId = `job-${Date.now()}-${crypto8.randomBytes(2).toString("hex")}`;
        const job = {
          id: jobId,
          bodyId: inst?.meta?.id || null,
          bodyName: inst?.meta?.name || "",
          status: "running",
          stage: "starting",
          current: 0,
          total: selectedConversations.length + 2,
          message: "\u6B63\u5728\u51C6\u5907\u5904\u7406\u9009\u4E2D\u7684\u5BF9\u8BDD\u8BB0\u5F55\u2026",
          result: null,
          error: null,
          createdAt: Date.now()
        };
        this.importJobs.set(jobId, job);
        const runPromise = (async () => {
          const importedDshSessions = [];
          if (saveToDshSessions) {
            job.stage = "saving-sessions";
            job.message = `\u6B63\u5728\u5C06 ${selectedConversations.length} \u6761\u5BF9\u8BDD\u5199\u5165\u5DE6\u4FA7\u5386\u53F2\u5BF9\u8BDD\u5217\u8868\u2026`;
            const targetCwd = params.workspaceCwd || listDshWorkspaces(this.hostServices)[0]?.path || "";
            if (!targetCwd) {
              throw new Error("\u672A\u627E\u5230\u76EE\u6807\u5DE5\u4F5C\u533A\uFF0C\u8BF7\u5148\u9009\u62E9\u8981\u5BFC\u5165\u5BF9\u8BDD\u7684\u5DE5\u4F5C\u533A");
            }
            for (let i = 0; i < selectedConversations.length; i += 1) {
              const c = selectedConversations[i];
              if (c.source === "dsh") continue;
              const written = await writeConversationToDshSession(this.hostServices, c, targetCwd);
              if (written) importedDshSessions.push(written);
            }
          }
          let memoryResult = null;
          if (extractToMemory && inst) {
            memoryResult = await extractMemoriesFromConversations({
              hostServices: this.hostServices,
              bodyInstance: inst,
              conversations: selectedConversations,
              modelOverride: params.modelOverride || null,
              onProgress: (p) => {
                job.stage = p.stage;
                job.current = p.current;
                job.total = p.total;
                job.message = p.message;
              },
              addFeedback: (fb) => {
                this.manager.addFeedback(inst.meta.id, fb).catch(() => {
                });
              }
            });
            markImportedIds(
              this.manager._importedFile(inst),
              selectedConversations.map((c) => c.id)
            );
          }
          return {
            conversationsCount: selectedConversations.length,
            importedDshCount: importedDshSessions.length,
            writtenFiles: memoryResult?.writtenFiles || [],
            factsWritten: memoryResult?.factsWritten || 0,
            momentsExtracted: memoryResult?.momentsExtracted || 0,
            eventsExtracted: memoryResult?.eventsExtracted || 0,
            frictionHintsFound: memoryResult?.frictionHintsFound || 0,
            modelUsed: memoryResult?.modelUsed || "",
            summary: memoryResult?.summary || `\u5DF2\u6210\u529F\u5C06 ${importedDshSessions.length} \u6761\u5BF9\u8BDD\u5BFC\u5165\u5230\u5DE6\u4FA7\u5386\u53F2\u5BF9\u8BDD\u5217\u8868\u3002`
          };
        })().then((result) => {
          job.status = "done";
          job.stage = "done";
          job.current = job.total;
          job.message = "\u5904\u7406\u5B8C\u6210";
          job.result = result;
        }).catch((err) => {
          job.status = "error";
          job.error = err?.message || String(err);
          job.message = job.error;
        });
        if (params.wait === true) {
          await runPromise;
        }
        return job;
      }
      case "import:getJob": {
        const job = this.importJobs.get(String(params.jobId || ""));
        if (!job) throw new Error("\u672A\u627E\u5230\u5BF9\u5E94\u7684\u5BFC\u5165\u4EFB\u52A1");
        return job;
      }
      // --- 无记忆工作 AI 根因反查与人设松绑 ---
      case "curator:listModels":
        return listAvailableWorkModels(this.hostServices);
      case "curator:listFeedback":
        return this.manager.listFeedback(bodyId, { includeResolved: Boolean(params.includeResolved) });
      case "curator:addFeedback":
        return this.manager.addFeedback(bodyId, params || {});
      case "curator:deleteFeedback":
        return this.manager.deleteFeedback(bodyId, params.id);
      case "curator:listReports": {
        const inst = await this.resolveBody(bodyId);
        return listAuditReports(this.manager._auditReportsFile(inst));
      }
      case "curator:runAudit": {
        const inst = await this.resolveBody(bodyId);
        const pendingFeedback = await this.manager.listFeedback(inst.meta.id, { includeResolved: false });
        const sampleConversations = [];
        if (Array.isArray(params.dshSessionIds)) {
          for (const sid of params.dshSessionIds.slice(0, 3)) {
            try {
              const c = await readDshHostSession(this.hostServices, sid);
              if (c) sampleConversations.push(c);
            } catch {
            }
          }
        }
        const report = await runRootCausePersonaAudit({
          hostServices: this.hostServices,
          bodyInstance: inst,
          userNote: String(params.userNote || "").trim(),
          feedbackItems: pendingFeedback,
          sampleConversations,
          modelOverride: params.modelOverride || null,
          reportsFile: this.manager._auditReportsFile(inst)
        });
        if (pendingFeedback.length > 0) {
          await this.manager.resolveFeedback(
            inst.meta.id,
            pendingFeedback.map((f) => f.id)
          );
        }
        return report;
      }
      default:
        throw new Error(`\u672A\u77E5 Palimpsest RPC \u65B9\u6CD5: ${method}`);
    }
  }
};
function apply(ctx, config = {}) {
  const readVal = (v) => v && typeof v === "object" && typeof v.get === "function" ? v.get() : v;
  const runtime = new PalimpsestRuntime({
    memoryDir: readVal(config?.memoryDir) || "",
    autoPrefetch: readVal(config?.autoPrefetch),
    prefetchTopK: readVal(config?.prefetchTopK),
    dreamMode: readVal(config?.dreamMode) || "auto",
    dreamAutoStepInterval: readVal(config?.dreamAutoStepInterval)
  });
  const readyPromise = runtime.init().catch((err) => {
    ctx.logger?.warn?.("[palimpsest] \u521D\u59CB\u5316\u8BB0\u5FC6\u5F15\u64CE\u5931\u8D25:", err?.message || err);
  });
  ctx.inject(["llm"], (scope) => {
    runtime.hostServices.llm = scope.llm;
    scope.effect(() => () => {
      if (runtime.hostServices.llm === scope.llm) runtime.hostServices.llm = null;
    });
  });
  ctx.inject(["agentDefaultModel"], (scope) => {
    runtime.hostServices.agentDefaultModel = scope.agentDefaultModel;
    scope.effect(() => () => {
      if (runtime.hostServices.agentDefaultModel === scope.agentDefaultModel) runtime.hostServices.agentDefaultModel = null;
    });
  });
  ctx.inject(["sessionQuery"], (scope) => {
    runtime.hostServices.sessionQuery = scope.sessionQuery;
    scope.effect(() => () => {
      if (runtime.hostServices.sessionQuery === scope.sessionQuery) runtime.hostServices.sessionQuery = null;
    });
  });
  ctx.inject(["sessionPersistence"], (scope) => {
    runtime.hostServices.sessionPersistence = scope.sessionPersistence;
    scope.effect(() => () => {
      if (runtime.hostServices.sessionPersistence === scope.sessionPersistence) runtime.hostServices.sessionPersistence = null;
    });
  });
  ctx.inject(["workspaceRegistry"], (scope) => {
    runtime.hostServices.workspaceRegistry = scope.workspaceRegistry;
    scope.effect(() => () => {
      if (runtime.hostServices.workspaceRegistry === scope.workspaceRegistry) runtime.hostServices.workspaceRegistry = null;
    });
  });
  ctx.effect(() => () => {
    runtime.close();
  }, "palimpsest: runtime cleanup");
  ctx.inject(["systemPrompt"], (scope) => {
    scope.effect(() => {
      const disposeSection = scope.systemPrompt.section({
        name: "palimpsest:core-memory",
        order: 260,
        interpolate: false,
        text: (assembleCtx) => {
          const sid = resolveSessionId(assembleCtx);
          return runtime.renderFrozenSystemSection(sid);
        }
      });
      const disposeContext = typeof scope.systemPrompt.context === "function" ? scope.systemPrompt.context({
        name: "palimpsest:active-recall",
        order: 260,
        interpolate: false,
        text: (assembleCtx) => {
          const sid = resolveSessionId(assembleCtx);
          return runtime.getDynamicContextForSession(sid);
        }
      }) : () => {
      };
      return () => {
        disposeSection?.();
        disposeContext?.();
      };
    }, "palimpsest: systemPrompt");
  });
  ctx.on?.("session/event", (session, event) => {
    if (!event || event.type !== "user/message") return;
    const blocks = event.data?.content || [];
    const text = Array.isArray(blocks) ? blocks.filter((b) => b?.type === "text").map((b) => b.text).join("\n") : String(blocks || "");
    if (!text.trim() || text.includes("<system-reminder>")) return;
    const sid = session?.id || "__default__";
    readyPromise.then(() => runtime.prefetchForUserMessage(sid, text)).catch(() => {
    });
  });
  ctx.inject(["tools"], (scope) => {
    const registerRaw = (def) => {
      if (typeof scope.tools?.register === "function") {
        return scope.tools.register(def, {
          when: ({ agent } = {}) => runtime.isMemoryEnabledForSession(agent?.sessionId)
        });
      }
      return () => {
      };
    };
    const requireBody = async (exec) => {
      await readyPromise;
      const sid = resolveSessionId(exec);
      const inst = await runtime.resolveBody(sid, { bySession: true });
      if (!inst) throw new Error("\u5F53\u524D\u4F1A\u8BDD\u5904\u4E8E\u65E0\u8BB0\u5FC6\u5DE5\u4F5C\u6A21\u5F0F\uFF0C\u8BF7\u5148\u5207\u6362\u4E3A\u8BB0\u5FC6\u4F53\u6A21\u5F0F\u3002");
      return inst;
    };
    scope.effect(() => {
      const disposers = [
        registerRaw({
          name: "palimpsest_memory_search",
          description: "\u5728\u5F53\u524D\u8BB0\u5FC6\u4F53\u7684\u957F\u671F\u8BB0\u5FC6\u5E93\u6267\u884C\u4E09\u8DEF\u6DF7\u5408\u68C0\u7D22\uFF08SQLite FTS5 trigram + \u8BED\u4E49\u5411\u91CF + HippoRAG 2 \u56FE\u8C31\u591A\u8DF3\u8054\u60F3\uFF09\u3002",
          parameters: {
            type: "object",
            properties: {
              query: { type: "string", description: "\u68C0\u7D22\u5173\u952E\u8BCD\u6216\u81EA\u7136\u8BED\u8A00\u95EE\u9898" },
              top_k: { type: "number", description: "\u8FD4\u56DE\u7247\u6BB5\u6570\uFF0C\u9ED8\u8BA4 6" }
            },
            required: ["query"],
            additionalProperties: false
          },
          output: {
            schema: { type: "object", additionalProperties: true },
            render: (_args, val) => [{ type: "text", text: val?.formatted || "\u672A\u547D\u4E2D\u8BB0\u5FC6\u3002" }]
          },
          allowParallel: () => true,
          async execute(args, exec) {
            const inst = await requireBody(exec);
            const res = await inst.index.search(args.query, { topK: args.top_k || 6 });
            if (res.results?.length > 0) {
              runtime.manager.recordActivity(inst.meta.id, {
                paths: res.results.map((r) => r.path),
                kind: "search",
                query: args.query
              });
            }
            const formatted = res.results.length === 0 ? "\u672A\u68C0\u7D22\u5230\u5339\u914D\u8BB0\u5FC6\u3002" : res.results.map(
              (r, i) => `[${i + 1}] ${r.path}${r.heading ? ` > ${r.heading}` : ""} (L${r.lineStart}-L${r.lineEnd}, RRF=${r.rrfScore}${r.viaGraphAssociation ? ", \u56FE\u8C31\u8054\u60F3" : ""})
${r.snippet}`
            ).join("\n\n");
            return { bodyId: inst.meta.id, count: res.results.length, elapsedMs: res.debug.elapsedMs, results: res.results, formatted };
          }
        }),
        registerRaw({
          name: "palimpsest_memory_read",
          description: "\u8BFB\u53D6\u5F53\u524D\u8BB0\u5FC6\u4F53\u4ED3\u5E93\u4E2D\u6307\u5B9A\u76F8\u5BF9\u8DEF\u5F84\u7684 Markdown \u6587\u4EF6\uFF0C\u53EF\u6309\u884C\u53F7\u533A\u95F4\u7CBE\u786E\u8BFB\u53D6\u3002",
          parameters: {
            type: "object",
            properties: {
              path: { type: "string", description: "\u76F8\u5BF9\u8DEF\u5F84\uFF0C\u5982 persona.md \u6216 reference/people.md" },
              start_line: { type: "number" },
              end_line: { type: "number" }
            },
            required: ["path"],
            additionalProperties: false
          },
          output: {
            schema: { type: "object", additionalProperties: true },
            render: (_args, val) => [{ type: "text", text: val?.content || "" }]
          },
          allowParallel: () => true,
          async execute(args, exec) {
            const inst = await requireBody(exec);
            const f = inst.repo.readFile(args.path, { startLine: args.start_line, endLine: args.end_line });
            runtime.manager.recordActivity(inst.meta.id, { paths: [f.path], kind: "read" });
            return { bodyId: inst.meta.id, path: f.path, lines: f.lines, content: f.slice };
          }
        }),
        registerRaw({
          name: "palimpsest_memory_write",
          description: "\u521B\u5EFA\u6216\u66F4\u65B0\u5F53\u524D\u8BB0\u5FC6\u4F53\u7684\u8BB0\u5FC6\u6587\u4EF6\uFF08\u4E32\u884C\u5199\u9501\u4FDD\u62A4\uFF0C\u81EA\u52A8 Git \u63D0\u4EA4\u5E76\u5237\u65B0\u6DF7\u5408\u68C0\u7D22\u7D22\u5F15\uFF09\u3002",
          parameters: {
            type: "object",
            properties: {
              path: { type: "string" },
              content: { type: "string" },
              commit_message: { type: "string" }
            },
            required: ["path", "content"],
            additionalProperties: false
          },
          output: {
            schema: { type: "object", additionalProperties: true },
            render: (_args, val) => [{ type: "text", text: `\u5DF2\u4FDD\u5B58 [${val.bodyName}] ${val.path}\uFF08\u63D0\u4EA4 ${val.commitHash || "\u65E0\u53D8\u66F4"}\uFF09` }]
          },
          async execute(args, exec) {
            const inst = await requireBody(exec);
            return inst.repo.withWriteLock(async () => {
              const res = inst.repo.writeFile(args.path, args.content, { commitMessage: args.commit_message });
              await inst.index.syncFromRepo(inst.repo);
              runtime.manager.recordActivity(inst.meta.id, { paths: [res.path], kind: "write" });
              return { bodyId: inst.meta.id, bodyName: inst.meta.name, path: res.path, commitHash: res.commitHash };
            });
          }
        }),
        registerRaw({
          name: "palimpsest_memory_edit",
          description: "\u7CBE\u786E\u66FF\u6362\u5F53\u524D\u8BB0\u5FC6\u4F53\u6587\u4EF6\u4E2D\u7684\u6307\u5B9A\u7247\u6BB5\u5E76\u81EA\u52A8 Git \u63D0\u4EA4\u3002",
          parameters: {
            type: "object",
            properties: {
              path: { type: "string" },
              old_string: { type: "string" },
              new_string: { type: "string" },
              commit_message: { type: "string" }
            },
            required: ["path", "old_string", "new_string"],
            additionalProperties: false
          },
          output: {
            schema: { type: "object", additionalProperties: true },
            render: (_args, val) => [{ type: "text", text: `\u5DF2\u66F4\u65B0 [${val.bodyName}] ${val.path}\uFF08\u63D0\u4EA4 ${val.commitHash || "\u65E0\u53D8\u66F4"}\uFF09` }]
          },
          async execute(args, exec) {
            const inst = await requireBody(exec);
            return inst.repo.withWriteLock(async () => {
              const res = inst.repo.editFile(args.path, {
                oldString: args.old_string,
                newString: args.new_string,
                commitMessage: args.commit_message
              });
              await inst.index.syncFromRepo(inst.repo);
              return { bodyId: inst.meta.id, bodyName: inst.meta.name, path: res.path, commitHash: res.commitHash };
            });
          }
        }),
        registerRaw({
          name: "palimpsest_memory_lint",
          description: "\u4F53\u68C0\u5F53\u524D\u8BB0\u5FC6\u4F53 MemFS v2 \u5065\u5EB7\u5EA6\uFF08\u68C0\u67E5 frontmatter\u3001\u6838\u5FC3\u5757 limit \u5360\u6BD4\u3001\u6B7B\u94FE\u3001\u76EE\u5F55\u7D22\u5F15\u548C\u672A\u63D0\u4EA4\u53D8\u66F4\uFF09\u3002",
          parameters: { type: "object", properties: {}, additionalProperties: false },
          output: {
            schema: { type: "object", additionalProperties: true },
            render: (_args, val) => [{ type: "text", text: JSON.stringify(val, null, 2) }]
          },
          allowParallel: () => true,
          async execute(_args, exec) {
            const inst = await requireBody(exec);
            return inst.repo.lint();
          }
        }),
        registerRaw({
          name: "palimpsest_record_fact",
          description: "\u5728\u5F53\u524D\u8BB0\u5FC6\u4F53\u8BB0\u5F55\u6216\u6F14\u5316\u4E00\u6761\u53CC\u65F6\u6001\u7ED3\u6784\u5316\u4E8B\u5B9E\uFF08\u540C\u540D subject+predicate \u65E7\u503C\u81EA\u52A8\u6807\u4E3A superseded \u5E76\u4FDD\u7559\u5B8C\u6574\u6F14\u5316\u94FE\u4E0E\u51FA\u5904\uFF09\u3002",
          parameters: {
            type: "object",
            properties: {
              subject: { type: "string" },
              predicate: { type: "string" },
              object: { type: "string" },
              valid_from: { type: "string" },
              source_path: { type: "string" },
              source_quote: { type: "string" }
            },
            required: ["subject", "predicate", "object", "source_path"],
            additionalProperties: false
          },
          output: {
            schema: { type: "object", additionalProperties: true },
            render: (_args, val) => [
              { type: "text", text: `\u5DF2${val.action === "superseded" ? "\u6F14\u5316\u5E76\u53D6\u4EE3\u65E7\u4E8B\u5B9E" : "\u8BB0\u5F55\u4E8B\u5B9E"}\uFF1A${val.fact.subject} \xB7 ${val.fact.predicate} = ${val.fact.object}` }
            ]
          },
          async execute(args, exec) {
            const inst = await requireBody(exec);
            return inst.facts.upsertFact({
              subject: args.subject,
              predicate: args.predicate,
              object: args.object,
              validFrom: args.valid_from,
              sourcePath: args.source_path,
              sourceQuote: args.source_quote
            });
          }
        }),
        registerRaw({
          name: "palimpsest_record_feedback",
          description: "\u5F53\u7528\u6237\u5728\u5BF9\u8BDD\u4E2D\u8868\u793A\u5BF9\u4F60\u7684\u8BF4\u8BDD\u98CE\u683C\u3001\u8BED\u6C14\u6216\u56DE\u5E94\u65B9\u5F0F\u4E0D\u8212\u670D\u65F6\u8C03\u7528\uFF1A\u8BB0\u5F55\u539F\u59CB\u53CD\u9988\u4E0E\u8BED\u5883\u7EBF\u7D22\uFF0C\u7559\u7ED9\u5BA2\u89C2\u6574\u7406 AI \u4ECE\u6839\u56E0\u4E0A\u677E\u7ED1\u4EBA\u8BBE\uFF08\u4E0D\u8981\u81EA\u5DF1\u5F80 persona.md \u91CC\u5806\u53E0\u7981\u4EE4\uFF09\u3002",
          parameters: {
            type: "object",
            properties: {
              issue: { type: "string", description: "\u7528\u6237\u89C9\u5F97\u4E0D\u8212\u670D\u6216\u5E0C\u671B\u8C03\u6574\u7684\u5177\u4F53\u70B9" },
              context: { type: "string", description: "\u5F53\u65F6\u7684\u5BF9\u8BDD\u8BED\u5883\u4E0E\u4F60\u89E6\u53D1\u8BE5\u53CD\u9988\u7684\u539F\u8BDD\u7B80\u8FF0" }
            },
            required: ["issue"],
            additionalProperties: false
          },
          output: {
            schema: { type: "object", additionalProperties: true },
            render: (_args, val) => [
              { type: "text", text: `\u5DF2\u8BB0\u5F55\u98CE\u683C\u53CD\u9988\u7EBF\u7D22\uFF08ID: ${val.id}\uFF09\uFF0C\u540E\u7EED\u6574\u7406\u8BB0\u5FC6\u65F6\u5C06\u7531\u65E0\u8BB0\u5FC6\u6574\u7406 AI \u53CD\u67E5\u6839\u56E0\u5E76\u4F18\u5316\u4EBA\u8BBE\u3002` }
            ]
          },
          async execute(args, exec) {
            const inst = await requireBody(exec);
            return runtime.manager.addFeedback(inst.meta.id, {
              issue: args.issue,
              context: args.context || "",
              source: "chat"
            });
          }
        }),
        registerRaw({
          name: "palimpsest_trigger_dream",
          description: "\u5728\u9694\u79BB Git Worktree \u4E2D\u5BF9\u5F53\u524D\u8BB0\u5FC6\u4F53\u6267\u884C\u4E00\u6B21\u6574\u7406\uFF08\u9ED8\u8BA4\u81EA\u52A8\u5408\u5E76\u5165\u5E93\uFF0C\u968F\u65F6\u53EF\u67E5\u770B\u63D0\u4EA4\u5386\u53F2\u6216\u5355\u6587\u4EF6\u56DE\u6EDA\uFF09\u3002",
          parameters: {
            type: "object",
            properties: {
              focus_prompt: { type: "string", description: "\u672C\u6B21\u6574\u7406\u5173\u6CE8\u7684\u4E3B\u9898\uFF08\u53EF\u9009\uFF09" },
              merge_policy: { type: "string", enum: ["auto", "review"], description: "\u9ED8\u8BA4 auto\uFF08\u81EA\u52A8\u5408\u5E76\u5165\u4E3B\u4ED3\uFF09" }
            },
            additionalProperties: false
          },
          output: {
            schema: { type: "object", additionalProperties: true },
            render: (_args, val) => [
              { type: "text", text: `\u68A6\u5883\u6574\u7406\u5B8C\u6210\uFF1A\u72B6\u6001 ${val.status}\uFF0C\u53D8\u66F4\u6587\u4EF6 ${val.changedFiles?.length || 0} \u4E2A\uFF08Run ID: ${val.id}\uFF09` }
            ]
          },
          async execute(args, exec) {
            const inst = await requireBody(exec);
            return inst.repo.withWriteLock(
              () => inst.dream.runDream({
                trigger: "lint_only",
                mergePolicy: args?.merge_policy || runtime.manager.config.defaultMergePolicy || "auto",
                focusPrompt: args?.focus_prompt || "",
                recentTranscripts: inst.transcripts,
                callDreamModel: null
              })
            );
          }
        })
      ];
      return () => {
        for (const d of disposers) {
          if (typeof d === "function") d();
        }
      };
    }, "palimpsest: tools");
  });
  ctx.inject(["connection"], (scope) => {
    if (typeof scope.connection?.fetch?.register !== "function") return;
    scope.effect(
      () => scope.connection.fetch.register({
        path: "/api/palimpsest/rpc",
        methods: ["POST"],
        requestBody: "buffered",
        fetch: async (request) => {
          try {
            await readyPromise;
            const body = await request.json().catch(() => ({}));
            const result = await runtime.handleRpc(body.method, body.params || {});
            return new Response(JSON.stringify({ ok: true, result }), {
              status: 200,
              headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
            });
          } catch (err) {
            return new Response(JSON.stringify({ ok: false, error: err?.message || String(err) }), {
              status: 400,
              headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
            });
          }
        }
      }),
      "palimpsest: /api/palimpsest/rpc"
    );
  });
}
export {
  PalimpsestRuntime,
  apply,
  inject,
  name
};
//# sourceMappingURL=index.js.map
