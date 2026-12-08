import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { estimateTokens, parseFrontmatter } from './fs-repo.mjs';

const TARGET_CHUNK_CHARS = 650;
const MIN_CHUNK_CHARS = 180;

/**
 * 按 Markdown 标题层级与段落边界切分记忆文件
 */
export function chunkMarkdown(raw = '', relPath = '') {
  const { body } = parseFrontmatter(raw);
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

  const flush = (endLine) => {
    const text = bufLines.join('\n').trim();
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
      if (bufLines.length === 0) bufStartLine = lineNo;
      bufLines.push(line);
      continue;
    }

    if (bufLines.length === 0) {
      if (!line.trim()) continue;
      bufStartLine = lineNo;
      bufHeading = headingStack.map((h) => h.title).join(' > ');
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
    chunks.push({
      path: relPath,
      heading: '',
      lineStart: startIdx + 1,
      lineEnd: allLines.length,
      content: body.trim(),
      contentHash: crypto.createHash('sha1').update(`${relPath}:${body.trim()}`).digest('hex'),
    });
  }
  return chunks;
}

/**
 * 零依赖中英文稀疏向量分词器（中文字符 Bigram + 英文/数字词）
 */
function tokenizeSparse(text = '') {
  const s = String(text || '').toLowerCase();
  const tf = new Map();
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
  // 提取长度 >= 3 的连续中英文片段，拼成 FTS5 OR 查询
  const segments = [];
  for (const m of String(query || '').matchAll(/[\u4e00-\u9fff]{3,}|[A-Za-z0-9_]{3,}/g)) {
    const clean = m[0].replace(/"/g, '');
    if (clean.length >= 3) segments.push(`"${clean}"`);
  }
  return segments.slice(0, 8).join(' OR ');
}

function extractShortTerms(query) {
  const terms = new Set();
  for (const m of String(query || '').matchAll(/[\u4e00-\u9fff]{2,}|[A-Za-z0-9_]{2,}/g)) {
    terms.add(m[0]);
  }
  return [...terms].slice(0, 10);
}

/**
 * L2 · 三路混合主动检索引擎（SQLite FTS5 trigram + 向量 + HippoRAG 2 PPR + RRF）
 */
export class HybridMemoryIndex {
  constructor(dbPath) {
    this.dbPath = path.resolve(dbPath);
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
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
    `);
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
    const files = repo.listFiles({ includeAssets: false });
    const existingRows = this.db.prepare('SELECT path, content_hash FROM memory_files').all();
    const existingMap = new Map(existingRows.map((r) => [r.path, r.content_hash]));
    const currentSet = new Set(files.map((f) => f.path));

    if (forceRebuild) {
      this.db.exec('DELETE FROM memory_chunks; DELETE FROM memory_files; DELETE FROM memory_edges;');
      existingMap.clear();
    }

    let removed = 0;
    let updated = 0;
    let skipped = 0;

    // 删除已不存在文件的 chunks
    const delFile = this.db.prepare('DELETE FROM memory_files WHERE path = ?');
    const delChunks = this.db.prepare('DELETE FROM memory_chunks WHERE path = ?');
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
          vectors = await embedder(chunks.map((c) => `${c.path}\n${c.heading}\n${c.content}`));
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

    // 重建图谱边表（毫秒级，始终与最新链接保持一致）
    const graph = repo.getGraphData();
    this.db.exec('DELETE FROM memory_edges;');
    const insEdge = this.db.prepare(
      'INSERT OR REPLACE INTO memory_edges (source, target, kind, weight) VALUES (?, ?, ?, ?)'
    );
    for (const e of graph.edges) {
      const w = e.kind === 'link' ? 1.0 : 0.45;
      insEdge.run(e.source, e.target, e.kind, w);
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

  getStats() {
    const files = this.db.prepare('SELECT COUNT(*) AS cnt FROM memory_files').get().cnt;
    const chunks = this.db.prepare('SELECT COUNT(*) AS cnt FROM memory_chunks').get().cnt;
    const denseChunks = this.db.prepare('SELECT COUNT(*) AS cnt FROM memory_chunks WHERE embedding IS NOT NULL').get().cnt;
    const edges = this.db.prepare('SELECT COUNT(*) AS cnt FROM memory_edges').get().cnt;
    return { files, chunks, denseChunks, edges };
  }

  /**
   * 执行三路混合检索 + HippoRAG 2 个性化 PageRank + RRF 融合
   */
  async search(query, { topK = 6, tokenBudget = 1800, embedder = null, weights = {} } = {}) {
    const t0 = Date.now();
    const q = String(query || '').trim();
    if (!q) {
      return { query: q, results: [], debug: { elapsedMs: 0, vectorMode: 'none', seeds: [], pprTop: [] } };
    }

    const wFts = weights.fts ?? 1.0;
    const wVec = weights.vec ?? 1.0;
    const wPpr = weights.ppr ?? 0.85;

    const allChunks = this.db
      .prepare('SELECT id, path, heading, line_start, line_end, content, embedding, updated_at FROM memory_chunks')
      .all();
    if (allChunks.length === 0) {
      return { query: q, results: [], debug: { elapsedMs: Date.now() - t0, vectorMode: 'empty', seeds: [], pprTop: [] } };
    }
    const chunkMap = new Map(allChunks.map((c) => [c.id, c]));

    // ===== 通路 ①：FTS5 trigram + 短词回退 =====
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
             LIMIT 30`
          )
          .all(ftsQuery);
        for (const r of rows) {
          // bm25 越负越相关，转换为正分
          const score = 1 / (1 + Math.max(0, 10 + Number(r.rank_val || 0)));
          ftsScores.set(r.id, Math.max(ftsScores.get(r.id) || 0, score + 0.5));
        }
      } catch {
        // 语法异常时安全回退到短词匹配
      }
    }

    // 针对 2 字中文词（trigram 最小为 3 字）补充精确子串打分
    const shortTerms = extractShortTerms(q);
    if (shortTerms.length > 0) {
      for (const c of allChunks) {
        const hay = `${c.path} ${c.heading} ${c.content}`.toLowerCase();
        let hits = 0;
        for (const term of shortTerms) {
          if (hay.includes(term.toLowerCase())) hits += term.length >= 3 ? 1.5 : 1.0;
        }
        if (hits > 0) {
          const prev = ftsScores.get(c.id) || 0;
          ftsScores.set(c.id, prev + hits * 0.25);
        }
      }
    }

    const ftsRanked = [...ftsScores.entries()].sort((a, b) => b[1] - a[1]);
    const ftsRankMap = new Map(ftsRanked.map(([id], idx) => [id, idx + 1]));

    // ===== 通路 ②：稠密向量 或 内置中文 Bigram TF-IDF 稀疏向量 =====
    const vecScores = new Map();
    let vectorMode = 'builtin-bigram-tfidf';
    let queryVec = null;
    const hasDense = allChunks.some((c) => c.embedding && c.embedding.byteLength > 0);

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
      for (const c of allChunks) {
        const cv = bufferToFloat32(c.embedding);
        if (!cv) continue;
        const sim = cosineDense(queryVec, cv);
        if (sim > 0.05) vecScores.set(c.id, sim);
      }
    } else {
      // 零配置优雅降级：中文字符 Bigram + 单词 TF-IDF 余弦相似度
      const qTf = tokenizeSparse(q);
      const docTfs = allChunks.map((c) => ({
        id: c.id,
        tf: tokenizeSparse(`${c.path} ${c.heading} ${c.content}`),
      }));
      const df = new Map();
      for (const d of docTfs) {
        for (const tok of d.tf.keys()) {
          df.set(tok, (df.get(tok) || 0) + 1);
        }
      }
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
    const pprRankedFiles = [...pprScores.entries()].sort((a, b) => b[1] - a[1]);
    const pprFileRankMap = new Map(pprRankedFiles.map(([p], idx) => [p, idx + 1]));

    // 将文件级 PPR 映射回候选 chunk（确保一跳/两跳联想到的文件至少带出一个核心 chunk）
    const candidateIds = new Set([
      ...ftsRanked.slice(0, 20).map(([id]) => id),
      ...vecRanked.slice(0, 20).map(([id]) => id),
    ]);
    const chunksByPath = new Map();
    for (const c of allChunks) {
      if (!chunksByPath.has(c.path)) chunksByPath.set(c.path, []);
      chunksByPath.get(c.path).push(c);
    }
    for (const [p] of pprRankedFiles.slice(0, 10)) {
      const list = chunksByPath.get(p);
      if (list && list.length > 0) {
        // 如果该文件已有直接命中的 chunk 就不重复塞首块，否则把首块作为图谱联想召回候选
        const already = list.some((c) => candidateIds.has(c.id));
        if (!already) candidateIds.add(list[0].id);
      }
    }

    // ===== RRF 三路融合 + 时间衰减加权 =====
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

      const ageDays = Math.max(0, (nowMs - Date.parse(c.updated_at || nowMs)) / 86400000);
      const recencyBoost = 0.002 * Math.exp(-ageDays / 30);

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
        viaGraphAssociation: !rFts && !rVec && Boolean(rPpr),
      });
    }

    fused.sort((a, b) => b.rrfScore - a.rrfScore);

    // 按 topK 与 tokenBudget 裁剪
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
