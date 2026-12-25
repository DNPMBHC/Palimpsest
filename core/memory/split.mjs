import { canSplitDocument } from './fs-repo.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

function chunks(text, size) {
  const parts = [];
  let start = 0;
  while (text.length - start > size) {
    let end = start + size;
    const window = text.slice(start, end);
    for (const boundary of [/\n(?=#{1,6} )/g, /\n\n/g, /\n/g, /[。！？.!?]/g]) {
      let last = 0;
      for (const m of window.matchAll(boundary)) last = m.index + m[0].length;
      if (last >= size * .55) { end = start + last; break; }
    }
    if (/[\uD800-\uDBFF]/.test(text[end-1])) end--;
    const open = start + text.slice(start,end).lastIndexOf('[');
    if (open > start && /^\[[^\]\n]*\]\([^\n)]*\)/.exec(text.slice(open,open+size+1))?.[0].length > end-open) end = open;
    parts.push(text.slice(start,end));
    start = end;
  }
  parts.push(text.slice(start));
  return parts;
}

export async function splitMemory(inst, {path: file, contentHash, limit}) {
  const {repo,index} = inst;
  return repo.withWriteLock(async () => {
    const source = repo.resolveSafePath(file).fullPath;
    if (repo._activeSnapshotDir || fs.realpathSync(source) !== path.resolve(fs.realpathSync(repo.memoryDir),file))
      throw new Error('不能拆分快照或链接文件');
    const f = repo.readFile(file);
    if (!canSplitDocument(f.path,f.tier,f.meta))
      throw new Error('仅支持拆分普通外部记忆文档');
    if (crypto.createHash('sha1').update(f.raw).digest('hex') !== contentHash) throw new Error('文档已变化，请刷新');
    if (!Number.isSafeInteger(limit) || limit < 256 || limit >= f.body.length) throw new Error('分片上限应至少为 256 字符且小于正文长度');
    const base = path.posix.basename(f.path);
    const dir = f.path.slice(0,-3) + '.parts';
    const target = repo.resolveSafePath(dir).fullPath;
    const header = f.hasFrontmatter ? f.raw.replace(/\r\n/g,'\n').match(/^---\n([\s\S]*?)\n---/)[1] : '';
    const wrap = (kind, body, max) => ['---',header.replace(/^limit:.*$/gm,'').trimEnd(),
      'limit: '+max,'split_type: '+kind,'---',body].join('\n');
    const link = name => encodeURIComponent(name).replaceAll('(', '%28').replaceAll(')', '%29');
    const parent = '[索引](../'+link(base)+')';
    const capacity = limit-parent.length-64;
    if (capacity < 80) throw new Error('文件名较长，请提高分片上限');
    const body = f.body.replace(/(\]\()(?!(?:[a-z]+:|\/|#))(?=[^\s)]+\))/gi,'$1../');
    const parts = chunks(body, capacity);
    const name = i => String(i+1).padStart(4,'0')+'.md';
    const entries = [];
    const files = parts.map((part,i) => {
      const nav = [parent, i && '[上一页]('+name(i-1)+')', i+1<parts.length && '[下一页]('+name(i+1)+')'].filter(Boolean);
      const label = (part.match(/^#{1,6} +(.+)/m)?.[1] || part.trim()).slice(0,32).replace(/[\[\]\r\n]/g,' ');
      entries.push('- ['+(i+1)+' '+label+']('+link(path.posix.basename(dir))+'/'+name(i)+')');
      return [dir+'/'+name(i),wrap('part',nav.join(' · ')+'\n\n'+part,limit)];
    });
    const toc = '# 分卷索引\n\n'+entries.join('\n')+'\n';
    files.push([f.path,wrap('index',toc,Math.max(toc.length,limit))]);
    if (fs.existsSync(target)) throw new Error('分卷目录已存在，未覆盖');
    const backup = path.join(inst.stateDir,'split-backups');
    fs.mkdirSync(backup,{recursive:true});
    fs.writeFileSync(path.join(backup,crypto.randomUUID()+'.json'),JSON.stringify({path:f.path,raw:f.raw}),{mode:0o600});
    fs.mkdirSync(target);
    try {
      for (const [key,raw] of files) repo.writeFile(key,raw,{autoCommit:false});
      for (const [key,raw] of files) if (repo.readFile(key).raw !== raw) throw new Error('分卷回读失败');
      await index.syncFromRepo(repo);
      repo.commitAll('memory: split document into linked parts');
      return {count:parts.length, paths:files.map(([key])=>key)};
    } catch (err) {
      repo.writeFile(f.path,f.raw,{autoCommit:false});
      for (const [key] of files.slice(0,-1)) fs.rmSync(repo.resolveSafePath(key).fullPath,{force:true});
      fs.rmdirSync(target);
      await index.syncFromRepo(repo);
      throw err;
    }
  });
}
