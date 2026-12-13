import crypto from 'node:crypto';

export const IMPORT_SCHEMA_VERSION = 3;
export const hashValue = (value) => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');

/** Persistent sources and stage results. Model tasks never write the published view. */
export class ImportEvidenceStore {
  constructor(db) {
    this.db = db;
    db.exec(`
      CREATE TABLE IF NOT EXISTS import_runs (id TEXT PRIMARY KEY, payload TEXT NOT NULL, status TEXT NOT NULL, updated_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS import_windows (id TEXT PRIMARY KEY, input_hash TEXT NOT NULL, payload TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS import_source_ranges (id TEXT PRIMARY KEY, message_id TEXT NOT NULL, range_start INTEGER, range_end INTEGER, payload TEXT NOT NULL);
      CREATE INDEX IF NOT EXISTS idx_import_sources ON import_source_ranges(message_id, range_start);
      CREATE TABLE IF NOT EXISTS import_tasks (id TEXT PRIMARY KEY, run_id TEXT NOT NULL, stage TEXT NOT NULL, input_hash TEXT NOT NULL, status TEXT NOT NULL, payload TEXT, error TEXT, updated_at TEXT NOT NULL);
      CREATE INDEX IF NOT EXISTS idx_import_tasks_run ON import_tasks(run_id, stage, status);
      CREATE TABLE IF NOT EXISTS import_observations (id TEXT PRIMARY KEY, window_id TEXT NOT NULL, kind TEXT NOT NULL, payload TEXT NOT NULL);
      CREATE INDEX IF NOT EXISTS idx_import_observations_window ON import_observations(window_id, kind);
      CREATE TABLE IF NOT EXISTS import_review_entities (run_id TEXT NOT NULL, window_id TEXT NOT NULL, id TEXT NOT NULL, payload TEXT NOT NULL, PRIMARY KEY(run_id, window_id, id));
      CREATE TABLE IF NOT EXISTS import_review_names (run_id TEXT NOT NULL, window_id TEXT NOT NULL, entity_id TEXT NOT NULL, name TEXT NOT NULL, PRIMARY KEY(run_id, window_id, entity_id, name));
      CREATE INDEX IF NOT EXISTS idx_import_review_names ON import_review_names(run_id, name);
      CREATE TABLE IF NOT EXISTS import_decisions (id TEXT PRIMARY KEY, run_id TEXT NOT NULL, payload TEXT NOT NULL, status TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS import_pair_results (id TEXT PRIMARY KEY, left_id TEXT NOT NULL, right_id TEXT NOT NULL, stage TEXT NOT NULL, payload TEXT NOT NULL);
      CREATE INDEX IF NOT EXISTS idx_import_pairs_left ON import_pair_results(left_id);
      CREATE INDEX IF NOT EXISTS idx_import_pairs_right ON import_pair_results(right_id);
      CREATE TABLE IF NOT EXISTS import_objects (id TEXT PRIMARY KEY, publication_id TEXT NOT NULL, payload TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS import_publications (id TEXT PRIMARY KEY, run_id TEXT NOT NULL, status TEXT NOT NULL, payload TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS import_active_version (singleton INTEGER PRIMARY KEY CHECK(singleton = 1), publication_id TEXT NOT NULL);
    `);
  }

  registerRun(windows, config) {
    const id = `run-${hashValue([windows.map((s) => s.inputHash || hashValue(s)), config, IMPORT_SCHEMA_VERSION]).slice(0, 24)}`;
    this.db.prepare('INSERT OR REPLACE INTO import_runs VALUES (?, ?, ?, ?)').run(id, JSON.stringify({ windows: windows.map((s) => s.windowId), config }), 'running', new Date().toISOString());
    for (const window of windows) this.saveWindow(window);
    return id;
  }

  saveWindow(window) {
    window.inputHash ||= hashValue(window);
    window.windowId ||= `window-${window.inputHash.slice(0, 24)}`;
    this.db.prepare('INSERT OR REPLACE INTO import_windows VALUES (?, ?, ?)').run(window.windowId, window.inputHash, JSON.stringify(window));
    for (const message of window.messages || []) {
      const id = hashValue([message.messageId, message.rangeStart, message.rangeEnd, message.text]);
      this.db.prepare('INSERT OR IGNORE INTO import_source_ranges VALUES (?, ?, ?, ?, ?)').run(id, message.messageId, message.rangeStart, message.rangeEnd, JSON.stringify(message));
    }
  }

