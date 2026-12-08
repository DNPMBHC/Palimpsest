import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/**
 * L3 · 双时态事实与出处溯源层（Bi-Temporal Facts + Provenance）
 * 共用 SQLite 实例，并支持与记忆库导出同步
 */
export class TemporalFactsStore {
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
    sourcePath = 'MEMORY.md',
    sourceQuote = '',
    confidence = 'high',
  }) {
    const s = String(subject || '').trim();
    const p = String(predicate || '').trim();
    const o = String(object || '').trim();
    if (!s || !p || !o) {
      throw new Error('时序事实必须包含 subject / predicate / object');
    }

    const now = new Date().toISOString();
    const existing = this.db
      .prepare(
        `SELECT * FROM memory_facts WHERE subject = ? AND predicate = ? AND status = 'active' ORDER BY recorded_at DESC LIMIT 1`
      )
      .get(s, p);

    // 若内容完全一致，刷新出处与记录时间但不制造冗余取代链
    if (existing && existing.object.trim() === o) {
      this.db
        .prepare(
          `UPDATE memory_facts SET source_path = ?, source_quote = COALESCE(NULLIF(?, ''), source_quote), confidence = ?, recorded_at = ? WHERE id = ?`
        )
        .run(sourcePath, sourceQuote, confidence, now, existing.id);
      this._saveBackup();
      return { action: 'refreshed', fact: this.getFact(existing.id), superseded: null };
    }

    const newId = `fact_${crypto.randomBytes(6).toString('hex')}`;
    const effectiveFrom = validFrom || now.slice(0, 10);

    this.db
      .prepare(
        `INSERT INTO memory_facts (id, subject, predicate, object, valid_from, valid_to, recorded_at, superseded_by, source_path, source_quote, confidence, status)
         VALUES (?, ?, ?, ?, ?, NULL, ?, NULL, ?, ?, ?, 'active')`
      )
      .run(newId, s, p, o, effectiveFrom, now, sourcePath, sourceQuote || '', confidence);

    let superseded = null;
    if (existing) {
      this.db
        .prepare(
          `UPDATE memory_facts SET status = 'superseded', valid_to = ?, superseded_by = ? WHERE id = ?`
        )
        .run(effectiveFrom, newId, existing.id);
      superseded = this.getFact(existing.id);
    }

    this._saveBackup();
    return { action: existing ? 'superseded' : 'created', fact: this.getFact(newId), superseded };
  }

  getFact(id) {
    return this.db.prepare('SELECT * FROM memory_facts WHERE id = ?').get(id) || null;
  }

  listFacts({ status = 'all', query = '', subject = '', limit = 100 } = {}) {
    const conds = [];
    const params = [];
    if (status && status !== 'all') {
      conds.push('status = ?');
      params.push(status);
    }
    if (subject) {
      conds.push('subject LIKE ?');
      params.push(`%${subject}%`);
    }
    if (query) {
      conds.push('(subject LIKE ? OR predicate LIKE ? OR object LIKE ? OR source_path LIKE ?)');
      const like = `%${query}%`;
      params.push(like, like, like, like);
    }
    const where = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
    const rows = this.db
      .prepare(`SELECT * FROM memory_facts ${where} ORDER BY CASE status WHEN 'active' THEN 0 WHEN 'superseded' THEN 1 ELSE 2 END, recorded_at DESC LIMIT ?`)
      .all(...params, limit);
    return rows;
  }

  archiveFact(id) {
    const now = new Date().toISOString().slice(0, 10);
    this.db.prepare(`UPDATE memory_facts SET status = 'archived', valid_to = COALESCE(valid_to, ?) WHERE id = ?`).run(now, id);
    this._saveBackup();
    return this.getFact(id);
  }

  deleteFact(id) {
    this.db.prepare('DELETE FROM memory_facts WHERE id = ?').run(id);
    this._saveBackup();
    return { deleted: true, id };
  }

  getLineage(id) {
    const target = this.getFact(id);
    if (!target) return [];
    return this.db
      .prepare(
        `SELECT * FROM memory_facts WHERE subject = ? AND predicate = ? ORDER BY recorded_at ASC, rowid ASC`
      )
      .all(target.subject, target.predicate);
  }

  queryRelevantFacts(queryText, limit = 6) {
    const q = String(queryText || '').trim();
    const active = this.db
      .prepare(`SELECT * FROM memory_facts WHERE status = 'active' ORDER BY recorded_at DESC LIMIT 200`)
      .all();
    if (!q || active.length === 0) return active.slice(0, limit);

    const tokens = extractQueryTokens(q);
    const scored = active
      .map((f) => {
        const hay = `${f.subject} ${f.predicate} ${f.object} ${f.source_path}`.toLowerCase();
        let score = 0;
        for (const t of tokens) {
          if (hay.includes(t)) score += t.length >= 2 ? 2 : 0.5;
        }
        return { fact: f, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((x) => x.fact);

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
      const lines = read.body.split('\n');

      for (const rawLine of lines) {
        const line = rawLine.trim();
        const h = line.match(/^#{1,3}\s+(.+)$/);
        if (h) {
          currentHeading = h[1].replace(/[*`]/g, '').trim().slice(0, 40);
          continue;
        }
        // 匹配 `- **键**：值` 或 `- 键：值`
        const kv = line.match(/^[-*]\s+\*{0,2}([^*：:]{2,20})\*{0,2}\s*[：:]\s*(.{2,180})$/);
        if (!kv) continue;
        const predicate = kv[1].trim();
        const object = kv[2].trim();
        if (/^https?:\/\//i.test(object) || predicate.includes('http')) continue;
        const dateMatch = object.match(/(20\d{2}[-/]\d{1,2}(?:[-/]\d{1,2})?)/);
        const res = this.upsertFact({
          subject: currentHeading,
          predicate,
          object,
          validFrom: dateMatch ? dateMatch[1].replace(/\//g, '-') : file.updatedAt.slice(0, 10),
          sourcePath: file.path,
          sourceQuote: line.slice(0, 180),
          confidence: 'medium',
        });
        if (res.action === 'created') inserted += 1;
        if (inserted >= 60) break;
      }
      if (inserted >= 60) break;
    }
    return { inserted, total: this.listFacts({ limit: 500 }).length };
  }

  getStats() {
    const rows = this.db
      .prepare(`SELECT status, COUNT(*) AS cnt FROM memory_facts GROUP BY status`)
      .all();
    const map = { active: 0, superseded: 0, archived: 0 };
    for (const r of rows) map[r.status] = r.cnt;
    return { ...map, total: map.active + map.superseded + map.archived };
  }

  restoreFromBackupIfEmpty() {
    if (!this.backupPath || !fs.existsSync(this.backupPath)) return 0;
    const count = this.db.prepare('SELECT COUNT(*) AS cnt FROM memory_facts').get().cnt;
    if (count > 0) return 0;
    try {
      const data = JSON.parse(fs.readFileSync(this.backupPath, 'utf8'));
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
      fs.mkdirSync(path.dirname(this.backupPath), { recursive: true });
      const all = this.db.prepare('SELECT * FROM memory_facts ORDER BY recorded_at ASC').all();
      fs.writeFileSync(this.backupPath, JSON.stringify(all, null, 2), 'utf8');
    } catch {
      // 备份失败不影响主流程
    }
  }
}

function extractQueryTokens(text) {
  const s = String(text || '').toLowerCase();
  const tokens = new Set();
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
