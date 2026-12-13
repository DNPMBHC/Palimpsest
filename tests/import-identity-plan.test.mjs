import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeExtractedCard } from '../core/memory/curator-engine.mjs';
import { DatabaseSync } from 'node:sqlite';
import { performance } from 'node:perf_hooks';
import { ImportEvidenceStore, locateEvidence } from '../core/memory/import-store.mjs';
import { deduplicateIdentityMentions, planIdentityCandidates, repairIdentitySourceAnchors } from '../core/memory/import-identity-plan.mjs';
import { applyIdentityDecisions, compareCandidates, compareIdentityDirectory, createIdentityComparisonContext, planIdentityDirectoryRequests, validateDecision, buildEventCandidates, reconcileImport, isConfirmedImportFact } from '../core/memory/import-reconciler.mjs';
import { groundIdentitySources, planIdentityGrounding } from '../core/memory/import-identity-grounding.mjs';

function fixture(t, size = 3, shared = false) {
  const db = new DatabaseSync(':memory:'); t.after(() => db.close()); const store = new ImportEvidenceStore(db);
  const objects = Array.from({ length: size }, (_, i) => {
    const windowId = shared ? 'window-shared' : `window-${i}`;
    const text = shared ? 'shared-source: ' + Array.from({length:size},(_,i)=>`person-${i}`).join(', ') : `source-${i}: person-${i} was explicitly discussed.`;
    const window = { windowId, conversationId: 'conversation-a', namespace: 'synthetic', text,
      messages: [{messageId: shared ? 'message-shared' : `message-${i}`, role:'user', ownership:'primary', rangeStart:0,rangeEnd:text.length,text}] };
    store.saveWindow(window);
    const observation = {observationId:`observation-${i}`,windowId,conversationId:'conversation-a',name:`person-${i}`,type:'person',evidence:locateEvidence({quote:text},window)};
    return {...observation,entityId:`entity-${i}`,aliases:['shared-alias'],observations:[observation]};
  });
  return {db,store,objects};
}
function context(store, callJson, extra = {}) {
  return createIdentityComparisonContext({store,runId:'run-synthetic',config:{model:'synthetic'},modelInfo:{contextWindow:32768},callJson,...extra});
}
function pairDecisions(input, verdict = 'uncertain') {
  return {decisions:input.candidates.map((pair)=>({...pair,verdict,evidence: input.sources.map((source)=>({windowId:source.windowId,messageId:source.messageId,quote:source.text})),reason:'synthetic direct evidence'}))};
}

test('same literal occurrence deduplicates observations and preserves all endpoint owners', (t) => {
  const {store,objects} = fixture(t,1);
  const duplicate = {...objects[0],entityId:'entity-copy',notes:'additional detail',observations:[{...objects[0].observations[0],observationId:'observation-copy'}]};
  const result=deduplicateIdentityMentions([objects[0],duplicate]);
  assert.equal(result.entities.length,1); assert.equal(result.entities[0].observations.length,2);
  assert.equal(result.owner.get('entity-copy'),result.owner.get('entity-0')); assert.equal(result.redirects.length,1);
});

test('homonyms in different occurrences and fictional spaces never deduplicate', (t) => {
  const {objects}=fixture(t,1);
  const different={...objects[0],entityId:'entity-b',observations:[{...objects[0].observations[0],observationId:'other',evidence:[{...objects[0].evidence[0],start:90}]}]};
  const fictional={...objects[0],entityId:'entity-c',contextKind:'fictional'};
  assert.equal(deduplicateIdentityMentions([objects[0],different,fictional]).entities.length,3);
});

test('ten thousand unrelated mentions do not expand a shared conversation or generic notes', () => {
  const objects=Array.from({length:10000},(_,i)=>({entityId:`entity-${i}`,name:i%2?`person-${i}`:'',mention:i%2?'':'未具名人物',type:i%3?'person':'topic',role:'朋友',notes:'常见讨论内容和共同主题',conversationId:'shared'}));
  const start=performance.now(), plan=planIdentityCandidates(objects,new Set(objects.map(o=>o.entityId)));
  assert.equal(plan.candidates.length,0); assert.ok(plan.stats.indexBlocks<=10000);
  assert.ok(performance.now()-start<10000);
});

