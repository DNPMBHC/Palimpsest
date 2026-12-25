import { extractMarkdownLinks } from './fs-repo.mjs';
import path from 'node:path';

const isIndex = p => /(^|\/)memory\.md$/i.test(p);
const list = repo => repo.listFiles({ includeAssets: false }).filter(f => f.isMarkdown);

// Only the host selects paths. The model can regroup paragraphs, never replace them.
export async function planOrganization(repo, ask, offset = 0) {
  const files = list(repo);
  const eligible = files.filter(f => f.tier !== 'core' && !isIndex(f.path)
    && /^(projects|relationship|reference\/(people|topics))\//i.test(f.path)
    && !f.meta?.split_type && !f.meta?.sensitive && f.chars <= 9000 && f.bodyChars > 0)
    .sort((a,b) => a.chars - b.chars || a.path.localeCompare(b.path));
  if (!eligible.length) throw new Error('没有可整理的普通主题、人物、关系或项目文档');
  const start = Math.max(0, Math.floor(Number(offset) || 0)) % eligible.length;
  const docs = [];
  let size = 0;
  for (const f of eligible.slice(start, start + 20)) {
    if (size + f.chars > 18000) break;
    const { raw, body } = repo.readFile(f.path);
    size += raw.length;
    const id = docs.length;
    const blocks = (/\x60\x60\x60|~~~/u.test(body) ? [body] : body.trim().split(/\r?\n\s*\r?\n/))
      .map((text,i) => ({ key: id + '.' + i, text }));
    docs.push({ id, path: f.path, description: f.description, raw, blocks, limit: f.limit });
  }
  const result = await ask(docs.map(({ raw, ...doc }) => doc));
  if (!Array.isArray(result?.groups)) throw new Error('整理结果格式错误');
  const used = new Set();
  const changes = [];
  for (const group of result.groups) {
    const { sources, outputs } = group;
    if (!Array.isArray(sources) || !sources.length || !Array.isArray(outputs) || !outputs.length)
      throw new Error('整理分组不完整');
    const pending = new Map();
    for (const id of sources) {
      if (!Number.isInteger(id) || !docs[id] || used.has(id)
        || path.posix.dirname(docs[id].path) !== path.posix.dirname(docs[sources[0]].path))
        throw new Error('来源重复、越界或跨目录');
      used.add(id);
      for (const b of docs[id].blocks) pending.set(b.key, b.text);
    }
    const targets = new Set();
    for (const { target, sections } of outputs) {
      if (!sources.includes(target) || targets.has(target) || !Array.isArray(sections) || !sections.length)
        throw new Error('整理目标无效');
      targets.add(target);
      const doc = docs[target];
      const header = doc.raw.match(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/)?.[0] || '';
      const parts = sections.map(({ title, summary, keys }) => {
        if (![title, summary].every(s => typeof s === 'string' && s.trim() && !/[\r\n<>]/.test(s))
          || !Array.isArray(keys) || !keys.length) throw new Error('缺少分类标题、摘要或原文');
        return ['## ' + title, summary, ...keys.map(key => {
          if (!pending.has(key)) throw new Error('原文段落重复或不存在');
          const text = pending.get(key);
          pending.delete(key);
          return text;
        })].join('\n\n');
      });
      const after = header + parts.join('\n\n') + '\n';
      if (after.length > (doc.limit || 12000)) throw new Error('合并后超出文档容量');
      changes.push({ path: doc.path, before: doc.raw, after });
    }
    if (pending.size) throw new Error('模型遗漏原文，已阻止整理');
    for (const id of sources) if (!targets.has(id))
      changes.push({ path: docs[id].path, before: docs[id].raw, after: null, redirect: docs[outputs[0].target].path });
  }
  const redirects = new Map(changes.filter(c => c.redirect).map(c => [c.path,c.redirect]));
  for (const f of files) {
    if (redirects.has(f.path)) continue;
    let change = changes.find(c => c.path === f.path);
    const links = change ? extractMarkdownLinks(change.after, f.path) : f.links;
    for (const link of links) {
      if (!redirects.has(link.target)) continue;
      if (!change) {
        if (!isIndex(f.path)) throw new Error('其他文档仍引用待合并文件，已停止整理');
        const before = repo.readFile(f.path).raw;
        changes.push(change = { path: f.path, before, after: before });
      }
      const dest = path.posix.relative(path.posix.dirname(f.path), redirects.get(link.target));
      change.after = change.after.replaceAll('](' + link.href + ')', () => '](' + dest + ')');
      if (extractMarkdownLinks(change.after, f.path).some(l => l.target === link.target)) throw new Error('无法安全更新引用');
    }
  }
  return { changes, scanned: docs.length, total: eligible.length, next: (start + docs.length) % eligible.length };
}

export async function applyOrganization(inst, plan, backup) {
  const { repo, index } = inst;
  return repo.withWriteLock(async () => {
    const paths = plan.changes.map(c => c.path);
    for (const c of plan.changes) {
      if (repo.readFile(c.path).raw !== c.before) throw new Error('文档已变化，请重新预览');
    }
    const removed = new Set(plan.changes.filter(c => c.after === null).map(c => c.path));
    if (list(repo).some(f => !paths.includes(f.path) && f.links.some(l => removed.has(l.target))))
      throw new Error('发现新增引用，请重新预览');
    backup(plan.changes);
    try {
      for (const c of plan.changes) {
        if (c.after === null) repo.deleteFile(c.path, { autoCommit: false });
        else repo.writeFile(c.path, c.after, { autoCommit: false });
      }
      await index.syncFromRepo(repo);
      repo.commitAll('memory: organize reviewed documents');
    } catch (err) {
      const rollbackErrors = [];
      for (const c of plan.changes) {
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
    return paths;
  });
}
