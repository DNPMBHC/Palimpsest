import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { MEMORY_STOPWORDS } from './hybrid-index.mjs';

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

      CREATE TABLE IF NOT EXISTS memory_fact_redirects (
        id TEXT PRIMARY KEY,
        target_id TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS memory_open_loops (
        id TEXT PRIMARY KEY,
        topic TEXT NOT NULL,
        context TEXT NOT NULL,
        tone TEXT DEFAULT '',
        check_after TEXT DEFAULT '',
        status TEXT DEFAULT 'open',
        source_anchor TEXT DEFAULT '',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        closed_at TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_open_loops_status ON memory_open_loops(status, updated_at);
    `);
    const columns = this.db.prepare('PRAGMA table_info(memory_facts)').all();
    if (!columns.some((c) => c.name === 'cardinality')) this.db.exec("ALTER TABLE memory_facts ADD COLUMN cardinality TEXT DEFAULT 'one'");
    for (const name of ['subject_entity_id', 'object_entity_id', 'asserted_valid_to']) if (!columns.some((c) => c.name === name)) this.db.exec(`ALTER TABLE memory_facts ADD COLUMN ${name} TEXT`);
    this.db.exec(`CREATE TABLE IF NOT EXISTS memory_fact_evidence (
      id TEXT PRIMARY KEY, fact_id TEXT NOT NULL, source_path TEXT NOT NULL,
      source_quote TEXT NOT NULL, source_id TEXT, recorded_at TEXT NOT NULL
    ); CREATE INDEX IF NOT EXISTS idx_fact_evidence ON memory_fact_evidence(fact_id);`);
    this._migrateRelationCardinality();
    // Legacy sources remain available after migration.
    this.db.exec(`INSERT OR IGNORE INTO memory_fact_evidence
      SELECT 'legacy-' || id, id, source_path, COALESCE(source_quote, ''), '', recorded_at FROM memory_facts`);
  }

  _migrateRelationCardinality() {
    const multiple = /^(朋友|同事|同学|亲属|合作伙伴|成员|隶属|参与|friend|friends|colleague|member_of|affiliated_with|related_to)$/i;
    const rows = this.db.prepare('SELECT * FROM memory_facts').all();
    for (const row of rows) if (multiple.test(row.predicate)) {
      this.db.prepare("UPDATE memory_facts SET cardinality = 'many' WHERE id = ?").run(row.id);
      if (row.status === 'superseded' && row.superseded_by && !row.asserted_valid_to) {
        const next = rows.find((f) => f.id === row.superseded_by);
        if (next && next.object !== row.object) this.db.prepare("UPDATE memory_facts SET status = 'active', valid_to = NULL, superseded_by = NULL WHERE id = ?").run(row.id);
      }
    }
  }

  upsertFact({ subject, predicate, object, validFrom = null, validTo = null,
    sourcePath = 'MEMORY.md', sourceMessagePath = '', sourceQuote = '', sourceId = '', subjectId = '', objectId = '', confidence = 'high', cardinality = null }) {
    const s = String(subject || '').trim(), p = String(predicate || '').trim(), o = String(object || '').trim();
    if (!s || !p || !o) throw new Error('时序事实必须包含 subject / predicate / object');
    const date = (v) => {
      if (!v) return null;
      const text = String(v);
      if (!/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(text) || !Number.isFinite(Date.parse(text))) return null;
      return text.slice(0, 10);
    };
    const from = date(validFrom), to = date(validTo);
    if (to && from && to < from) throw new Error('事实有效时间区间不能倒置');
    const single = /^(职业|工作单位|所在城市|居住地|居住城市|当前状态|状态|职位|occupation|employer|city|residence|status|job)$/i.test(p) || /^默认|(?:策略|模式|默认值|设置)$/.test(p);
    const multiple = /^(朋友|同事|同学|亲属|合作伙伴|成员|隶属|参与|friend|friends|colleague|member_of|affiliated_with|related_to)$/i.test(p);
    const mode = multiple ? 'many' : cardinality === 'one' || cardinality === 'single' ? 'one' : cardinality === 'many' || cardinality === 'multiple' ? 'many' : single ? 'one' : 'many';
    const now = new Date().toISOString();
    const subjectKey = subjectId || s;
    const rows = this.db.prepare("SELECT * FROM memory_facts WHERE COALESCE(NULLIF(subject_entity_id, ''), subject) = ? AND predicate = ? AND status != 'archived' ORDER BY valid_from, recorded_at, id").all(subjectKey, p);
    const sameObject = (f) => objectId ? f.object_entity_id === objectId : f.object === o;
    const existing = rows.find((f) => sameObject(f) && f.valid_from === from && f.asserted_valid_to === to)
      || (mode === 'many' ? rows.find((f) => sameObject(f) && !to && !f.valid_to) : null);
    const id = existing?.id || `fact_${crypto.createHash('sha256').update(JSON.stringify([subjectKey, p, objectId || o, from, to, mode])).digest('hex').slice(0, 24)}`;
    const savepoint = `fact_${crypto.randomBytes(5).toString('hex')}`;
    this.db.exec(`SAVEPOINT ${savepoint}`);
    let superseded = null;
    try {
      if (!existing) {
        this.db.prepare(`INSERT INTO memory_facts
          (id, subject, predicate, object, valid_from, valid_to, recorded_at, source_path, source_quote, confidence, status, cardinality)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)`).run(id, s, p, o, from, to, now, sourcePath, sourceQuote, confidence, mode);
      } else {
        // Repeated observations accumulate sources and preserve the original recording time.
        this.db.prepare('UPDATE memory_facts SET cardinality = ?, subject = ?, object = ? WHERE id = ?').run(mode, s, o, id);
        if (mode === 'many' && from && (!existing.valid_from || from < existing.valid_from)) this.db.prepare('UPDATE memory_facts SET valid_from = ? WHERE id = ?').run(from, id);
      }
      this.db.prepare('UPDATE memory_facts SET subject_entity_id = ?, object_entity_id = ?, asserted_valid_to = COALESCE(asserted_valid_to, ?) WHERE id = ?').run(subjectId, objectId, to, id);
      const evidenceId = crypto.createHash('sha256').update(JSON.stringify([id, sourceId, sourcePath, sourceQuote])).digest('hex');
      this.db.prepare('INSERT OR IGNORE INTO memory_fact_evidence VALUES (?, ?, ?, ?, ?, ?)').run(evidenceId, id, sourcePath, sourceQuote, sourceId, now);
      if (sourceMessagePath && sourceMessagePath !== sourcePath) {
        const rawEvidenceId = crypto.createHash('sha256').update(JSON.stringify([id, sourceId, sourceMessagePath, sourceQuote])).digest('hex');
        this.db.prepare('INSERT OR IGNORE INTO memory_fact_evidence VALUES (?, ?, ?, ?, ?, ?)').run(rawEvidenceId, id, sourceMessagePath, sourceQuote, sourceId, now);
      }
      if (mode === 'many') {
        const status = to && to <= now.slice(0, 10) ? 'superseded' : from && from > now.slice(0, 10) ? 'scheduled' : 'active';
        this.db.prepare('UPDATE memory_facts SET status = ? WHERE id = ?').run(status, id);
      }
      if (mode === 'one') {
        superseded = this._recomputeTimeline(subjectKey, p).find((f) => f.id !== id) || null;
      }
      this.db.exec(`RELEASE ${savepoint}`);
    } catch (err) {
      this.db.exec(`ROLLBACK TO ${savepoint}; RELEASE ${savepoint}`); throw err;
    }
    if (!this.deferBackup) this._saveBackup();
    return { action: existing ? 'refreshed' : superseded ? 'superseded' : 'created', fact: this.getFact(id), superseded };
  }

  _recomputeTimeline(subjectKey, predicate) {
    const timeline = this.db.prepare("SELECT * FROM memory_facts WHERE COALESCE(NULLIF(subject_entity_id, ''), subject) = ? AND predicate = ? AND status != 'archived' ORDER BY valid_from, id").all(subjectKey, predicate);
    const known = timeline.filter((f) => f.valid_from);
    const dates = [...new Set(known.map((f) => f.valid_from))].sort();
    const today = new Date().toISOString().slice(0, 10), superseded = [];
    for (const f of timeline) {
      const at = dates.indexOf(f.valid_from), sameDate = known.filter((x) => x.valid_from === f.valid_from);
      const nextDate = at >= 0 ? dates[at + 1] : null, next = nextDate ? known.find((x) => x.valid_from === nextDate) : null;
      const status = f.asserted_valid_to && f.asserted_valid_to <= today ? 'superseded' : !f.valid_from || sameDate.some((x) => (x.object_entity_id || x.object) !== (f.object_entity_id || f.object)) ? 'disputed'
        : f.valid_from > today ? 'scheduled' : nextDate && nextDate <= today ? 'superseded' : 'active';
      this.db.prepare('UPDATE memory_facts SET status = ?, valid_to = ?, superseded_by = ? WHERE id = ?').run(status,
        f.asserted_valid_to && (!nextDate || f.asserted_valid_to < nextDate) ? f.asserted_valid_to : nextDate || null, next?.id || null, f.id);
      if (f.status === 'active' && status === 'superseded') superseded.push(this.getFact(f.id));
    }
    return superseded;
  }

  rebindEntityIds(redirects, objects) {
    const affected = new Set();
    const touch = (id) => {
      for (const row of this.db.prepare("SELECT COALESCE(NULLIF(subject_entity_id, ''), subject) AS subject_key, predicate FROM memory_facts WHERE subject_entity_id = ? OR object_entity_id = ?").all(id, id)) affected.add(JSON.stringify([row.subject_key, row.predicate]));
    };
    const names = new Map(objects.filter((o) => !o.redirectTo && o.type !== 'event').map((o) => [o.entityId, o.name || o.mention]));
    for (const redirect of redirects.filter((o) => o.type !== 'event')) {
      touch(redirect.entityId); touch(redirect.redirectTo);
      const name = names.get(redirect.redirectTo);
      if (!name) continue;
      this.db.prepare('UPDATE memory_facts SET subject_entity_id = ?, subject = ? WHERE subject_entity_id = ?').run(redirect.redirectTo, name, redirect.entityId);
      this.db.prepare('UPDATE memory_facts SET object_entity_id = ?, object = ? WHERE object_entity_id = ?').run(redirect.redirectTo, name, redirect.entityId);
    }
    for (const [entityId, name] of names) {
      touch(entityId);
      this.db.prepare('UPDATE memory_facts SET subject = ? WHERE subject_entity_id = ?').run(name, entityId);
      this.db.prepare('UPDATE memory_facts SET object = ? WHERE object_entity_id = ?').run(name, entityId);
    }
    const rows = this.db.prepare("SELECT * FROM memory_facts WHERE cardinality = 'many' AND status != 'archived' ORDER BY recorded_at, id").all();
    const grouped = new Map();
    for (const row of rows) {
      if (!affected.has(JSON.stringify([row.subject_entity_id || row.subject, row.predicate]))) continue;
      const key = JSON.stringify([row.subject_entity_id || row.subject, row.predicate, row.object_entity_id || row.object, row.asserted_valid_to]);
      if (!grouped.has(key)) { grouped.set(key, row); continue; }
      const keeper = grouped.get(key);
      this.db.prepare('UPDATE memory_fact_evidence SET fact_id = ? WHERE fact_id = ?').run(keeper.id, row.id);
      this.db.prepare('INSERT OR REPLACE INTO memory_fact_redirects VALUES (?, ?)').run(row.id, keeper.id);
      this.db.prepare('DELETE FROM memory_facts WHERE id = ?').run(row.id);
      if (row.valid_from && (!keeper.valid_from || row.valid_from < keeper.valid_from)) {
        keeper.valid_from = row.valid_from; this.db.prepare('UPDATE memory_facts SET valid_from = ? WHERE id = ?').run(row.valid_from, keeper.id);
      }
    }
    const singles = this.db.prepare("SELECT DISTINCT COALESCE(NULLIF(subject_entity_id, ''), subject) AS subject_key, predicate FROM memory_facts WHERE cardinality = 'one' AND status != 'archived'").all();
    for (const row of singles) if (affected.has(JSON.stringify([row.subject_key, row.predicate]))) this._recomputeTimeline(row.subject_key, row.predicate);
  }

  listEvidence(factId) {
    return this.db.prepare('SELECT * FROM memory_fact_evidence WHERE fact_id = ? ORDER BY recorded_at, id').all(factId);
  }

  getFact(id) {
    let target = id; const seen = new Set();
    while (!seen.has(target)) {
      seen.add(target); const redirect = this.db.prepare('SELECT target_id FROM memory_fact_redirects WHERE id = ?').get(target);
      if (!redirect) break; target = redirect.target_id;
    }
    return this.db.prepare('SELECT * FROM memory_facts WHERE id = ?').get(target) || null;
  }

  listFacts({ status = 'all', query = '', subject = '', limit = 100 } = {}) {
    const conds = [];
    const params = [];
    if (status && status !== 'all') {
      conds.push('status = ?');
      params.push(status);
    }
    if (subject) {
      conds.push('(subject LIKE ? OR object LIKE ? OR subject_entity_id = ? OR object_entity_id = ?)');
      params.push(`%${subject}%`, `%${subject}%`, subject, subject);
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
    const target = this.getFact(id);
    this.db.prepare(`UPDATE memory_facts SET status = 'archived', valid_to = COALESCE(valid_to, CASE WHEN valid_from > ? THEN valid_from ELSE ? END) WHERE id = ?`).run(now, now, target?.id || id);
    this._saveBackup();
    return this.getFact(id);
  }

  deleteFact(id) {
    this.db.prepare('DELETE FROM memory_fact_evidence WHERE fact_id = ?').run(id);
    this.db.prepare('DELETE FROM memory_facts WHERE id = ?').run(id);
    this._saveBackup();
    return { deleted: true, id };
  }

  getLineage(id) {
    const target = this.getFact(id);
    if (!target) return [];
    return this.db
      .prepare(
        `SELECT * FROM memory_facts WHERE COALESCE(NULLIF(subject_entity_id, ''), subject) = ? AND predicate = ? ORDER BY valid_from ASC, recorded_at ASC, id ASC`
      )
      .all(target.subject_entity_id || target.subject, target.predicate);
  }

  queryRelevantFacts(queryText, limit = 6, { minScore = 2 } = {}) {
    const q = String(queryText || '').trim();
    if (!q) return [];
    const active = this.db
      .prepare(`SELECT * FROM memory_facts WHERE status = 'active' ORDER BY recorded_at DESC`)
      .all();
    if (active.length === 0) return [];

    const tokens = extractQueryTokens(q);
    if (tokens.length === 0) return [];
    const scored = active
      .map((f) => {
        const hay = `${f.subject} ${f.predicate} ${f.object} ${f.source_quote || ''} ${f.source_path}`.toLowerCase();
        let score = 0;
        for (const t of tokens) {
          if (hay.includes(t)) score += t.length >= 2 ? 2 : 0.5;
        }
        return { fact: f, score };
      })
      .filter((x) => x.score >= minScore)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((x) => x.fact);

    return scored;
  }

  // ===== 蔡格尼克未完挂念区（Open Loops，上限 5 条活跃，闭环即归档） =====

  pruneExpiredLoops() {
    const cutoff = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
    const now = new Date().toISOString();
    this.db
      .prepare(
        `UPDATE memory_open_loops
         SET status = 'dismissed', updated_at = ?, closed_at = COALESCE(closed_at, ?)
         WHERE status = 'open' AND check_after != '' AND check_after < ?`
      )
      .run(now, now, cutoff);
  }

  listOpenLoops({ status = 'open', limit = 10 } = {}) {
    this.pruneExpiredLoops();
    if (status && status !== 'all') {
      return this.db
        .prepare(`SELECT * FROM memory_open_loops WHERE status = ? ORDER BY updated_at DESC LIMIT ?`)
        .all(status, limit);
    }
    return this.db
      .prepare(`SELECT * FROM memory_open_loops ORDER BY CASE status WHEN 'open' THEN 0 ELSE 1 END, updated_at DESC LIMIT ?`)
      .all(limit);
  }

  upsertOpenLoop({ topic, context, tone = '', checkAfter = '', sourceAnchor = '' } = {}) {
    const cleanTopic = String(topic || '').trim().slice(0, 80);
    const cleanContext = String(context || '').trim().slice(0, 300);
    if (!cleanTopic || !cleanContext) {
      throw new Error('未完挂念项必须包含 topic 与 context');
    }
    this.pruneExpiredLoops();
    const now = new Date().toISOString();

    // 同主题去重更新
    const existing = this.db
      .prepare(`SELECT * FROM memory_open_loops WHERE status = 'open' AND topic = ? ORDER BY updated_at DESC LIMIT 1`)
      .get(cleanTopic);
    if (existing) {
      this.db
        .prepare(
          `UPDATE memory_open_loops
           SET context = ?, tone = COALESCE(NULLIF(?, ''), tone), check_after = COALESCE(NULLIF(?, ''), check_after),
               source_anchor = COALESCE(NULLIF(?, ''), source_anchor), updated_at = ?
           WHERE id = ?`
        )
        .run(cleanContext, tone, checkAfter, sourceAnchor, now, existing.id);
      return { action: 'updated', loop: this.db.prepare('SELECT * FROM memory_open_loops WHERE id = ?').get(existing.id) };
    }

    const id = `loop_${crypto.randomBytes(5).toString('hex')}`;
    this.db
      .prepare(
        `INSERT INTO memory_open_loops (id, topic, context, tone, check_after, status, source_anchor, created_at, updated_at, closed_at)
         VALUES (?, ?, ?, ?, ?, 'open', ?, ?, ?, NULL)`
      )
      .run(id, cleanTopic, cleanContext, String(tone || '').slice(0, 40), String(checkAfter || '').slice(0, 16), String(sourceAnchor || '').slice(0, 160), now, now);

    // 活跃挂念上限 5 条，超出时淘汰最旧的一条
    const openRows = this.db
      .prepare(`SELECT id FROM memory_open_loops WHERE status = 'open' ORDER BY updated_at DESC`)
      .all();
    if (openRows.length > 5) {
      const stale = openRows.slice(5);
      const dismissStmt = this.db.prepare(`UPDATE memory_open_loops SET status = 'dismissed', updated_at = ?, closed_at = ? WHERE id = ?`);
      for (const r of stale) dismissStmt.run(now, now, r.id);
    }

    return { action: 'created', loop: this.db.prepare('SELECT * FROM memory_open_loops WHERE id = ?').get(id) };
  }

  closeOpenLoop(idOrTopic, status = 'closed') {
    const key = String(idOrTopic || '').trim();
    if (!key) return null;
    const now = new Date().toISOString();
    const target =
      this.db.prepare(`SELECT * FROM memory_open_loops WHERE id = ?`).get(key) ||
      this.db.prepare(`SELECT * FROM memory_open_loops WHERE status = 'open' AND topic LIKE ? ORDER BY updated_at DESC LIMIT 1`).get(`%${key}%`);
    if (!target) return null;
    const finalStatus = status === 'dismissed' ? 'dismissed' : 'closed';
    this.db
      .prepare(`UPDATE memory_open_loops SET status = ?, updated_at = ?, closed_at = ? WHERE id = ?`)
      .run(finalStatus, now, now, target.id);
    return this.db.prepare('SELECT * FROM memory_open_loops WHERE id = ?').get(target.id);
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
    const map = { active: 0, superseded: 0, archived: 0, disputed: 0, scheduled: 0 };
    for (const r of rows) map[r.status] = r.cnt;
    return { ...map, total: Object.values(map).reduce((sum, count) => sum + count, 0) };
  }

  restoreFromBackupIfEmpty() {
    if (!this.backupPath || !fs.existsSync(this.backupPath)) return 0;
    const count = this.db.prepare('SELECT COUNT(*) AS cnt FROM memory_facts').get().cnt;
    if (count > 0) return 0;
    try {
      const parsed = JSON.parse(fs.readFileSync(this.backupPath, 'utf8'));
      const data = Array.isArray(parsed) ? parsed : parsed.facts;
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
      for (const f of data) {
        this.db.prepare('UPDATE memory_facts SET cardinality = ?, subject_entity_id = ?, object_entity_id = ?, asserted_valid_to = ? WHERE id = ?').run(f.cardinality || 'one', f.subject_entity_id || '', f.object_entity_id || '', f.asserted_valid_to || null, f.id);
      }
      for (const r of (Array.isArray(parsed.redirects) ? parsed.redirects : [])) this.db.prepare('INSERT OR REPLACE INTO memory_fact_redirects VALUES (?, ?)').run(r.id, r.target_id);
      for (const e of (Array.isArray(parsed.evidence) ? parsed.evidence : [])) this.db.prepare('INSERT OR IGNORE INTO memory_fact_evidence VALUES (?, ?, ?, ?, ?, ?)').run(e.id, e.fact_id, e.source_path, e.source_quote, e.source_id, e.recorded_at);
      this.db.exec("INSERT OR IGNORE INTO memory_fact_evidence SELECT 'legacy-' || id, id, source_path, COALESCE(source_quote, ''), '', recorded_at FROM memory_facts");
      this._migrateRelationCardinality();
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
      fs.writeFileSync(this.backupPath, JSON.stringify({ version: 2, facts: all, redirects: this.db.prepare('SELECT * FROM memory_fact_redirects ORDER BY id').all(), evidence: this.db.prepare('SELECT * FROM memory_fact_evidence ORDER BY recorded_at, id').all() }, null, 2), 'utf8');
    } catch {
      // 备份失败不影响主流程
    }
  }
}

function extractQueryTokens(text) {
  const s = String(text || '').toLowerCase();
  const tokens = new Set();
  for (const m of s.matchAll(/[a-z0-9_]{2,}/g)) {
    if (!MEMORY_STOPWORDS.has(m[0])) tokens.add(m[0]);
  }
  for (const m of s.matchAll(/[\u4e00-\u9fff][a-z0-9]|[a-z0-9][\u4e00-\u9fff]/g)) {
    tokens.add(m[0]);
  }
  const cjkRuns = s.match(/[\u4e00-\u9fff]{2,}/g) || [];
  for (const run of cjkRuns) {
    if (run.length <= 4 && !MEMORY_STOPWORDS.has(run)) tokens.add(run);
    for (let i = 0; i < run.length - 1; i += 1) {
      const bg = run.slice(i, i + 2);
      if (!MEMORY_STOPWORDS.has(bg)) tokens.add(bg);
    }
  }
  return [...tokens].slice(0, 60);
}
