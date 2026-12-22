import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { parseFrontmatter } from './fs-repo.mjs';

const allowed = /^(?:(?:persona|human|style)|(?:relationship|projects|reference\/(?:people|topics))\/.+)\.md$/i;
const backupFile = (file, id) => path.join(path.dirname(file), 'repair-backups', id + '.json');

export function canRepair(update, causes) {
  const { path: file, before, after, edits, guardrail } = update;
  if (!allowed.test(file) || !guardrail.passed || guardrail.negativeAddedCount ||
      !edits?.length || !before) return false;
  const { body, meta } = parseFrontmatter(before);
  if (meta.sensitive || !parseFrontmatter(after).body.trim()) return false;
  let expected = before;
  for (const edit of edits) {
    const old = edit.oldString;
    const next = edit.newString;
    if (typeof old !== 'string' || typeof next !== 'string' || old.trim().length < 4 ||
        old.length > 600 || next.length > 800 || !body.includes(old) ||
        before.indexOf(old) !== before.lastIndexOf(old) || !expected.includes(old) ||
        /\]\(|^---|<\/?(?:system|tool|assistant)/im.test(old + '\n' + next) ||
        !causes.some(c => c.verified && c.file === file && c.exactQuote === old &&
          ['rigid_rule','rule_conflict','stale_label','example_bias'].includes(c.causeCategory))) return false;
    expected = expected.replace(old, () => next);
  }
  return expected === after;
}

async function replaceBatch(inst, changes, message) {
  const { repo, index } = inst;
  for (const c of changes) {
    if (repo.readFile(c.path).raw !== c.before) throw new Error('文件已变化，已停止写入，请重新诊断');
  }
  try {
    for (const c of changes) {
      repo.writeFile(c.path, c.after, { autoCommit: false });
      if (repo.readFile(c.path).raw !== c.after) throw new Error('修复回读不一致');
    }
    await index.syncFromRepo(repo);
    repo.commitAll(message);
  } catch (err) {
    const rollbackErrors = [];
    for (const c of changes) {
      try {
        repo.writeFile(c.path, c.before, { autoCommit: false });
      } catch (rbErr) {
        rollbackErrors.push(rbErr);
      }
    }
    try {
      await index.syncFromRepo(repo);
    } catch (rbErr) {
      rollbackErrors.push(rbErr);
    }
    if (rollbackErrors.length) err.rollbackError = rollbackErrors[0];
    throw err;
  }
}

export async function repairBatch(inst, reportsFile, updates, signal) {
  const id = crypto.randomUUID();
  const file = backupFile(reportsFile, id);
  const changes = updates.map(({ path, before, after }) => ({ path, before, after }));
  await inst.repo.withWriteLock(async () => {
    if (signal?.aborted) throw new Error("诊断已取消");
    fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
    fs.writeFileSync(file, JSON.stringify({ bodyId: inst.meta.id, changes }), { flag: 'wx', mode: 0o600 });
    try {
      await replaceBatch(inst, changes, 'memory: repair verified persona rules');
    } catch (err) {
      try {
        fs.rmSync(file, { force: true });
      } catch {
        // ignore cleanup failure
      }
      throw err;
    }
  });
  return id;
}

export async function undoRepair(inst, reportsFile, reportId) {
  return inst.repo.withWriteLock(async () => {
    const read = () => JSON.parse(fs.readFileSync(reportsFile, 'utf8'));
    const report = read().find(r => r.id === reportId);
    if (!report?.repairId || report.undoneAt || !/^[a-f0-9-]{36}$/.test(report.repairId)) throw new Error('没有可撤销的修复');
    const backup = JSON.parse(fs.readFileSync(backupFile(reportsFile, report.repairId), 'utf8'));
    if (backup.bodyId !== inst.meta.id) throw new Error('备份不匹配');
    await replaceBatch(inst, backup.changes.map(c => ({ path: c.path, before: c.after, after: c.before })), 'memory: undo persona repair');
    const reports = read();
    const current = reports.find(r => r.id === reportId);
    current.undoneAt = new Date().toISOString();
    fs.writeFileSync(reportsFile, JSON.stringify(reports, null, 2));
    return current;
  });
}
