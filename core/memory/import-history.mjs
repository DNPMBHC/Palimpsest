import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const readJson = (file, fallback = null) => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; } };
export function bodyStateDirectory(stateDir, bodyId) {
  return bodyId === 'default' && fs.existsSync(path.join(stateDir, 'memory-index.sqlite')) ? stateDir : path.join(stateDir, 'bodies-state', bodyId);
}
export function readLedgerAnalyses(stateDir, body) {
  const file = path.join(bodyStateDirectory(stateDir, body.id), 'memory-index.sqlite');
  if (!fs.existsSync(file)) return [];
  let db;
  try {
    db = new DatabaseSync(file, { readOnly: true });
    return db.prepare('SELECT id, payload, status, updated_at FROM import_runs ORDER BY updated_at DESC LIMIT 30').all().map((row) => {
      const input = JSON.parse(row.payload);
      const completed = db.prepare("SELECT COUNT(*) AS n FROM import_tasks WHERE run_id = ? AND stage = 'range' AND status = 'complete'").get(row.id).n;
      const first = input.windows?.[0] ? db.prepare('SELECT payload FROM import_windows WHERE id = ?').get(input.windows[0]) : null;
      const source = first ? JSON.parse(first.payload) : {};
      return { id: `ledger-${body.id}-${row.id}`, importRunId: row.id, bodyId: body.id, bodyName: body.name,
        importKind: 'recovered', status: ['complete', 'no-long-term-value'].includes(row.status) ? 'done' : 'error', stage: row.status,
        current: Number(completed), total: input.windows?.length || 0, archivedSegments: Number(completed),
        sourceName: source.title || '聊天记录分析', modelOverride: input.config?.route || null,
        createdAt: Date.parse(row.updated_at) || 0, updatedAt: Date.parse(row.updated_at) || 0,
        sourceWindowIds: input.windows || [], canResumeSources: Boolean(input.windows?.length) };
    });
  } catch { return []; } finally { db?.close(); }
}
export function readLedgerWindows(stateDir, bodyId, runId) {
  if (!bodyId || !runId) return [];
  const file = path.join(bodyStateDirectory(stateDir, bodyId), 'memory-index.sqlite');
  if (!fs.existsSync(file)) return [];
  let db;
  try {
    db = new DatabaseSync(file, { readOnly: true });
    const row = db.prepare('SELECT payload FROM import_runs WHERE id = ?').get(runId);
    if (!row) return [];
    const ids = JSON.parse(row.payload).windows || [];
    const get = db.prepare('SELECT payload FROM import_windows WHERE id = ?');
    const windows = ids.map((id) => get.get(id)).filter(Boolean).map((item) => JSON.parse(item.payload));
    return windows.length === ids.length ? windows : [];
  } catch { return []; } finally { db?.close(); }
}
export function readArchiveAnalysis(archiveDir) {
  const manifest = readJson(path.join(archiveDir, 'manifest.json'));
  const segmentDir = path.join(archiveDir, 'segments');
  if (!fs.existsSync(segmentDir)) return null;
  const files = fs.readdirSync(segmentDir).filter((file) => /^seg-.*\.json$/i.test(file));
  if (!files.length) return null;
  const modified = fs.statSync(path.join(archiveDir, manifest ? 'manifest.json' : 'segments')).mtimeMs;
  return { archiveDir, importRunId: manifest?.runId || '', bodyId: manifest?.bodyId || '', bodyName: manifest?.bodyName || '',
    sourceName: manifest?.conversations?.[0]?.title || '已保存的分析成果', archiveStatus: manifest?.status || 'partial',
    archivedSegments: Number(manifest?.completedSegments ?? files.length), total: Number(manifest?.totalSegments ?? files.length),
    updatedAt: Date.parse(manifest?.updatedAt) || modified, createdAt: Date.parse(manifest?.updatedAt) || modified };
}
export function readArchivePreviewSources(archiveDir, sourceWindowIds = []) {
  const segmentDir = path.join(archiveDir || '', 'segments');
  if (!archiveDir || !fs.existsSync(segmentDir)) return [];
  const allowed = new Set(sourceWindowIds);
  return fs.readdirSync(segmentDir).filter((file) => /^seg-.*\.json$/i.test(file))
    .map((file) => ({ file, at: fs.statSync(path.join(segmentDir, file)).mtimeMs })).sort((a, b) => b.at - a.at)
    .map(({ file }) => readJson(path.join(segmentDir, file))?.seg).filter((source) => source && (!allowed.size || allowed.has(source.windowId))).slice(0, 32).reverse();
}

