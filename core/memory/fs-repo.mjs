import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const MAX_FILE_CHARS = 20000;

/**
 * 解析 Markdown YAML frontmatter（兼容 MemFS v2 格式）
 */
export function parseFrontmatter(raw = '') {
  const text = String(raw || '').replace(/\r\n/g, '\n');
  const match = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { hasFrontmatter: false, meta: {}, body: text };
  }
  const yamlBlock = match[1];
  const body = match[2];
  const meta = {};
  let currentKey = null;
  for (const line of yamlBlock.split('\n')) {
    const kv = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (kv) {
      currentKey = kv[1].trim();
      let val = kv[2].trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      } else if (/^\d+$/.test(val)) {
        val = Number(val);
      } else if (val === 'true') {
        val = true;
      } else if (val === 'false') {
        val = false;
      }
      meta[currentKey] = val;
    } else if (currentKey && /^\s+-\s+(.*)$/.test(line)) {
      const item = line.replace(/^\s+-\s+/, '').trim().replace(/^['"]|['"]$/g, '');
      if (!Array.isArray(meta[currentKey])) meta[currentKey] = [];
      meta[currentKey].push(item);
    }
  }
  return { hasFrontmatter: true, meta, body };
}

/**
 * 序列化 YAML frontmatter + body
 */
export function serializeFrontmatter(meta, body = '') {
  const entries = Object.entries(meta || {}).filter(([, v]) => v !== undefined && v !== null && v !== '');
  if (!entries.length) return String(body || '');
  const lines = ['---'];
  for (const [key, value] of entries) {
    if (Array.isArray(value)) {
      lines.push(`${key}:`);
      for (const item of value) {
        lines.push(`  - ${JSON.stringify(String(item))}`);
      }
    } else if (typeof value === 'number' || typeof value === 'boolean') {
      lines.push(`${key}: ${value}`);
    } else {
      const str = String(value);
      const needsQuote = /[:#\[\]{},&*!|>'"%@`\n]/.test(str) || str.startsWith(' ') || str.endsWith(' ');
      lines.push(`${key}: ${needsQuote ? JSON.stringify(str) : str}`);
    }
  }
  lines.push('---', '');
  return lines.join('\n') + String(body || '').replace(/^\n+/, '');
}

/**
 * 提取 Markdown 内部的相对路径链接 [label](target.md#anchor)
 */
function decodeLink(value) {
  try { return decodeURIComponent(value); } catch { return value; }
}

export function extractMarkdownLinks(content, fromRelPath) {
  const links = [];
  const regex = /\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  const fromDir = path.posix.dirname(fromRelPath);
  let match;
  while ((match = regex.exec(content)) !== null) {
    const rawHref = match[2].trim();
    const hashIdx = rawHref.indexOf('#');
    const rawTarget = decodeLink((hashIdx >= 0 ? rawHref.slice(0, hashIdx) : rawHref).trim());
    const anchor = hashIdx >= 0 ? rawHref.slice(hashIdx + 1).trim() : '';
    if (!rawTarget || /^(https?:|mailto:|data:|file:)/i.test(rawTarget)) continue;
    const resolved = path.posix.normalize(
      rawTarget.startsWith('/') ? rawTarget.slice(1) : path.posix.join(fromDir === '.' ? '' : fromDir, rawTarget)
    );
    if (!resolved || resolved.startsWith('..')) continue;
    links.push({
      label: match[1].trim() || resolved,
      href: rawHref,
      raw: rawTarget,
      target: resolved,
      anchor,
    });
  }
  return links;
}

/**
 * 依据记忆文件路径推断前端展示语义类别与推荐配色（零 AI 紫，死链由调用方统一标红）
 */
export function classifyLinkMeta(relPath = '') {
  const norm = String(relPath || '').replace(/\\/g, '/').replace(/^\/+/, '');
  const lower = norm.toLowerCase();
  if (/(^|\/)memory\.md$/i.test(lower)) return { kind: 'index', color: '#475569' };
  if (/^(human|persona|style)\.md$/i.test(lower) || !lower.includes('/')) return { kind: 'core', color: '#1d4ed8' };
  if (lower.startsWith('reference/people/')) return { kind: 'person', color: '#0f766e' };
  if (lower.startsWith('projects/')) return { kind: 'project', color: '#0369a1' };
  if (lower.startsWith('reference/episodes/')) return { kind: 'episode', color: '#b45309' };
  if (lower.startsWith('reference/topics/')) return { kind: 'topic', color: '#15803d' };
  if (lower.startsWith('relationship/')) return { kind: 'relationship', color: '#be123c' };
  if (lower.startsWith('timeline/')) return { kind: 'timeline', color: '#a16207' };
  if (lower.startsWith('reference/sources/')) return { kind: 'source', color: '#64748b' };
  if (lower.startsWith('archive/')) return { kind: 'archive', color: '#78716c' };
  return { kind: 'other', color: '#334155' };
}

function findAnchorLineNumber(lines = [], anchor = '') {
  const clean = String(anchor || '').replace(/^#/, '').trim();
  if (!clean) return null;
  const idx = lines.findIndex(
    (l) =>
      l.includes(`id="${clean}"`) ||
      l.includes(`id='${clean}'`) ||
      l.includes(`[${clean}]`) ||
      l.includes(`#${clean}`)
  );
  return idx >= 0 ? idx + 1 : null;
}

/**
 * 文件迁移目录时（如归档 human.md -> archive/core-history/...），自动重写内部相对链接避免产生死链
 */
export function rewriteRelativeLinks(content = '', fromRelPath = '', toRelPath = '') {
  const fromDir = path.posix.dirname(String(fromRelPath || '').replace(/\\/g, '/'));
  const toDir = path.posix.dirname(String(toRelPath || '').replace(/\\/g, '/'));
  if (fromDir === toDir) return String(content || '');
  return String(content || '').replace(/\[([^\]]*)\]\(([^)\s]+)(\s+"[^"]*")?\)/g, (full, label, href, title = '') => {
    const rawHref = String(href || '').trim();
    if (!rawHref || rawHref.startsWith('#') || /^(https?:|mailto:|data:|file:)/i.test(rawHref)) return full;
    const hashIdx = rawHref.indexOf('#');
    const rawTarget = hashIdx >= 0 ? rawHref.slice(0, hashIdx) : rawHref;
    const anchor = hashIdx >= 0 ? rawHref.slice(hashIdx) : '';
    if (!rawTarget) return full;
    const resolved = path.posix.normalize(
      rawTarget.startsWith('/') ? rawTarget.slice(1) : path.posix.join(fromDir === '.' ? '' : fromDir, rawTarget)
    );
    if (!resolved || resolved.startsWith('..')) return full;
    let nextRel = path.posix.relative(toDir === '.' ? '' : toDir, resolved);
    if (!nextRel.startsWith('.')) nextRel = `./${nextRel}`;
    return `[${label}](${nextRel}${anchor}${title || ''})`;
  });
}

