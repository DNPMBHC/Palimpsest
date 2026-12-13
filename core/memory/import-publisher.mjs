import { reviewImportDocuments } from './import-document-review.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { MemFsRepo } from './fs-repo.mjs';
import { ImportEvidenceStore, hashValue } from './import-store.mjs';

function atomicJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = `${file}.tmp`;
  fs.writeFileSync(temporary, JSON.stringify(value), { mode: 0o600 });
  const handle = fs.openSync(temporary, 'r');
  try { fs.fsyncSync(handle); } finally { fs.closeSync(handle); }
  fs.renameSync(temporary, file);
}
function rawAt(repo, rel) {
  try { return repo.readFile(rel).raw; } catch { return null; }
}
function writeRaw(repo, rel, raw) {
  const { fullPath } = repo.resolveSafePath(rel);
  if (raw === null) { if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath); return; }
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  const temporary = `${fullPath}.import-tmp`;
  fs.writeFileSync(temporary, raw, { mode: 0o600 }); fs.renameSync(temporary, fullPath);
}

/** A durable publication log bridges files, SQLite and the search index. */
export class ImportPublisher {
  constructor(instance, store, runId, savedId = null) {
    this.instance = instance; this.store = store; this.runId = runId;
    this.publicationId = savedId || `publication-${runId.slice(4)}-${Date.now().toString(36)}`;
    this.root = path.join(instance.stateDir, 'import-publications', this.publicationId);
    this.journalFile = path.join(this.root, 'journal.json');
    this.beforeDir = path.join(this.root, 'before'); this.draftDir = path.join(this.root, 'draft');
    const source = savedId ? new MemFsRepo({ memoryDir: this.beforeDir }) : instance.repo;
    this.base = new Map();
    if (!savedId) {
      fs.mkdirSync(this.draftDir, { recursive: true });
      fs.mkdirSync(this.beforeDir, { recursive: true });
    }
    for (const file of source.listFiles({ includeAssets: false })) {
      if (!file.isMarkdown) continue;
      const raw = source.readFile(file.path).raw;
      this.base.set(file.path, raw);
      if (!savedId) for (const dir of [this.beforeDir, this.draftDir]) {
        const target = path.join(dir, file.path);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, raw, { mode: 0o600 });
      }
    }
    this.repo = new MemFsRepo({ memoryDir: this.draftDir, agentName: 'memory' });
    // Lint may prepare indexes in the draft, but cannot initialize or commit a Git repository.
    this.repo.commitAll = () => ({ committed: false });
    this.factOps = []; this.loopOps = []; this.objects = [];
  }

  // The task key includes the run's complete source/configuration fingerprint.
  // Only the final document review and publication remain at this boundary.
  static restoreReview(instance, store, runId) {
    const saved = store.taskResult(`review-ready-${runId}`);
    if (saved?.version !== 1 || !/^publication-[a-z0-9-]+$/i.test(saved.id)
        || !saved.id.startsWith(`publication-${runId.slice(4)}-`)) return null;
    const root = path.join(instance.stateDir, 'import-publications', saved.id);
    if (fs.existsSync(path.join(root, 'journal.json')) || !fs.existsSync(path.join(root, 'draft'))
        || !fs.existsSync(path.join(root, 'before'))) return null;
    const publisher = new ImportPublisher(instance, store, runId, saved.id);
    if (publisher.structuredStateSignature() !== saved.stateSignature) return null;
    const live = instance.repo.listFiles({ includeAssets: false }).filter((file) => file.isMarkdown);
    if (live.length !== publisher.base.size || live.some(({ path: rel }) => rawAt(instance.repo, rel) !== publisher.base.get(rel))) return null;
    publisher.objects = saved.objects;
    publisher.factOps = saved.factOps;
    publisher.loopOps = saved.loopOps;
    if (publisher.documentSignature() !== saved.draftSignature) return null;
    return { publisher, facts: saved.facts, completion: saved.completion };
  }

  structuredStateSignature() {
    const revoked = this.store.db.prepare("SELECT id FROM import_decisions WHERE status = 'revoked' ORDER BY id").all();
    return hashValue([databaseSnapshot(this.store.db), revoked]);
  }

  saveReview(facts, completion) {
    const input = { version: 1, id: this.publicationId, stateSignature: this.structuredStateSignature(),
      draftSignature: this.documentSignature(), objects: this.objects, factOps: this.factOps, loopOps: this.loopOps,
      facts, completion };
    this.store.setTask(`review-ready-${this.runId}`, this.runId, 'review-ready', this.runId, 'complete', input);
  }

  async finishReview(facts, completion, options) {
    // Validation can normalize a link before finding a different invalid
    // document. Persist that reviewed version too, so a repaired validator can retry it.
    this.saveReview(facts, completion);
    try {
      await this.reviewDocuments({ ...options, facts });
    } catch (error) {
      this.saveReview(facts, completion);
      throw error;
    }
    await options.checkpoint();
    await this.publish();
    this.store.db.prepare("DELETE FROM import_tasks WHERE id = ? AND stage = 'review-ready'").run(`review-ready-${this.runId}`);
    return { ...completion.result, documentReview: this.documentReview };
  }

  prepareIndexes() {
    const files = this.repo.listFiles({ includeAssets: false }).filter((f) => f.isMarkdown);
    const changed = files.filter((f) => this.base.get(f.path) !== this.repo.readFile(f.path).raw);
    const directories = new Set();
    for (const file of changed) {
      let directory = path.posix.dirname(file.path);
      while (directory !== '.') { directories.add(directory); directory = path.posix.dirname(directory); }
    }
    for (const directory of [...directories].sort((a, b) => b.split('/').length - a.split('/').length || a.localeCompare(b))) {
      const rel = `${directory}/MEMORY.md`;
      let existing; try { existing = this.repo.readFile(rel); } catch { existing = null; }
      const targets = this.repo.listFiles({ includeAssets: false }).filter((f) => f.isMarkdown && f.path !== rel && path.posix.dirname(f.path) === directory);
      for (const child of directories) if (path.posix.dirname(child) === directory) targets.push({ path: `${child}/MEMORY.md`, name: path.posix.basename(child) + '/' });
      const linked = new Set((existing?.links || []).map((l) => l.target));
      const additions = [...new Map(targets.map((f) => [f.path, f])).values()].filter((f) => !linked.has(f.path)).map((f) => `- [${String(f.name || path.posix.basename(f.path)).replace(/[\[\]]/g, '')}](${path.posix.relative(directory, f.path)})`);
      if (additions.length || !existing) this.repo.writeFile(rel, `${existing?.raw?.trimEnd() || '# ' + directory}\n\n${additions.join('\n')}\n`, { autoCommit: false });
    }
    let root; try { root = this.repo.readFile('MEMORY.md'); } catch { root = { raw: '# 记忆索引', links: [] }; }
    const linked = new Set(root.links.map((l) => l.target));
    const additions = [...directories].sort().map((d) => `${d}/MEMORY.md`).filter((rel) => !linked.has(rel)).map((rel) => `- [${path.posix.dirname(rel)}/](${rel})`);
    if (additions.length) this.repo.writeFile('MEMORY.md', `${root.raw.trimEnd()}\n\n## 导入证据索引\n${additions.join('\n')}\n`, { autoCommit: false });
  }

  async reviewDocuments(options = {}) {
    this.documentReview = await reviewImportDocuments({ repo: this.repo, base: this.base, objects: this.objects,
      facts: options.facts || this.factOps, store: this.store, ...options });
    this._documentReviewOptions = options;
    this._documentReviewSignature = this.documentSignature();
    return this.documentReview;
  }

  documentSignature() {
    return hashValue([this.repo.listFiles({ includeAssets: true }).map((file) => [file.path, file.isMarkdown ? hashValue(this.repo.readFile(file.path).raw) : null]), this.objects, this.factOps]);
  }

  async publish() {
    if (this._documentReviewSignature !== this.documentSignature()) await this.reviewDocuments(this._documentReviewOptions);
    const inst = this.instance;
    const desired = new Map(this.repo.listFiles({ includeAssets: false }).filter((f) => f.isMarkdown).map((f) => [f.path, this.repo.readFile(f.path).raw]));
    const files = [...new Set([...this.base.keys(), ...desired.keys()])].filter((rel) => this.base.get(rel) !== desired.get(rel)).map((rel) => ({ path: rel, before: this.base.get(rel) ?? null, after: desired.get(rel) ?? null }));
    // Every input file was read from one frozen draft; changed inputs require a fresh synthesis.
    for (const [rel, raw] of this.base) if (rawAt(inst.repo, rel) !== raw) throw new Error('发布前发现记忆文件已改变，成果已保留，请重新整合');
    for (const file of files) if (!this.base.has(file.path) && rawAt(inst.repo, file.path) !== null) throw new Error('发布目标出现并发新文件，成果已保留，请重新整合');
    const journal = { version: 1, id: this.publicationId, runId: this.runId, stage: 'prepared', beforeDir: 'before',
      files, factOps: this.factOps, loopOps: this.loopOps, objects: this.objects, beforeDatabase: databaseSnapshot(this.store.db), gitCommit: null, updatedAt: new Date().toISOString() };
    atomicJson(this.journalFile, journal);
    inst.repo._activeSnapshotDir = this.beforeDir;
    try {
      for (const file of files) writeRaw(inst.repo, file.path, file.after);
      journal.stage = 'files-applied'; atomicJson(this.journalFile, journal);
      // Commit only the publication paths; unrelated working files and staging remain untouched.
      if (files.length && inst.repo.isGitRepo()) {
        inst.repo.runGit(['add', '--', ...files.map((f) => f.path)]);
        inst.repo.runGit(['commit', '--only', '-m', 'memory(import): 整合完整证据与跨窗口关系', '--', ...files.map((f) => f.path)]);
        journal.gitCommit = inst.repo.runGit(['rev-parse', 'HEAD']).trim();
        journal.stage = 'version-saved'; atomicJson(this.journalFile, journal);
      }
      activateJournal(inst, this.store, journal);
      journal.afterDatabaseHash = hashValue(databaseSnapshot(this.store.db));
      journal.stage = 'db-activated'; atomicJson(this.journalFile, journal);
      inst.repo._activeSnapshotDir = null;
      inst.index._importSyncPending = inst.repo;
      await inst.index.syncFromRepo(inst.repo);
      inst.index._importSyncPending = null;
      journal.stage = 'complete'; atomicJson(this.journalFile, journal);
      inst.facts._saveBackup();
      this.store.finishRun(this.runId, 'complete');
      return { publicationId: journal.id, files: files.map((f) => f.path), gitCommit: journal.gitCommit };
    } catch (err) {
      const active = this.store.db.prepare('SELECT publication_id FROM import_active_version WHERE singleton = 1').get()?.publication_id;
      if (active === journal.id) {
        inst.repo._activeSnapshotDir = null; inst.index._importSyncPending = inst.repo;
      }
      // Before activation the read side continues to see the saved complete version.
      journal.error = err?.message || String(err); atomicJson(this.journalFile, journal);
      throw err;
    }
  }
}

