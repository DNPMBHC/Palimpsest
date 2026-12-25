import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { estimateTokens, parseFrontmatter } from './fs-repo.mjs';

const TARGET_CHUNK_CHARS = 650;
const MIN_CHUNK_CHARS = 180;

/**
 * 克制中英文停用词表：严格仅屏蔽纯语法虚词，绝不过滤人物、关系、情绪词
 */
export const MEMORY_STOPWORDS = new Set([
  // 中文纯语法虚词 / 高频连接词
  '的', '了', '吗', '呢', '啊', '呀', '吧', '哦', '嗯', '嘛', '着', '过', '地', '得',
  '什么', '怎么', '怎样', '为什么', '哪里', '哪个', '哪些', '多少', '几',
  '这个', '那个', '这些', '那些', '这样', '那样', '这里', '那里', '一下', '一些', '一点',
  '可以', '能够', '应该', '需要', '想要', '觉得', '感觉', '认为', '知道', '看到', '听到',
  '因为', '所以', '但是', '不过', '而且', '或者', '还是', '如果', '虽然', '然后', '接着',
  '就是', '不是', '没有', '已经', '正在', '一直', '比较', '非常', '特别', '真的', '其实',
  '目前', '现在', '刚才', '之前', '以后', '今天', '昨天', '明天', '最近',
  '我们', '你们', '他们', '她们', '它们', '自己', '大家', '别人', '关于', '以及', '对于',
  '请问', '帮我', '帮忙', '一下', '谢谢', '感谢', '好的', '收到', '明白',
  // 英文纯语法虚词
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'has', 'had', 'are', 'was',
  'were', 'been', 'will', 'would', 'could', 'should', 'what', 'when', 'where', 'which',
  'about', 'into', 'over', 'just', 'very', 'some', 'more', 'also', 'than', 'then', 'there',
  'their', 'your', 'you', 'our', 'can', 'not', 'but', 'all', 'any', 'how', 'who', 'why',
]);

function parseChunkMeta(text = '') {
  const meta = { salience: 'low', tone: '', sensitive: false };
  const m = String(text || '').match(/<!--\s*meta\s*:\s*([^>]+?)-->/i);
  if (!m) return meta;
  for (const part of m[1].split(/[;；]/)) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim().toLowerCase();
    const v = part.slice(idx + 1).trim();
    if (k === 'salience' && /^(low|medium|high)$/i.test(v)) {
      meta.salience = v.toLowerCase();
    } else if (k === 'tone') {
      meta.tone = v.slice(0, 40);
    } else if (k === 'sensitive') {
      meta.sensitive = /^(true|1|yes)$/i.test(v);
    }
  }
  return meta;
}

function extractAnchorFromHeading(heading = '') {
  const m = String(heading || '').match(/\[([a-zA-Z0-9_-]{3,48})\]/);
  return m ? m[1] : '';
}