export function purgeImportRunCaches(stateDir, row) {
  const runId = String(row?.importRunId || '');
  const bodyId = String(row?.bodyId || '');
  if (!runId || !bodyId) return { checkpointDirectories: 0, ledgerTasks: 0, ledgerWindows: 0 };
  if (!/^[A-Za-z0-9._-]+$/.test(runId) || runId === '.' || runId === '..') {
    const error = new Error('分析标识无效，无法清除本地缓存');
    error.code = 'IMPORT_CACHE_ID_INVALID';
    throw error;
  }

  let checkpointDirectories = 0;
  let publicationDirectories = 0;
  let ledgerFiles = 0;
  const bodyDir = bodyStateDirectory(stateDir, bodyId);
  const checkpointRoot = path.resolve(bodyDir, 'import-checkpoints');
  const checkpointPath = path.resolve(checkpointRoot, runId);
  if (checkpointPath.startsWith(`${checkpointRoot}${path.sep}`) && fs.existsSync(checkpointPath)) {
    fs.rmSync(checkpointPath, { recursive: true, force: true });
    checkpointDirectories = 1;
  }

  // 清理该次运行残留的发布草稿目录（bodies-state/<bodyId>/import-publications/publication-<runId>-*）
  const pubRoot = path.resolve(bodyDir, 'import-publications');
  const runSuffix = runId.startsWith('run-') ? runId.slice(4) : runId;
  const pubPrefix = `publication-${runSuffix}-`;
  if (runSuffix && fs.existsSync(pubRoot)) {
    try {
      for (const name of fs.readdirSync(pubRoot)) {
        if (!name.startsWith(pubPrefix)) continue;
        const full = path.resolve(pubRoot, name);
        if (!full.startsWith(`${pubRoot}${path.sep}`)) continue;
        fs.rmSync(full, { recursive: true, force: true });
        publicationDirectories += 1;
      }
    } catch { /* ignore */ }
  }

  // 清理私有机器归并账本（bodies-state/<bodyId>/import-ledgers/<runId>.json）
  const ledgerRoot = path.resolve(bodyDir, 'import-ledgers');
  const ledgerFile = path.resolve(ledgerRoot, `${runId}.json`);
  if (ledgerFile.startsWith(`${ledgerRoot}${path.sep}`) && fs.existsSync(ledgerFile)) {
    try {
      fs.rmSync(ledgerFile, { force: true });
      ledgerFiles = 1;
    } catch { /* ignore */ }
  }

  const extraStats = {
    ...(publicationDirectories > 0 ? { publicationDirectories } : {}),
    ...(ledgerFiles > 0 ? { ledgerFiles } : {}),
  };
  const databasePath = path.join(bodyDir, 'memory-index.sqlite');
  if (!fs.existsSync(databasePath)) return { checkpointDirectories, ...extraStats, ledgerTasks: 0, ledgerWindows: 0 };
  const db = new DatabaseSync(databasePath);
  try {
    db.exec('PRAGMA busy_timeout = 5000');
    const run = db.prepare('SELECT payload FROM import_runs WHERE id = ?').get(runId);
    if (!run) return { checkpointDirectories, ...extraStats, ledgerTasks: 0, ledgerWindows: 0 };
    const windowIds = JSON.parse(run.payload).windows || [];
    const referencedElsewhere = new Set();
    for (const other of db.prepare('SELECT id, payload FROM import_runs WHERE id <> ?').all(runId)) {
      try {
        for (const id of JSON.parse(other.payload).windows || []) referencedElsewhere.add(String(id));
      } catch { /* Ignore malformed legacy run metadata. */ }
    }
    const removableIds = [...new Set(windowIds.map(String))].filter((id) => !referencedElsewhere.has(id));
    db.exec('BEGIN IMMEDIATE');
    try {
      const tasks = db.prepare('DELETE FROM import_tasks WHERE run_id = ?').run(runId).changes;
      const removeWindow = db.prepare('DELETE FROM import_windows WHERE id = ?');
      let windows = 0;
      for (const id of removableIds) windows += removeWindow.run(id).changes;
      db.exec('COMMIT');
      return { checkpointDirectories, ...extraStats, ledgerTasks: tasks, ledgerWindows: windows };
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  } finally {
    db.close();
  }
}

export class ImportHistoryStore {
  constructor(stateDir) {
    this.file = path.join(stateDir, 'import-history.json');
    const saved = readJson(this.file, { records: [], tombstones: [] });
    this.rows = new Map((saved.records || []).map((row) => [row.id, row]));
    this.tombstones = new Map((saved.tombstones || []).map((item) => [this._tombstoneKey(item), item]));
    this.freshGenerations = new Map(Object.entries(saved.freshGenerations || {}));
    this.freshPending = new Set(saved.freshPending || []);
    this.freshPendingArchiveDirs = new Set(saved.freshPendingArchiveDirs || []);
    for (const item of this.tombstones.values()) if (item.reason === 'user-deleted' && item.archiveDir && !item.sourceSignature && !item.freshGenerationApplied) this.freshPendingArchiveDirs.add(item.archiveDir);
    this.lastWrites = new Map();
  }
  _tombstoneKey(item) { return [item.id || '', item.importRunId || '', item.archiveDir || ''].join('|'); }
  _isTombstoned(row) {
    if (!row) return false;
    return [...this.tombstones.values()].some((item) =>
      (item.id && item.id === row.id) ||
      (item.importRunId && item.importRunId === row.importRunId && item.bodyId === row.bodyId) ||
      (item.archiveOnly && item.archiveDir && !row.importRunId && item.archiveDir === row.archiveDir)
    );
  }
  list() { return [...this.rows.values()].filter((row) => !this._isTombstoned(row)).sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0)); }
  get(id) { return this.rows.get(String(id)); }
  isTombstoned(row) { return this._isTombstoned(row); }
  analysisGeneration(signature, archiveDir = '') {
    if (!signature) return '';
    const pendingDir = archiveDir && this.freshPendingArchiveDirs.has(archiveDir) ? archiveDir : '';
    if (!this.freshPending.has(signature) && !pendingDir) return this.freshGenerations.get(signature) || '';
    const generation = crypto.randomUUID();
    this.freshPending.delete(signature);
    const migrated = [];
    if (pendingDir) {
      this.freshPendingArchiveDirs.delete(pendingDir);
      for (const item of this.tombstones.values()) if (item.archiveDir === pendingDir && !item.sourceSignature) { item.freshGenerationApplied = true; migrated.push(item); }
    }
    this.freshGenerations.set(signature, generation);
    try { this._persistTombstones(); }
    catch (error) { this.freshPending.add(signature); if (pendingDir) this.freshPendingArchiveDirs.add(pendingDir); for (const item of migrated) delete item.freshGenerationApplied; this.freshGenerations.delete(signature); throw error; }
    return generation;
  }
  save(row, force = false) {
    if (!row?.id) return;
    const previous = this.rows.get(row.id), now = Date.now();
    const snapshot = { ...previous, ...row, updatedAt: row.updatedAt || now };
    this.rows.set(row.id, snapshot);
    const changed = !previous || ['status', 'stage', 'current', 'archivedSegments'].some((key) => previous[key] !== row[key]);
    if (!force && !changed && now - (this.lastWrites.get(row.id) || 0) < 2000) return;
    try {
      const records = [...this.rows.values()].slice(0, 100);
      const tmp = `${this.file}.${process.pid}.tmp`;
      fs.mkdirSync(path.dirname(this.file), { recursive: true });
      fs.writeFileSync(tmp, JSON.stringify({ version: 3, records, tombstones: [...this.tombstones.values()], freshGenerations: Object.fromEntries(this.freshGenerations), freshPending: [...this.freshPending], freshPendingArchiveDirs: [...this.freshPendingArchiveDirs] }), { mode: 0o600 });
      fs.renameSync(tmp, this.file); this.lastWrites.set(row.id, now);
    } catch { /* Existing analysis sources remain available through the ledger and archive. */ }
  }
  tombstone(row, reason = 'user-deleted') {
    if (!row) return;
    const item = { id: row.id || '', importRunId: row.importRunId || '', bodyId: row.bodyId || '', archiveDir: row.archiveDir || '', archiveOnly: Boolean(!row.importRunId && row.id?.startsWith('archive-')), sourceSignature: row.sourceSignature || row.signature || '', lineageId: row.lineageId || row.originAnalysisId || '', reason, deletedAt: Date.now() };
    const tombstoneKey = this._tombstoneKey(item), priorTombstone = this.tombstones.get(tombstoneKey), priorRow = this.rows.get(row.id);
    this.tombstones.set(tombstoneKey, item);
    if (item.sourceSignature) this.freshPending.add(item.sourceSignature);
    if (item.archiveDir && !item.sourceSignature) this.freshPendingArchiveDirs.add(item.archiveDir);
    this.rows.delete(row.id);
    try { this._persistTombstones(); }
    catch (error) {
      if (priorTombstone) this.tombstones.set(tombstoneKey, priorTombstone); else this.tombstones.delete(tombstoneKey);
      if (item.sourceSignature && ![...this.tombstones.values()].some((candidate) => candidate.sourceSignature === item.sourceSignature)) this.freshPending.delete(item.sourceSignature);
      if (item.archiveDir && ![...this.tombstones.values()].some((candidate) => candidate.archiveDir === item.archiveDir)) this.freshPendingArchiveDirs.delete(item.archiveDir);
      if (priorRow) this.rows.set(row.id, priorRow);
      throw error;
    }
  }
  _persistTombstones() {
    try {
      const tmp = `${this.file}.${process.pid}.tmp`;
      fs.mkdirSync(path.dirname(this.file), { recursive: true });
      fs.writeFileSync(tmp, JSON.stringify({ version: 3, records: [...this.rows.values()].slice(0, 100), tombstones: [...this.tombstones.values()], freshGenerations: Object.fromEntries(this.freshGenerations), freshPending: [...this.freshPending], freshPendingArchiveDirs: [...this.freshPendingArchiveDirs] }), { mode: 0o600 });
      fs.renameSync(tmp, this.file);
    } catch (cause) {
      const error = new Error('无法保存分析删除标记，请检查本地存储空间与写入权限后重试', { cause });
      error.code = 'IMPORT_HISTORY_WRITE_FAILED';
      throw error;
    }
  }
}
