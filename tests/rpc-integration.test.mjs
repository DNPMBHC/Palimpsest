import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { WorkspaceService } from '../core/workspace-service.mjs';
import { createWebServer } from '../server/web-server.mjs';

test('Web RPC + SSE 全链路集成测试', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'palimpsest-rpc-test-'));
  const service = new WorkspaceService({ dataDir: tmpDir });
  await service.init();
  const web = createWebServer(service, { host: '127.0.0.1', port: 0 });
  const { url } = await web.start();

  const rpc = async (method, params = {}) => {
    const res = await fetch(`${url}/api/rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method, params }),
    });
    const json = await res.json();
    assert.equal(json.ok, true, `RPC ${method} failed: ${json.error}`);
    return json.result;
  };

  // 1. Health check
  const health = await (await fetch(`${url}/api/health`)).json();
  assert.equal(health.ok, true);
  assert.equal(health.app, 'Palimpsest');

  // 2. Bootstrap
  const boot = await rpc('app:bootstrap');
  assert.equal(boot.appName, 'Palimpsest');
  assert.ok(boot.stats.memoryFiles >= 3);

  // 3. Memory Write + Hybrid Search + Graph + History
  await rpc('memory:write', {
    path: 'projects/alpha.md',
    content: '---\nname: alpha\ndescription: Alpha 核心实验\n---\n\n# Alpha 实验\n\n使用重卷记忆引擎完成多跳联想。\n',
    commitMessage: 'test: add alpha',
  });
  const search = await rpc('memory:search', { query: '重卷记忆引擎' });
  assert.ok(search.results.some((r) => r.path === 'projects/alpha.md'));

  const graph = await rpc('memory:graph');
  assert.ok(graph.nodes.some((n) => n.path === 'projects/alpha.md'));

  const history = await rpc('memory:history');
  assert.ok(history.commits.length >= 2);
  const diff = await rpc('memory:commitDiff', { hash: history.commits[0].hash });
  assert.ok(diff.files.length >= 1);

  // 4. Temporal Facts
  await rpc('facts:upsert', {
    subject: 'Alpha',
    predicate: '状态',
    object: '验证中',
    sourcePath: 'projects/alpha.md',
  });
  const facts = await rpc('facts:list', { status: 'active' });
  assert.ok(facts.some((f) => f.subject === 'Alpha' && f.object === '验证中'));

  // 5. Vault 脱敏与插值
  const secrets = await rpc('vault:set', { key: 'DEMO_TOKEN', value: 'super-secret-value-999', note: '测试凭据' });
  assert.equal(secrets.length, 1);
  assert.ok(!secrets[0].masked.includes('super-secret'));
  assert.equal(service.store.interpolateSecrets('Bearer ${secret:DEMO_TOKEN}'), 'Bearer super-secret-value-999');

  // 6. Skills + Schedules
  const skills = await rpc('skills:list');
  assert.ok(skills.some((s) => s.name === 'memory-curator'));

  const schedules = await rpc('schedules:save', {
    name: '每晚梦境整理',
    kind: 'dream',
    cron: '0 23 * * *',
    prompt: '回顾今日记忆并补全双向链接',
  });
  assert.equal(schedules.length, 1);
  assert.ok(schedules[0].nextRunAt);

  // 7. Global Search
  const gs = await rpc('app:globalSearch', { query: 'Alpha' });
  assert.ok(gs.memory.length >= 1);
  assert.ok(gs.facts.length >= 1);

  await web.stop();
  await service.shutdown();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});