function activateJournal(inst, store, journal, { allowRebase = false, journalFile = '' } = {}) {
  store.db.exec('BEGIN IMMEDIATE'); inst.facts.deferBackup = true;
  try {
    const currentDatabase = databaseSnapshot(store.db);
    if (journal.beforeDatabase && hashValue(currentDatabase) !== hashValue(journal.beforeDatabase)) {
      if (!allowRebase) throw new Error('发布期间结构化资料已改变，已保留草稿等待恢复');
      journal.beforeDatabase = currentDatabase;
      if (journalFile) atomicJson(journalFile, journal);
    }
    inst.facts.rebindEntityIds(journal.objects.filter((o) => o.redirectTo), journal.objects);
    for (const op of journal.factOps) inst.facts.upsertFact(op);
    for (const op of journal.loopOps) inst.facts.upsertOpenLoop(op);
    store.activate(journal.id, journal.runId, journal.objects, { files: journal.files.map((f) => ({ path: f.path, hash: hashValue(f.after) })), gitCommit: journal.gitCommit });
    store.db.exec('COMMIT');
    inst.index._importGeneration = (inst.index._importGeneration || 0) + 1;
  } catch (err) { store.db.exec('ROLLBACK'); throw err; }
  finally { inst.facts.deferBackup = false; }
}

