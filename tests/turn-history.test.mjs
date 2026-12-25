import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { MemoryBodyManager } from '../core/memory/body-manager.mjs';
import { runRootCausePersonaAudit } from '../core/memory/curator-engine.mjs';

test('无动态召回也记录生效角色卡和用户资料，重启可查，过期清除，按会话隔离', async t=>{
  const stateDir=fs.mkdtempSync(path.join(os.tmpdir(),'demo-'));
  const open=async()=>{
    const manager=new MemoryBodyManager({stateDir,personaAuditThreshold:0});
    await manager.init();
    manager.config.autoPrefetch=false;
    return manager;
  };
  let manager=await open();
  t.after(()=>{manager.close();fs.rmSync(stateDir,{recursive:true,force:true});});
  const id=manager.config.defaultBodyId;
  let inst=await manager.getBodyInstance(id);
  inst.repo.writeFile('persona.md','# 角色\n## 性格与反差\n平时寡言');
  inst.repo.writeFile('human.md','# 关于用户\n喜欢在晚饭后散步');
  const prompt=manager.renderFrozenSystemSectionForSession('a');
  assert.match(prompt,/虚拟身份/);
  assert.match(prompt,/平时寡言/);
  inst.repo.writeFile('persona.md','后来修改的角色');
  for(let i=0;i<14;i++){
    await manager.onUserMessage('a','你好');
    await manager.onAssistantMessage('a','在呢'+i,{msgId:String(i)});
  }
  await manager.onAssistantMessage('a','在呢13',{msgId:'13'});
  assert.equal(inst.history.list().length,14);
  const snap=manager.captureFeedbackSnapshot(inst,'a');
  assert.equal(snap.recalled.length,0);
  assert.ok(snap.core.some(f=>f.snippet.includes('平时寡言')));
  assert.ok(snap.core.some(f=>f.snippet.includes('散步')));
  assert.equal(manager.captureFeedbackSnapshot(inst,'b'),null);
  await manager.addFeedback(id,{sessionId:'a',issue:'语气太生硬'});
  manager.close();
  manager=await open();
  inst=await manager.getBodyInstance(id);
  assert.equal(inst.history.list().length,14);
  assert.deepEqual(manager.captureFeedbackSnapshot(inst,'a'),snap);
  assert.deepEqual((await manager.listFeedback(id))[0].evidenceSnapshot,snap);
  inst.history.db.exec('UPDATE turns SET at=0');
  assert.equal(inst.history.list().length,0);
  assert.equal((await manager.listFeedback(id))[0].evidenceSnapshot,undefined);
});

test('先核对核心资料，只补充当轮已召回且需要的片段',async()=>{
  const reads=[],prompts=[];
  const bodyInstance={meta:{name:'demo',id:'a'},repo:{readFile(path){
    reads.push(path);return {raw:'核心性格\n临时偏好'};
  }}};
  const hostServices={
    agentDefaultModel:{currentSelection:()=>({provider:'mock',model:'test'})},
    llm:{listProviders:()=>[{id:'mock',models:[{id:'test'}]}],async *stream(req){
      prompts.push(req.messages[0].content[0].text);
      yield {type:'text-delta',text:JSON.stringify({summary:'核验',needRecall:['projects/a.md','projects/absent.md']})};
      yield {type:'finish',reason:{kind:'stop'}};
    }}
  };
  const snapshot={core:[{path:'persona.md',snippet:'核心性格'}],recalled:[
    {path:'projects/a.md',snippet:'临时偏好'},{path:'projects/b.md',snippet:'无关内容'}]};
  const audit=()=>runRootCausePersonaAudit({bodyInstance,hostServices,feedbackItems:[{issue:'不合适',evidenceSnapshot:snapshot}]});
  await audit();
  assert.deepEqual(reads,['persona.md','projects/a.md']);
  assert.doesNotMatch(prompts[0],/临时偏好/);
  assert.match(prompts[1],/临时偏好/);
  assert.doesNotMatch(prompts.join(''),/无关内容/);
  snapshot.capturedAt=new Date(0).toISOString();
  assert.deepEqual((await audit()).inspectedFiles,[]);
  assert.equal(prompts.length,2);
});
