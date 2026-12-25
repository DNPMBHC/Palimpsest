/**
 * Palimpsest 智能体完整备份与恢复内核（零外部运行时依赖）
 *
 * 设计要点：
 * 1. 标准 ZIP / ZIP64 流式写盘（基于 Node 22+ 内置 zlib.crc32 与 DeflateRaw），不将大文件一次性读入内存。
 * 2. 读包复用 chat-importer.mjs 的 ZipArchiveReader（磁盘随机读取中央目录）。
 * 3. 导出时严格排除已归档的 DSH 会话，支持按智能体多选 + 自定义模块勾选 + 体积估算 + 选择导出文件夹。
 * 4. 内置不可变编号 agentUid 随导出包保留，导入后原样保留；按 agentUid / name 精准识别：
 *    - none: 无冲突，直接保留编号导入
 *    - same_name_diff_uid: 同名不同编号，由用户决定是否改名（编号始终保留）
 *    - same_uid: 同编号，输出精细差异报告（元数据 / 记忆文件 / 事实 / 挂念 / 会话 / 状态记录），由用户选择「合并」或「完全覆盖」
 * 5. SQLite 使用 VACUUM INTO 生成一致性无损单文件快照，导入时直接可用，免重建索引、零 LLM 调用。
 */
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { pipeline } from 'node:stream/promises';
import { Writable } from 'node:stream';
import zlib from 'node:zlib';
import { ZipArchiveReader, getDshArchivedSessionIds, resolveWorkspaceDirectories } from './chat-importer.mjs';

export const BACKUP_FORMAT = 'palimpsest-agent-backup';
export const BACKUP_VERSION = 1;
export const BACKUP_EXT = '.palimpsest.zip';

export const DEFAULT_EXPORT_SELECTION = {
  memoryFiles: true,
  gitHistory: true,
  indexAndFacts: true,
  activeSessions: true,
  metadataState: true,
  turns: false,
  repairBackups: false,
  importPublications: false,
};

const METADATA_STATE_FILES = [
  'feedback-queue.json',
  'audit-reports.json',
  'dream-runs.json',
  'imported-sessions.json',
];

const NO_COMPRESS_EXT_RE = /\.(png|jpe?g|webp|gif|zip|gz|tgz|zst|7z|mp3|mp4|webm|pdf)$/i;
const ZIP64_LIMIT_32 = 0xffffffff;

function normalizeSelection(raw = {}) {
  const sel = {
    memoryFiles: raw.memoryFiles !== false,
    gitHistory: raw.gitHistory !== false,
    indexAndFacts: raw.indexAndFacts !== false,
    activeSessions: raw.activeSessions !== false,
    metadataState: raw.metadataState !== false,
    turns: Boolean(raw.turns),
    repairBackups: Boolean(raw.repairBackups),
    importPublications: Boolean(raw.importPublications),
  };
  if (!sel.memoryFiles) sel.gitHistory = false;
  return sel;
}

function shouldCompressEntry(entryName) {
  if (entryName.includes('/memory/.git/objects/')) return false;
  if (NO_COMPRESS_EXT_RE.test(entryName)) return false;
  return true;
}

function formatDosDateTime(date = new Date()) {
  const year = Math.max(1980, date.getFullYear());
  const dosDate = ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  const dosTime = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  return { dosDate, dosTime };
}

function assertSafeZipEntryPath(entryName) {
  const norm = String(entryName || '').replace(/\\/g, '/').replace(/^\/+/, '');
  if (!norm || norm.includes('\0') || norm.startsWith('/') || /^[A-Za-z]:/.test(norm)) {
    throw new Error(`无效的备份包路径: ${entryName}`);
  }
  const parts = norm.split('/');
  if (parts.some((p) => p === '..' || p === '')) {
    throw new Error(`备份包包含非法路径段: ${entryName}`);
  }
  return norm;
}

function resolveSafeDest(baseDir, relPath) {
  const clean = assertSafeZipEntryPath(relPath);
  const root = path.resolve(baseDir);
  const full = path.resolve(root, clean);
  if (full !== root && !full.startsWith(root + path.sep)) {
    throw new Error(`目标路径越界: ${relPath}`);
  }
  return full;
}

/**
 * 零依赖流式 ZIP / ZIP64 写入器（写入完成后原地回填 CRC32 与精确大小，兼容 macOS/Windows/unzip 与 ZipArchiveReader）
 */
export class StreamingZipWriter {
  constructor(filePath) {
    this.filePath = path.resolve(filePath);
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    this.fd = fs.openSync(this.filePath, 'w');
    this.offset = 0n;
    this.entries = [];
  }