test('rare structured features and far aliases route identities without crossing fictional space', () => {
  const a={entityId:'a',type:'person',name:'',mention:'role-a',organization:'organization-unique',conversationId:'first'};
  const b={entityId:'b',type:'person',name:'person-b',aliases:['role-a'],organization:'organization-unique',conversationId:'far'};
  const c={...b,entityId:'c',contextKind:'fictional'};
  const plan=planIdentityCandidates([a,b,c],new Set(['b']));
  assert.deepEqual(plan.candidates.map(c=>[c.left.entityId,c.right.entityId]),[['b','a']]);
});

test('dense labels route to a directory without materializing a quadratic pair list', () => {
  const objects=Array.from({length:3000},(_,i)=>({entityId:`entity-${i}`,name:'shared-label',type:'person'}));
  const plan=planIdentityCandidates(objects,new Set(objects.map(o=>o.entityId)));
  assert.equal(plan.candidates.length,0);assert.equal(plan.directoryIds.size,3000);assert.equal(plan.stats.denseBlocks,1);
});

test('a strong alias allows a corrected person type while weak cross-type features do not', () => {
  const objects=[{entityId:'a',name:'person-a',type:'topic'},{entityId:'b',name:'person-a',type:'person'},{entityId:'c',name:'place-a',type:'environment',role:'role-a'}];
  assert.equal(planIdentityCandidates(objects,new Set(['b'])).candidates.length,1);
  const merged=applyIdentityDecisions(objects,[{left:'a',right:'b',verdict:'same'}]);
  assert.equal(merged.entities.find(o=>o.entityId==='a').type,'person');
});

test('source repair requires a unique user occurrence and leaves assistant claims pending', (t) => {
  const {store,objects}=fixture(t,1); const unanchored={...objects[0],observations:[{...objects[0].observations[0],evidence:[]}]};
  assert.equal(repairIdentitySourceAnchors([unanchored],store).repaired,1);
  const window=store.getWindow('window-0');window.messages[0].role='assistant';store.saveWindow(window);
  assert.equal(repairIdentitySourceAnchors([unanchored],store).repaired,0);
});

test('a quote about another object in the same window is insufficient for a merge', (t) => {
  const {store,objects}=fixture(t,2,true), window=store.getWindow('window-shared');
  const first=locateEvidence({quote:'person-0'},window),second=locateEvidence({quote:'person-1'},window);
  objects[0].observations[0].evidence=first;objects[1].observations[0].evidence=second;
  const decision=validateDecision({left:'entity-0',right:'entity-1',verdict:'same',evidence:first}, {left:objects[0],right:objects[1]},store,new Set(['window-shared']));
  assert.equal(decision.verdict,'uncertain');
});

test('shared requests send every source excerpt once even across many candidates', async (t) => {
  const {store,objects}=fixture(t,8,true);let calls=0;
  const ctx=context(store,async input=>{calls+=1; const parsed=JSON.parse(input.userPrompt);
    assert.equal(new Set(parsed.sources.map(source=>source.id)).size,parsed.sources.length);
    assert.equal(parsed.sources.length,1);return pairDecisions(parsed);});
  await compareCandidates(planIdentityCandidates(objects,new Set(objects.map(o=>o.entityId))).candidates,{context:ctx});
  assert.ok(calls>0);
});

test('pair cache survives pagination changes and only altered evidence is compared again', async (t) => {
  const {store,objects}=fixture(t,14);let calls=0;
  const model=async input=>{calls+=1;return pairDecisions(JSON.parse(input.userPrompt));};
  const candidates=planIdentityCandidates(objects,new Set(objects.map(o=>o.entityId))).candidates;
  await compareCandidates(candidates,{context:context(store,model)}); const first=calls;
  await compareCandidates(candidates,{context:context(store,model,{modelInfo:{contextWindow:131072}})}); assert.equal(calls,first);
  objects[0].notes='new evidence description';
  const changed=context(store,model);await compareCandidates(candidates,{context:changed});
  assert.ok(calls>first);assert.ok(changed.stats.cachedPairs>0);assert.ok(changed.stats.cachedPairs<candidates.length);
});

