import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { auditPages } from '../core/memory/audit-pages.mjs';
import { runRootCausePersonaAudit } from '../core/memory/curator-engine.mjs';
import { MemFsRepo } from '../core/memory/fs-repo.mjs';
import { getWorkBudget } from '../core/memory/context-budget.mjs';

function answer(prompt) {
  const file = prompt.match(/--- FILE: (.*?) ---/)?.[1];
  const edits = [...prompt.matchAll(/规则第\d+号必须反驳/g)].map(([oldString]) => ({
    oldString, newString: oldString.replace('必须反驳', '按需讨论'),
  }));
  return {
    summary: '按需提供建议',
    rootCauses: edits.map(({ oldString }) => ({ file, exactQuote: oldString, causeCategory: 'rigid_rule' })),
    fileUpdates: edits.length ? [{ path: file, mode: 'patch', edits }] : [],
  };
}

test('小窗口完整修复超长单行、跨文件和尾部，合并超过十二处修订', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'demo-app-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const repo = new MemFsRepo({ memoryDir: path.join(dir, 'demo') });
  repo.commitAll = () => {};
  const raw = Array.from({ length: 15 }, (_, i) => '长文🌿'.repeat(510) + '规则第' + i + '号必须反驳').join('');
  repo.writeFile('persona.md', raw, { autoCommit: false });
  repo.writeFile('style.md', '规则第99号必须反驳', { autoCommit: false });
  const model = { id: 'test', contextWindow: 4096 };
  let calls = 0;
  const hostServices = {
    agentDefaultModel: { currentSelection: () => ({ provider: 'mock', model: 'test' }) },
    llm: {
      listProviders: () => [{ id: 'mock', models: [model] }],
      async *stream(req) {
        calls++;
        const prompt = req.messages[0].content[0].text;
        assert.ok(getWorkBudget(model, req.maxTokens, req.system + '\n' + prompt).outputTokens >= 256);
        assert.doesNotMatch(prompt, /[\uD800-\uDFFF]/u);
        yield { type: 'text-delta', text: JSON.stringify(answer(prompt)) };
        yield { type: 'finish', reason: { kind: 'stop' } };
      },
    },
  };
  const bodyInstance = { repo, meta: { id: 'demo', name: 'demo' }, index: { syncFromRepo: async () => {} } };
  const opts = { feedbackItems: [{evidenceSnapshot:{recalled:[{path:'persona.md',snippet:raw},{path:'style.md',snippet:'规则第99号必须反驳'}]}}], bodyInstance, hostServices, reportsFile: path.join(dir, 'reports.json'), applyMode: 'repair', userNote: '讨论'.repeat(5000) };
  const report = await runRootCausePersonaAudit(opts);
  assert.ok(calls > 10 && report.pagination.pages > 10 && report.pagination.evidencePages > 1);
  assert.equal(report.status, 'applied');
  assert.equal(repo.readFile('persona.md').raw, raw.replaceAll('必须反驳', '按需讨论'));
  assert.equal(repo.readFile('style.md').raw, '规则第99号按需讨论');
  repo.writeFile('persona.md', raw, { autoCommit: false });
  const original = hostServices.llm.stream;
  hostServices.llm.stream = async function* (req) {
    const prompt = req.messages[0].content[0].text;
    if (prompt.includes('规则第14号')) throw new Error('模拟中断');
    yield { type: 'text-delta', text: JSON.stringify(answer(prompt)) };
    yield { type: 'finish', reason: { kind: 'stop' } };
  };
  await assert.rejects(runRootCausePersonaAudit(opts), /模拟中断/);
  assert.equal(repo.readFile('persona.md').raw, raw);
  hostServices.llm.stream = original;
  const resumed = await runRootCausePersonaAudit(opts);
  assert.ok(resumed.pagination.reused > 10);
  assert.equal(bodyInstance.auditPageCache, undefined);
  assert.equal(repo.readFile('persona.md').raw, raw.replaceAll('必须反驳', '按需讨论'));
});

test('服务商实际窗口偏小只拆分超限页，重叠证据去重', async () => {
  let refused = 0;
  const text = '甲'.repeat(992) + '规则第1号必须反驳' + '乙'.repeat(1000) + '规则第2号必须反驳';
  const { diagnosis } = await auditPages({
    docs: new Map([['persona.md', text]]), evidence: [], model: { contextWindow: 32768 },
    ask: async ({ userPrompt }) => {
      if (userPrompt.length > 800) {
        refused++;
        throw Object.assign(new Error('context'), { code: 'WORK_MODEL_CONTEXT' });
      }
      return { diagnosis: answer(userPrompt) };
    },
  });
  assert.ok(refused > 0);
  assert.equal(diagnosis.fileUpdates[0].edits.length, 2);
});

test('只发送本轮片段，拒绝补读、同文件未召回段落与新建文件',async()=>{
  const reads=[];
  const repo={
    readFile(path) {
      reads.push(path);
      return {raw:'本轮召回内容\n未展示的段落'};
    },
    listFiles(){assert.fail('不应扫描目录')}
  };
  let calls=0;
  const hostServices={
    agentDefaultModel:{currentSelection:()=>({provider:'mock',model:'test'})},
    llm:{
      listProviders:()=>[{id:'mock',models:[{id:'test'}]}],
      async *stream(req){
        calls++;
        const prompt=req.messages[0].content[0].text;
        assert.match(prompt,/本轮召回内容/);
        assert.doesNotMatch(prompt,/未展示的段落/);
        yield {type:'text-delta',text:JSON.stringify({
          summary:'测试',needMoreFiles:['human.md'],
          rootCauses:[{file:'persona.md',exactQuote:'未展示的段落'}],
          fileUpdates:[{path:'persona.md',mode:'patch',edits:[{oldString:'未展示的段落',newString:'改写'}]},
            {path:'style.md',mode:'write',content:'新增'}]
        })};
        yield {type:'finish',reason:{kind:'stop'}};
      }
    }
  };
  const opts={bodyInstance:{repo,meta:{id:'demo',name:'demo'}},hostServices,applyMode:'proposal'};
  const empty=await runRootCausePersonaAudit({...opts,feedbackItems:[{evidenceSnapshot:{recalledPaths:['human.md']}}]});
  assert.equal(empty.status,'no_changes');
  assert.equal(calls,0);
  const report=await runRootCausePersonaAudit({...opts,feedbackItems:[{evidenceSnapshot:{recalled:[{path:'persona.md',snippet:'本轮召回内容'}]}}]});
  assert.deepEqual(reads,['persona.md']);
  assert.equal(calls,1);
  assert.deepEqual(report.rootCauses,[]);
  assert.deepEqual(report.proposedUpdates,[]);
});
