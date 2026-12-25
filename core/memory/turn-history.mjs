import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
import path from 'node:path';

const week = 7 * 86400000;
export const recent = snapshot => !!snapshot && (!snapshot.capturedAt ||
  Date.parse(snapshot.capturedAt) >= Date.now() - week);
export const hasEvidence = snapshot => recent(snapshot) &&
  Boolean(snapshot.core?.length || snapshot.recalled?.length);
export const turnKey = r => r.id || r.sessionId + ':' + r.capturedAt;

// Kept outside the searchable memory tree. Only inflate explicitly selected replies.
export class TurnHistory {
  constructor(dir) {
    this.db = new DatabaseSync(path.join(dir, 'turns.sqlite'));
    this.db.exec(`
      PRAGMA busy_timeout=3000;
      CREATE TABLE IF NOT EXISTS turns (
        id TEXT PRIMARY KEY, session TEXT NOT NULL, at INTEGER NOT NULL,
        title TEXT NOT NULL, data BLOB NOT NULL
      );
      CREATE INDEX IF NOT EXISTS turns_at ON turns(at);
      CREATE INDEX IF NOT EXISTS turns_session ON turns(session,at);
    `);
    this.prune();
  }
  prune() {
    this.db.prepare('DELETE FROM turns WHERE at < ?').run(Date.now()-week);
  }
  save(snapshot) {
    this.prune();
    const id = randomUUID();
    const title = snapshot.turns.slice(-2).map(t => t.text.slice(0,36)).join(' → ')
      + ' · 核心 ' + snapshot.core.length + ' · 召回 ' + snapshot.recalledPaths.length;
    this.db.prepare('INSERT INTO turns VALUES(?,?,?,?,?)').run(id, snapshot.sessionId,
      Date.parse(snapshot.capturedAt), title, deflateRawSync(JSON.stringify({...snapshot,id}), {level:1}));
    return id;
  }
  list() {
    this.prune();
    return this.db.prepare('SELECT id,at,title FROM turns ORDER BY at DESC,rowid DESC').all();
  }
  read({id,sessionId}) {
    const row = id ? this.db.prepare('SELECT data FROM turns WHERE id=? AND at>=?').get(id,Date.now()-week)
      : this.db.prepare('SELECT data FROM turns WHERE session=? AND at>=? ORDER BY at DESC,rowid DESC LIMIT 1').get(sessionId,Date.now()-week);
    return row ? JSON.parse(inflateRawSync(row.data).toString()) : null;
  }
  close() { this.db.close(); }
}