export async function recoverImportPublications(inst) {
  const root = path.join(inst.stateDir, 'import-publications');
  if (!fs.existsSync(root)) return [];
  const store = new ImportEvidenceStore(inst.index.db), recovered = [];
  for (const name of fs.readdirSync(root).sort()) {
    const file = path.join(root, name, 'journal.json');
    if (!fs.existsSync(file)) continue;
    const journal = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (journal.stage === 'complete' || journal.stage === 'rolled-back') continue;
    if (journal.stage === 'rolling-back') {
      await completeRollback(inst, store, journal, file); recovered.push(journal.id); continue;
    }
    inst.repo._activeSnapshotDir = path.join(root, name, journal.beforeDir);
    // Recovery inspects physical files, since public readers intentionally use the old version.
    for (const entry of journal.files) {
      const { fullPath } = inst.repo.resolveSafePath(entry.path);
      const current = fs.existsSync(fullPath) ? fs.readFileSync(fullPath, 'utf8') : null;
      if (current !== entry.before && current !== entry.after) throw new Error('待恢复发布与当前文件发生冲突，已保留两份版本');
    }
    for (const entry of journal.files) writeRaw(inst.repo, entry.path, entry.after);
    const active = store.db.prepare('SELECT publication_id FROM import_active_version WHERE singleton = 1').get()?.publication_id;
    if (active !== journal.id) activateJournal(inst, store, journal, { allowRebase: true, journalFile: file });
    inst.repo._activeSnapshotDir = null; inst.index._importSyncPending = inst.repo;
    await inst.index.syncFromRepo(inst.repo);
    inst.index._importSyncPending = null; inst.facts._saveBackup();
    if (active !== journal.id) journal.afterDatabaseHash = hashValue(databaseSnapshot(store.db));
    journal.stage = 'complete'; atomicJson(file, journal);
    store.finishRun(journal.runId, 'complete'); recovered.push(journal.id);
  }
  return recovered;
}