export function canSplitDocument(rel, tier, meta) {
  return /\.md$/i.test(rel) && tier === 'external' && !meta.split_type && !/(^|\/)memory\.md$|^(archive|timeline|reference\/(episodes|imports|sources))\//i.test(rel);
}

export function classifyMemoryFile(relPath) {
  const norm = relPath.replace(/\\/g, '/').replace(/^\/+/, '');
  const parts = norm.split('/');
  const base = parts[parts.length - 1];
  const stem = base.replace(/\.[^.]+$/, '');
  const isMarkdown = /\.md$/i.test(base);

  if (parts.length === 1) {
    const upper = stem.toUpperCase();
    const group = ['MEMORY', 'HUMAN', 'PERSONA', 'STYLE'].includes(upper) ? upper : 'CORE';
    return { tier: isMarkdown ? 'core' : 'asset', group, label: stem };
  }
  const topDir = parts[0].toLowerCase();
  if (topDir === 'system') {
    const upper = stem.toUpperCase();
    const group = ['HUMAN', 'PERSONA', 'MEMORY'].includes(upper) ? upper : 'SYSTEM';
    return { tier: 'core', group, label: stem };
  }
  if (topDir === 'skills') {
    return { tier: 'skill', group: 'SKILLS', label: stem };
  }
  return {
    tier: 'external',
    group: topDir.toUpperCase(),
    label: stem,
  };
}

export function formatRelativeTime(isoOrDate) {
  const ts = typeof isoOrDate === 'number' ? isoOrDate : Date.parse(isoOrDate);
  if (!Number.isFinite(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return '刚刚';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} 分钟前`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} 小时前`;
  if (diffSec < 86400 * 30) return `${Math.floor(diffSec / 86400)} 天前`;
  if (diffSec < 86400 * 365) return `${Math.floor(diffSec / (86400 * 30))} 个月前`;
  return `${Math.floor(diffSec / (86400 * 365))} 年前`;
}

export function estimateTokens(text = '') {
  const s = String(text || '');
  if (!s) return 0;
  // 中文字符约 0.7~1 token，英文约 4 字符 1 token，保守近似
  let cjk = 0;
  for (let i = 0; i < s.length; i += 1) {
    if (s.charCodeAt(i) > 0x2e80) cjk += 1;
  }
  const nonCjk = s.length - cjk;
  return Math.ceil(cjk * 0.85 + nonCjk / 3.8);
}

/**
 * 解析统一 git diff 为带左右行号的结构化文件变更数组
 */
export function parseUnifiedDiff(diffText = '') {
  const files = [];
  let current = null;
  let oldLine = 0;
  let newLine = 0;

  for (const rawLine of String(diffText || '').split('\n')) {
    if (rawLine.startsWith('diff --git ')) {
      if (current) files.push(current);
      const m = rawLine.match(/^diff --git a\/(.+?) b\/(.+)$/);
      current = {
        path: m ? m[2] : rawLine.slice(11),
        oldPath: m ? m[1] : '',
        status: 'modified',
        additions: 0,
        deletions: 0,
        lines: [],
      };
      continue;
    }
    if (!current) continue;
    if (rawLine.startsWith('new file mode')) {
      current.status = 'added';
      continue;
    }
    if (rawLine.startsWith('deleted file mode')) {
      current.status = 'deleted';
      continue;
    }
    if (rawLine.startsWith('--- ') || rawLine.startsWith('+++ ') || rawLine.startsWith('index ')) {
      continue;
    }
    const hunk = rawLine.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@(.*)$/);
    if (hunk) {
      oldLine = Number(hunk[1]);
      newLine = Number(hunk[2]);
      current.lines.push({ type: 'hunk', text: rawLine, oldNum: null, newNum: null });
      continue;
    }
    if (rawLine.startsWith('+')) {
      current.additions += 1;
      current.lines.push({ type: 'add', text: rawLine.slice(1), oldNum: null, newNum: newLine });
      newLine += 1;
    } else if (rawLine.startsWith('-')) {
      current.deletions += 1;
      current.lines.push({ type: 'del', text: rawLine.slice(1), oldNum: oldLine, newNum: null });
      oldLine += 1;
    } else if (rawLine.startsWith(' ')) {
      current.lines.push({ type: 'ctx', text: rawLine.slice(1), oldNum: oldLine, newNum: newLine });
      oldLine += 1;
      newLine += 1;
    }
  }
  if (current) files.push(current);
  return files;
}

export class MemFsRepo {
  constructor({ memoryDir, worktreesDir, agentName = '默认记忆助手', authorEmail = 'DNPMBHC@gmail.com' }) {
    this.memoryDir = path.resolve(memoryDir);
    this.worktreesDir = worktreesDir
      ? path.resolve(worktreesDir)
      : path.join(path.dirname(this.memoryDir), 'memory-worktrees');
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
    this._writeQueue = run.catch(() => {});
    return run;
  }

  /**
   * 清理因异常进程中断遗留的过期 .git/index.lock（>30s 未变动视为死锁）
   */
  _clearStaleGitLock(dir = this.memoryDir) {
    try {
      const lockPath = path.join(dir, '.git', 'index.lock');
      if (!fs.existsSync(lockPath)) return;
      const stat = fs.statSync(lockPath);
      if (Date.now() - stat.mtimeMs > 30_000) {
        fs.rmSync(lockPath, { force: true });
      }
    } catch {
      // ignore
    }
  }