function extractAnchorLinks(text = '', fromRelPath = '') {
  const links = [];
  const baseDir = path.posix.dirname(fromRelPath);
  const re = /\[[^\]]*\]\(([^)\s]+)\)/g;
  let m;
  while ((m = re.exec(String(text || ''))) !== null) {
    const raw = m[1].trim();
    if (!raw || /^(https?:|mailto:|#)/i.test(raw)) continue;
    const [rawTarget, rawAnchor = ''] = raw.split('#');
    if (!rawTarget || !/\.md$/i.test(rawTarget)) continue;
    const targetPath = path.posix.normalize(
      rawTarget.startsWith('/') ? rawTarget.slice(1) : path.posix.join(baseDir === '.' ? '' : baseDir, rawTarget)
    );
    if (targetPath.startsWith('..')) continue;
    links.push({
      targetPath,
      targetAnchor: rawAnchor.trim(),
    });
  }
  return links;
}

/**
 * 按 Markdown 标题层级与段落边界切分记忆文件（支持段落锚点与情绪元数据解析）
 */
export function chunkMarkdown(raw = '', relPath = '') {
  const { frontmatter, body } = parseFrontmatter(raw);
  const docDescription = String(frontmatter?.description || '').trim();
  const allLines = String(raw || '').replace(/\r\n/g, '\n').split('\n');
  // 找到 frontmatter 结束行号（1-based）
  let startIdx = 0;
  if (allLines[0] === '---') {
    for (let i = 1; i < allLines.length; i += 1) {
      if (allLines[i] === '---') {
        startIdx = i + 1;
        break;
      }
    }
  }

  const headingStack = [];
  const chunks = [];
  let bufLines = [];
  let bufStartLine = startIdx + 1;
  let bufHeading = '';
  let bufAnchor = '';

  const flush = (endLine) => {
    const text = bufLines.join('\n').trim();
    if (!text) {
      bufLines = [];
      return;
    }
    const meta = parseChunkMeta(text);
    const anchor = bufAnchor || extractAnchorFromHeading(bufHeading);
    chunks.push({
      path: relPath,
      heading: bufHeading,
      anchor,
      salience: meta.salience,
      tone: meta.tone,
      sensitive: meta.sensitive ? 1 : 0,
      docDescription,
      lineStart: bufStartLine,
      lineEnd: Math.max(bufStartLine, endLine),
      content: text,
      contentHash: crypto.createHash('sha1').update(`${relPath}:${bufHeading}:${text}`).digest('hex'),
    });
    bufLines = [];
  };

  for (let i = startIdx; i < allLines.length; i += 1) {
    const lineNo = i + 1;
    const line = allLines[i];
    const hMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      if (bufLines.join('\n').trim().length >= MIN_CHUNK_CHARS) {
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
      bufHeading = headingStack.map((h) => h.title).join(' > ');
      bufAnchor = extractAnchorFromHeading(title);
      if (bufLines.length === 0) bufStartLine = lineNo;
      bufLines.push(line);
      continue;
    }

    if (bufLines.length === 0) {
      if (!line.trim()) continue;
      bufStartLine = lineNo;
      bufHeading = headingStack.map((h) => h.title).join(' > ');
      bufAnchor = extractAnchorFromHeading(bufHeading);
    }
    bufLines.push(line);

    const currentLen = bufLines.join('\n').length;
    if (currentLen >= TARGET_CHUNK_CHARS && line.trim() === '') {
      flush(lineNo);
    } else if (currentLen >= TARGET_CHUNK_CHARS * 1.45) {
      flush(lineNo);
    }
  }
  flush(allLines.length);

  if (chunks.length === 0 && body.trim()) {
    const meta = parseChunkMeta(body);
    chunks.push({
      path: relPath,
      heading: '',
      anchor: '',
      salience: meta.salience,
      tone: meta.tone,
      sensitive: meta.sensitive ? 1 : 0,
      docDescription,
      lineStart: startIdx + 1,
      lineEnd: allLines.length,
      content: body.trim(),
      contentHash: crypto.createHash('sha1').update(`${relPath}:${body.trim()}`).digest('hex'),
    });
  }
  return chunks;
}

/**
 * 零依赖中英文稀疏向量分词器（中文字符 Bigram + 英文/数字词，过滤纯语法停用词）
 */
function tokenizeSparse(text = '') {
  const s = String(text || '').toLowerCase();
  const tf = new Map();
  const add = (tok) => {
    if (!tok || MEMORY_STOPWORDS.has(tok)) return;
    tf.set(tok, (tf.get(tok) || 0) + 1);
  };

  for (const m of s.matchAll(/[a-z0-9_]{2,}/g)) {
    add(m[0]);
  }
  // 独立扫描中英混排实体词（如 小A / 老K / B站），避免被连续汉字匹配吞掉
  for (const m of s.matchAll(/[\u4e00-\u9fff][a-z0-9]|[a-z0-9][\u4e00-\u9fff]/g)) {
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
  // 提取长度 >= 3 的连续中英文片段，拼成 FTS5 OR 查询
  const segments = [];
  for (const m of String(query || '').matchAll(/[\u4e00-\u9fff]{3,}|[A-Za-z0-9_]{3,}/g)) {
    const clean = m[0].replace(/"/g, '');
    if (clean.length >= 3) segments.push(`"${clean}"`);
  }
  return segments.slice(0, 8).join(' OR ');
}

function extractShortTerms(query) {
  const s = String(query || '');
  const terms = new Set();
  // 1. 优先提取英文词与中英混排实体词（如 小A / Rust / SQLite），绝不被长中文串吞掉或截断
  for (const m of s.matchAll(/[A-Za-z0-9_]{2,}/g)) {
    const raw = m[0];
    if (!MEMORY_STOPWORDS.has(raw.toLowerCase())) terms.add(raw);
  }
  for (const m of s.matchAll(/[\u4e00-\u9fff][A-Za-z0-9]|[A-Za-z0-9][\u4e00-\u9fff]/g)) {
    terms.add(m[0]);
  }
  // 2. 提取所有非停用词中文 2-gram 与短词（保留完整句子前后段，提高上限至 60 防长句截断句尾关键词）
  for (const m of s.matchAll(/[\u4e00-\u9fff]{2,}/g)) {
    const raw = m[0];
    if (raw.length <= 3 && !MEMORY_STOPWORDS.has(raw)) {
      terms.add(raw);
    }
    if (raw.length >= 3) {
      for (let i = 0; i < raw.length - 1; i += 1) {
        const bg = raw.slice(i, i + 2);
        if (!MEMORY_STOPWORDS.has(bg)) terms.add(bg);
      }
    }
  }
  return [...terms].slice(0, 60);
}

/**
 * L2 · 三路混合主动检索引擎（SQLite FTS5 trigram + 向量 + HippoRAG 2 PPR + RRF）
 */
export class HybridMemoryIndex {
  constructor(dbPath) {
    this.dbPath = path.resolve(dbPath);
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    this._sparseCache = null;
    this._openWithRecovery();
  }

  _openWithRecovery() {
    try {
      this.db = new DatabaseSync(this.dbPath);
      this.db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 5000;');
      const check = this.db.prepare('PRAGMA quick_check').get();
      if (check && Object.values(check)[0] !== 'ok') {
        throw new Error('SQLite quick_check failed');
      }
      this._initSchema();
    } catch {
      try {
        this.db?.close();
      } catch {
        // ignore
      }
      const backupSuffix = `.corrupt.${Date.now()}.bak`;
      for (const ext of ['', '-wal', '-shm']) {
        const p = this.dbPath + ext;
        if (fs.existsSync(p)) {
          try {
            fs.renameSync(p, p + backupSuffix);
          } catch {
            fs.rmSync(p, { force: true });
          }
        }
      }
      this.db = new DatabaseSync(this.dbPath);
      this.db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 5000;');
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

      CREATE TABLE IF NOT EXISTS memory_anchor_edges (
        source_path TEXT NOT NULL,
        source_anchor TEXT DEFAULT '',
        target_path TEXT NOT NULL,
        target_anchor TEXT DEFAULT '',
        PRIMARY KEY (source_path, source_anchor, target_path, target_anchor)
      );
      CREATE INDEX IF NOT EXISTS idx_anchor_edges_src ON memory_anchor_edges(source_path);
      CREATE INDEX IF NOT EXISTS idx_anchor_edges_tgt ON memory_anchor_edges(target_path, target_anchor);
    `);

    // 平滑迁移老版本 SQLite：为 memory_chunks 补齐锚点与情绪元数据列
    const cols = new Set(this.db.prepare('PRAGMA table_info(memory_chunks)').all().map((c) => c.name));
    if (!cols.has('anchor')) this.db.exec("ALTER TABLE memory_chunks ADD COLUMN anchor TEXT DEFAULT ''");
    if (!cols.has('salience')) this.db.exec("ALTER TABLE memory_chunks ADD COLUMN salience TEXT DEFAULT 'low'");
    if (!cols.has('tone')) this.db.exec("ALTER TABLE memory_chunks ADD COLUMN tone TEXT DEFAULT ''");
    if (!cols.has('sensitive')) this.db.exec('ALTER TABLE memory_chunks ADD COLUMN sensitive INTEGER DEFAULT 0');
    if (!cols.has('doc_description')) this.db.exec("ALTER TABLE memory_chunks ADD COLUMN doc_description TEXT DEFAULT ''");
  }

  close() {
    try {
      this.db.close();
    } catch {
      // ignore
    }
  }

  /**
   * 增量同步 MemFS 仓库到 SQLite（支持可选外部 Embedding 模型）
   */
  async syncFromRepo(repo, { embedder = null, forceRebuild = false } = {}) {
    const t0 = Date.now();
    // 排除 reference/imports/ 机器运行日志，防止数 MB 的导入台账膨胀 SQLite chunks 并拖慢检索
    const files = repo.listFiles({ includeAssets: false }).filter((f) => !/^reference\/imports\//i.test(f.path));
    const existingRows = this.db.prepare('SELECT path, content_hash FROM memory_files').all();
    const existingMap = new Map(existingRows.map((r) => [r.path, r.content_hash]));
    const currentSet = new Set(files.map((f) => f.path));

    let removed = 0;
    let updated = 0;
    let skipped = 0;

    // 先在事务外完成文件读取、分块与异步 embedder 计算，避免 SQLite 事务跨越 await
    const pendingWrites = [];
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
          vectors = await embedder(chunks.map((c) => `${c.path}\n${c.heading}\n${c.content}`));
        } catch {
          vectors = null;
        }
      }
      pendingWrites.push({ f, chunks, vectors });
    }
    const graph = repo.getGraphData();

    // 使用 SAVEPOINT 保证原子提交（兼容外层已有事务），异常时完整回滚避免索引半清空
    const savepoint = 'palimpsest_sync_repo';
    this.db.exec(`SAVEPOINT ${savepoint}`);
    try {
      if (forceRebuild) {
        this.db.exec('DELETE FROM memory_chunks; DELETE FROM memory_files; DELETE FROM memory_edges; DELETE FROM memory_anchor_edges;');
        existingMap.clear();
      }

      // 删除已不存在文件的 chunks
      const delFile = this.db.prepare('DELETE FROM memory_files WHERE path = ?');
      const delChunks = this.db.prepare('DELETE FROM memory_chunks WHERE path = ?');
      const delAnchorEdges = this.db.prepare('DELETE FROM memory_anchor_edges WHERE source_path = ?');
      for (const oldPath of existingMap.keys()) {
        if (!currentSet.has(oldPath)) {
          delChunks.run(oldPath);
          delAnchorEdges.run(oldPath);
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
        `INSERT INTO memory_chunks (path, heading, anchor, salience, tone, sensitive, doc_description, line_start, line_end, content, content_hash, embedding, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      const insAnchorEdge = this.db.prepare(
        `INSERT OR IGNORE INTO memory_anchor_edges (source_path, source_anchor, target_path, target_anchor)
         VALUES (?, ?, ?, ?)`
      );

      for (const { f, chunks, vectors } of pendingWrites) {
        delChunks.run(f.path);
        delAnchorEdges.run(f.path);
        for (let i = 0; i < chunks.length; i += 1) {
          const c = chunks[i];
          const blob = vectors && vectors[i] ? float32ToBuffer(vectors[i]) : null;
          insChunk.run(
            c.path,
            c.heading,
            c.anchor || '',
            c.salience || 'low',
            c.tone || '',
            c.sensitive ? 1 : 0,
            c.docDescription || '',
            c.lineStart,
            c.lineEnd,
            c.content,
            c.contentHash,
            blob,
            f.updatedAt
          );
          for (const link of extractAnchorLinks(c.content, f.path)) {
            insAnchorEdge.run(f.path, c.anchor || '', link.targetPath, link.targetAnchor || '');
          }
        }
        upsertFile.run(f.path, f.contentHash, f.tier, f.updatedAt);
        updated += 1;
      }

      // 重建图谱边表（毫秒级，始终与最新链接保持一致）
      this.db.exec('DELETE FROM memory_edges;');
      const insEdge = this.db.prepare(
        'INSERT OR REPLACE INTO memory_edges (source, target, kind, weight) VALUES (?, ?, ?, ?)'
      );
      for (const e of graph.edges) {
        const w = e.kind === 'link' ? 1.0 : 0.45;
        insEdge.run(e.source, e.target, e.kind, w);
      }
      this.db.exec(`RELEASE ${savepoint}`);
    } catch (err) {
      this.db.exec(`ROLLBACK TO ${savepoint}; RELEASE ${savepoint}`);
      throw err;
    }

    if (updated > 0 || removed > 0 || forceRebuild) {
      this._sparseCache = null;
      this.revision = (this.revision || 0) + 1;
    }

    const chunkCount = this.db.prepare('SELECT COUNT(*) AS cnt FROM memory_chunks').get().cnt;
    const edgeCount = this.db.prepare('SELECT COUNT(*) AS cnt FROM memory_edges').get().cnt;
    return {
      filesTotal: files.length,
      updated,
      skipped,
      removed,
      chunkCount,
      edgeCount,
      elapsedMs: Date.now() - t0,
    };
  }

  getCorePaths() {
    const rows = this.db.prepare("SELECT path FROM memory_files WHERE tier = 'core'").all();
    return new Set(rows.map((r) => r.path));
  }

  _getSparseCache(allChunks) {
    if (this._sparseCache && this._sparseCache.size === allChunks.length) {
      return this._sparseCache;
    }
    const docTfs = new Map();
    const df = new Map();
    for (const c of allChunks) {
      const tf = tokenizeSparse(`${c.path} ${c.doc_description || ''} ${c.heading} ${c.content}`);
      docTfs.set(c.id, tf);
      for (const tok of tf.keys()) {
        df.set(tok, (df.get(tok) || 0) + 1);
      }
    }
    this._sparseCache = { size: allChunks.length, docTfs, df };
    return this._sparseCache;
  }

  getStats() {
    const files = this.db.prepare('SELECT COUNT(*) AS cnt FROM memory_files').get().cnt;
    const chunks = this.db.prepare('SELECT COUNT(*) AS cnt FROM memory_chunks').get().cnt;
    const denseChunks = this.db.prepare('SELECT COUNT(*) AS cnt FROM memory_chunks WHERE embedding IS NOT NULL').get().cnt;
    const edges = this.db.prepare('SELECT COUNT(*) AS cnt FROM memory_edges').get().cnt;
    return { files, chunks, denseChunks, edges };
  }

  /**
   * 执行三路混合检索 + HippoRAG 2 个性化 PageRank + RRF 融合 + 情绪加权 + 强关联成对展开
   */
  async search(
    query,
    {
      topK = 6,
      tokenBudget = 1800,
      embedder = null,
      weights = {},
      excludePaths = null,
      strictMode = false,
      expandLinkedPairs = false,
    } = {}
  ) {
    const t0 = Date.now();
    const generation = this._importGeneration || 0;
    const q = String(query || '').trim();
    if (!q) {
      return { query: q, results: [], debug: { elapsedMs: 0, vectorMode: 'none', seeds: [], pprTop: [] } };
    }

    const retired = path => strictMode && /^archive\/(persona-history|core-history)\//i.test(path);
    if (this._importSyncPending) {
      const repo = this._importSyncPending;
      const ignored = new Set(excludePaths || []), terms = [...tokenizeSparse(q).keys()];
      let usedTokens = 0;
      const candidates = [];
      for (const file of repo.listFiles({ includeAssets: false })) {
        if (!file.isMarkdown || retired(file.path) || ignored.has(file.path) || /(^|\/)MEMORY\.md$/i.test(file.path) || /^reference\/imports\//i.test(file.path)) continue;
        for (const chunk of chunkMarkdown(repo.readFile(file.path).raw, file.path)) {
          const text = `${chunk.content} ${chunk.docDescription}`.toLowerCase();
          const score = terms.reduce((n, term) => n + (text.includes(term) ? 1 : 0), 0);
          if (score) candidates.push({ ...chunk, id: chunk.contentHash, score, via: 'active-version', tokens: estimateTokens(chunk.content) });
        }
      }
      const results = [];
      for (const candidate of candidates.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))) {
        if (results.length >= topK) break;
        if (tokenBudget > 0 && usedTokens + candidate.tokens > tokenBudget) continue;
        usedTokens += candidate.tokens; results.push({ ...candidate, snippet: candidate.content });
      }
      return { query: q, results, usedTokens, totalCandidates: candidates.length, debug: { elapsedMs: Date.now() - t0, vectorMode: 'active-version-fallback', seeds: [], pprTop: [] } };
    }

    const excluded = excludePaths ? new Set(Array.isArray(excludePaths) ? excludePaths : [...excludePaths]) : null;
    const wFts = weights.fts ?? 1.0;
    const wVec = weights.vec ?? 1.0;
    const wPpr = weights.ppr ?? 0.85;

    const selectCols = embedder
      ? 'SELECT id, path, heading, anchor, salience, tone, sensitive, doc_description, line_start, line_end, content, content_hash, embedding, updated_at FROM memory_chunks'
      : 'SELECT id, path, heading, anchor, salience, tone, sensitive, doc_description, line_start, line_end, content, content_hash, updated_at FROM memory_chunks';
    const allChunks = this.db.prepare(selectCols).all();
    if (allChunks.length === 0) {
      return { query: q, results: [], debug: { elapsedMs: Date.now() - t0, vectorMode: 'empty', seeds: [], pprTop: [] } };
    }
    const chunkMap = new Map(allChunks.map((c) => [c.id, c]));
    const visibleChunks = allChunks.filter(c => !excluded?.has(c.path) && !retired(c.path));
    const visibleIdSet = new Set(visibleChunks.map((c) => c.id));

    if (visibleChunks.length === 0) {
      return { query: q, results: [], debug: { elapsedMs: Date.now() - t0, vectorMode: 'excluded', seeds: [], pprTop: [] } };
    }

    // ===== 通路 ①：FTS5 trigram + 克制停用词短词回退 =====
    const depth = Math.min(1024, Math.max(20, Math.ceil(topK * 2)));
    const ftsScores = new Map();
    const ftsQuery = sanitizeFtsTrigramQuery(q);
    if (ftsQuery) {
      try {
        const rows = this.db
          .prepare(
            `SELECT rowid AS id, bm25(memory_chunks_fts, 1.0, 2.0, 1.0) AS rank_val
             FROM memory_chunks_fts
             WHERE memory_chunks_fts MATCH ?
             ORDER BY rank_val ASC
             LIMIT ?`
          )
          .all(ftsQuery, Math.max(30, depth));
        for (const r of rows) {
          if (!visibleIdSet.has(r.id)) continue;
          const score = 1 / (1 + Math.max(0, 10 + Number(r.rank_val || 0)));
          ftsScores.set(r.id, Math.max(ftsScores.get(r.id) || 0, score + 0.5));
        }
      } catch {
        // 语法异常时安全回退到短词匹配
      }
    }

    const shortTerms = extractShortTerms(q);
    if (shortTerms.length > 0) {
      for (const c of visibleChunks) {
        const metaHay = `${c.path} ${c.doc_description || ''} ${c.heading}`.toLowerCase();
        const bodyHay = String(c.content || '').toLowerCase();
        let hits = 0;
        for (const term of shortTerms) {
          const t = term.toLowerCase();
          const w = term.length >= 3 ? 1.5 : 1.0;
          if (metaHay.includes(t)) hits += w * 1.4;
          else if (bodyHay.includes(t)) hits += w;
        }
        if (hits > 0) {
          const prev = ftsScores.get(c.id) || 0;
          ftsScores.set(c.id, prev + hits * 0.25);
        }
      }
    }

    const minFtsFloor = strictMode ? 0.25 : 0;
    const ftsRanked = [...ftsScores.entries()]
      .filter(([, s]) => s >= minFtsFloor)
      .sort((a, b) => b[1] - a[1]);
    const ftsRankMap = new Map(ftsRanked.map(([id], idx) => [id, idx + 1]));

    // ===== 通路 ②：稠密向量 或 内置中文 Bigram TF-IDF 稀疏向量 =====
    const vecScores = new Map();
    let vectorMode = 'builtin-bigram-tfidf';
    let queryVec = null;
    const hasDense = visibleChunks.some((c) => c.embedding && c.embedding.byteLength > 0);
    const minDenseSim = strictMode ? 0.32 : 0.05;
    const minSparseSim = strictMode ? 0.12 : 0.02;

    if (embedder && hasDense) {
      try {
        const vecs = await embedder([q]);
        if (vecs && vecs[0]) {
          queryVec = vecs[0];
          vectorMode = 'dense-embedding';
        }
      } catch {
        queryVec = null;
      }
    }

    if (queryVec) {
      for (const c of visibleChunks) {
        const cv = bufferToFloat32(c.embedding);
        if (!cv) continue;
        const sim = cosineDense(queryVec, cv);
        if (sim >= minDenseSim) vecScores.set(c.id, sim);
      }
    } else {
      const qTf = tokenizeSparse(q);
      const cache = this._getSparseCache(allChunks);
      const df = cache.df;
      const N = allChunks.length + 1;
      const idf = (tok) => Math.log(N / ((df.get(tok) || 0) + 1)) + 1;

      let qNorm = 0;
      const qWeights = new Map();
      for (const [tok, freq] of qTf.entries()) {
        const w = (1 + Math.log(freq)) * idf(tok);
        qWeights.set(tok, w);
        qNorm += w * w;
      }
      qNorm = Math.sqrt(qNorm);

      if (qNorm > 0) {
        for (const c of visibleChunks) {
          const tf = cache.docTfs.get(c.id);
          if (!tf) continue;
          let dot = 0;
          let dNorm = 0;
          for (const [tok, freq] of tf.entries()) {
            const w = (1 + Math.log(freq)) * idf(tok);
            dNorm += w * w;
            const qw = qWeights.get(tok);
            if (qw) dot += w * qw;
          }
          if (dot > 0 && dNorm > 0) {
            const sim = dot / (qNorm * Math.sqrt(dNorm));
            if (sim >= minSparseSim) vecScores.set(c.id, sim);
          }
        }
      }
    }

    const vecRanked = [...vecScores.entries()].sort((a, b) => b[1] - a[1]);
    const vecRankMap = new Map(vecRanked.map(([id], idx) => [id, idx + 1]));

    // ===== 通路 ③：HippoRAG 2 Personalized PageRank（图谱联想扩散） =====
    const seedFileScores = new Map();
    for (const [id, score] of ftsRanked.slice(0, 10)) {
      const p = chunkMap.get(id).path;
      seedFileScores.set(p, (seedFileScores.get(p) || 0) + score);
    }
    for (const [id, score] of vecRanked.slice(0, 10)) {
      const p = chunkMap.get(id).path;
      seedFileScores.set(p, (seedFileScores.get(p) || 0) + score);
    }

    const { pprScores, pprPaths } = this._runPersonalizedPageRank(seedFileScores);
    const pprRankedFiles = [...pprScores.entries()]
      .filter(([p]) => !excluded || !excluded.has(p))
      .sort((a, b) => b[1] - a[1]);
    const pprFileRankMap = new Map(pprRankedFiles.map(([p], idx) => [p, idx + 1]));

    const candidateIds = new Set([
      ...ftsRanked.slice(0, depth).map(([id]) => id),
      ...vecRanked.slice(0, depth).map(([id]) => id),
    ]);
    const chunksByPath = new Map();
    for (const c of visibleChunks) {
      if (!chunksByPath.has(c.path)) chunksByPath.set(c.path, []);
      chunksByPath.get(c.path).push(c);
    }
    const isDirIndexPath = (p) => /(^|\/)MEMORY\.md$/i.test(String(p || ''));
    const isRawSourcePath = (p) => /^reference\/sources\//i.test(String(p || ''));
    const minPprFloor = strictMode ? 0.08 : 0;
    for (const [p, pScore] of pprRankedFiles.slice(0, 10)) {
      if (pScore < minPprFloor) continue;
      // 目录索引 MEMORY.md 与原始导入切片 reference/sources/ 不应借图谱度数挤占动态召回位
      if (isDirIndexPath(p) || isRawSourcePath(p)) continue;
      const list = chunksByPath.get(p);
      if (list && list.length > 0) {
        // 超大汇总/时间轴枢纽文件（如 timeline/events.md）绝不盲塞首段标题，只有真实命中 FTS/向量才入选
        if (list.length > 20 || /^timeline\/events\.md$/i.test(p)) continue;
        const already = list.some((c) => candidateIds.has(c.id));
        if (!already) candidateIds.add(list[0].id);
      }
    }

    // ===== RRF 三路融合 + 杏仁核情绪显著性加权 + 时间衰减 =====
    const nowMs = Date.now();
    const toResultItem = (c, overrides = {}) => {
      const rFts = ftsRankMap.get(c.id) || null;
      const rVec = vecRankMap.get(c.id) || null;
      const rPpr = pprFileRankMap.get(c.path) || null;

      const sFts = rFts ? wFts / (60 + rFts) : 0;
      const sVec = rVec ? wVec / (60 + rVec) : 0;
      const sPpr = rPpr ? wPpr / (60 + rPpr) : 0;

      const ageDays = Math.max(0, (nowMs - Date.parse(c.updated_at || nowMs)) / 86400000);
      const recencyBoost = 0.002 * Math.exp(-ageDays / 30);
      const salience = c.salience || 'low';
      const salienceBoost = salience === 'high' ? 0.004 : salience === 'medium' ? 0.0015 : 0;
      const rrfScore = sFts + sVec + sPpr + recencyBoost + salienceBoost;

      return {
        id: c.id,
        path: c.path,
        heading: c.heading,
        anchor: c.anchor || '',
        salience,
        tone: c.tone || '',
        sensitive: Boolean(c.sensitive),
        docDescription: c.doc_description || '',
        contentHash: c.content_hash,
        lineStart: c.line_start,
        lineEnd: c.line_end,
        snippet: c.content,
        tokens: estimateTokens(c.content),
        ftsRank: rFts,
        ftsScore: Number((ftsScores.get(c.id) || 0).toFixed(4)),
        vecRank: rVec,
        vecScore: Number((vecScores.get(c.id) || 0).toFixed(4)),
        pprRank: rPpr,
        pprScore: Number((pprScores.get(c.path) || 0).toFixed(4)),
        pprPath: pprPaths.get(c.path) || null,
        recencyBoost: Number(recencyBoost.toFixed(5)),
        salienceBoost,
        rrfScore: Number(rrfScore.toFixed(6)),
        viaGraphAssociation: !rFts && !rVec && Boolean(rPpr),
        linkedVia: null,
        ...overrides,
      };
    };

    const fused = [];
    for (const id of candidateIds) {
      const c = chunkMap.get(id);
      if (!c) continue;
      if (strictMode && (isDirIndexPath(c.path) || isRawSourcePath(c.path))) continue;
      const item = toResultItem(c);
      // 严格模式下的敏感记忆语境克制：敏感记忆必须有直接强命中（不得靠弱图谱扩散意外翻出）
      if (strictMode && item.sensitive && item.viaGraphAssociation) continue;
      if (strictMode && item.sensitive && item.ftsScore < 0.5 && item.vecScore < 0.2) continue;
      fused.push(item);
    }

    fused.sort((a, b) => b.rrfScore - a.rrfScore);

    // 相对悬崖截断（防长尾低质弱块混入）
    const topScore = fused[0]?.rrfScore || 0;
    const filtered = strictMode && topScore > 0
      ? fused.filter((item, idx) => idx === 0 || item.rrfScore >= topScore * 0.55)
      : fused;

    // 按 topK、单文件限额（strictMode 下每文件最多 2 块）与 tokenBudget 裁剪
    const selected = [];
    const selectedIds = new Set();
    const countByFile = new Map();
    let usedTokens = 0;
    for (const item of filtered) {
      if (selected.length >= topK) break;
      if (strictMode && (countByFile.get(item.path) || 0) >= 2) continue;
      if (tokenBudget > 0 && selected.length > 0 && usedTokens + item.tokens > tokenBudget) continue;
      selected.push(item);
      selectedIds.add(item.id);
      countByFile.set(item.path, (countByFile.get(item.path) || 0) + 1);
      usedTokens += item.tokens;
    }

    // ===== 强关联成对展开（Summary <-> Fact#anchor）=====
    if (expandLinkedPairs && selected.length > 0) {
      const findChunkByPathAnchor = (targetPath, targetAnchor, fallbackMention = '') => {
        if (excluded && excluded.has(targetPath)) return null;
        if (isDirIndexPath(targetPath)) return null;
        const list = chunksByPath.get(targetPath) || [];
        if (!list.length) return null;
        if (targetAnchor) {
          const exact = list.find((c) => c.anchor === targetAnchor);
          if (exact) return exact;
        }
        if (fallbackMention) {
          const mentioned = list.find((c) => String(c.content || '').includes(fallbackMention));
          if (mentioned) return mentioned;
        }
        return list.length <= 12 ? list[0] : null;
      };

      const extras = [];
      const selectFwd = this.db.prepare(
        'SELECT target_path, target_anchor FROM memory_anchor_edges WHERE source_path = ? LIMIT 6'
      );
      const selectRev = this.db.prepare(
        `SELECT source_path, source_anchor FROM memory_anchor_edges WHERE target_path = ? AND (target_anchor = ? OR target_anchor = '') LIMIT 12`
      );

      for (const item of selected.slice(0, 3)) {
        // 1) 若命中总结层（非纯时间轴总览），沿正向锚点带出 1 条对应客观事实原貌
        if (!/^timeline\/events\.md$/i.test(item.path)) {
          const fwdEdges = selectFwd.all(item.path);
          for (const e of fwdEdges) {
            if (isDirIndexPath(e.target_path)) continue;
            const partner = findChunkByPathAnchor(e.target_path, e.target_anchor);
            if (!partner || selectedIds.has(partner.id)) continue;
            if (strictMode && (partner.sensitive || retired(partner.path))) continue;
            const pItem = toResultItem(partner, { linkedVia: 'summary->fact' });
            if (tokenBudget <= 0 || usedTokens + pItem.tokens <= tokenBudget) {
              extras.push(pItem);
              selectedIds.add(partner.id);
              usedTokens += pItem.tokens;
              break;
            }
          }
        }
        // 2) 若命中带锚点的客观事实层，沿反向边带出 1 条真正的关系/主题总结（跳过目录索引与纯重复时间轴）
        if (item.anchor) {
          const revEdges = selectRev.all(item.path, item.anchor);
          for (const e of revEdges) {
            if (isDirIndexPath(e.source_path) || /^timeline\/events\.md$/i.test(e.source_path)) continue;
            const partner = findChunkByPathAnchor(e.source_path, e.source_anchor, item.anchor);
            if (!partner || selectedIds.has(partner.id)) continue;
            if (strictMode && (partner.sensitive || retired(partner.path))) continue;
            const pItem = toResultItem(partner, { linkedVia: 'fact->summary' });
            if (tokenBudget <= 0 || usedTokens + pItem.tokens <= tokenBudget) {
              extras.push(pItem);
              selectedIds.add(partner.id);
              usedTokens += pItem.tokens;
              break;
            }
          }
        }
      }
      if (extras.length > 0) {
        selected.push(...extras);
      }
    }

    if (generation !== (this._importGeneration || 0)) return this.search(query, { topK, tokenBudget, embedder, weights, excludePaths, strictMode, expandLinkedPairs });

    return {
      query: q,
      results: selected,
      totalCandidates: fused.length,
      usedTokens,
      debug: {
        elapsedMs: Date.now() - t0,
        vectorMode,
        ftsQuery: ftsQuery || '(short-term fallback)',
        seeds: [...seedFileScores.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([p, s]) => ({ path: p, score: Number(s.toFixed(4)) })),
        pprTop: pprRankedFiles.slice(0, 8).map(([p, s]) => ({
          path: p,
          score: Number(s.toFixed(4)),
          isSeed: seedFileScores.has(p),
          via: pprPaths.get(p) || null,
        })),
      },
    };
  }

  /**
   * HippoRAG 2 风格的个性化 PageRank（15 轮阻尼迭代，alpha = 0.85）
   */
  _runPersonalizedPageRank(seedFileScores, { alpha = 0.85, iterations = 15 } = {}) {
    const pprScores = new Map();
    const pprPaths = new Map();
    if (!seedFileScores || seedFileScores.size === 0) {
      return { pprScores, pprPaths };
    }

    const edges = this.db.prepare('SELECT source, target, kind, weight FROM memory_edges').all();
    const nodes = new Set(seedFileScores.keys());
    const adj = new Map();
    const addEdge = (u, v, w) => {
      nodes.add(u);
      nodes.add(v);
      if (!adj.has(u)) adj.set(u, []);
      adj.get(u).push({ to: v, w });
    };

    for (const e of edges) {
      // 排除原始导入窗口切片（reference/sources/）与导入日志作为 PPR 中继节点，避免星型枢纽污染图谱扩散
      if (/^reference\/(sources|imports)\//i.test(e.source) || /^reference\/(sources|imports)\//i.test(e.target)) {
        continue;
      }
      // 正向引用权 1.0，反向引用权 0.65，使关联双向可联想
      addEdge(e.source, e.target, e.weight);
      addEdge(e.target, e.source, e.weight * 0.65);
    }

    // 归一化 Teleport 向量
    let seedSum = 0;
    for (const v of seedFileScores.values()) seedSum += v;
    const teleport = new Map();
    for (const [k, v] of seedFileScores.entries()) {
      teleport.set(k, v / seedSum);
    }

    // 预计算每个节点的出权和
    const outWeightSum = new Map();
    for (const [u, list] of adj.entries()) {
      outWeightSum.set(
        u,
        list.reduce((acc, item) => acc + item.w, 0)
      );
    }

    let scores = new Map();
    for (const n of nodes) scores.set(n, teleport.get(n) || 0);

    for (let iter = 0; iter < iterations; iter += 1) {
      const next = new Map();
      for (const n of nodes) {
        next.set(n, (1 - alpha) * (teleport.get(n) || 0));
      }
      for (const [u, cur] of scores.entries()) {
        if (cur <= 0) continue;
        const neighbors = adj.get(u);
        const totalW = outWeightSum.get(u) || 0;
        if (!neighbors || totalW <= 0) {
          // 悬挂节点回流到 teleport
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

    // 为非种子节点记录最强激活来源路径（便于 Recall Inspector 直观解释）
    for (const [n, val] of scores.entries()) {
      if (val > 0.001) {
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
          if (bestFrom) pprPaths.set(n, `${bestFrom} → ${n}`);
        }
      }
    }

    return { pprScores, pprPaths };
  }
}