const VERSION_TABLES = ['memory_facts', 'memory_fact_evidence', 'memory_fact_redirects', 'memory_open_loops', 'import_objects', 'import_active_version'];
function databaseSnapshot(db) {
  return Object.fromEntries(VERSION_TABLES.map((table) => [table, db.prepare(`SELECT * FROM ${table} ORDER BY ${table === 'import_active_version' ? 'singleton' : 'id'}`).all()]));
}

/** Rollback requires an unchanged active publication; source observations remain available for replay. */
export async function rollbackImportPublication(inst, publicationId) {
  if (!/^publication-[a-z0-9-]+$/i.test(String(publicationId || ''))) throw new Error('发布身份无效');
  const file = path.join(inst.stateDir, 'import-publications', publicationId, 'journal.json');
  if (!fs.existsSync(file)) throw new Error('找不到可恢复的发布记录');
  const journal = JSON.parse(fs.readFileSync(file, 'utf8'));
  const store = new ImportEvidenceStore(inst.index.db);
  const active = store.db.prepare('SELECT publication_id FROM import_active_version WHERE singleton = 1').get()?.publication_id;
  if (active !== publicationId || journal.stage !== 'complete' || !journal.beforeDatabase) throw new Error('只能回滚当前完整发布；旧版本需要先重放相关证据');
  if (hashValue(databaseSnapshot(store.db)) !== journal.afterDatabaseHash) throw new Error('发布后结构化记忆已改变，回滚会覆盖新资料，已停止');
  for (const entry of journal.files) if (rawAt(inst.repo, entry.path) !== entry.after) throw new Error('发布后文件已改变，已保留当前版本与历史版本');
  const snapshotDir = path.join(path.dirname(file), 'rollback-read'); fs.mkdirSync(snapshotDir, { recursive: true });
  for (const memoryFile of inst.repo.listFiles({ includeAssets: false })) if (memoryFile.isMarkdown) {
    const target = path.join(snapshotDir, memoryFile.path); fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, inst.repo.readFile(memoryFile.path).raw, { mode: 0o600 });
  }
  journal.rollbackReadDir = 'rollback-read'; journal.stage = 'rolling-back'; atomicJson(file, journal);
  await completeRollback(inst, store, journal, file);
  return { publicationId, rolledBack: true, replayRequired: true };
}