  runGit(args, { cwd = this.memoryDir, allowFailure = false } = {}) {
    try {
      // 强制关闭 core.quotepath，确保中文文件名在 status / diff / show 中原样输出 UTF-8
      return execFileSync('git', ['-c', 'core.quotepath=false', ...args], {
        cwd,
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    } catch (err) {
      if (allowFailure) return '';
      const stderr = err.stderr ? String(err.stderr).trim() : err.message;
      throw new Error(`git ${args.join(' ')} failed: ${stderr}`);
    }
  }

  resolveSafePath(relPath, baseDir = this.memoryDir) {
    const clean = String(relPath || '').replace(/\\/g, '/').replace(/^\/+/, '');
    if (!clean || clean.includes('\0')) throw new Error('无效的记忆文件路径');
    const full = path.resolve(baseDir, clean);
    const root = path.resolve(baseDir);
    if (full !== root && !full.startsWith(root + path.sep)) {
      throw new Error(`路径越界: ${relPath}`);
    }
    return { relPath: path.relative(root, full).replace(/\\/g, '/'), fullPath: full };
  }

  isGitRepo(dir = this.memoryDir) {
    return fs.existsSync(path.join(dir, '.git'));
  }

  ensureInitialized({ agentName } = {}) {
    if (agentName) this.agentName = agentName;
    fs.mkdirSync(this.memoryDir, { recursive: true });
    fs.mkdirSync(this.worktreesDir, { recursive: true });

    const existingEntries = fs.readdirSync(this.memoryDir).filter((n) => !n.startsWith('.'));
    if (existingEntries.length === 0) {
      this._writeStarterSkeleton();
    }

    if (!this.isGitRepo()) {
      this.runGit(['init', '-b', 'main']);
      this.runGit(['config', 'user.name', this.agentName]);
      this.runGit(['config', 'user.email', this.authorEmail]);
      this.runGit(['add', '-A']);
      this.runGit(['commit', '-m', `init: 初始化 ${this.agentName} 记忆库`], { allowFailure: true });
    } else {
      // 确保仓库具备本地提交者标识（不覆盖已有全局/仓库配置）
      const name = this.runGit(['config', 'user.name'], { allowFailure: true }).trim();
      if (!name) this.runGit(['config', 'user.name', this.agentName]);
      const email = this.runGit(['config', 'user.email'], { allowFailure: true }).trim();
      if (!email) this.runGit(['config', 'user.email', this.authorEmail]);
    }
  }

  _writeStarterSkeleton() {
    const files = {
      'MEMORY.md': [
        `# ${this.agentName} · 记忆目录`,
        '',
        '记忆按以下结构分类保存（核心记忆每轮自动载入，外部目录按需新建并检索）：',
        '',
        '## 核心记忆（根目录）',
        '- [性格与沟通风格](persona.md) — 自身称呼、表达习惯与相处方式',
        '- [关于用户](human.md) — 用户背景、偏好、长期目标与重要约定',
        '',
        '## 外部记忆（按需分类存放）',
        '- `projects/` — 长期项目、架构决策与阶段进展',
        '- `reference/` — 人物关系、偏好细则与知识笔记',
        '- `archive/` — 历史对话总结与阶段归档',
        '',
      ].join('\n'),
      'persona.md': serializeFrontmatter(
        {
          name: 'persona',
          description: `${this.agentName} 的性格与沟通方式`,
          limit: 6000,
        },
        `# ${this.agentName}\n\n`
      ),
      'human.md': serializeFrontmatter(
        {
          name: 'human',
          description: '关于用户的基本背景、偏好与约定',
          limit: 6000,
        },
        '# 关于用户\n\n'
      ),
    };

    for (const [rel, content] of Object.entries(files)) {
      const full = path.join(this.memoryDir, rel);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, content, 'utf8');
    }
  }

  listFiles({ baseDir = this.memoryDir, includeAssets = true } = {}) {
    if (baseDir === this.memoryDir && this._activeSnapshotDir) baseDir = this._activeSnapshotDir;
    const results = [];
    const walk = (dir) => {
      if (!fs.existsSync(dir)) return;
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.name === '.git' || entry.name === '.DS_Store' || entry.name.startsWith('.palimpsest')) continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
          continue;
        }
        const rel = path.relative(baseDir, full).replace(/\\/g, '/');
        const isMd = /\.md$/i.test(entry.name);
        const isAsset = /\.(png|jpe?g|webp|gif|svg)$/i.test(entry.name);
        if (!isMd && !(includeAssets && isAsset)) continue;

        const stat = fs.statSync(full);
        const info = classifyMemoryFile(rel);
        if (!isMd) {
          results.push({
            path: rel,
            label: entry.name,
            group: 'ASSETS',
            tier: 'asset',
            isMarkdown: false,
            name: entry.name,
            description: '图片/附件',
            limit: null,
            chars: stat.size,
            lines: 0,
            links: [],
            updatedAt: stat.mtime.toISOString(),
            contentHash: `${stat.size}:${stat.mtimeMs}`,
          });
          continue;
        }

        const raw = fs.readFileSync(full, 'utf8');
        const { hasFrontmatter, meta, body } = parseFrontmatter(raw);
        const links = extractMarkdownLinks(raw, rel);
        const hash = crypto.createHash('sha1').update(raw).digest('hex');

        const limitNum = typeof meta.limit === 'number' && meta.limit > 0 ? meta.limit : null;
        results.push({
          path: rel,
          label: info.label,
          group: info.group,
          tier: info.tier,
          canSplit: canSplitDocument(rel,info.tier,meta),
          isMarkdown: true,
          hasFrontmatter,
          name: meta.name || info.label,
          description: typeof meta.description === 'string' ? meta.description : '',
          limit: limitNum,
          limitUsageRatio: limitNum ? Number((body.length / limitNum).toFixed(3)) : null,
          overLimit: Boolean(limitNum && body.length > limitNum),
          meta,
          chars: raw.length,
          bodyChars: body.length,
          lines: raw.split('\n').length,
          links,
          updatedAt: stat.mtime.toISOString(),
          contentHash: hash,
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

  /**
   * 解析文档内任意相对链接的目标路径、存在性、锚点行号与前端语义着色信息
   */
  resolveLink(fromRelPath, href, { baseDir = this.memoryDir } = {}) {
    if (baseDir === this.memoryDir && this._activeSnapshotDir) baseDir = this._activeSnapshotDir;
    const rawHref = String(href || '').trim();
    const hashIdx = rawHref.indexOf('#');
    const rawTarget = decodeLink((hashIdx >= 0 ? rawHref.slice(0, hashIdx) : rawHref).trim());
    const anchor = hashIdx >= 0 ? rawHref.slice(hashIdx + 1).trim() : '';
    const fromNorm = String(fromRelPath || '').replace(/\\/g, '/').replace(/^\/+/, '');
    const fromDir = path.posix.dirname(fromNorm);

    if (!rawTarget && anchor) {
      // 页内锚点跳转
      const info = classifyMemoryFile(fromNorm);
      const sem = classifyLinkMeta(fromNorm);
      let anchorLine = null;
      let exists = false;
      try {
        const { fullPath } = this.resolveSafePath(fromNorm, baseDir);
        if (fs.existsSync(fullPath)) {
          exists = true;
          anchorLine = findAnchorLineNumber(fs.readFileSync(fullPath, 'utf8').split('\n'), anchor);
        }
      } catch { /* ignore */ }
      return {
        href: rawHref,
        raw: '',
        target: fromNorm,
        anchor,
        anchorLine,
        exists,
        kind: sem.kind,
        tier: info.tier,
        color: exists ? sem.color : '#dc2626',
        description: '',
      };
    }

    if (!rawTarget || /^(https?:|mailto:|data:|file:)/i.test(rawTarget)) {
      return { href: rawHref, raw: rawTarget, target: '', anchor, anchorLine: null, exists: false, external: true, kind: 'external', tier: 'external', color: '#2563eb', description: '' };
    }

    const resolved = path.posix.normalize(
      rawTarget.startsWith('/') ? rawTarget.slice(1) : path.posix.join(fromDir === '.' ? '' : fromDir, rawTarget)
    );
    if (!resolved || resolved.startsWith('..')) {
      return { href: rawHref, raw: rawTarget, target: '', anchor, anchorLine: null, exists: false, kind: 'broken', tier: 'external', color: '#dc2626', description: '' };
    }

    const info = classifyMemoryFile(resolved);
    const sem = classifyLinkMeta(resolved);
    let exists = false;
    let description = '';
    let anchorLine = null;
    try {
      const { fullPath } = this.resolveSafePath(resolved, baseDir);
      if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
        exists = true;
        if (info.isMarkdown || /\.md$/i.test(resolved)) {
          const targetRaw = fs.readFileSync(fullPath, 'utf8');
          const { meta } = parseFrontmatter(targetRaw);
          description = String(meta?.description || '').trim().slice(0, 120);
          if (anchor) anchorLine = findAnchorLineNumber(targetRaw.split('\n'), anchor);
        }
      }
    } catch { /* ignore */ }

    return {
      href: rawHref,
      raw: rawTarget,
      target: resolved,
      anchor,
      anchorLine,
      exists,
      kind: exists ? sem.kind : 'broken',
      tier: info.tier,
      color: exists ? sem.color : '#dc2626',
      description,
    };
  }

  readFile(relPath, { startLine, endLine, anchor = '', resolveLinks = true, baseDir = this.memoryDir } = {}) {
    if (baseDir === this.memoryDir && this._activeSnapshotDir) baseDir = this._activeSnapshotDir;
    const { relPath: norm, fullPath } = this.resolveSafePath(relPath, baseDir);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`记忆文件不存在: ${norm}`);
    }
    const raw = fs.readFileSync(fullPath, 'utf8');
    const allLines = raw.split('\n');
    const { hasFrontmatter, meta, body } = parseFrontmatter(raw);
    const info = classifyMemoryFile(norm);
    const stat = fs.statSync(fullPath);
    const anchorLine = anchor ? findAnchorLineNumber(allLines, anchor) : null;

    let slice = raw;
    if (Number.isInteger(startLine) || Number.isInteger(endLine)) {
      const s = Math.max(1, startLine || 1);
      const e = Math.min(allLines.length, endLine || allLines.length);
      slice = allLines.slice(s - 1, e).map((line, idx) => `${s + idx}: ${line}`).join('\n');
    }

    const links = extractMarkdownLinks(raw, norm);
    // 批量解析本文内所有记忆链接的目标存在性、语义分类与推荐着色（同一目标复用缓存，O(unique targets)）
    const metaCache = new Map();
    const resolvedLinks = !resolveLinks ? [] : links.map((lnk) => {
      if (!metaCache.has(lnk.target)) {
        const targetInfo = classifyMemoryFile(lnk.target);
        const sem = classifyLinkMeta(lnk.target);
        let exists = false;
        let description = '';
        try {
          const { fullPath: tFull } = this.resolveSafePath(lnk.target, baseDir);
          if (fs.existsSync(tFull) && fs.statSync(tFull).isFile()) {
            exists = true;
            if (/\.md$/i.test(lnk.target)) {
              const head = fs.readFileSync(tFull, 'utf8').slice(0, 1200);
              description = String(parseFrontmatter(head).meta?.description || '').trim().slice(0, 120);
            }
          }
        } catch { /* ignore */ }
        metaCache.set(lnk.target, { exists, kind: exists ? sem.kind : 'broken', tier: targetInfo.tier, color: exists ? sem.color : '#dc2626', description });
      }
      const m = metaCache.get(lnk.target);
      return {
        label: lnk.label,
        href: lnk.href,
        raw: lnk.raw,
        target: lnk.target,
        anchor: lnk.anchor,
        ...m,
      };
    });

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
      anchorLine,
      links,
      resolvedLinks,
      updatedAt: stat.mtime.toISOString(),
    };
  }

  writeFile(relPath, content, { commitMessage, autoCommit = true, baseDir = this.memoryDir } = {}) {
    const { relPath: norm, fullPath } = this.resolveSafePath(relPath, baseDir);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, String(content ?? ''), 'utf8');
    let commitHash = null;
    if (autoCommit && this.isGitRepo(baseDir)) {
      this.runGit(['add', '--', norm], { cwd: baseDir });
      const status = this.runGit(['status', '--porcelain', '--', norm], { cwd: baseDir, allowFailure: true }).trim();
      if (status) {
        const msg = commitMessage || `memory: update ${norm}`;
        this.runGit(['commit', '-m', msg, '--only', '--', norm], { cwd: baseDir });
        commitHash = this.runGit(['rev-parse', '--short', 'HEAD'], { cwd: baseDir, allowFailure: true }).trim();
      }
    }
    return { path: norm, commitHash, file: this.readFile(norm, { baseDir }) };
  }

  editFile(relPath, { oldString, newString, replaceAll = false, commitMessage, autoCommit = true, baseDir = this.memoryDir }) {
    const { relPath: norm, fullPath } = this.resolveSafePath(relPath, baseDir);
    if (!fs.existsSync(fullPath)) throw new Error(`记忆文件不存在: ${norm}`);
    const raw = fs.readFileSync(fullPath, 'utf8');
    if (!oldString) throw new Error('oldString 不能为空');
    if (!raw.includes(oldString)) {
      throw new Error(`在 ${norm} 中未找到匹配的目标片段`);
    }
    const updated = replaceAll ? raw.split(oldString).join(newString) : raw.replace(oldString, () => newString);
    return this.writeFile(norm, updated, {
      commitMessage: commitMessage || `memory: edit ${norm}`,
      autoCommit,
      baseDir,
    });
  }

  deleteFile(relPath, { commitMessage, autoCommit = true, baseDir = this.memoryDir } = {}) {
    const { relPath: norm, fullPath } = this.resolveSafePath(relPath, baseDir);
    if (!fs.existsSync(fullPath)) throw new Error(`记忆文件不存在: ${norm}`);
    fs.unlinkSync(fullPath);
    let commitHash = null;
    if (autoCommit && this.isGitRepo(baseDir)) {
      this.runGit(['add', '-A', '--', norm], { cwd: baseDir });
      const status = this.runGit(['status', '--porcelain', '--', norm], { cwd: baseDir, allowFailure: true }).trim();
      if (status) {
        this.runGit(['commit', '-m', commitMessage || `memory: delete ${norm}`, '--only', '--', norm], { cwd: baseDir });
        commitHash = this.runGit(['rev-parse', '--short', 'HEAD'], { cwd: baseDir, allowFailure: true }).trim();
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
      outDegree: 0,
    }));
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const edges = [];
    const seenEdge = new Set();

    for (const f of files) {
      if (!f.isMarkdown) continue;
      for (const link of f.links) {
        if (!fileSet.has(link.target) || link.target === f.path) continue;
        const key = `${f.path}->${link.target}`;
        if (seenEdge.has(key)) continue;
        seenEdge.add(key);
        const isIndex = /(^|\/)MEMORY\.md$/i.test(f.path);
        edges.push({ source: f.path, target: link.target, kind: isIndex ? 'index' : 'link', label: link.label });
        nodeMap.get(f.path).outDegree += 1;
        nodeMap.get(link.target).inDegree += 1;
      }
    }

    // 目录归属隐式索引边：子目录 MEMORY.md -> 子文件，以及根/父级 MEMORY.md -> 子目录 MEMORY.md，保证整张记忆图谱从根可达
    for (const f of files) {
      if (!f.isMarkdown) continue;
      if (/(^|\/)MEMORY\.md$/i.test(f.path)) {
        if (f.path === 'MEMORY.md') continue;
        const dir = path.posix.dirname(f.path);
        const parentDir = path.posix.dirname(dir);
        const parentIdx =
          parentDir && parentDir !== '.' && fileSet.has(`${parentDir}/MEMORY.md`)
            ? `${parentDir}/MEMORY.md`
            : fileSet.has('MEMORY.md')
              ? 'MEMORY.md'
              : null;
        if (parentIdx && parentIdx !== f.path) {
          const key = `${parentIdx}->${f.path}`;
          if (!seenEdge.has(key)) {
            seenEdge.add(key);
            edges.push({ source: parentIdx, target: f.path, kind: 'index', label: dir });
            nodeMap.get(parentIdx).outDegree += 1;
            nodeMap.get(f.path).inDegree += 1;
          }
        }
        continue;
      }
      const dir = path.posix.dirname(f.path);
      if (dir && dir !== '.') {
        const idxPath = `${dir}/MEMORY.md`;
        const key = `${idxPath}->${f.path}`;
        if (fileSet.has(idxPath) && !seenEdge.has(key)) {
          seenEdge.add(key);
          edges.push({ source: idxPath, target: f.path, kind: 'index', label: '' });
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
    const format = '%H%x1f%h%x1f%an%x1f%aI%x1f%s%x1e';
    const raw = this.runGit(['log', `-n${limit}`, `--format=${format}`], { allowFailure: true });
    const commits = [];
    for (const rec of raw.split('\x1e')) {
      const trimmed = rec.trim();
      if (!trimmed) continue;
      const [hash, shortHash, author, date, message] = trimmed.split('\x1f');
      commits.push({
        hash,
        shortHash,
        author: author || this.agentName,
        date,
        relativeTime: formatRelativeTime(date),
        message: message || '(无提交说明)',
      });
    }

    // 额外拉取过去 26 周全部提交日期用于精准绘制热力图
    const since = new Date(Date.now() - 190 * 86400 * 1000).toISOString().slice(0, 10);
    const dateLog = this.runGit(['log', `--since=${since}`, '--format=%aI'], { allowFailure: true });
    const dates = dateLog.split('\n').map((s) => s.trim()).filter(Boolean);
    const heatmap = this._buildHeatmap(dates);
    return {
      commits,
      heatmap,
      totalLast6Months: dates.length,
    };
  }

  _buildHeatmap(isoDates) {
    const counts = new Map();
    for (const iso of isoDates) {
      const day = iso.slice(0, 10);
      counts.set(day, (counts.get(day) || 0) + 1);
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endDow = today.getDay(); // 0=Sun..6=Sat
    const totalWeeks = 26;
    const totalDays = totalWeeks * 7 - (6 - endDow);
    const start = new Date(today.getTime() - (totalDays - 1) * 86400 * 1000);

    const cells = [];
    const maxCount = Math.max(1, ...counts.values());
    for (let i = 0; i < totalDays; i += 1) {
      const d = new Date(start.getTime() + i * 86400 * 1000);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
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
    if (!this.isGitRepo()) throw new Error('记忆仓库尚未初始化 Git');
    if (!/^[0-9a-fA-F]{4,40}$/.test(String(hash || ''))) {
      throw new Error('无效的 Commit Hash');
    }
    const metaRaw = this.runGit(['show', '-s', '--format=%H%x1f%h%x1f%an%x1f%aI%x1f%s', hash]);
    const [fullHash, shortHash, author, date, message] = metaRaw.trim().split('\x1f');
    const diffRaw = this.runGit(['show', '--format=', '--unified=3', '--root', hash], { allowFailure: true });
    return {
      hash: fullHash,
      shortHash,
      author,
      date,
      relativeTime: formatRelativeTime(date),
      message,
      files: parseUnifiedDiff(diffRaw),
    };
  }

  /**
   * 读取指定 Commit 时刻的单个记忆文件完整内容（类似 Letta file-at-ref）
   */
  getFileAtCommit(relPath, hash) {
    if (!this.isGitRepo()) throw new Error('记忆仓库尚未初始化 Git');
    if (!/^[0-9a-fA-F]{4,40}$/.test(String(hash || ''))) {
      throw new Error('无效的 Commit Hash');
    }
    const { relPath: norm } = this.resolveSafePath(relPath);
    const content = this.runGit(['show', `${hash}:${norm}`]);
    const shortHash = String(hash).slice(0, 7);
    return { path: norm, hash, shortHash, content };
  }

  /**
   * 将单个记忆文件安全回滚到指定 Commit 的内容，并形成一条新的可追溯 Git 提交
   */
  rollbackFileToCommit(relPath, hash) {
    const snap = this.getFileAtCommit(relPath, hash);
    const res = this.writeFile(snap.path, snap.content, {
      commitMessage: `memory: 回滚 ${snap.path} 至版本 ${snap.shortHash}`,
    });
    return { ...res, restoredFrom: snap.shortHash };
  }

  getStatus() {
    if (!this.isGitRepo()) {
      return { isGit: false, branch: '', dirtyFiles: [], commitCount: 0 };
    }
    const branch = this.runGit(['rev-parse', '--abbrev-ref', 'HEAD'], { allowFailure: true }).trim() || 'main';
    const porcelain = this.runGit(['status', '--porcelain'], { allowFailure: true });
    const dirtyFiles = porcelain
      .split('\n')
      .filter((l) => l.trim())
      .map((l) => ({ code: l.slice(0, 2).trim(), path: l.slice(3).trim() }));
    const countRaw = this.runGit(['rev-list', '--count', 'HEAD'], { allowFailure: true }).trim();
    return {
      isGit: true,
      branch,
      dirtyFiles,
      commitCount: Number(countRaw) || 0,
    };
  }

  commitAll(message = 'memory: 手动同步提交') {
    if (!this.isGitRepo()) this.ensureInitialized();
    this.runGit(['add', '-A']);
    const status = this.runGit(['status', '--porcelain'], { allowFailure: true }).trim();
    if (!status) return { committed: false, message: '工作区干净，无需提交' };
    this.runGit(['commit', '-m', message]);
    const shortHash = this.runGit(['rev-parse', '--short', 'HEAD'], { allowFailure: true }).trim();
    return { committed: true, shortHash, message };
  }

  lint({ baseDir = this.memoryDir } = {}) {
    const files = this.listFiles({ baseDir, includeAssets: true });
    const fileSet = new Set(files.map((f) => f.path));
    const issues = [];
    const dirsWithMd = new Set();

    for (const f of files) {
      if (!f.isMarkdown) continue;
      const isIndex = /(^|\/)MEMORY\.md$/i.test(f.path);
      const dir = path.posix.dirname(f.path);
      if (dir && dir !== '.' && !dir.startsWith('skills')) {
        dirsWithMd.add(dir);
      }

      if (isIndex && f.hasFrontmatter) {
        issues.push({
          id: `index-fm:${f.path}`,
          severity: 'warning',
          code: 'INDEX_HAS_FRONTMATTER',
          path: f.path,
          fixable: true,
          message: `目录索引 ${f.path} 不应包含 YAML frontmatter（MemFS v2 约定）`,
        });
      }
      if (!isIndex && !f.hasFrontmatter) {
        issues.push({
          id: `missing-fm:${f.path}`,
          severity: 'warning',
          code: 'MISSING_FRONTMATTER',
          path: f.path,
          fixable: true,
          message: `${f.path} 缺少 YAML frontmatter（name / description）`,
        });
      }
      const isAppendOnlyLedger = /^(reference\/episodes\/.+\.md|timeline\/events\.md)$/i.test(f.path);
      const effectiveLimit = f.limit || (isAppendOnlyLedger ? 600000 : MAX_FILE_CHARS);
      if (f.bodyChars > effectiveLimit) {
        issues.push({
          id: `oversize:${f.path}`,
          severity: 'warning',
          code: 'OVERSIZE_FILE',
          path: f.path,
          fixable: false,
          message: `${f.path} 长度为 ${f.bodyChars} 字符，超过建议上限 ${effectiveLimit}，建议拆分`,
        });
      }
      for (const link of f.links) {
        if (!fileSet.has(link.target)) {
          // 若去掉前导 ./ 或 ../ 后，仓库中存在唯一匹配的真实文件（如归档移动目录导致的相对路径漂移），则标记为可安全自动修复
          const stripped = String(link.raw || '').replace(/^(?:\.\.?\/)+/, '').replace(/^\/+/, '');
          let suggestedTarget = '';
          if (stripped && fileSet.has(stripped)) {
            suggestedTarget = stripped;
          } else if (stripped) {
            const suffixMatches = [...fileSet].filter((p) => p === stripped || p.endsWith(`/${stripped}`));
            if (suffixMatches.length === 1) suggestedTarget = suffixMatches[0];
          }
          issues.push({
            id: `broken-link:${f.path}->${link.target}`,
            severity: 'error',
            code: 'BROKEN_LINK',
            path: f.path,
            target: link.target,
            rawLink: link.raw,
            suggestedTarget,
            fixable: Boolean(suggestedTarget),
            message: suggestedTarget
              ? `${f.path} 存在路径漂移死链 [${link.label}](${link.raw}) → 可自动重指向 ${suggestedTarget}`
              : `${f.path} 存在死链 [${link.label}](${link.raw}) → 未找到 ${link.target}`,
          });
        }
      }
    }

    for (const dir of dirsWithMd) {
      const idx = `${dir}/MEMORY.md`;
      if (!fileSet.has(idx)) {
        issues.push({
          id: `missing-index:${idx}`,
          severity: 'warning',
          code: 'MISSING_DIR_INDEX',
          path: idx,
          fixable: true,
          message: `子目录 ${dir}/ 缺少索引文件 ${idx}`,
        });
      }
    }

    const status = baseDir === this.memoryDir ? this.getStatus() : { dirtyFiles: [] };
    if (status.dirtyFiles.length > 0) {
      issues.push({
        id: 'git-dirty',
        severity: 'info',
        code: 'GIT_DIRTY',
        path: '',
        fixable: true,
        message: `记忆仓库有 ${status.dirtyFiles.length} 个未提交变更`,
      });
    }

    return {
      ok: issues.filter((i) => i.severity === 'error').length === 0,
      totalFiles: files.length,
      issues,
      score: Math.max(0, 100 - issues.reduce((acc, i) => acc + (i.severity === 'error' ? 15 : i.severity === 'warning' ? 6 : 2), 0)),
    };
  }

  autoFixLint() {
    const report = this.lint();
    const fixed = [];
    for (const issue of report.issues) {
      if (!issue.fixable) continue;
      if (issue.code === 'MISSING_FRONTMATTER') {
        const f = this.readFile(issue.path);
        const firstHeading = f.body.match(/^#\s+(.+)$/m)?.[1]?.trim() || f.label;
        const next = serializeFrontmatter({ name: f.label, description: firstHeading }, f.body);
        this.writeFile(issue.path, next, { autoCommit: false });
        fixed.push(`已为 ${issue.path} 补齐 frontmatter`);
      } else if (issue.code === 'INDEX_HAS_FRONTMATTER') {
        const f = this.readFile(issue.path);
        this.writeFile(issue.path, f.body, { autoCommit: false });
        fixed.push(`已剥离索引文件 ${issue.path} 的 frontmatter`);
      } else if (issue.code === 'BROKEN_LINK' && issue.suggestedTarget && issue.rawLink) {
        const f = this.readFile(issue.path);
        const fromDir = path.posix.dirname(issue.path);
        let nextRel = path.posix.relative(fromDir === '.' ? '' : fromDir, issue.suggestedTarget);
        if (!nextRel.startsWith('.')) nextRel = `./${nextRel}`;
        const escaped = issue.rawLink.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(`(\\]\\()${escaped}((?:#[^)\\s]*)?(?:\\s+"[^"]*")?\\))`, 'g');
        const updated = f.raw.replace(re, `$1${nextRel}$2`);
        if (updated !== f.raw) {
          this.writeFile(issue.path, updated, { autoCommit: false });
          fixed.push(`已修复 ${issue.path} 的相对路径死链 → ${issue.suggestedTarget}`);
        }
      } else if (issue.code === 'MISSING_DIR_INDEX') {
        const dir = path.posix.dirname(issue.path);
        const siblings = this.listFiles().filter((x) => x.isMarkdown && path.posix.dirname(x.path) === dir);
        const lines = [`# ${dir}`, '', '自动生成的目录索引：', ''];
        for (const s of siblings) {
          const base = path.posix.basename(s.path);
          lines.push(`- [${s.name}](${base})${s.description ? ` — ${s.description}` : ''}`);
        }
        this.writeFile(issue.path, lines.join('\n') + '\n', { autoCommit: false });
        fixed.push(`已生成目录索引 ${issue.path}`);
      }
    }

    // 确保根 MEMORY.md 显式链接到所有子目录 MEMORY.md，消除孤岛子图
    const allAfter = this.listFiles({ includeAssets: false }).filter((x) => x.isMarkdown);
    const subIndexes = allAfter
      .filter((x) => x.path !== 'MEMORY.md' && /(^|\/)MEMORY\.md$/i.test(x.path))
      .sort((a, b) => a.path.localeCompare(b.path));
    if (subIndexes.length > 0 && allAfter.some((x) => x.path === 'MEMORY.md')) {
      const rootFile = this.readFile('MEMORY.md');
      const existingRootLinks = new Set((rootFile.links || []).map((l) => l.target));
      const missingSubLinks = subIndexes.filter((idx) => !existingRootLinks.has(idx.path));
      if (missingSubLinks.length > 0) {
        const appendLines = missingSubLinks.map((idx) => {
          const dirName = path.posix.dirname(idx.path);
          return `- [${dirName}/](${idx.path}) — ${dirName} 目录索引`;
        });
        const baseRaw = rootFile.raw.trimEnd();
        const hasSection = /^##\s+已建档子目录索引/m.test(baseRaw);
        const nextRoot = hasSection
          ? `${baseRaw}\n${appendLines.join('\n')}\n`
          : `${baseRaw}\n\n## 已建档子目录索引\n${appendLines.join('\n')}\n`;
        this.writeFile('MEMORY.md', nextRoot, { autoCommit: false });
        fixed.push(`已在根 MEMORY.md 挂载 ${missingSubLinks.length} 个子目录索引链接`);
      }
    }

    if (fixed.length > 0 || report.issues.some((i) => i.code === 'GIT_DIRTY')) {
      this.commitAll(`lint: 自动修复 ${fixed.length} 项记忆规范问题`);
    }
    return { fixed, after: this.lint() };
  }

  /**
   * Prompt Cache 冻结前缀编译（借鉴 deepseek-harness system-prompt admission）
   * 仅包含跨轮次稳定的内容，绝不混入当前时间或单轮动态召回，确保前缀 KV Cache 命中率最大化
   */
  compileFrozenSystemPrefix({
    systemInstructions = '',
    skillsSummary = '',
    mcpSummary = '',
    agentName = this.agentName,
  } = {}) {
    const files = this.listFiles({ includeAssets: false });
    const coreFiles = files.filter((f) => f.tier === 'core');
    const externalFiles = files.filter((f) => f.tier === 'external');

    const baseInstruction =
      systemInstructions.trim() ||
      `你是 ${agentName}，运行在 Palimpsest 本地记忆框架上的智能体。你拥有持久化、Git 版本化的 Markdown 长期记忆与三路混合检索引擎。回答问题时，请优先基于真实记忆与工具结果，严禁编造不存在的经历或文件。`;

    const identityCore = [];
    const coreBlocks = coreFiles.map((f) => {
      const content = fs.readFileSync(path.join(this.memoryDir, f.path), 'utf8').trim();
      if (/^(persona|human|style)\.md$/i.test(f.path) && !f.meta?.sensitive) {
        const snippet = parseFrontmatter(content).body.trim();
        if (snippet) identityCore.push({path:f.path,snippet});
      }
      return `<memory_file path="${f.path}" chars="${f.chars}">\n${content}\n</memory_file>`;
    });

    // 过滤机器导入日志与原始切片目录，避免无关元数据膨胀 System Prompt
    const indexableExternal = externalFiles.filter(
      (f) => !/^reference\/(imports|sources)\//i.test(f.path)
    );
    const MAX_FLAT_TREE_FILES = 40;
    let treeLines = [];
    if (indexableExternal.length <= MAX_FLAT_TREE_FILES) {
      treeLines = indexableExternal.map(
        (f) => `- ${f.path}${f.description ? `: ${f.description}` : ''} (${f.chars} chars)`
      );
    } else {
      // 超大记忆仓按二级目录聚合摘要，严格控制目录树 Token 上限（避免几百个碎片文件吃掉 16K+ Token）
      const buckets = new Map();
      for (const f of indexableExternal) {
        if (/(^|\/)MEMORY\.md$/i.test(f.path)) continue;
        const parts = f.path.split('/');
        const bucketKey = parts.length >= 2 ? `${parts[0]}/${parts[1]}` : parts[0];
        if (!buckets.has(bucketKey)) buckets.set(bucketKey, []);
        buckets.get(bucketKey).push(f);
      }
      const sortedBuckets = [...buckets.entries()].sort((a, b) => b[1].length - a[1].length);
      for (const [dirKey, list] of sortedBuckets) {
        const samples = [...list]
          .sort((a, b) => (Date.parse(b.updatedAt || 0) || 0) - (Date.parse(a.updatedAt || 0) || 0))
          .slice(0, 5)
          .map((f) => path.posix.basename(f.path, '.md'))
          .join('、');
        const extra = list.length > 5 ? ` 等共 ${list.length} 份` : `（共 ${list.length} 份）`;
        treeLines.push(`- ${dirKey}/：${samples}${extra}`);
      }
      const omittedSources = externalFiles.length - indexableExternal.length;
      if (omittedSources > 0) {
        treeLines.push(`- （另含 ${omittedSources} 份原始导入溯源与运行记录，已从前缀折叠以节省 Token，可按需检索）`);
      }
    }

    const stableSections = [
      `<system_instructions>\n${baseInstruction}\n</system_instructions>`,
      `<core_memory>\n${coreBlocks.join('\n\n')}\n</core_memory>`,
      `<memory_index_tree>\n以下为外部按需记忆目录树（可用 palimpsest_memory_search / palimpsest_memory_read 按需深入）：\n${treeLines.join('\n') || '(空)'}\n</memory_index_tree>`,
    ];
    if (skillsSummary) {
      stableSections.push(`<available_skills>\n${skillsSummary}\n</available_skills>`);
    }
    if (mcpSummary) {
      stableSections.push(`<mcp_tools>\n${mcpSummary}\n</mcp_tools>`);
    }

    const stablePrefix = stableSections.join('\n\n');
    const prefixHash = crypto.createHash('sha1').update(stablePrefix).digest('hex');

    const breakdown = {
      systemInstructionsTokens: estimateTokens(baseInstruction),
      coreMemoryTokens: estimateTokens(coreBlocks.join('\n\n')),
      indexTreeTokens: estimateTokens(treeLines.join('\n')),
      skillsTokens: estimateTokens(skillsSummary),
      totalSystemTokens: estimateTokens(stablePrefix),
      coreFilesCount: coreFiles.length,
      externalFilesCount: externalFiles.length,
    };

    return { stablePrefix, prefixHash, breakdown, identityCore };
  }

  /**
   * 兼容旧调用接口（用于上下文窗口估算）
   */
  compileSystemContext(opts = {}) {
    const { stablePrefix, prefixHash, breakdown } = this.compileFrozenSystemPrefix(opts);
    return { prompt: stablePrefix, stablePrefix, prefixHash, dynamicSuffix: '', breakdown };
  }

  // ===== Git Worktree 沙箱原语（供 L4 梦境引擎隔离修改） =====

  getMainBranch() {
    return this.runGit(['rev-parse', '--abbrev-ref', 'HEAD'], { allowFailure: true }).trim() || 'main';
  }

  createWorktree(dreamId) {
    this.ensureInitialized();
    const safeId = String(dreamId).replace(/[^A-Za-z0-9_-]/g, '');
    const branch = `dream/${safeId}`;
    const wtPath = path.join(this.worktreesDir, `dream-${safeId}`);
    fs.mkdirSync(this.worktreesDir, { recursive: true });
    if (fs.existsSync(wtPath)) {
      this.discardWorktree(safeId);
    }
    this.runGit(['worktree', 'add', '-b', branch, wtPath, 'HEAD']);
    return { dreamId: safeId, branch, worktreePath: wtPath };
  }

  getWorktreeDiff(dreamId) {
    const safeId = String(dreamId).replace(/[^A-Za-z0-9_-]/g, '');
    const branch = `dream/${safeId}`;
    const mainBranch = this.getMainBranch();
    const wtPath = path.join(this.worktreesDir, `dream-${safeId}`);
    let diffRaw = '';
    if (fs.existsSync(wtPath)) {
      // 既看已提交也看未暂存
      this.runGit(['add', '-A'], { cwd: wtPath, allowFailure: true });
      diffRaw = this.runGit(['diff', '--cached', '--unified=3', mainBranch], { cwd: wtPath, allowFailure: true });
      if (!diffRaw.trim()) {
        diffRaw = this.runGit(['diff', '--unified=3', `${mainBranch}...${branch}`], { allowFailure: true });
      }
    } else {
      diffRaw = this.runGit(['diff', '--unified=3', `${mainBranch}...${branch}`], { allowFailure: true });
    }
    return parseUnifiedDiff(diffRaw);
  }

  commitWorktree(dreamId, message) {
    const safeId = String(dreamId).replace(/[^A-Za-z0-9_-]/g, '');
    const wtPath = path.join(this.worktreesDir, `dream-${safeId}`);
    if (!fs.existsSync(wtPath)) return { committed: false };
    this.runGit(['add', '-A'], { cwd: wtPath });
    const status = this.runGit(['status', '--porcelain'], { cwd: wtPath, allowFailure: true }).trim();
    if (!status) return { committed: false };
    this.runGit(['commit', '-m', message || `dream(${safeId}): 离线记忆整理`], { cwd: wtPath });
    const hash = this.runGit(['rev-parse', '--short', 'HEAD'], { cwd: wtPath, allowFailure: true }).trim();
    return { committed: true, shortHash: hash };
  }

  mergeWorktree(dreamId, commitMessage) {
    const safeId = String(dreamId).replace(/[^A-Za-z0-9_-]/g, '');
    const branch = `dream/${safeId}`;
    const wtPath = path.join(this.worktreesDir, `dream-${safeId}`);
    if (fs.existsSync(wtPath)) {
      this.commitWorktree(safeId, commitMessage);
    }
    // 合并前确保主工作区干净
    const dirty = this.runGit(['status', '--porcelain'], { allowFailure: true }).trim();
    if (dirty) {
      this.commitAll('memory: 合并梦境分支前自动保存工作区');
    }
    this.runGit(['merge', '--no-ff', branch, '-m', commitMessage || `dream: 合并梦境整理 (${safeId})`]);
    this.discardWorktree(safeId);
    const shortHash = this.runGit(['rev-parse', '--short', 'HEAD'], { allowFailure: true }).trim();
    return { merged: true, shortHash };
  }

  discardWorktree(dreamId) {
    const safeId = String(dreamId).replace(/[^A-Za-z0-9_-]/g, '');
    const branch = `dream/${safeId}`;
    const wtPath = path.join(this.worktreesDir, `dream-${safeId}`);
    if (fs.existsSync(wtPath)) {
      this.runGit(['worktree', 'remove', '--force', wtPath], { allowFailure: true });
      fs.rmSync(wtPath, { recursive: true, force: true });
    }
    this.runGit(['worktree', 'prune'], { allowFailure: true });
    this.runGit(['branch', '-D', branch], { allowFailure: true });
    return { discarded: true };
  }
}
