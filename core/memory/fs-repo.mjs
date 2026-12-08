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
 * 提取 Markdown 内部的相对路径链接 [label](target.md)
 */
export function extractMarkdownLinks(content, fromRelPath) {
  const links = [];
  const regex = /\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  const fromDir = path.posix.dirname(fromRelPath);
  let match;
  while ((match = regex.exec(content)) !== null) {
    const rawTarget = match[2].split('#')[0].trim();
    if (!rawTarget || /^(https?:|mailto:|data:|file:)/i.test(rawTarget)) continue;
    const resolved = path.posix.normalize(
      rawTarget.startsWith('/') ? rawTarget.slice(1) : path.posix.join(fromDir === '.' ? '' : fromDir, rawTarget)
    );
    if (!resolved || resolved.startsWith('..')) continue;
    links.push({
      label: match[1].trim() || resolved,
      raw: rawTarget,
      target: resolved,
    });
  }
  return links;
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
  constructor({ memoryDir, worktreesDir, agentName = '默认记忆助手', authorEmail = 'memory@palimpsest.local' }) {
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
      return execFileSync('git', args, {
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
        `# ${this.agentName} · 记忆总览`,
        '',
        '这是记忆仓库的根目录索引。核心记忆在每轮对话中自动编译进上下文，外部记忆通过混合检索与图谱扩散按需召回。',
        '',
        '## 核心记忆',
        '- [身份与人格](persona.md)',
        '- [关于用户](human.md)',
        '',
        '## 外部记忆目录',
        '- [参考资料](reference/MEMORY.md)',
        '- [项目追踪](projects/MEMORY.md)',
        '- [历史归档](archive/MEMORY.md)',
        '',
      ].join('\n'),
      'persona.md': serializeFrontmatter(
        {
          name: 'persona',
          description: `${this.agentName} 的性格特质、思考风格与沟通原则`,
          limit: 6000,
        },
        [
          `# ${this.agentName}`,
          '',
          '你是一个本地优先、拥有长期连续记忆的智能伴侣与协作伙伴。',
          '',
          '- **真实诚恳**：直接指出逻辑漏洞或事实错误，不空洞敷衍。',
          '- **长程记忆**：重要约定、用户偏好与项目演化会持续沉淀到记忆仓库，并保留历史出处。',
          '- **简洁克制**：优先给出高密度、可执行的洞见。',
          '',
        ].join('\n')
      ),
      'human.md': serializeFrontmatter(
        {
          name: 'human',
          description: '关于用户的基本背景、偏好、长期目标与协作习惯',
          limit: 6000,
        },
        [
          '# 关于用户',
          '',
          '- 在对话中逐步了解用户的称呼、工作领域、偏好风格与长期项目。',
          '- 当事实发生变化时，通过双时态事实层记录新旧演进，保留背景脉络。',
          '',
        ].join('\n')
      ),
      'reference/MEMORY.md': '# reference · 参考资料索引\n\n存放人物关系、知识笔记、偏好细则等外部记忆文件。\n',
      'projects/MEMORY.md': '# projects · 项目追踪索引\n\n存放长期项目的目标、架构决策与里程碑进展。\n',
      'archive/MEMORY.md': '# archive · 历史归档索引\n\n存放阶段性总结、旧版方案与历史对话沉淀。\n',
    };

    for (const [rel, content] of Object.entries(files)) {
      const full = path.join(this.memoryDir, rel);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, content, 'utf8');
    }
  }

  listFiles({ baseDir = this.memoryDir, includeAssets = true } = {}) {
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

  readFile(relPath, { startLine, endLine, baseDir = this.memoryDir } = {}) {
    const { relPath: norm, fullPath } = this.resolveSafePath(relPath, baseDir);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`记忆文件不存在: ${norm}`);
    }
    const raw = fs.readFileSync(fullPath, 'utf8');
    const allLines = raw.split('\n');
    const { hasFrontmatter, meta, body } = parseFrontmatter(raw);
    const info = classifyMemoryFile(norm);
    const stat = fs.statSync(fullPath);

    let slice = raw;
    if (Number.isInteger(startLine) || Number.isInteger(endLine)) {
      const s = Math.max(1, startLine || 1);
      const e = Math.min(allLines.length, endLine || allLines.length);
      slice = allLines.slice(s - 1, e).map((line, idx) => `${s + idx}: ${line}`).join('\n');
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
      updatedAt: stat.mtime.toISOString(),
    };
  }

  writeFile(relPath, content, { commitMessage, autoCommit = true, baseDir = this.memoryDir } = {}) {
    const { relPath: norm, fullPath } = this.resolveSafePath(relPath, baseDir);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, String(content ?? ''), 'utf8');
    let commitHash = null;
    if (autoCommit && this.isGitRepo(baseDir)) {
      this.runGit(['add', norm], { cwd: baseDir });
      const status = this.runGit(['status', '--porcelain', '--', norm], { cwd: baseDir, allowFailure: true }).trim();
      if (status) {
        const msg = commitMessage || `memory: update ${norm}`;
        this.runGit(['commit', '-m', msg], { cwd: baseDir });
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
    const updated = replaceAll ? raw.split(oldString).join(newString) : raw.replace(oldString, newString);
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
      this.runGit(['add', '-A', norm], { cwd: baseDir });
      const status = this.runGit(['status', '--porcelain'], { cwd: baseDir, allowFailure: true }).trim();
      if (status) {
        this.runGit(['commit', '-m', commitMessage || `memory: delete ${norm}`], { cwd: baseDir });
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

    // 目录归属隐式索引边（若子目录有 MEMORY.md 且未显式链接，则连一条弱边，保证图谱连通性）
    for (const f of files) {
      if (!f.isMarkdown || /(^|\/)MEMORY\.md$/i.test(f.path)) continue;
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
      if (f.chars > (f.limit || MAX_FILE_CHARS)) {
        issues.push({
          id: `oversize:${f.path}`,
          severity: 'warning',
          code: 'OVERSIZE_FILE',
          path: f.path,
          fixable: false,
          message: `${f.path} 长度为 ${f.chars} 字符，超过建议上限 ${f.limit || MAX_FILE_CHARS}，建议拆分`,
        });
      }
      for (const link of f.links) {
        if (!fileSet.has(link.target)) {
          issues.push({
            id: `broken-link:${f.path}->${link.target}`,
            severity: 'error',
            code: 'BROKEN_LINK',
            path: f.path,
            target: link.target,
            fixable: false,
            message: `${f.path} 存在死链 [${link.label}](${link.raw}) → 未找到 ${link.target}`,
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

    const coreBlocks = coreFiles.map((f) => {
      const content = fs.readFileSync(path.join(this.memoryDir, f.path), 'utf8').trim();
      return `<memory_file path="${f.path}" chars="${f.chars}">\n${content}\n</memory_file>`;
    });

    const treeLines = externalFiles.map(
      (f) => `- ${f.path}${f.description ? `: ${f.description}` : ''} (${f.chars} chars)`
    );

    const stableSections = [
      `<system_instructions>\n${baseInstruction}\n</system_instructions>`,
      `<core_memory>\n${coreBlocks.join('\n\n')}\n</core_memory>`,
      `<memory_index_tree>\n以下为外部按需记忆目录树（可用 memory_search / memory_read 按需深入）：\n${treeLines.join('\n') || '(空)'}\n</memory_index_tree>`,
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

    return { stablePrefix, prefixHash, breakdown };
  }

  /**
   * 构造当轮动态上下文 <system-reminder>（借鉴 deepseek-harness runtime-context.ts）
   * 附着于当前最新 user 消息尾部，绝不破坏 system 与历史对话的 KV Prefix Cache
   */
  buildTurnReminder({ activeRecall = [], temporalFacts = [], references = [], memoryDeltaNotice = '' } = {}) {
    const blocks = [];

    if (memoryDeltaNotice) {
      blocks.push(`<memory_delta>\n${memoryDeltaNotice}\n</memory_delta>`);
    }

    if (references.length > 0) {
      const refBlocks = references.map((ref) => `<referenced_file kind="${ref.kind}" path="${ref.path}">\n${ref.content}\n</referenced_file>`);
      blocks.push(`用户本轮显式引用的上下文：\n${refBlocks.join('\n\n')}`);
    }

    if (temporalFacts.length > 0) {
      const factLines = temporalFacts.map(
        (fact) =>
          `- [${fact.subject} · ${fact.predicate}] ${fact.object} (有效自 ${fact.valid_from || fact.recorded_at.slice(0, 10)}，出处: ${fact.source_path})`
      );
      blocks.push(`<active_temporal_facts>\n当前有效结构化事实：\n${factLines.join('\n')}\n</active_temporal_facts>`);
    }

    if (activeRecall.length > 0) {
      const recallBlocks = activeRecall.map(
        (r, i) =>
          `[${i + 1}] ${r.path}${r.heading ? ` > ${r.heading}` : ''} (L${r.lineStart}-L${r.lineEnd}, score=${r.rrfScore.toFixed(4)})\n${r.snippet}`
      );
      blocks.push(
        `<active_recall>\n本轮三路混合检索引擎（FTS5 + 向量 + HippoRAG PPR）自动预取的相关片段：\n${recallBlocks.join('\n\n')}\n</active_recall>`
      );
    }

    // 日期精确到分钟即可，作为尾部 reminder 绝不破坏历史前缀缓存
    blocks.push(`<runtime_context>当前本地时间: ${new Date().toLocaleString('zh-CN', { hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</runtime_context>`);

    return `<system-reminder>\n${blocks.join('\n\n')}\n</system-reminder>`;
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