  _buildLocalHeader({ nameBuf, method, crc, uncompSize, compSize, dosTime, dosDate, useZip64 }) {
    const extraBuf = useZip64 ? Buffer.alloc(20) : Buffer.alloc(0);
    if (useZip64) {
      extraBuf.writeUInt16LE(0x0001, 0);
      extraBuf.writeUInt16LE(16, 2);
      extraBuf.writeBigUInt64LE(BigInt(uncompSize), 4);
      extraBuf.writeBigUInt64LE(BigInt(compSize), 12);
    }
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50, 0);
    header.writeUInt16LE(useZip64 ? 45 : 20, 4);
    header.writeUInt16LE(0x0800, 6); // UTF-8 文件名标志
    header.writeUInt16LE(method, 8);
    header.writeUInt16LE(dosTime, 10);
    header.writeUInt16LE(dosDate, 12);
    header.writeUInt32LE(crc >>> 0, 14);
    header.writeUInt32LE(useZip64 ? ZIP64_LIMIT_32 : Number(compSize), 18);
    header.writeUInt32LE(useZip64 ? ZIP64_LIMIT_32 : Number(uncompSize), 22);
    header.writeUInt16LE(nameBuf.length, 26);
    header.writeUInt16LE(extraBuf.length, 28);
    return Buffer.concat([header, nameBuf, extraBuf]);
  }

  addBuffer(entryName, rawBuf, { compress = shouldCompressEntry(entryName), mtime = new Date() } = {}) {
    const norm = assertSafeZipEntryPath(entryName);
    const data = Buffer.isBuffer(rawBuf) ? rawBuf : Buffer.from(rawBuf);
    const nameBuf = Buffer.from(norm, 'utf8');
    const { dosDate, dosTime } = formatDosDateTime(mtime instanceof Date ? mtime : new Date(mtime));
    const crc = zlib.crc32(data, 0) >>> 0;
    const sha256 = crypto.createHash('sha256').update(data).digest('hex');

    let method = 0;
    let payload = data;
    if (compress && data.length >= 64) {
      const deflated = zlib.deflateRawSync(data, { level: 6 });
      if (deflated.length < data.length) {
        method = 8;
        payload = deflated;
      }
    }

    const uncompSize = BigInt(data.length);
    const compSize = BigInt(payload.length);
    const localHeaderOffset = this.offset;
    const useZip64 = uncompSize >= BigInt(ZIP64_LIMIT_32) || compSize >= BigInt(ZIP64_LIMIT_32);

    const header = this._buildLocalHeader({
      nameBuf, method, crc, uncompSize, compSize, dosTime, dosDate, useZip64,
    });
    fs.writeSync(this.fd, header, 0, header.length, Number(localHeaderOffset));
    if (payload.length > 0) {
      fs.writeSync(this.fd, payload, 0, payload.length, Number(localHeaderOffset) + header.length);
    }

    this.offset += BigInt(header.length) + compSize;
    const meta = {
      name: norm,
      nameBuf,
      method,
      crc,
      uncompSize,
      compSize,
      localHeaderOffset,
      dosTime,
      dosDate,
      sha256,
      mtime: (mtime instanceof Date ? mtime : new Date(mtime)).toISOString(),
    };
    this.entries.push(meta);
    return { path: norm, size: Number(uncompSize), sha256, mtime: meta.mtime };
  }

  addJson(entryName, value, opts = {}) {
    return this.addBuffer(entryName, Buffer.from(JSON.stringify(value, null, 2), 'utf8'), opts);
  }

  async addFile(entryName, filePath, { compress = shouldCompressEntry(entryName) } = {}) {
    const stat = fs.statSync(filePath);
    if (stat.size <= 1024 * 1024) {
      const buf = fs.readFileSync(filePath);
      return this.addBuffer(entryName, buf, { compress, mtime: stat.mtime });
    }

    const norm = assertSafeZipEntryPath(entryName);
    const nameBuf = Buffer.from(norm, 'utf8');
    const { dosDate, dosTime } = formatDosDateTime(stat.mtime);
    const method = compress ? 8 : 0;
    const localHeaderOffset = this.offset;
    // 预留标准 ZIP64 extra（20 字节）确保流式大文件无需整体重排，回填精确值即可
    const useZip64 = true;
    const placeholder = this._buildLocalHeader({
      nameBuf, method, crc: 0, uncompSize: 0n, compSize: 0n, dosTime, dosDate, useZip64,
    });
    fs.writeSync(this.fd, placeholder, 0, placeholder.length, Number(localHeaderOffset));

    let writePos = localHeaderOffset + BigInt(placeholder.length);
    let crc = 0;
    let uncompSize = 0n;
    let compSize = 0n;
    const hasher = crypto.createHash('sha256');

    const src = fs.createReadStream(filePath, { highWaterMark: 1024 * 1024 });
    src.on('data', (chunk) => {
      crc = zlib.crc32(chunk, crc) >>> 0;
      uncompSize += BigInt(chunk.length);
      hasher.update(chunk);
    });

    const sink = new Writable({
      write: (chunk, _enc, cb) => {
        try {
          fs.writeSync(this.fd, chunk, 0, chunk.length, Number(writePos));
          writePos += BigInt(chunk.length);
          compSize += BigInt(chunk.length);
          cb();
        } catch (err) {
          cb(err);
        }
      },
    });

    if (method === 8) {
      await pipeline(src, zlib.createDeflateRaw({ level: 6 }), sink);
    } else {
      await pipeline(src, sink);
    }

    const finalHeader = this._buildLocalHeader({
      nameBuf, method, crc, uncompSize, compSize, dosTime, dosDate, useZip64,
    });
    fs.writeSync(this.fd, finalHeader, 0, finalHeader.length, Number(localHeaderOffset));

    const sha256 = hasher.digest('hex');
    this.offset = writePos;
    const meta = {
      name: norm,
      nameBuf,
      method,
      crc,
      uncompSize,
      compSize,
      localHeaderOffset,
      dosTime,
      dosDate,
      sha256,
      mtime: stat.mtime.toISOString(),
    };
    this.entries.push(meta);
    return { path: norm, size: Number(uncompSize), sha256, mtime: meta.mtime };
  }

  finalize() {
    const cdOffset = this.offset;
    let cdSize = 0n;
    let anyZip64 = false;

    for (const e of this.entries) {
      const needUncomp = e.uncompSize >= BigInt(ZIP64_LIMIT_32);
      const needComp = e.compSize >= BigInt(ZIP64_LIMIT_32);
      const needOffset = e.localHeaderOffset >= BigInt(ZIP64_LIMIT_32);
      const z64Fields = [];
      if (needUncomp) z64Fields.push(e.uncompSize);
      if (needComp) z64Fields.push(e.compSize);
      if (needOffset) z64Fields.push(e.localHeaderOffset);
      if (z64Fields.length > 0) anyZip64 = true;

      const extraBuf = z64Fields.length > 0 ? Buffer.alloc(4 + z64Fields.length * 8) : Buffer.alloc(0);
      if (z64Fields.length > 0) {
        extraBuf.writeUInt16LE(0x0001, 0);
        extraBuf.writeUInt16LE(z64Fields.length * 8, 2);
        let p = 4;
        for (const val of z64Fields) {
          extraBuf.writeBigUInt64LE(val, p);
          p += 8;
        }
      }

      const cdh = Buffer.alloc(46);
      cdh.writeUInt32LE(0x02014b50, 0);
      cdh.writeUInt16LE(45, 4); // version made by
      cdh.writeUInt16LE(z64Fields.length > 0 ? 45 : 20, 6);
      cdh.writeUInt16LE(0x0800, 8); // UTF-8
      cdh.writeUInt16LE(e.method, 10);
      cdh.writeUInt16LE(e.dosTime, 12);
      cdh.writeUInt16LE(e.dosDate, 14);
      cdh.writeUInt32LE(e.crc >>> 0, 16);
      cdh.writeUInt32LE(needComp ? ZIP64_LIMIT_32 : Number(e.compSize), 20);
      cdh.writeUInt32LE(needUncomp ? ZIP64_LIMIT_32 : Number(e.uncompSize), 24);
      cdh.writeUInt16LE(e.nameBuf.length, 28);
      cdh.writeUInt16LE(extraBuf.length, 30);
      cdh.writeUInt16LE(0, 32);
      cdh.writeUInt16LE(0, 34);
      cdh.writeUInt16LE(0, 36);
      cdh.writeUInt32LE(0, 38);
      cdh.writeUInt32LE(needOffset ? ZIP64_LIMIT_32 : Number(e.localHeaderOffset), 42);

      const block = Buffer.concat([cdh, e.nameBuf, extraBuf]);
      fs.writeSync(this.fd, block, 0, block.length, Number(this.offset));
      this.offset += BigInt(block.length);
      cdSize += BigInt(block.length);
    }

    const totalCount = BigInt(this.entries.length);
    const needZ64Eocd = anyZip64 || totalCount >= 0xffffn || cdSize >= BigInt(ZIP64_LIMIT_32) || cdOffset >= BigInt(ZIP64_LIMIT_32);

    if (needZ64Eocd) {
      const z64EocdOffset = this.offset;
      const z64Eocd = Buffer.alloc(56);
      z64Eocd.writeUInt32LE(0x06064b50, 0);
      z64Eocd.writeBigUInt64LE(44n, 4);
      z64Eocd.writeUInt16LE(45, 12);
      z64Eocd.writeUInt16LE(45, 14);
      z64Eocd.writeUInt32LE(0, 16);
      z64Eocd.writeUInt32LE(0, 20);
      z64Eocd.writeBigUInt64LE(totalCount, 24);
      z64Eocd.writeBigUInt64LE(totalCount, 32);
      z64Eocd.writeBigUInt64LE(cdSize, 40);
      z64Eocd.writeBigUInt64LE(cdOffset, 48);
      fs.writeSync(this.fd, z64Eocd, 0, z64Eocd.length, Number(this.offset));
      this.offset += BigInt(z64Eocd.length);

      const z64Loc = Buffer.alloc(20);
      z64Loc.writeUInt32LE(0x07064b50, 0);
      z64Loc.writeUInt32LE(0, 4);
      z64Loc.writeBigUInt64LE(z64EocdOffset, 8);
      z64Loc.writeUInt32LE(1, 16);
      fs.writeSync(this.fd, z64Loc, 0, z64Loc.length, Number(this.offset));
      this.offset += BigInt(z64Loc.length);
    }

    const eocd = Buffer.alloc(22);
    eocd.writeUInt32LE(0x06054b50, 0);
    eocd.writeUInt16LE(0, 4);
    eocd.writeUInt16LE(0, 6);
    eocd.writeUInt16LE(totalCount >= 0xffffn ? 0xffff : Number(totalCount), 8);
    eocd.writeUInt16LE(totalCount >= 0xffffn ? 0xffff : Number(totalCount), 10);
    eocd.writeUInt32LE(cdSize >= BigInt(ZIP64_LIMIT_32) ? ZIP64_LIMIT_32 : Number(cdSize), 12);
    eocd.writeUInt32LE(cdOffset >= BigInt(ZIP64_LIMIT_32) ? ZIP64_LIMIT_32 : Number(cdOffset), 16);
    eocd.writeUInt16LE(0, 20);
    fs.writeSync(this.fd, eocd, 0, eocd.length, Number(this.offset));
    this.offset += BigInt(eocd.length);

    fs.closeSync(this.fd);
    this.fd = null;
    return { size: Number(this.offset), entriesCount: this.entries.length };
  }

  abort() {
    if (this.fd !== null) {
      try { fs.closeSync(this.fd); } catch { /* ignore */ }
      this.fd = null;
    }
    try { fs.rmSync(this.filePath, { force: true }); } catch { /* ignore */ }
  }
}

function readJsonSafe(file, fallback = null) {
  if (!file || !fs.existsSync(file)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${crypto.randomBytes(2).toString('hex')}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmp, file);
}

function walkDirFiles(rootDir, { skipFn = null } = {}) {
  const results = [];
  if (!rootDir || !fs.existsSync(rootDir)) return results;
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const rel = path.relative(rootDir, full).replace(/\\/g, '/');
      if (skipFn && skipFn(rel, entry)) continue;
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile()) {
        const stat = fs.statSync(full);
        results.push({ full, rel, size: stat.size, mtime: stat.mtime });
      }
    }
  };
  walk(rootDir);
  return results;
}

function sumDirSize(rootDir, opts = {}) {
  return walkDirFiles(rootDir, opts).reduce((acc, f) => acc + f.size, 0);
}

function shouldSkipMemoryRel(rel, { includeGit = true } = {}) {
  if (!rel) return true;
  const parts = rel.split('/');
  const base = parts[parts.length - 1];
  if (base === '.DS_Store' || base.startsWith('.palimpsest')) return true;
  if (rel === '.git/index.lock' || (rel.endsWith('.lock') && rel.startsWith('.git/'))) return true;
  if (rel.startsWith('.git/hooks/') && rel.endsWith('.sample')) return true;
  if (!includeGit && (rel === '.git' || rel.startsWith('.git/'))) return true;
  return false;
}