async function completeRollback(inst, store, journal, file) {
  const currentDatabase = hashValue(databaseSnapshot(store.db));
  if (![journal.afterDatabaseHash, hashValue(journal.beforeDatabase)].includes(currentDatabase)) throw new Error('回滚中断后结构化资料已改变，已保留版本并停止恢复');
  for (const entry of journal.files) {
    const { fullPath } = inst.repo.resolveSafePath(entry.path);
    const current = fs.existsSync(fullPath) ? fs.readFileSync(fullPath, 'utf8') : null;
    if (current !== entry.before && current !== entry.after) throw new Error('回滚中断后文件已改变，已保留两份版本');
  }
  inst.repo._activeSnapshotDir = path.join(path.dirname(file), journal.rollbackReadDir);
  for (const entry of journal.files) writeRaw(inst.repo, entry.path, entry.before);
  store.db.exec('BEGIN IMMEDIATE');
  try {
    for (const table of VERSION_TABLES) {
      store.db.exec(`DELETE FROM ${table}`);
      const rows = journal.beforeDatabase[table] || [];
      if (!rows.length) continue;
      const columns = Object.keys(rows[0]);
      const statement = store.db.prepare(`INSERT INTO ${table} (${columns.join(',')}) VALUES (${columns.map(() => '?').join(',')})`);
      for (const row of rows) statement.run(...columns.map((column) => row[column]));
    }
    store.db.prepare("UPDATE import_publications SET status = 'rolled-back' WHERE id = ?").run(journal.id);
    store.db.exec('COMMIT');
  } catch (err) { store.db.exec('ROLLBACK'); throw err; }
  inst.index._importGeneration = (inst.index._importGeneration || 0) + 1;
  inst.repo._activeSnapshotDir = null; inst.index._importSyncPending = inst.repo;
  if (journal.files.length && inst.repo.isGitRepo()) {
    const changed = inst.repo.runGit(['diff', '--name-only', 'HEAD', '--', ...journal.files.map((f) => f.path)]).trim();
    if (changed) {
      inst.repo.runGit(['add', '--', ...journal.files.map((f) => f.path)]);
      inst.repo.runGit(['commit', '--only', '-m', 'memory(import): 回滚当前证据发布', '--', ...journal.files.map((f) => f.path)]);
    }
  }
  await inst.index.syncFromRepo(inst.repo); inst.index._importSyncPending = null; inst.facts._saveBackup();
  journal.stage = 'rolled-back'; atomicJson(file, journal); store.finishRun(journal.runId, 'rolled-back');
}
