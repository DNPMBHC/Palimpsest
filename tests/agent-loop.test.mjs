import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { WorkspaceService } from '../core/workspace-service.mjs';
import { pruneLongToolOutput } from '../core/agent-loop.mjs';

function startMockServer(handler) {
  return new Promise((resolve) => {
    const server = http.createServer(async (req, res) => {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
      await handler(req, res, body);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${addr.port}`,
        close: () => new Promise((r) => server.close(r)),
      });
    });
  });
}

function sendSse(res, payloads, { doneMarker = true } = {}) {
  res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8' });
  for (const p of payloads) {
    res.write(`data: ${JSON.stringify(p)}\n\n`);
  }
  if (doneMarker) res.write('data: [DONE]\n\n');
  res.end();
}

test('OpenAI 协议端到端: 503 重试 + 前缀冻结(Cache命中) + 并行只读工具 + 审批恢复', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'palimpsest-agent-oai-'));
  let reqCount = 0;
  const capturedSystemPrompts = [];
  const capturedLastUsers = [];

  const mock = await startMockServer((req, res, body) => {
    reqCount += 1;
    capturedSystemPrompts.push(body.messages?.[0]?.content || '');
    const users = (body.messages || []).filter((m) => m.role === 'user');
    capturedLastUsers.push(users[users.length - 1]?.content || '');

    // 第 1 次故意 503，验证指数退避重试
    if (reqCount === 1) {
      res.writeHead(503, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: { message: 'temporary overload' } }));
      return;
    }
    // 第 2 次：同轮调用 2 个并行只读工具（memory_read）+ 1 个需审批排他工具（write_workspace_file）
    if (reqCount === 2) {
      sendSse(res, [
        { choices: [{ delta: { reasoning_content: '并行读取记忆并写入工作区文件' } }] },
        {
          choices: [
            {
              delta: {
                tool_calls: [
                  {
                    index: 0,
                    id: 'call_read_1',
                    function: { name: 'memory_read', arguments: JSON.stringify({ path: 'persona.md' }) },
                  },
                  {
                    index: 1,
                    id: 'call_read_2',
                    function: { name: 'memory_read', arguments: JSON.stringify({ path: 'human.md' }) },
                  },
                  {
                    index: 2,
                    id: 'call_write_1',
                    function: {
                      name: 'write_workspace_file',
                      arguments: JSON.stringify({ path: 'hello.txt', content: 'Palimpsest OK' }),
                    },
                  },
                ],
              },
            },
          ],
        },
      ]);
      return;
    }
    // 第 3 次（第 1 轮最终答复）：返回缓存命中统计
    if (reqCount === 3) {
      sendSse(res, [
        { choices: [{ delta: { content: '已完成并行读取与 hello.txt 写入' } }] },
        {
          choices: [{ delta: {}, finish_reason: 'stop' }],
          usage: { prompt_tokens: 1000, prompt_cache_hit_tokens: 820, completion_tokens: 24, total_tokens: 1024 },
        },
      ]);
      return;
    }
    // 第 4 次（第 2 轮对话）：用于验证两轮之间 messages[0] 系统前缀字节完全一致！
    sendSse(res, [
      { choices: [{ delta: { content: '第二轮高命中缓存答复' } }] },
      {
        choices: [{ delta: {}, finish_reason: 'stop' }],
        usage: { prompt_tokens: 1200, prompt_cache_hit_tokens: 1080, completion_tokens: 16, total_tokens: 1216 },
      },
    ]);
  });

  const service = new WorkspaceService({ dataDir: tmpDir });
  await service.init();
  service.store.updateConfig({
    api: {
      protocol: 'openai',
      baseUrl: `${mock.baseUrl}/v1`,
      apiKey: 'mock-key-123456',
      model: 'mock-model',
    },
    approval: { policy: 'ask' },
  });

  const conv = service.store.createConversation({ title: '测试会话' });
  const receivedEvents = [];

  service.subscribe((ev) => {
    receivedEvents.push(ev);
    if (ev.type === 'approval_required') {
      setTimeout(() => service.agentLoop.resolveApproval(ev.approvalId, 'allow_once'), 15);
    }
  });

  const r1 = await service.agentLoop.sendMessage({ convId: conv.id, content: '请读取记忆并写 hello.txt' });
  assert.equal(r1.content, '已完成并行读取与 hello.txt 写入');
  assert.ok(receivedEvents.some((e) => e.type === 'retry'));
  assert.ok(receivedEvents.some((e) => e.type === 'approval_required'));
  assert.ok(receivedEvents.some((e) => e.type === 'tool_result' && e.event?.parallel === true), '2个只读工具应并行执行');

  // 第 2 轮发送，验证冻结 System 前缀字节 100% 不变 & 动态 reminder 在 user 尾部
  const r2 = await service.agentLoop.sendMessage({ convId: conv.id, content: '继续聊聊' });
  assert.equal(r2.content, '第二轮高命中缓存答复');
  assert.equal(capturedSystemPrompts[1], capturedSystemPrompts[3], '跨轮次 System Prompt 必须字节冻结以保障 KV Cache 命中');
  assert.ok(!capturedSystemPrompts[1].includes('当前本地时间'), '冻结 system 不应包含动态时间戳');
  assert.ok(capturedLastUsers[1].includes('<system-reminder>'), '动态上下文应通过尾部 <system-reminder> 注入');

  const stats = service.agentLoop.getSessionStats(conv.id);
  assert.ok(stats.cacheHitPercent >= 80, `期望高缓存命中率，实际 ${stats.cacheHitPercent}%`);

  const written = fs.readFileSync(path.join(service.store.resolveWorkspaceDir(), 'hello.txt'), 'utf8');
  assert.equal(written, 'Palimpsest OK');

  await service.shutdown();
  await mock.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('Anthropic & Gemini 原生协议流式调用与缓存遥测', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'palimpsest-multi-proto-'));
  let capturedAnthropicBody = null;
  let capturedGeminiBody = null;

  const mock = await startMockServer((req, res, body) => {
    if (req.url.includes('/messages')) {
      capturedAnthropicBody = body;
      sendSse(
        res,
        [
          { type: 'message_start', message: { usage: { input_tokens: 120, cache_read_input_tokens: 880, cache_creation_input_tokens: 0 } } },
          { type: 'content_block_start', index: 0, content_block: { type: 'thinking' } },
          { type: 'content_block_delta', index: 0, delta: { type: 'thinking_delta', thinking: 'Claude 思考中' } },
          { type: 'content_block_start', index: 1, content_block: { type: 'text' } },
          { type: 'content_block_delta', index: 1, delta: { type: 'text_delta', text: 'Anthropic 原生协议响应成功' } },
          { type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 20 } },
        ],
        { doneMarker: false }
      );
      return;
    }
    if (req.url.includes(':streamGenerateContent')) {
      capturedGeminiBody = body;
      sendSse(
        res,
        [
          {
            candidates: [{ content: { parts: [{ text: 'Gemini 原生协议响应成功' }] }, finishReason: 'STOP' }],
            usageMetadata: { promptTokenCount: 600, cachedContentTokenCount: 450, candidatesTokenCount: 15, totalTokenCount: 615 },
          },
        ],
        { doneMarker: false }
      );
      return;
    }
    res.writeHead(404);
    res.end();
  });

  const service = new WorkspaceService({ dataDir: tmpDir });
  await service.init();

  // 1) Anthropic 协议测试
  service.store.updateConfig({
    api: { protocol: 'anthropic', baseUrl: mock.baseUrl, apiKey: 'ant-mock-key', model: 'claude-sonnet-4-5' },
  });
  const convA = service.store.createConversation({ title: 'Anthropic 测试' });
  const resA = await service.agentLoop.sendMessage({ convId: convA.id, content: '你好 Claude' });
  assert.equal(resA.content, 'Anthropic 原生协议响应成功');
  assert.deepEqual(capturedAnthropicBody.system[0].cache_control, { type: 'ephemeral' }, 'Anthropic 冻结 system 必须带 cache_control');
  assert.equal(resA.metrics.cacheHitPercent, 88);

  // 2) Gemini 协议测试
  service.store.updateConfig({
    api: { protocol: 'gemini', baseUrl: mock.baseUrl, apiKey: 'gem-mock-key', model: 'gemini-2.5-flash' },
  });
  const convG = service.store.createConversation({ title: 'Gemini 测试' });
  const resG = await service.agentLoop.sendMessage({ convId: convG.id, content: '你好 Gemini' });
  assert.equal(resG.content, 'Gemini 原生协议响应成功');
  assert.ok(capturedGeminiBody.systemInstruction?.parts?.[0]?.text, 'Gemini 应传递 systemInstruction');
  assert.equal(resG.metrics.cacheHitPercent, 75);

  await service.shutdown();
  await mock.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('无损工具输出修剪器: 超阈值头尾保留且不截断 Unicode 代理对', () => {
  const longText = '开始😀'.repeat(3200) + '结尾🎯';
  const res = pruneLongToolOutput(longText);
  assert.equal(res.pruned, true);
  assert.ok(res.savedChars > 0);
  assert.ok(res.text.includes('middle pruned'));
  assert.ok(res.text.endsWith('结尾🎯'));

  const shortRes = pruneLongToolOutput('短文本不修剪');
  assert.equal(shortRes.pruned, false);
});