test('explicit groups provide every direct pair and survive a cached replay', async (t) => {
  const {store,objects}=fixture(t,3); let calls=0;
  const candidates=[{left:objects[0],right:objects[1]},{left:objects[1],right:objects[2]}];
  const model=async input=>{calls+=1;const parsed=JSON.parse(input.userPrompt);return {groups:[{members:objects.map(o=>o.entityId),evidence:parsed.sources.map(s=>({windowId:s.windowId,messageId:s.messageId,quote:s.text})),reason:'all members directly attested'}]};};
  const first=await compareCandidates(candidates,{context:context(store,model)});assert.equal(applyIdentityDecisions(objects,first).entities.length,1);
  const before=calls, replay=await compareCandidates(candidates,{context:context(store,model)});
  assert.equal(calls,before);assert.equal(applyIdentityDecisions(objects,replay).entities.length,1);
});

test('a contradictory explicit group cannot override a different verdict', async (t) => {
  const {store,objects}=fixture(t,3);
  const candidates=planIdentityCandidates(objects,new Set(objects.map(o=>o.entityId))).candidates;
  const decisions=await compareCandidates(candidates,{context:context(store,async input=>{const parsed=JSON.parse(input.userPrompt),evidence=parsed.sources.map(s=>({windowId:s.windowId,messageId:s.messageId,quote:s.text}));return {groups:[{members:objects.map(o=>o.entityId),evidence}],decisions:[{left:'entity-0',right:'entity-2',verdict:'different',evidence}]};})});
  assert.equal(applyIdentityDecisions(objects,decisions).entities.length,3);
});

test('revoking a decision invalidates pair results and blocks rephrased reinstatement', async (t) => {
  const {store,objects}=fixture(t,2);const candidates=[{left:objects[0],right:objects[1]}];let calls=0;
  const model=async input=>{calls+=1;return pairDecisions(JSON.parse(input.userPrompt),'same');};
  const first=await compareCandidates(candidates,{context:context(store,model)});store.revokeDecision(first[0].id);
  const repeated=await compareCandidates(candidates,{context:context(store,model)});
  assert.equal(calls,2);assert.equal(repeated[0].verdict,'uncertain');
});

test('global lookup recovers a far unnamed person by requesting original catalog evidence', async (t) => {
  const {store,objects}=fixture(t,2);objects[0].name='';objects[0].mention='role-a';objects[0].aliases=[];objects[1].aliases=[];
  let calls=0;
  const ctx=context(store,async args=>{
    calls+=1;const input=JSON.parse(args.userPrompt);
    if (!input.additional) return {requests:[{entityId:'entity-0',offset:0}]};
    const refs=[...input.sources,...input.additional.flatMap(p=>p.sources||[])];
    return {decisions:[{left:'entity-0',right:'entity-1',verdict:'same',name:'person-1',evidence:refs.map(s=>({windowId:s.windowId,messageId:s.messageId,quote:s.text}))}]};
  });
  const decisions=await compareIdentityDirectory(objects,new Set(['entity-1']),[],ctx);
  assert.equal(calls,2);assert.equal(decisions[0].verdict,'same');assert.equal(applyIdentityDecisions(objects,decisions).entities.length,1);
});

test('global directory pages preserve every eligible catalog entry without a top-K cutoff', (t) => {
  const {store,objects}=fixture(t,500);const ctx=context(store,async()=>({decisions:[]}));
  const batches=planIdentityDirectoryRequests(objects,new Set(['entity-0']),[],ctx);
  const ids=new Set(batches.flatMap(batch=>batch.input.catalogIds));assert.equal(ids.size,500);
  assert.ok(batches.length>1);
});

test('source grounding reuses split parents and validates each quote against actual user text', async (t) => {
  const {store,objects}=fixture(t,4,true);objects.forEach(object=>object.observations[0].evidence=[]);let calls=0;
  const args={store,runId:'run-synthetic',config:{},modelInfo:{contextWindow:32768},callJson:async args=>{
    calls+=1;const input=JSON.parse(args.userPrompt);if(input.observations.length>2)throw Object.assign(new Error('truncated'),{code:'WORK_MODEL_TRUNCATED'});
    return {anchors:input.observations.map(o=>({observationId:o.observationId,evidence:[{messageId:'message-shared',quote:o.name}]}))};
  }};
  const result=await groundIdentitySources(objects,args);assert.equal(result.stats.repairedObservations,4);assert.equal(calls,3);
  await groundIdentitySources(objects,args);assert.equal(calls,3);
});