function snapshotSqlite(srcDb, srcPath, destPath) {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  if (fs.existsSync(destPath)) fs.rmSync(destPath, { force: true });
  const escaped = destPath.replace(/'/g, "''");
  if (srcDb) {
    srcDb.exec(`VACUUM INTO '${escaped}'`);
    return destPath;
  }
  if (!fs.existsSync(srcPath)) return null;
  const tempDb = new DatabaseSync(srcPath);
  try {
    tempDb.exec('PRAGMA busy_timeout = 5000');
    tempDb.exec(`VACUUM INTO '${escaped}'`);
  } finally {
    tempDb.close();
  }
  return destPath;
}

function readGitMeta(memoryDir) {
  const gitDir = path.join(memoryDir, '.git');
  if (!fs.existsSync(gitDir)) return { hasGit: false, head: '', commitCount: 0 };
  try {
    const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: memoryDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    const countRaw = execFileSync('git', ['rev-list', '--count', 'HEAD'], { cwd: memoryDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return { hasGit: true, head, commitCount: Number(countRaw) || 0 };
  } catch {
    return { hasGit: true, head: '', commitCount: 0 };
  }
}

function collectActiveSessionsForBody(runtime, bodyId) {
  const archivedSet = getDshArchivedSessionIds(runtime.hostServices);
  const bindings = {};
  const activeIds = [];
  let archivedSkipped = 0;

  for (const [sid, raw] of runtime.manager.sessionBindings.entries()) {
    if (!sid || sid === '__default__' || !raw) continue;
    if ((raw.mode || runtime.manager.config.defaultMode) !== 'body') continue;
    if (raw.bodyId !== bodyId) continue;
    if (archivedSet.has(sid)) {
      archivedSkipped += 1;
      continue;
    }
    activeIds.push(sid);
    bindings[sid] = {
      mode: 'body',
      locked: Boolean(raw.locked),
      updatedAt: Number(raw.updatedAt || Date.now()),
    };
  }
  return { activeIds, bindings, archivedSkipped };
}

async function readFullDshSessionSnapshot(hostServices, sessionId) {
  const { sessionQuery, sessionPersistence } = hostServices || {};
  if (sessionQuery && typeof sessionQuery.readSession === 'function') {
    const snap = await sessionQuery.readSession(sessionId);
    if (!snap) return null;
    const header = snap.session || snap.header || snap.meta || null;
    if (!header) return null;
    return { header, events: Array.isArray(snap.events) ? snap.events : [] };
  }
  if (sessionPersistence && typeof sessionPersistence.inspect === 'function') {
    const snap = await sessionPersistence.inspect(sessionId);
    if (!snap) return null;
    const header = snap.meta || snap.session || snap.header || null;
    if (!header) return null;
    return { header, events: Array.isArray(snap.events) ? snap.events : [] };
  }
  return null;
}

function filterImportHistoryForBody(stateDir, bodyId) {
  const file = path.join(stateDir, 'import-history.json');
  const saved = readJsonSafe(file, { records: [], tombstones: [], freshGenerations: {}, freshPending: [], freshPendingArchiveDirs: [] });
  return {
    records: (saved.records || []).filter((r) => r?.bodyId === bodyId),
    tombstones: (saved.tombstones || []).filter((t) => t?.bodyId === bodyId),
  };
}

function mergeImportHistoryIntoDisk(stateDir, incoming, targetBodyId) {
  if (!incoming || (!incoming.records?.length && !incoming.tombstones?.length)) return;
  const file = path.join(stateDir, 'import-history.json');
  const saved = readJsonSafe(file, { version: 3, records: [], tombstones: [], freshGenerations: {}, freshPending: [], freshPendingArchiveDirs: [] });
  const recMap = new Map((saved.records || []).map((r) => [r.id, r]));
  for (const r of incoming.records || []) {
    if (!r?.id) continue;
    recMap.set(r.id, { ...r, bodyId: targetBodyId });
  }
  const tombKey = (t) => [t.id || '', t.importRunId || '', t.archiveDir || ''].join('|');
  const tombMap = new Map((saved.tombstones || []).map((t) => [tombKey(t), t]));
  for (const t of incoming.tombstones || []) {
    const next = { ...t, bodyId: targetBodyId };
    tombMap.set(tombKey(next), next);
  }
  writeJsonAtomic(file, {
    ...saved,
    version: 3,
    records: [...recMap.values()].sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0)).slice(0, 120),
    tombstones: [...tombMap.values()],
  });
}

function copyDirRecursive(srcDir, destDir, { skipFn = null } = {}) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const f of walkDirFiles(srcDir, { skipFn })) {
    const dest = path.join(destDir, f.rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(f.full, dest);
  }
}

function removeSqliteSidecars(dbPath) {
  for (const ext of ['-wal', '-shm', '-journal']) {
    const p = `${dbPath}${ext}`;
    if (fs.existsSync(p)) fs.rmSync(p, { force: true });
  }
}

function fileSha256(filePath) {
  const hash = crypto.createHash('sha256');
  const fd = fs.openSync(filePath, 'r');
  try {
    const buf = Buffer.allocUnsafe(256 * 1024);
    let n;
    while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      hash.update(n === buf.length ? buf : buf.subarray(0, n));
    }
  } finally {
    fs.closeSync(fd);
  }
  return hash.digest('hex');
}

