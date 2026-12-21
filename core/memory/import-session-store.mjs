import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const hash = (value) => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const queues = new WeakMap();
const receipts = new WeakMap();
const readReceipts = (file) => {
  if (!file || !fs.existsSync(file)) return {};
  try { return JSON.parse(fs.readFileSync(file, 'utf8')).records || {}; }
  catch { throw new Error('已导入会话索引无法读取，请修复后重试，以免重复写入'); }
};

function contentFingerprint(events) {
  return hash(events.filter((event) => ['user/message', 'assistant/message'].includes(event.type)).map((event) => {
    const message = event.data?.message || event.data || {};
    return [event.type, (message.content || []).filter((block) => block.type === 'text').map((block) => block.text || '').join('')];
  }));
}

function canonicalDirectory(value) {
  if (!value) return '';
  try { return fs.realpathSync(value); } catch { return path.resolve(value); }
}

async function snapshot(services, id) {
  if (typeof services.sessionQuery?.readSession === 'function') return services.sessionQuery.readSession(id);
  if (typeof services.sessionPersistence?.inspect === 'function') return services.sessionPersistence.inspect(id);
  return undefined;
}

async function findExistingSession(services, { contentHash, conv, cwd, cached, sessionId, excludedIds, archivedIds = new Set() }) {
  const canRead = typeof services.sessionQuery?.readSession === 'function' || typeof services.sessionPersistence?.inspect === 'function';
  if (cached && !archivedIds.has(cached.sessionId)) {
    if (!canRead) return cached.sessionId;
    try {
      const saved = await snapshot(services, cached.sessionId);
      if (saved?.session || saved?.header || saved?.meta) return cached.sessionId;
    } catch (error) {
      const msg = String(error?.message || '');
      if (!/not.found|ENOENT|不存在|invalid|corrupt|schema|parse|malformed/i.test(msg)) {
        throw new Error(`暂时无法核对已保存会话，请恢复连接后重试${msg ? `（${msg}）` : ''}`);
      }
    }
  }
  if (!canRead) return null;
  if (!archivedIds.has(sessionId)) {
    try {
      const saved = await snapshot(services, sessionId);
      if (saved?.session || saved?.header || saved?.meta) {
        if (contentFingerprint(saved.events || []) === contentHash) return sessionId;
        throw new Error('同一来源的会话写入尚未完整完成，请修复保存状态后重试');
      }
    } catch (error) {
      if (!/not.found|ENOENT|不存在/i.test(error.message || '')) throw error;
    }
  }
  const list = services.sessionQuery?.listSessions || services.sessionPersistence?.list;
  if (typeof list !== 'function') return null;
  const owner = services.sessionQuery?.listSessions ? services.sessionQuery : services.sessionPersistence;
  let records;
  try { records = await list.call(owner); }
  catch { throw new Error('暂时无法核对历史会话列表，请恢复连接后重试'); }
  let candidates = (records || []).map((row) => ({ ...row, header: row.header || row.session || row.meta || row }))
    .filter((row) => canonicalDirectory(row.header.cwd) === cwd)
    .sort((a, b) => Number(a.header.createdAt || 0) - Number(b.header.createdAt || 0)
      || String(a.header.id).localeCompare(String(b.header.id)));
  if (typeof services.sessionQuery?.readTitleSnapshots === 'function') {
    try {
      const snapshots = await services.sessionQuery.readTitleSnapshots(candidates.map((row) => row.id || row.sessionId || row.header.id).filter(Boolean));
      const titles = new Map((snapshots || []).filter((row) => row.status === 'fulfilled' && typeof row.value?.title?.title === 'string')
        .map((row) => [row.sessionId, row.value.title.title]));
      candidates = candidates.filter((row) => {
        const title = titles.get(row.id || row.sessionId || row.header.id);
        return title === undefined || title === (conv.title || '');
      });
    } catch { /* Full content comparison remains available if title snapshots are unavailable. */ }
  }
  for (const row of candidates) {
    const id = row.id || row.sessionId || row.header.id;
    if (!id || excludedIds.has(id) || archivedIds.has(id)) continue;
    let saved;
    try { saved = await snapshot(services, id); }
    catch { throw new Error('部分历史会话暂时无法读取，已停止新增副本，请恢复连接后重试'); }
    if (!saved) continue;
    const events = saved.events || [];
    const title = events.filter((event) => event.type === 'session/title').at(-1)?.data?.title || row.title || row.header.title || '';
    if ((id === sessionId || title === (conv.title || '')) && contentFingerprint(events) === contentHash) return id;
  }
  return null;
}

/** Serialize writes and persist a receipt only after the complete session is flushed. */
export async function persistImportedSession(services, { conv, cwd, events, header, stateFile = '', archivedIds = new Set() }) {
  const persistence = services.sessionPersistence;
  const contentHash = contentFingerprint(events);
  const key = hash([1, conv.source || 'archive', conv.id || '', cwd, contentHash]);
  const uuid = `${key.slice(0, 8)}-${key.slice(8, 12)}-5${key.slice(13, 16)}-a${key.slice(17, 20)}-${key.slice(20, 32)}`;
  const deterministicId = `session-${uuid}`;
  const archived = archivedIds instanceof Set ? archivedIds : new Set(archivedIds || []);
  const previous = queues.get(persistence) || Promise.resolve();
  const pending = previous.catch(() => {}).then(async () => {
    const memory = receipts.get(persistence) || {};
    const records = { ...readReceipts(stateFile), ...memory };
    const excludedIds = new Set(Object.entries(records).filter(([other]) => other !== key).map(([, receipt]) => receipt.sessionId));
    const existing = await findExistingSession(services, { contentHash, conv, cwd, cached: records[key], sessionId: deterministicId, excludedIds, archivedIds: archived });
    // 若确定性 ID 对应的旧会话已被用户归档隐藏，则分配全新可见 sessionId，绝不复用已归档会话导致左侧不可见
    const targetSessionId = existing || (archived.has(deterministicId) ? `session-${crypto.randomUUID()}` : deterministicId);
    if (!existing) {
      const handle = await persistence.create({ ...header, id: targetSessionId });
      try { await handle.append(events); await handle.flush(); }
      finally { await handle.close(); }
    }
    const id = targetSessionId;
    records[key] = { sessionId: id, savedAt: Date.now() };
    receipts.set(persistence, records);
    if (stateFile) {
      fs.mkdirSync(path.dirname(stateFile), { recursive: true });
      const temporary = `${stateFile}.${process.pid}.tmp`;
      fs.writeFileSync(temporary, JSON.stringify({ version: 1, records }), { mode: 0o600 });
      fs.renameSync(temporary, stateFile);
    }
    return { sessionId: id, reused: Boolean(existing) };
  });
  queues.set(persistence, pending);
  try { return await pending; }
  finally { if (queues.get(persistence) === pending) queues.delete(persistence); }
}