test('source grounding keeps malformed single-observation output pending and retryable', async (t) => {
  const {store,objects}=fixture(t,1);objects[0].observations[0].evidence=[];let calls=0;
  const args={store,runId:'run-invalid-json',config:{},modelInfo:{contextWindow:32768},callJson:async()=>{
    calls+=1;throw Object.assign(new Error('synthetic malformed JSON'),{code:'WORK_MODEL_INVALID_JSON'});
  }};
  const result=await groundIdentitySources(objects,args);
  assert.equal(calls,2);assert.equal(result.stats.outputFallbacks,1);
  assert.equal(result.entities[0].identityEvidenceStatus,'pending-source');
  await groundIdentitySources(objects,args);assert.equal(calls,4,'failed formatting is not cached as a completed grounding result');
});

test('source grounding covers long original messages and refuses hallucinated quotations', async (t) => {
  const {store,objects}=fixture(t,1),window=store.getWindow('window-0');
  window.messages[0].text='start-marker '+Array.from({length:16000},(_,i)=>`word-${i}`).join(' ')+' end-marker';window.messages[0].rangeEnd=window.messages[0].text.length;window.text=window.messages[0].text;store.saveWindow(window);
  objects[0].observations[0].evidence=[];
  const batches=planIdentityGrounding(objects,store,{contextWindow:32768});
  assert.ok(batches.length>1);assert.ok(batches[0].input.messages[0].text.includes('start-marker'));assert.ok(batches.at(-1).input.messages.at(-1).text.includes('end-marker'));
  const result=await groundIdentitySources(objects,{store,runId:'run',config:{},modelInfo:{contextWindow:32768},callJson:async()=>({anchors:[{observationId:'observation-0',evidence:[{quote:'invented quote'}]}]})});
  assert.equal(result.stats.repairedObservations,0);
});

test('incremental event indexing preserves participants, dates and explicit back references', () => {
  const events=[{eventId:'a',windowId:'a',entityIds:['person-a'],title:'planning meeting',date:'2026-01-01'},
    {eventId:'b',windowId:'b',entityIds:['person-a'],title:'planning meeting',date:'2026-01-01'},
    {eventId:'c',windowId:'c',entityIds:['person-a'],title:'planning meeting',date:'2026-01-02'},
    {eventId:'d',windowId:'d',entityIds:['person-b'],title:'planning meeting',date:'2026-01-01'}];
  const candidates=buildEventCandidates(events,new Set(['b']));assert.equal(candidates.length,1);assert.equal(candidates[0].right.eventId,'a');
});


test('an ungrounded endpoint and a fictional endpoint cannot become confirmed relationships', async (t) => {
  const {store}=fixture(t,1);
  const window=store.getWindow('window-0');
  const norm={entities:[{entityId:'local-a',name:'invented-label',type:'person'}],events:[],facts:[{subjectId:'local-a',subject:'invented-label',predicate:'city',object:'place-a',quote:window.text}]};
  const callJson=async ({systemPrompt,userPrompt})=>systemPrompt.includes('全窗口记忆遗漏核对 AI')?{checkedWindowId:JSON.parse(userPrompt).windowId,missing:{},rejectedObservationIds:[]}:{anchors:[],decisions:[]};
  const first=await reconcileImport({items:[{seg:window,card:norm}],normalize:normalizeExtractedCard,store,runId:'run',config:{},modelInfo:{contextWindow:32768},callJson});
  assert.equal(first.facts[0].resolution,'unverified');assert.equal(isConfirmedImportFact(first.facts[0]),false);
  const fictional=structuredClone(norm);fictional.entities[0]={entityId:'local-a',name:'person-0',type:'person',contextKind:'fictional',quote:window.text};fictional.facts[0].subject='person-0';
  const second=await reconcileImport({items:[{seg:window,card:fictional}],normalize:normalizeExtractedCard,store,runId:'run-fiction',config:{},modelInfo:{contextWindow:32768},callJson});
  assert.equal(second.facts[0].contextKind,'fictional');assert.equal(isConfirmedImportFact(second.facts[0]),false);
});


test('small model contexts reserve enough input and cap identity output', async (t) => {
  const {store,objects}=fixture(t,2);let maxTokens=0;
  const ctx=context(store,async args=>{maxTokens=args.maxTokens;return pairDecisions(JSON.parse(args.userPrompt));},{modelInfo:{contextWindow:8192,maxOutputTokens:4096}});
  await compareCandidates([{left:objects[0],right:objects[1]}],{context:ctx});
  assert.ok(ctx.inputLimit>=1200);assert.equal(maxTokens,2048);
});