  getWindow(id) {
    const row = this.db.prepare('SELECT payload FROM import_windows WHERE id = ?').get(id);
    return row ? JSON.parse(row.payload) : null;
  }

  readMessage(messageId) {
    return this.db.prepare('SELECT payload FROM import_source_ranges WHERE message_id = ? ORDER BY range_start, id').all(messageId).map((r) => JSON.parse(r.payload));
  }

  taskId(stage, input, config = {}) { return `${stage}-${hashValue([IMPORT_SCHEMA_VERSION, input, config]).slice(0, 32)}`; }
  taskResult(id) {
    const row = this.db.prepare("SELECT payload FROM import_tasks WHERE id = ? AND status = 'complete'").get(id);
    return row?.payload ? JSON.parse(row.payload) : null;
  }
  setTask(id, runId, stage, input, status, payload = null, error = '') {
    this.db.prepare('INSERT OR REPLACE INTO import_tasks VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(id, runId, stage, hashValue(input), status, payload ? JSON.stringify(payload) : null, error, new Date().toISOString());
  }
  async task(runId, stage, input, config, fn) {
    const id = this.taskId(stage, input, config);
    const cached = this.taskResult(id);
    if (cached) return cached;
    this.setTask(id, runId, stage, input, 'running');
    try {
      const result = await fn();
      this.setTask(id, runId, stage, input, 'complete', result);
      return result;
    } catch (err) {
      this.setTask(id, runId, stage, input, 'failed', null, err?.message || String(err));
      throw err;
    }
  }

  saveObservation(kind, value, window) {
    const evidence = locateEvidence(value, window);
    const cleanValue = { ...value };
    delete cleanValue.observationId;
    const observationId = `obs-${hashValue([kind, window.conversationId, evidence.length ? evidence : window.primaryRanges || window.windowId, cleanValue]).slice(0, 24)}`;
    const observation = { ...value, observationId, windowId: window.windowId, conversationId: window.conversationId,
      namespace: window.namespace || 'archive', evidence, sourceQuality: window.sourceQuality || 'legacy',
      provenanceStatus: evidence.length ? 'quoted' : window.text ? 'window' : 'legacy',
      sourceRanges: window.primaryRanges || [], contextKind: value.contextKind || 'reported' };
    this.db.prepare('INSERT OR REPLACE INTO import_observations VALUES (?, ?, ?, ?)').run(observationId, window.windowId, kind, JSON.stringify(observation));
    return observation;
  }

  listObservations({ windowId = '', kind = '', offset = 0, limit = 500 } = {}) {
    const conditions = [], params = [];
    if (windowId) { conditions.push('window_id = ?'); params.push(windowId); }
    if (kind) { conditions.push('kind = ?'); params.push(kind); }
    return this.db.prepare(`SELECT payload FROM import_observations ${conditions.length ? 'WHERE ' + conditions.join(' AND ') : ''} ORDER BY id LIMIT ? OFFSET ?`).all(...params, limit, offset).map((r) => JSON.parse(r.payload));
  }

  saveReviewedEntities(runId, windowId, entities) {
    this.db.exec('SAVEPOINT window_review_directory');
    try {
      this.db.prepare('DELETE FROM import_review_names WHERE run_id = ? AND window_id = ?').run(runId, windowId);
      this.db.prepare('DELETE FROM import_review_entities WHERE run_id = ? AND window_id = ?').run(runId, windowId);
      const entityStmt = this.db.prepare('INSERT INTO import_review_entities VALUES (?, ?, ?, ?)');
      const nameStmt = this.db.prepare('INSERT OR IGNORE INTO import_review_names VALUES (?, ?, ?, ?)');
      for (const entity of entities) {
        entityStmt.run(runId, windowId, entity.observationId, JSON.stringify(entity));
        for (const value of [entity.name, entity.mention, ...(entity.aliases || [])]) {
          const name = String(typeof value === 'string' ? value : value?.name || '').trim().toLocaleLowerCase();
          if (name) nameStmt.run(runId, windowId, entity.observationId, name);
        }
      }
      this.db.exec('RELEASE window_review_directory');
    } catch (error) { this.db.exec('ROLLBACK TO window_review_directory; RELEASE window_review_directory'); throw error; }
  }

  findReviewedEntities(runId, names, excludeWindowId = '') {
    const found = new Map();
    const statement = this.db.prepare(`SELECT e.payload FROM import_review_names n JOIN import_review_entities e
      ON e.run_id = n.run_id AND e.window_id = n.window_id AND e.id = n.entity_id
      WHERE n.run_id = ? AND n.name = ? AND n.window_id != ? ORDER BY e.id`);
    for (const name of new Set(names)) for (const row of statement.all(runId, String(name).trim().toLocaleLowerCase(), excludeWindowId)) {
      const entity = JSON.parse(row.payload); found.set(entity.observationId, entity);
    }
    return [...found.values()].sort((a, b) => a.observationId.localeCompare(b.observationId));
  }

  listObjects() {
    return this.db.prepare('SELECT payload FROM import_objects ORDER BY id').all().map((r) => JSON.parse(r.payload));
  }
  pairResult(id) {
    const row = this.db.prepare('SELECT payload FROM import_pair_results WHERE id = ?').get(id);
    return row ? JSON.parse(row.payload) : null;
  }
  savePairResult(id, stage, value) {
    this.db.prepare('INSERT OR REPLACE INTO import_pair_results VALUES (?, ?, ?, ?, ?)').run(id, value.left, value.right, stage, JSON.stringify(value));
  }
  saveDecision(runId, value) {
    const fingerprint = (decision) => hashValue([
      [decision.left, decision.right].sort(), decision.verdict,
      (decision.evidence || []).map((ref) => [ref.messageId, ref.start, ref.end, ref.quote]).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))),
    ]);
    const key = fingerprint(value);
    const id = `decision-${key.slice(0, 24)}`;
    const revoked = this.db.prepare("SELECT payload FROM import_decisions WHERE status = 'revoked'").all().some((row) => fingerprint(JSON.parse(row.payload)) === key);
    if (revoked) return { ...value, id, verdict: 'uncertain', reason: 'previous decision revoked' };
    const old = this.db.prepare('SELECT status FROM import_decisions WHERE id = ?').get(id);
    if (old?.status === 'revoked') return { ...value, id, verdict: 'uncertain', reason: 'previous decision revoked' };
    this.db.prepare('INSERT OR REPLACE INTO import_decisions VALUES (?, ?, ?, ?)').run(id, runId, JSON.stringify(value), 'recorded');
    return { ...value, id };
  }
  revokeDecision(id) {
    this.db.prepare("UPDATE import_decisions SET status = 'revoked' WHERE id = ?").run(id);
    const row = this.db.prepare('SELECT * FROM import_decisions WHERE id = ?').get(id);
    if (row) {
      const decision = JSON.parse(row.payload);
      this.db.prepare('DELETE FROM import_pair_results WHERE left_id IN (?, ?) OR right_id IN (?, ?)').run(decision.left, decision.right, decision.left, decision.right);
      this.db.prepare("DELETE FROM import_tasks WHERE stage IN ('identity', 'identity-directory', 'events') AND (payload LIKE ? OR payload LIKE ?)").run(`%${decision.left}%`, `%${decision.right}%`);
    }
    return row ? { ...row, replayRequired: true } : null;
  }
  finishRun(id, status) {
    this.db.prepare('UPDATE import_runs SET status = ?, updated_at = ? WHERE id = ?').run(status, new Date().toISOString(), id);
  }
  activate(publicationId, runId, objects, payload) {
    this.db.prepare('INSERT OR REPLACE INTO import_publications VALUES (?, ?, ?, ?)').run(publicationId, runId, 'active', JSON.stringify(payload));
    const stmt = this.db.prepare('INSERT OR REPLACE INTO import_objects VALUES (?, ?, ?)');
    for (const object of objects) stmt.run(object.entityId, publicationId, JSON.stringify(object));
    this.db.prepare('INSERT OR REPLACE INTO import_active_version VALUES (1, ?)').run(publicationId);
  }
}

/** Character offsets are located in the source, never trusted from model output. */
export function locateEvidence(value, window) {
  const supplied = Array.isArray(value.evidence) ? value.evidence : [];
  const refs = supplied.length ? supplied : value.quote ? [{ quote: value.quote, messageId: value.messageId }] : [];
  const found = [];
  for (const ref of refs) {
    const quote = String(ref.quote || '').trim();
    if (!quote) continue;
    const matches = [];
    for (const message of window.messages || []) {
      if (message.ownership === 'context' || (ref.messageId && ref.messageId !== message.messageId)) continue;
      const start = message.text.indexOf(quote);
      if (start < 0 || message.text.indexOf(quote, start + 1) >= 0) continue;
      matches.push({ windowId: window.windowId, messageId: message.messageId, start: message.rangeStart + start, end: message.rangeStart + start + quote.length, quote, role: message.role });
    }
    if (matches.length === 1) found.push(matches[0]);
  }
  return found;
}
