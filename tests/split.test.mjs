import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {MemFsRepo} from '../core/memory/fs-repo.mjs';
import {planOrganization} from '../core/memory/organize.mjs';
import {splitMemory} from '../core/memory/split.mjs';

function fixture(t) {
  const stateDir = fs.mkdtempSync(path.join(os.tmpdir(),'demo-'));
  t.after(()=>fs.rmSync(stateDir,{force:true,recursive:true}));
  const repo = new MemFsRepo({memoryDir:path.join(stateDir,'demo')});
  repo.commitAll = () => {};
  const file = 'projects/长 文.md';
  const body = '# 第一节\n'+'内容🌱'.repeat(128)+'\n\n## 第二节\n[引用](ref.md)\n'+'尾声'.repeat(100);
  repo.writeFile(file,'---\nname: 文档\nlimit: 300\n---\n'+body,{autoCommit:false});
  repo.writeFile('projects/ref.md','reference',{autoCommit:false});
  const entry = repo.listFiles().find(f=>f.path===file);
  return {repo,body,inst:{repo,stateDir,index:{async syncFromRepo(){}}},params:{...entry,limit:300}};
}

test('原入口索引、分卷互链与相对引用均可解析，保留完整正文',async t=>{
  const {inst,params,body,repo}=fixture(t);
  assert.equal(params.canSplit,true);
  const {count}=await splitMemory(inst,params);
  const toc=repo.readFile(params.path);
  assert.equal(toc.links.length,count);
  assert.ok(count>2);
  const parts=toc.links.map(l=>repo.readFile(l.target));
  for (const [i,f] of parts.entries()) {
    assert.ok(f.body.length<=300);
    assert.equal(f.links[0].target,params.path);
    if(i) assert.ok(f.links.some(l=>l.target===parts[i-1].path));
    if(i+1<count) assert.ok(f.links.some(l=>l.target===parts[i+1].path));
    assert.ok(f.links.every(l=>repo.readFile(l.target)));
    assert.doesNotMatch(f.raw,/[\uD800-\uDFFF]/u);
  }
  assert.equal(parts.map(f=>f.body.slice(f.body.indexOf('\n\n')+2)).join('').replace('../ref.md','ref.md'),body);
  await assert.rejects(splitMemory(inst,params),/仅支持/);
  repo.deleteFile('projects/ref.md',{autoCommit:false});
  await assert.rejects(planOrganization(repo,()=>assert.fail()),/没有可整理/);
});

test('过期请求和索引失败均保留原文，不留下分片',async t=>{
  const {inst,params,repo}=fixture(t);
  const before=repo.readFile(params.path).raw;
  await assert.rejects(splitMemory(inst,{...params,contentHash:''}),/变化/);
  inst.index.syncFromRepo=async()=>{throw new Error('索引失败')};
  await assert.rejects(splitMemory(inst,params),/索引失败/);
  assert.equal(repo.readFile(params.path).raw,before);
  assert.equal(repo.listFiles().length,2);
});