function sanitizeFilenameSegment(name = '') {
  const clean = String(name || '')
    .trim()
    .replace(/[\\/:*?"<>|\x00-\x1f]+/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return clean || 'agent';
}

function buildBackupFilename(bodyMetas) {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const label = bodyMetas.length === 1
    ? sanitizeFilenameSegment(bodyMetas[0].name)
    : `multi-${bodyMetas.length}`;
  return `palimpsest-${label}-${stamp}${BACKUP_EXT}`;
}

function suggestUniqueName(baseName, existingNames) {
  const first = `${baseName} (导入)`;
  if (!existingNames.has(first)) return first;
  let i = 2;
  while (existingNames.has(`${baseName} (导入 ${i})`)) i += 1;
  return `${baseName} (导入 ${i})`;
}

/**
 * 估算待导出智能体各个模块的实际磁盘体积与活跃/归档会话数
 */
export async function estimateExportSizes({ runtime, bodyIds = [] } = {}) {
  const ids = bodyIds.length > 0 ? bodyIds : runtime.manager.config.bodies.map((b) => b.id);
  const agents = [];
  const totals = {
    memoryFiles: 0,
    gitHistory: 0,
    indexAndFacts: 0,
    metadataState: 0,
    turns: 0,
    repairBackups: 0,
    importPublications: 0,
    activeSessionsCount: 0,
    archivedSessionsSkipped: 0,
  };

  for (const id of ids) {
    const meta = runtime.manager.config.bodies.find((b) => b.id === id);
    if (!meta) continue;
    const stateDir = runtime.manager.getBodyStateDir(meta.id);
    const memoryFiles = sumDirSize(meta.memoryDir, { skipFn: (rel) => shouldSkipMemoryRel(rel, { includeGit: false }) });
    const gitHistory = sumDirSize(path.join(meta.memoryDir, '.git'), { skipFn: (rel) => rel === 'index.lock' });
    const fileSizeWithWal = (p) =>
      (fs.existsSync(p) ? fs.statSync(p).size : 0) +
      (fs.existsSync(`${p}-wal`) ? fs.statSync(`${p}-wal`).size : 0);
    const sqlitePath = path.join(stateDir, 'memory-index.sqlite');
    const factsBak = path.join(stateDir, 'temporal-facts-backup.json');
    const indexAndFacts = fileSizeWithWal(sqlitePath)
      + (fs.existsSync(factsBak) ? fs.statSync(factsBak).size : 0);
    const metadataState = METADATA_STATE_FILES.reduce((acc, f) => {
      const p = path.join(stateDir, f);
      return acc + (fs.existsSync(p) ? fs.statSync(p).size : 0);
    }, 0);
    const turnsPath = path.join(stateDir, 'turns.sqlite');
    const turns = fileSizeWithWal(turnsPath);
    const repairBackups = sumDirSize(path.join(stateDir, 'repair-backups'));
    const importPublications = sumDirSize(path.join(stateDir, 'import-publications'));
    const { activeIds, archivedSkipped } = collectActiveSessionsForBody(runtime, meta.id);

    totals.memoryFiles += memoryFiles;
    totals.gitHistory += gitHistory;
    totals.indexAndFacts += indexAndFacts;
    totals.metadataState += metadataState;
    totals.turns += turns;
    totals.repairBackups += repairBackups;
    totals.importPublications += importPublications;
    totals.activeSessionsCount += activeIds.length;
    totals.archivedSessionsSkipped += archivedSkipped;

    agents.push({
      bodyId: meta.id,
      agentUid: meta.agentUid,
      name: meta.name,
      color: meta.color,
      sizes: { memoryFiles, gitHistory, indexAndFacts, metadataState, turns, repairBackups, importPublications },
      activeSessionsCount: activeIds.length,
      archivedSessionsSkipped: archivedSkipped,
    });
  }

  return { agents, totals };
}

/**
 * 导出选定智能体到目标文件夹，生成标准 .palimpsest.zip 备份包
 */
export async function exportAgentsBackup({ runtime, bodyIds = [], selection: rawSelection = {}, outputDir, filename = '' } = {}) {
  const cleanDir = String(outputDir || '').trim();
  if (!cleanDir) throw new Error('请选择导出文件夹');
  const expandedDir = cleanDir === '~' ? os.homedir() : cleanDir.startsWith('~/') ? path.join(os.homedir(), cleanDir.slice(2)) : path.resolve(cleanDir);
  if (fs.existsSync(expandedDir) && !fs.statSync(expandedDir).isDirectory()) {
    throw new Error(`导出路径不是文件夹：${expandedDir}`);
  }
  fs.mkdirSync(expandedDir, { recursive: true });

  const selection = normalizeSelection(rawSelection);
  if (!Object.values(selection).some(Boolean)) {
    throw new Error('请至少勾选一项要导出的内容');
  }

  const targetMetas = [];
  for (const id of new Set(bodyIds.length > 0 ? bodyIds : runtime.manager.config.bodies.map((b) => b.id))) {
    const meta = runtime.manager.config.bodies.find((b) => b.id === id);
    if (meta) targetMetas.push(meta);
  }
  if (targetMetas.length === 0) throw new Error('请至少勾选一个要导出的智能体');

  const safeName = filename ? `${sanitizeFilenameSegment(filename.replace(/(\.palimpsest)?\.zip$/i, ''))}${BACKUP_EXT}` : buildBackupFilename(targetMetas);
  const finalPath = path.join(expandedDir, safeName);
  const tmpOutPath = `${finalPath}.${process.pid}.${crypto.randomBytes(2).toString('hex')}.part`;
  const tmpWorkDir = fs.mkdtempSync(path.join(os.tmpdir(), 'palimpsest-export-'));

  const writer = new StreamingZipWriter(tmpOutPath);
  const fileEntries = [];
  const agentSummaries = [];

  try {
    for (const meta of targetMetas) {
      const inst = await runtime.manager.getBodyInstance(meta.id);
      const prefix = `agents/${meta.agentUid}`;
      const stateDir = inst.stateDir;
      const gitMeta = readGitMeta(inst.repo.memoryDir);

      const agentStats = {
        agentUid: meta.agentUid,
        sourceBodyId: meta.id,
        name: meta.name,
        tagline: meta.tagline || '',
        color: meta.color || '#2563eb',
        createdAt: meta.createdAt || new Date().toISOString(),
        isDefault: meta.id === runtime.manager.config.defaultBodyId,
        git: gitMeta,
        memoryFilesCount: 0,
        factsCount: 0,
        openLoopsCount: 0,
        activeSessionsCount: 0,
        archivedSessionsSkipped: 0,
        skippedMissingSessions: 0,
      };

      await inst.repo.withWriteLock(async () => {
        if (selection.memoryFiles) {
          const files = walkDirFiles(inst.repo.memoryDir, {
            skipFn: (rel) => shouldSkipMemoryRel(rel, { includeGit: selection.gitHistory }),
          });
          for (const f of files) {
            const entry = await writer.addFile(`${prefix}/memory/${f.rel}`, f.full);
            fileEntries.push(entry);
            if (!f.rel.startsWith('.git/')) agentStats.memoryFilesCount += 1;
          }
        }

        if (selection.indexAndFacts) {
          const snapPath = path.join(tmpWorkDir, `${meta.agentUid}-memory-index.sqlite`);
          if (snapshotSqlite(inst.index?.db, path.join(stateDir, 'memory-index.sqlite'), snapPath)) {
            fileEntries.push(await writer.addFile(`${prefix}/state/memory-index.sqlite`, snapPath, { compress: true }));
          }
          const factsBak = path.join(stateDir, 'temporal-facts-backup.json');
          if (fs.existsSync(factsBak)) {
            fileEntries.push(await writer.addFile(`${prefix}/state/temporal-facts-backup.json`, factsBak));
          }
          agentStats.factsCount = inst.facts?.getStats?.().total || 0;
          agentStats.openLoopsCount = inst.facts?.listOpenLoops?.({ status: 'all', limit: 100 })?.length || 0;
        }

        if (selection.turns) {
          const turnsPath = path.join(stateDir, 'turns.sqlite');
          if (fs.existsSync(turnsPath)) {
            const snapTurns = path.join(tmpWorkDir, `${meta.agentUid}-turns.sqlite`);
            if (snapshotSqlite(inst.history?.db, turnsPath, snapTurns)) {
              fileEntries.push(await writer.addFile(`${prefix}/state/turns.sqlite`, snapTurns, { compress: true }));
            }
          }
        }

        if (selection.metadataState) {
          for (const fname of METADATA_STATE_FILES) {
            const p = path.join(stateDir, fname);
            if (fs.existsSync(p)) {
              fileEntries.push(await writer.addFile(`${prefix}/state/${fname}`, p));
            }
          }
          const hist = filterImportHistoryForBody(runtime.manager.stateDir, meta.id);
          fileEntries.push(writer.addJson(`${prefix}/import-history.json`, hist));
        }

        if (selection.repairBackups) {
          const dir = path.join(stateDir, 'repair-backups');
          for (const f of walkDirFiles(dir)) {
            fileEntries.push(await writer.addFile(`${prefix}/state/repair-backups/${f.rel}`, f.full));
          }
        }

        if (selection.importPublications) {
          const dir = path.join(stateDir, 'import-publications');
          for (const f of walkDirFiles(dir)) {
            fileEntries.push(await writer.addFile(`${prefix}/state/import-publications/${f.rel}`, f.full));
          }
        }
      });

      if (selection.activeSessions) {
        const { activeIds, bindings, archivedSkipped } = collectActiveSessionsForBody(runtime, meta.id);
        agentStats.archivedSessionsSkipped = archivedSkipped;
        const savedBindings = {};
        for (const sid of activeIds) {
          try {
            const snap = await readFullDshSessionSnapshot(runtime.hostServices, sid);
            if (!snap) {
              agentStats.skippedMissingSessions += 1;
              continue;
            }
            const safeSid = sanitizeFilenameSegment(sid);
            const relFile = `sessions/${safeSid}.json`;
            fileEntries.push(writer.addJson(`${prefix}/${relFile}`, {
              originalSessionId: sid,
              header: snap.header,
              events: snap.events,
            }));
            savedBindings[sid] = {
              ...bindings[sid],
              file: relFile,
              eventCount: snap.events.length,
              updatedAt: bindings[sid].updatedAt,
            };
            agentStats.activeSessionsCount += 1;
          } catch {
            agentStats.skippedMissingSessions += 1;
          }
        }
        fileEntries.push(writer.addJson(`${prefix}/sessions/bindings.json`, {
          bindings: savedBindings,
          archivedSessionsSkipped: archivedSkipped,
        }));
      }

      fileEntries.push(writer.addJson(`${prefix}/meta.json`, agentStats));
      agentSummaries.push(agentStats);
    }

    const manifest = {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      createdAt: new Date().toISOString(),
      selection,
      excludesArchivedSessions: true,
      agents: agentSummaries,
      files: fileEntries,
    };
    writer.addJson('manifest.json', manifest);
    const { size } = writer.finalize();
    fs.renameSync(tmpOutPath, finalPath);

    return {
      outputPath: finalPath,
      filename: safeName,
      size,
      selection,
      agents: agentSummaries,
      filesCount: fileEntries.length,
    };
  } catch (err) {
    writer.abort();
    throw err;
  } finally {
    fs.rmSync(tmpWorkDir, { recursive: true, force: true });
  }
}

function readManifestFromZip(reader) {
  const buf = reader.readEntry('manifest.json');
  if (!buf) throw new Error('无效的备份包：缺少 manifest.json');
  let manifest;
  try {
    manifest = JSON.parse(buf.toString('utf8'));
  } catch {
    throw new Error('无效的备份包：manifest.json 无法解析');
  }
  if (manifest?.format !== BACKUP_FORMAT || manifest?.version !== BACKUP_VERSION || !Array.isArray(manifest.agents)) {
    throw new Error('不支持的备份包格式或版本');
  }
  return manifest;
}

/**
 * 预检备份包并检测每个智能体与本地的冲突类型
 */
export function inspectBackupArchive(zipPath, { runtime } = {}) {
  const abs = path.resolve(zipPath);
  if (!fs.existsSync(abs)) throw new Error(`未找到备份文件：${abs}`);
  const archiveSize = fs.statSync(abs).size;
  const reader = new ZipArchiveReader(abs);
  try {
    const manifest = readManifestFromZip(reader);
    const localBodies = runtime?.manager?.config?.bodies || [];
    const existingNames = new Set(localBodies.map((b) => b.name));

    const agents = manifest.agents.map((a) => {
      const sameUidBody = localBodies.find((b) => b.agentUid && b.agentUid === a.agentUid);
      const sameNameBody = !sameUidBody ? localBodies.find((b) => b.name === a.name) : null;

      let conflictType = 'none';
      let localMatch = null;
      let suggestedName = a.name;

      if (sameUidBody) {
        conflictType = 'same_uid';
        localMatch = {
          bodyId: sameUidBody.id,
          agentUid: sameUidBody.agentUid,
          name: sameUidBody.name,
          tagline: sameUidBody.tagline || '',
          color: sameUidBody.color || '',
          memoryDir: sameUidBody.memoryDir,
          nameChanged: sameUidBody.name !== a.name,
        };
      } else if (sameNameBody) {
        conflictType = 'same_name_diff_uid';
        localMatch = {
          bodyId: sameNameBody.id,
          agentUid: sameNameBody.agentUid,
          name: sameNameBody.name,
          tagline: sameNameBody.tagline || '',
          color: sameNameBody.color || '',
        };
        suggestedName = suggestUniqueName(a.name, existingNames);
      }

      return {
        ...a,
        conflictType,
        localMatch,
        suggestedName,
      };
    });

    const totalUncompressedSize = (manifest.files || []).reduce((acc, f) => acc + (Number(f.size) || 0), 0);
    return {
      format: manifest.format,
      version: manifest.version,
      createdAt: manifest.createdAt,
      selection: manifest.selection || DEFAULT_EXPORT_SELECTION,
      archiveSize,
      totalUncompressedSize,
      filesCount: (manifest.files || []).length,
      agents,
    };
  } finally {
    reader.close();
  }
}

function buildCompactLineDiff(oldText, newText, maxLines = 40) {
  const oldLines = String(oldText || '').split('\n');
  const newLines = String(newText || '').split('\n');
  const oldSet = new Map();
  for (const l of oldLines) oldSet.set(l, (oldSet.get(l) || 0) + 1);
  const newSet = new Map();
  for (const l of newLines) newSet.set(l, (newSet.get(l) || 0) + 1);

  const preview = [];
  let additions = 0;
  let deletions = 0;

  for (const l of oldLines) {
    const cnt = newSet.get(l) || 0;
    if (cnt > 0) newSet.set(l, cnt - 1);
    else {
      deletions += 1;
      if (preview.length < maxLines) preview.push({ type: 'del', text: l.slice(0, 180) });
    }
  }
  for (const l of newLines) {
    const cnt = oldSet.get(l) || 0;
    if (cnt > 0) oldSet.set(l, cnt - 1);
    else {
      additions += 1;
      if (preview.length < maxLines) preview.push({ type: 'add', text: l.slice(0, 180) });
    }
  }
  return { additions, deletions, preview };
}

function compareSqliteFactsAndLoops(localDbPath, backupDbPath) {
  const empty = { available: false, facts: { added: 0, modified: 0, localOnly: 0, identical: 0, samples: [] }, openLoops: { added: 0, modified: 0, localOnly: 0, identical: 0 } };
  if (!fs.existsSync(backupDbPath)) return empty;
  let bDb = null;
  let lDb = null;
  try {
    bDb = new DatabaseSync(backupDbPath, { readOnly: true });
    const hasLocal = fs.existsSync(localDbPath);
    if (hasLocal) lDb = new DatabaseSync(localDbPath, { readOnly: true });

    const bFacts = bDb.prepare('SELECT id, subject, predicate, object, status, valid_from, recorded_at FROM memory_facts').all();
    const lFacts = lDb ? lDb.prepare('SELECT id, subject, predicate, object, status, valid_from, recorded_at FROM memory_facts').all() : [];
    const lFactMap = new Map(lFacts.map((f) => [f.id, f]));
    const bFactIds = new Set(bFacts.map((f) => f.id));

    let fAdded = 0, fModified = 0, fIdentical = 0;
    const samples = [];
    for (const f of bFacts) {
      const lf = lFactMap.get(f.id);
      if (!lf) {
        fAdded += 1;
        if (samples.length < 30) samples.push({ kind: 'added', id: f.id, label: `${f.subject} · ${f.predicate}`, backup: f.object, local: '' });
      } else if (lf.object !== f.object || lf.status !== f.status || lf.valid_from !== f.valid_from) {
        fModified += 1;
        if (samples.length < 30) samples.push({ kind: 'modified', id: f.id, label: `${f.subject} · ${f.predicate}`, backup: `${f.object} (${f.status})`, local: `${lf.object} (${lf.status})` });
      } else {
        fIdentical += 1;
      }
    }
    const fLocalOnly = lFacts.filter((f) => !bFactIds.has(f.id)).length;

    const bLoops = bDb.prepare('SELECT id, topic, context, status, updated_at FROM memory_open_loops').all();
    const lLoops = lDb ? lDb.prepare('SELECT id, topic, context, status, updated_at FROM memory_open_loops').all() : [];
    const lLoopMap = new Map(lLoops.map((x) => [x.id, x]));
    const bLoopIds = new Set(bLoops.map((x) => x.id));
    let lAdded = 0, lModified = 0, lIdentical = 0;
    for (const x of bLoops) {
      const lx = lLoopMap.get(x.id);
      if (!lx) lAdded += 1;
      else if (lx.context !== x.context || lx.status !== x.status) lModified += 1;
      else lIdentical += 1;
    }
    const lLocalOnly = lLoops.filter((x) => !bLoopIds.has(x.id)).length;

    return {
      available: true,
      facts: { added: fAdded, modified: fModified, localOnly: fLocalOnly, identical: fIdentical, samples },
      openLoops: { added: lAdded, modified: lModified, localOnly: lLocalOnly, identical: lIdentical },
    };
  } catch {
    return empty;
  } finally {
    bDb?.close();
    lDb?.close();
  }
}

/**
 * 针对同编号（agentUid）智能体执行精细差异分析，供冲突决策弹窗展示
 */
export async function analyzeAgentConflict({ runtime, zipPath, agentUid, localBodyId = '' } = {}) {
  const localBody = localBodyId
    ? runtime.manager.config.bodies.find((b) => b.id === localBodyId)
    : runtime.manager.config.bodies.find((b) => b.agentUid === agentUid);
  if (!localBody) throw new Error('未找到本地匹配的智能体');

  const reader = new ZipArchiveReader(path.resolve(zipPath));
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'palimpsest-diff-'));
  try {
    const manifest = readManifestFromZip(reader);
    const agentMeta = manifest.agents.find((a) => a.agentUid === agentUid);
    if (!agentMeta) throw new Error('备份包中未找到指定编号的智能体');
    const prefix = `agents/${agentUid}`;
    const stateDir = runtime.manager.getBodyStateDir(localBody.id);

    // 1. 基础信息对比
    const metaDiff = [];
    for (const [field, label] of [['name', '名称'], ['tagline', '简介'], ['color', '主题色']]) {
      const lv = String(localBody[field] || '');
      const bv = String(agentMeta[field] || '');
      if (lv !== bv) metaDiff.push({ field, label, local: lv, backup: bv });
    }

    // 2. 记忆文件对比（通过 SHA-256 免解压快速比对，仅对 modified Markdown 生成紧凑行差异预览）
    const hasMemoryInBackup = Boolean(manifest.selection?.memoryFiles);
    const memoryFilesDiff = { added: [], modified: [], localOnly: [], identicalCount: 0, included: hasMemoryInBackup };
    if (hasMemoryInBackup) {
      const memPrefix = `${prefix}/memory/`;
      const backupEntries = new Map();
      for (const f of manifest.files || []) {
        if (!f.path.startsWith(memPrefix)) continue;
        const rel = f.path.slice(memPrefix.length);
        if (rel === '.git' || rel.startsWith('.git/')) continue;
        backupEntries.set(rel, f);
      }

      const localFiles = walkDirFiles(localBody.memoryDir, {
        skipFn: (rel) => shouldSkipMemoryRel(rel, { includeGit: false }),
      });
      const localMap = new Map(localFiles.map((f) => [f.rel, f]));

      let previewBudget = 60;
      for (const [rel, bEntry] of backupEntries.entries()) {
        const lf = localMap.get(rel);
        if (!lf) {
          memoryFilesDiff.added.push({
            path: rel,
            backupSize: bEntry.size,
            backupMtime: bEntry.mtime || '',
          });
          continue;
        }
        const localSha = fileSha256(lf.full);
        if (localSha === bEntry.sha256) {
          memoryFilesDiff.identicalCount += 1;
          continue;
        }
        let diffPreview = null;
        if (previewBudget > 0 && /\.md$/i.test(rel) && bEntry.size <= 200 * 1024 && lf.size <= 200 * 1024) {
          previewBudget -= 1;
          try {
            const bBuf = reader.readEntry(bEntry.path);
            if (bBuf) {
              diffPreview = buildCompactLineDiff(fs.readFileSync(lf.full, 'utf8'), bBuf.toString('utf8'));
            }
          } catch { /* ignore */ }
        }
        const backupNewer = bEntry.mtime && Date.parse(bEntry.mtime) > lf.mtime.getTime();
        memoryFilesDiff.modified.push({
          path: rel,
          localSize: lf.size,
          backupSize: bEntry.size,
          localMtime: lf.mtime.toISOString(),
          backupMtime: bEntry.mtime || '',
          backupNewer: Boolean(backupNewer),
          diffPreview,
        });
      }

      for (const [rel, lf] of localMap.entries()) {
        if (!backupEntries.has(rel)) {
          memoryFilesDiff.localOnly.push({
            path: rel,
            localSize: lf.size,
            localMtime: lf.mtime.toISOString(),
          });
        }
      }
      memoryFilesDiff.added.sort((a, b) => a.path.localeCompare(b.path));
      memoryFilesDiff.modified.sort((a, b) => a.path.localeCompare(b.path));
      memoryFilesDiff.localOnly.sort((a, b) => a.path.localeCompare(b.path));
    }

    // 3. Git 演化对比
    const localGit = readGitMeta(localBody.memoryDir);
    const gitDiff = {
      included: Boolean(manifest.selection?.gitHistory),
      localHead: localGit.head,
      localCommitCount: localGit.commitCount,
      backupHead: agentMeta.git?.head || '',
      backupCommitCount: agentMeta.git?.commitCount || 0,
      changed: Boolean(manifest.selection?.gitHistory && localGit.head !== (agentMeta.git?.head || '')),
    };

    // 4. 双时态事实与挂念对比
    let sqliteDiff = { available: false, facts: { added: 0, modified: 0, localOnly: 0, identical: 0, samples: [] }, openLoops: { added: 0, modified: 0, localOnly: 0, identical: 0 } };
    if (manifest.selection?.indexAndFacts) {
      const sqliteEntryName = `${prefix}/state/memory-index.sqlite`;
      if (reader.has(sqliteEntryName)) {
        const tmpDb = path.join(tmpDir, 'backup-index.sqlite');
        const buf = reader.readEntry(sqliteEntryName, { maxBytes: 1024 * 1024 * 1024 });
        if (buf) {
          fs.writeFileSync(tmpDb, buf);
          sqliteDiff = compareSqliteFactsAndLoops(path.join(stateDir, 'memory-index.sqlite'), tmpDb);
        }
      }
    }

    // 5. 状态记录条数对比
    const stateDiff = [];
    if (manifest.selection?.metadataState) {
      const pairs = [
        ['feedback-queue.json', '风格反馈'],
        ['audit-reports.json', '人设诊断报告'],
        ['dream-runs.json', '梦境整理记录'],
        ['imported-sessions.json', '已提取会话记录'],
      ];
      for (const [fname, label] of pairs) {
        const bBuf = reader.readEntry(`${prefix}/state/${fname}`);
        if (!bBuf) continue;
        const bArr = JSON.parse(bBuf.toString('utf8'));
        const lArr = readJsonSafe(path.join(stateDir, fname), []);
        if (Array.isArray(bArr) && Array.isArray(lArr)) {
          const lIds = new Set(lArr.map((x) => (typeof x === 'string' ? x : x?.id)).filter(Boolean));
          const addedCount = bArr.filter((x) => !lIds.has(typeof x === 'string' ? x : x?.id)).length;
          stateDiff.push({ file: fname, label, localCount: lArr.length, backupCount: bArr.length, addedCount });
        }
      }
    }

    // 6. 活跃会话对比
    const sessionsDiff = { included: Boolean(manifest.selection?.activeSessions), added: [], modified: [], identicalCount: 0 };
    if (manifest.selection?.activeSessions) {
      const bBuf = reader.readEntry(`${prefix}/sessions/bindings.json`);
      if (bBuf) {
        const parsed = JSON.parse(bBuf.toString('utf8'));
        const bBindings = parsed?.bindings || {};
        for (const [sid, info] of Object.entries(bBindings)) {
          const localBinding = runtime.manager.sessionBindings.get(sid);
          if (!localBinding) {
            sessionsDiff.added.push({ sessionId: sid, eventCount: info.eventCount || 0, updatedAt: info.updatedAt || 0 });
            continue;
          }
          let localSnap = null;
          try { localSnap = await readFullDshSessionSnapshot(runtime.hostServices, sid); } catch { /* ignore */ }
          if (!localSnap) {
            sessionsDiff.added.push({ sessionId: sid, eventCount: info.eventCount || 0, updatedAt: info.updatedAt || 0 });
            continue;
          }
          const localEvents = localSnap.events?.length || 0;
          const backupEvents = info.eventCount || 0;
          if (localEvents !== backupEvents) {
            sessionsDiff.modified.push({
              sessionId: sid,
              localEvents,
              backupEvents,
              localUpdatedAt: localBinding.updatedAt || 0,
              backupUpdatedAt: info.updatedAt || 0,
            });
          } else {
            sessionsDiff.identicalCount += 1;
          }
        }
      }
    }

    return {
      agentUid,
      localBodyId: localBody.id,
      name: localBody.name,
      backupName: agentMeta.name,
      selection: manifest.selection || DEFAULT_EXPORT_SELECTION,
      metaDiff,
      memoryFilesDiff,
      gitDiff,
      sqliteDiff,
      stateDiff,
      sessionsDiff,
    };
  } finally {
    reader.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function extractEntryVerified(reader, entry, destPath) {
  const buf = reader.readEntry(entry.path, { maxBytes: 2 * 1024 * 1024 * 1024 });
  if (!buf) throw new Error(`备份包条目缺失: ${entry.path}`);
  if (entry.sha256) {
    const actual = crypto.createHash('sha256').update(buf).digest('hex');
    if (actual !== entry.sha256) {
      throw new Error(`备份包完整性校验失败: ${entry.path}`);
    }
  }
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, buf);
}

function resolveTargetSessionCwd(hostServices, preferredCwd, workspaceId, workspaceCwd) {
  const wsReg = hostServices?.workspaceRegistry;
  if (workspaceCwd && String(workspaceCwd).trim()) {
    const raw = String(workspaceCwd).trim();
    const abs = raw.startsWith('~') ? path.join(os.homedir(), raw.slice(1)) : path.resolve(raw);
    fs.mkdirSync(abs, { recursive: true });
    return { cwd: fs.realpathSync(abs), workspaceId: String(workspaceId || '') };
  }
  if (workspaceId && typeof wsReg?.get === 'function') {
    const ws = wsReg.get(String(workspaceId));
    const dir = resolveWorkspaceDirectories(wsReg, ws).mainDir;
    if (dir) {
      fs.mkdirSync(dir, { recursive: true });
      return { cwd: fs.realpathSync(dir), workspaceId: String(workspaceId) };
    }
  }
  if (preferredCwd && fs.existsSync(preferredCwd) && fs.statSync(preferredCwd).isDirectory()) {
    return { cwd: fs.realpathSync(preferredCwd), workspaceId: '' };
  }
  if (wsReg && typeof wsReg.list === 'function') {
    for (const w of wsReg.list() || []) {
      const dir = resolveWorkspaceDirectories(wsReg, w).mainDir;
      if (dir && fs.existsSync(dir)) return { cwd: fs.realpathSync(dir), workspaceId: String(w.id || '') };
    }
  }
  const fallback = path.join(os.homedir(), 'Palimpsest-Imports');
  fs.mkdirSync(fallback, { recursive: true });
  return { cwd: fs.realpathSync(fallback), workspaceId: '' };
}

async function restoreActiveSessions({ runtime, stagingSessionsDir, targetBodyId, mode = 'merge', sessionPolicy = 'skip', workspaceId = '', workspaceCwd = '' }) {
  const bindingsFile = path.join(stagingSessionsDir, 'bindings.json');
  if (!fs.existsSync(bindingsFile)) return { restored: 0, skipped: 0, remapped: 0, errors: 0 };
  const parsed = readJsonSafe(bindingsFile, { bindings: {} });
  const bindings = parsed?.bindings || {};
  const persistence = runtime.hostServices?.sessionPersistence;
  const wsReg = runtime.hostServices?.workspaceRegistry;

  let restored = 0, skipped = 0, remapped = 0, errors = 0;

  for (const [origSid, info] of Object.entries(bindings)) {
    const file = info?.file ? path.join(stagingSessionsDir, path.basename(info.file)) : '';
    if (!file || !fs.existsSync(file)) continue;
    const snap = readJsonSafe(file, null);
    if (!snap?.header || !Array.isArray(snap.events)) continue;

    let targetSid = origSid;
    let exists = false;
    try {
      const found = await readFullDshSessionSnapshot(runtime.hostServices, origSid);
      exists = Boolean(found);
    } catch {
      exists = false;
    }

    if (exists) {
      if (mode === 'merge' && sessionPolicy === 'skip') {
        skipped += 1;
        continue;
      }
      if (mode === 'new') {
        targetSid = `session-${crypto.randomUUID()}`;
        remapped += 1;
      } else if (typeof persistence?.delete === 'function') {
        try { await persistence.delete(origSid); } catch {
          targetSid = `session-${crypto.randomUUID()}`;
          remapped += 1;
        }
      } else if (typeof persistence?.remove === 'function') {
        try { await persistence.remove(origSid); } catch {
          targetSid = `session-${crypto.randomUUID()}`;
          remapped += 1;
        }
      } else {
        targetSid = `session-${crypto.randomUUID()}`;
        remapped += 1;
      }
    }

    if (persistence && typeof persistence.create === 'function') {
      try {
        const resolved = resolveTargetSessionCwd(runtime.hostServices, snap.header.cwd, workspaceId, workspaceCwd);
        const handle = await persistence.create({ ...snap.header, id: targetSid, cwd: resolved.cwd });
        try {
          if (snap.events.length > 0) await handle.append(snap.events);
          await handle.flush();
        } finally {
          await handle.close();
        }
        if (wsReg) {
          let targetWs = resolved.workspaceId && typeof wsReg.get === 'function' ? wsReg.get(resolved.workspaceId) : null;
          if (!targetWs && typeof wsReg.resolveByPath === 'function') {
            targetWs = await wsReg.resolveByPath(resolved.cwd);
          }
          if (!targetWs && typeof wsReg.list === 'function') {
            const realTarget = fs.existsSync(resolved.cwd) ? fs.realpathSync(resolved.cwd) : path.resolve(resolved.cwd);
            targetWs = (wsReg.list() || []).find((w) => {
              const dir = resolveWorkspaceDirectories(wsReg, w).mainDir;
              if (!dir) return false;
              const wPath = fs.existsSync(dir) ? fs.realpathSync(dir) : path.resolve(dir);
              return wPath === realTarget;
            }) || null;
          }
          if (!targetWs && typeof wsReg.create === 'function') {
            targetWs = await wsReg.create(resolved.cwd);
          }
          if (targetWs && typeof targetWs.attachSession === 'function') {
            const owner = typeof wsReg.resolveBySession === 'function' ? wsReg.resolveBySession(targetSid) : null;
            if (!owner || owner.id === targetWs.id) await targetWs.attachSession(targetSid);
          }
        }
        runtime.manager.sessionBindings.set(targetSid, {
          mode: 'body',
          bodyId: targetBodyId,
          locked: Boolean(info.locked),
          updatedAt: Number(info.updatedAt || Date.now()),
        });
        restored += 1;
      } catch {
        errors += 1;
      }
    } else {
      // 无宿主会话持久化服务时（如纯预览模式）仅保留绑定元数据记录
      skipped += 1;
    }
  }
  runtime.manager._saveSessions();
  return { restored, skipped, remapped, errors };
}

function mergeJsonArrayById(localFile, backupFile) {
  if (!fs.existsSync(backupFile)) return 0;
  const bArr = readJsonSafe(backupFile, []);
  if (!Array.isArray(bArr)) return 0;
  const lArr = readJsonSafe(localFile, []);
  const map = new Map();
  for (const item of Array.isArray(lArr) ? lArr : []) {
    const k = typeof item === 'string' ? item : item?.id;
    if (k) map.set(k, item);
  }
  let added = 0;
  for (const item of bArr) {
    const k = typeof item === 'string' ? item : item?.id;
    if (!k || map.has(k)) continue;
    map.set(k, item);
    added += 1;
  }
  if (added > 0 || !fs.existsSync(localFile)) {
    writeJsonAtomic(localFile, [...map.values()]);
  }
  return added;
}

function mergeSqliteFactsAndLoops(localDbPath, backupDbPath, strategy = 'prefer_backup') {
  if (!fs.existsSync(backupDbPath) || !fs.existsSync(localDbPath)) return { factsMerged: 0, loopsMerged: 0 };
  const lDb = new DatabaseSync(localDbPath);
  const bDb = new DatabaseSync(backupDbPath, { readOnly: true });
  let factsMerged = 0;
  let loopsMerged = 0;
  try {
    const verb = strategy === 'add_only' ? 'INSERT OR IGNORE' : 'INSERT OR REPLACE';
    lDb.exec('BEGIN IMMEDIATE');
    try {
      const bFacts = bDb.prepare('SELECT * FROM memory_facts').all();
      const stmtFact = lDb.prepare(
        `${verb} INTO memory_facts (id, subject, predicate, object, valid_from, valid_to, recorded_at, superseded_by, source_path, source_quote, confidence, status, cardinality, subject_entity_id, object_entity_id, asserted_valid_to)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      for (const f of bFacts) {
        const res = stmtFact.run(
          f.id, f.subject, f.predicate, f.object, f.valid_from, f.valid_to, f.recorded_at, f.superseded_by,
          f.source_path, f.source_quote, f.confidence, f.status, f.cardinality || 'one',
          f.subject_entity_id || null, f.object_entity_id || null, f.asserted_valid_to || null
        );
        if (res.changes > 0) factsMerged += 1;
      }
      const bEv = bDb.prepare('SELECT * FROM memory_fact_evidence').all();
      const stmtEv = lDb.prepare('INSERT OR IGNORE INTO memory_fact_evidence VALUES (?, ?, ?, ?, ?, ?)');
      for (const e of bEv) stmtEv.run(e.id, e.fact_id, e.source_path, e.source_quote, e.source_id, e.recorded_at);

      const bRed = bDb.prepare('SELECT * FROM memory_fact_redirects').all();
      const stmtRed = lDb.prepare('INSERT OR IGNORE INTO memory_fact_redirects VALUES (?, ?)');
      for (const r of bRed) stmtRed.run(r.id, r.target_id);

      const bLoops = bDb.prepare('SELECT * FROM memory_open_loops').all();
      const stmtLoop = lDb.prepare(
        `${verb} INTO memory_open_loops (id, topic, context, tone, check_after, status, source_anchor, created_at, updated_at, closed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      for (const l of bLoops) {
        const res = stmtLoop.run(l.id, l.topic, l.context, l.tone, l.check_after, l.status, l.source_anchor, l.created_at, l.updated_at, l.closed_at);
        if (res.changes > 0) loopsMerged += 1;
      }
      lDb.exec('COMMIT');
    } catch (err) {
      lDb.exec('ROLLBACK');
      throw err;
    }
  } finally {
    bDb.close();
    lDb.close();
  }
  return { factsMerged, loopsMerged };
}

function backupLocalAgentSnapshot(runtime, localBody) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupRoot = path.join(runtime.manager.stateDir, 'restore-backups', `${stamp}-${localBody.id}`);
  fs.mkdirSync(backupRoot, { recursive: true });
  if (fs.existsSync(localBody.memoryDir)) {
    copyDirRecursive(localBody.memoryDir, path.join(backupRoot, 'memory'), {
      skipFn: (rel) => shouldSkipMemoryRel(rel, { includeGit: true }),
    });
  }
  const stateDir = runtime.manager.getBodyStateDir(localBody.id);
  if (fs.existsSync(stateDir)) {
    copyDirRecursive(stateDir, path.join(backupRoot, 'state'), {
      skipFn: (rel) =>
        rel === 'worktrees' || rel.startsWith('worktrees/') ||
        rel === 'bodies' || rel.startsWith('bodies/') ||
        rel === 'bodies-state' || rel.startsWith('bodies-state/') ||
        rel === 'restore-backups' || rel.startsWith('restore-backups/') ||
        rel === 'memory' || rel.startsWith('memory/') ||
        rel.startsWith('.backup-staging-'),
    });
  }
  return backupRoot;
}

/**
 * 执行备份导入（支持新建保留原 agentUid、同名改名保留原 agentUid、同编号差异合并、同编号完全覆盖）
 */
export async function importAgentsBackup({
  runtime,
  zipPath,
  decisions = {},
  workspaceId = '',
  workspaceCwd = '',
} = {}) {
  const abs = path.resolve(zipPath);
  if (!fs.existsSync(abs)) throw new Error(`未找到备份文件：${abs}`);
  const reader = new ZipArchiveReader(abs);
  const stagingRoot = fs.mkdtempSync(path.join(runtime.manager.stateDir, '.backup-staging-'));
  const results = [];

  try {
    const manifest = readManifestFromZip(reader);
    const selection = manifest.selection || DEFAULT_EXPORT_SELECTION;

    for (const agentMeta of manifest.agents) {
      const uid = agentMeta.agentUid;
      const decision = decisions[uid] || {};
      if (decision.action === 'skip') {
        results.push({ agentUid: uid, name: agentMeta.name, action: 'skipped' });
        continue;
      }

      // 校验并解压该智能体的全部条目到临时目录
      const prefix = `agents/${uid}/`;
      const agentStaging = path.join(stagingRoot, uid);
      for (const entry of manifest.files || []) {
        if (!entry.path.startsWith(prefix)) continue;
        const rel = entry.path.slice(prefix.length);
        const dest = resolveSafeDest(agentStaging, rel);
        extractEntryVerified(reader, entry, dest);
      }

      const localSameUid = runtime.manager.config.bodies.find((b) => b.agentUid === uid);
      const stagedMemoryDir = path.join(agentStaging, 'memory');
      const stagedStateDir = path.join(agentStaging, 'state');
      const stagedSessionsDir = path.join(agentStaging, 'sessions');
      const stagedHist = readJsonSafe(path.join(agentStaging, 'import-history.json'), null);

      if (!localSameUid) {
        // 场景 A：无冲突 或 同名不同编号（严格保留备份包 agentUid！）
        const finalName = String(decision.renameTo || '').trim() || agentMeta.name;
        const created = await runtime.manager.createBody({
          name: finalName,
          tagline: agentMeta.tagline || '',
          color: agentMeta.color || '',
          agentUid: uid,
          preferredId: agentMeta.sourceBodyId || finalName,
          createdAt: agentMeta.createdAt || '',
        });
        const newBodyId = created.bodyId;
        const newMeta = runtime.manager.config.bodies.find((b) => b.id === newBodyId);
        const newStateDir = runtime.manager.getBodyStateDir(newBodyId);
        runtime.manager.closeBodyInstance(newBodyId);

        if (selection.memoryFiles && fs.existsSync(stagedMemoryDir)) {
          fs.rmSync(newMeta.memoryDir, { recursive: true, force: true });
          copyDirRecursive(stagedMemoryDir, newMeta.memoryDir);
        }

        if (fs.existsSync(stagedStateDir)) {
          fs.mkdirSync(newStateDir, { recursive: true });
          const stagedSqlite = path.join(stagedStateDir, 'memory-index.sqlite');
          const destSqlite = path.join(newStateDir, 'memory-index.sqlite');
          if (fs.existsSync(stagedSqlite)) {
            removeSqliteSidecars(destSqlite);
            fs.copyFileSync(stagedSqlite, destSqlite);
          }
          for (const fname of [...METADATA_STATE_FILES, 'temporal-facts-backup.json']) {
            const src = path.join(stagedStateDir, fname);
            if (fs.existsSync(src)) fs.copyFileSync(src, path.join(newStateDir, fname));
          }
          const stagedTurns = path.join(stagedStateDir, 'turns.sqlite');
          if (fs.existsSync(stagedTurns)) {
            removeSqliteSidecars(path.join(newStateDir, 'turns.sqlite'));
            fs.copyFileSync(stagedTurns, path.join(newStateDir, 'turns.sqlite'));
          }
          for (const sub of ['repair-backups', 'import-publications']) {
            const srcSub = path.join(stagedStateDir, sub);
            if (fs.existsSync(srcSub)) copyDirRecursive(srcSub, path.join(newStateDir, sub));
          }
        }

        if (stagedHist) mergeImportHistoryIntoDisk(runtime.manager.stateDir, stagedHist, newBodyId);
        const sessionRes = selection.activeSessions
          ? await restoreActiveSessions({ runtime, stagingSessionsDir: stagedSessionsDir, targetBodyId: newBodyId, mode: 'new', workspaceId, workspaceCwd })
          : { restored: 0, skipped: 0, remapped: 0, errors: 0 };

        const reloaded = await runtime.manager.reloadBodyInstance(newBodyId);
        results.push({
          agentUid: uid,
          bodyId: newBodyId,
          name: finalName,
          action: decision.renameTo ? 'imported_renamed' : 'imported',
          filesCount: reloaded.repo.listFiles({ includeAssets: false }).length,
          factsCount: reloaded.facts.getStats().total,
          sessions: sessionRes,
        });
        continue;
      }

      // 场景 B：同编号（same_uid）
      const action = decision.action === 'overwrite' ? 'overwrite' : 'merge';
      const localBodyId = localSameUid.id;
      const localStateDir = runtime.manager.getBodyStateDir(localBodyId);
      const backupSnapshotPath = backupLocalAgentSnapshot(runtime, localSameUid);

      if (action === 'overwrite') {
        runtime.manager.closeBodyInstance(localBodyId);

        if (selection.memoryFiles && fs.existsSync(stagedMemoryDir)) {
          if (selection.gitHistory && fs.existsSync(path.join(stagedMemoryDir, '.git'))) {
            fs.rmSync(localSameUid.memoryDir, { recursive: true, force: true });
            copyDirRecursive(stagedMemoryDir, localSameUid.memoryDir);
          } else {
            // 未包含 .git 时保留本地 Git 仓库，替换工作区文件并自动提交
            const oldEntries = walkDirFiles(localSameUid.memoryDir, {
              skipFn: (rel) => shouldSkipMemoryRel(rel, { includeGit: false }),
            });
            for (const f of oldEntries) fs.rmSync(f.full, { force: true });
            copyDirRecursive(stagedMemoryDir, localSameUid.memoryDir, {
              skipFn: (rel) => shouldSkipMemoryRel(rel, { includeGit: false }),
            });
          }
        }

        if (selection.indexAndFacts && fs.existsSync(stagedStateDir)) {
          fs.mkdirSync(localStateDir, { recursive: true });
          const stagedSqlite = path.join(stagedStateDir, 'memory-index.sqlite');
          const destSqlite = path.join(localStateDir, 'memory-index.sqlite');
          if (fs.existsSync(stagedSqlite)) {
            removeSqliteSidecars(destSqlite);
            fs.copyFileSync(stagedSqlite, destSqlite);
          }
          const srcFactsBak = path.join(stagedStateDir, 'temporal-facts-backup.json');
          if (fs.existsSync(srcFactsBak)) fs.copyFileSync(srcFactsBak, path.join(localStateDir, 'temporal-facts-backup.json'));
        }
        if (selection.metadataState && fs.existsSync(stagedStateDir)) {
          fs.mkdirSync(localStateDir, { recursive: true });
          for (const fname of METADATA_STATE_FILES) {
            const src = path.join(stagedStateDir, fname);
            if (fs.existsSync(src)) fs.copyFileSync(src, path.join(localStateDir, fname));
          }
          if (stagedHist) mergeImportHistoryIntoDisk(runtime.manager.stateDir, stagedHist, localBodyId);
        }
        if (selection.turns && fs.existsSync(path.join(stagedStateDir, 'turns.sqlite'))) {
          removeSqliteSidecars(path.join(localStateDir, 'turns.sqlite'));
          fs.copyFileSync(path.join(stagedStateDir, 'turns.sqlite'), path.join(localStateDir, 'turns.sqlite'));
        }
        if (selection.repairBackups && fs.existsSync(path.join(stagedStateDir, 'repair-backups'))) {
          fs.rmSync(path.join(localStateDir, 'repair-backups'), { recursive: true, force: true });
          copyDirRecursive(path.join(stagedStateDir, 'repair-backups'), path.join(localStateDir, 'repair-backups'));
        }
        if (selection.importPublications && fs.existsSync(path.join(stagedStateDir, 'import-publications'))) {
          fs.rmSync(path.join(localStateDir, 'import-publications'), { recursive: true, force: true });
          copyDirRecursive(path.join(stagedStateDir, 'import-publications'), path.join(localStateDir, 'import-publications'));
        }

        localSameUid.name = agentMeta.name;
        localSameUid.tagline = agentMeta.tagline || '';
        if (agentMeta.color) localSameUid.color = agentMeta.color;
        runtime.manager._saveRegistry();

        const sessionRes = selection.activeSessions
          ? await restoreActiveSessions({ runtime, stagingSessionsDir: stagedSessionsDir, targetBodyId: localBodyId, mode: 'overwrite', sessionPolicy: 'overwrite', workspaceId, workspaceCwd })
          : { restored: 0, skipped: 0, remapped: 0, errors: 0 };

        const reloaded = await runtime.manager.reloadBodyInstance(localBodyId);
        if (selection.memoryFiles && !selection.gitHistory && reloaded.repo.isGitRepo()) {
          reloaded.repo.commitAll(`backup: 覆盖恢复自备份 ${manifest.createdAt.slice(0, 19)}`);
        }
        results.push({
          agentUid: uid,
          bodyId: localBodyId,
          name: localSameUid.name,
          action: 'overwritten',
          rollbackBackupDir: backupSnapshotPath,
          filesCount: reloaded.repo.listFiles({ includeAssets: false }).length,
          factsCount: reloaded.facts.getStats().total,
          sessions: sessionRes,
        });
        continue;
      }

      // action === 'merge'：按差异勾选合并
      const inst = await runtime.manager.getBodyInstance(localBodyId);
      if (decision.mergeMeta === true) {
        localSameUid.name = agentMeta.name;
        localSameUid.tagline = agentMeta.tagline || '';
        if (agentMeta.color) localSameUid.color = agentMeta.color;
        runtime.manager._saveRegistry();
      }

      let filesReplaced = 0;
      let filesDeleted = 0;
      if (selection.memoryFiles && fs.existsSync(stagedMemoryDir)) {
        const replacePaths = Array.isArray(decision.replaceMemoryPaths) ? decision.replaceMemoryPaths : null;
        const deleteLocalPaths = Array.isArray(decision.deleteLocalOnlyPaths) ? decision.deleteLocalOnlyPaths : [];

        await inst.repo.withWriteLock(async () => {
          const allBackupMem = walkDirFiles(stagedMemoryDir, {
            skipFn: (rel) => shouldSkipMemoryRel(rel, { includeGit: false }),
          });
          const targets = replacePaths === null
            ? allBackupMem
            : allBackupMem.filter((f) => replacePaths.includes(f.rel));

          for (const f of targets) {
            const dest = resolveSafeDest(localSameUid.memoryDir, f.rel);
            fs.mkdirSync(path.dirname(dest), { recursive: true });
            fs.copyFileSync(f.full, dest);
            filesReplaced += 1;
          }
          for (const rel of deleteLocalPaths) {
            try {
              const dest = resolveSafeDest(localSameUid.memoryDir, rel);
              if (fs.existsSync(dest)) {
                fs.rmSync(dest, { force: true });
                filesDeleted += 1;
              }
            } catch { /* ignore invalid path */ }
          }
          if ((filesReplaced > 0 || filesDeleted > 0) && inst.repo.isGitRepo()) {
            inst.repo.commitAll(`backup: 合并导入备份 ${manifest.createdAt.slice(0, 19)}（更新 ${filesReplaced} / 删除 ${filesDeleted}）`);
          }
        });
      }

      runtime.manager.closeBodyInstance(localBodyId);

      let factsMerged = 0;
      let loopsMerged = 0;
      if (decision.mergeFacts !== false && selection.indexAndFacts && fs.existsSync(path.join(stagedStateDir, 'memory-index.sqlite'))) {
        const localSqlite = path.join(localStateDir, 'memory-index.sqlite');
        const backupSqlite = path.join(stagedStateDir, 'memory-index.sqlite');
        if (fs.existsSync(localSqlite)) {
          const m = mergeSqliteFactsAndLoops(localSqlite, backupSqlite, decision.factsStrategy || 'prefer_backup');
          factsMerged = m.factsMerged;
          loopsMerged = m.loopsMerged;
        } else {
          fs.mkdirSync(localStateDir, { recursive: true });
          fs.copyFileSync(backupSqlite, localSqlite);
        }
      }

      if (decision.mergeState !== false && selection.metadataState && fs.existsSync(stagedStateDir)) {
        for (const fname of METADATA_STATE_FILES) {
          mergeJsonArrayById(path.join(localStateDir, fname), path.join(stagedStateDir, fname));
        }
        if (stagedHist) mergeImportHistoryIntoDisk(runtime.manager.stateDir, stagedHist, localBodyId);
      }

      if (decision.mergePublications === true && selection.importPublications && fs.existsSync(path.join(stagedStateDir, 'import-publications'))) {
        copyDirRecursive(path.join(stagedStateDir, 'import-publications'), path.join(localStateDir, 'import-publications'));
      }
      if (decision.mergeRepairBackups === true && selection.repairBackups && fs.existsSync(path.join(stagedStateDir, 'repair-backups'))) {
        copyDirRecursive(path.join(stagedStateDir, 'repair-backups'), path.join(localStateDir, 'repair-backups'));
      }

      const sessionRes = selection.activeSessions && decision.mergeSessions !== false
        ? await restoreActiveSessions({
            runtime,
            stagingSessionsDir: stagedSessionsDir,
            targetBodyId: localBodyId,
            mode: 'merge',
            sessionPolicy: decision.sessionPolicy || 'skip',
            workspaceId,
            workspaceCwd,
          })
        : { restored: 0, skipped: 0, remapped: 0, errors: 0 };

      const reloaded = await runtime.manager.reloadBodyInstance(localBodyId);
      reloaded.facts._saveBackup?.();
      results.push({
        agentUid: uid,
        bodyId: localBodyId,
        name: localSameUid.name,
        action: 'merged',
        rollbackBackupDir: backupSnapshotPath,
        filesReplaced,
        filesDeleted,
        factsMerged,
        loopsMerged,
        filesCount: reloaded.repo.listFiles({ includeAssets: false }).length,
        factsCount: reloaded.facts.getStats().total,
        sessions: sessionRes,
      });
    }

    return { results, importedCount: results.filter((r) => r.action !== 'skipped').length };
  } finally {
    reader.close();
    fs.rmSync(stagingRoot, { recursive: true, force: true });
  }
}
