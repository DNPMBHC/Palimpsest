import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { WorkspaceService } from '../core/workspace-service.mjs';

function startMockOpenAiServer(handler) {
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
        url: `http://127.0.0.1:${addr.port}/v1`,
        close: () => new Promise((r) => server.close(r)),
      });
    });
  });
}

function sendSse(res, chunks) {
  res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8' });
  for (const c of chunks) {
    res.write(`data: ${JSON.stringify(c)}\n\n`);
  }
  res.write('data: [DONE]\n\n');
  res.end();
}

test('AgentLoop 端到端: 503 自动退避重试 + 思考流 + 工具审批恢复 + JSONL 落盘', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'palimpsest-agent-test-'));
  let reqCount = 0;

  const mock = await startMockOpenAiServer((req, res) => {
    reqCount += 1;
    // 第 1 次故意返回 503，验证指数退避重试
    if (reqCount === 1) {
      res.writeHead(503, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: { message: 'temporary overload' } }));
      return;
    }
    // 第 2 次（重试成功）：返回思考流 + 工具调用 write_workspace_file（应触发审批挂起）
    if (reqCount === 2) {
      sendSse(res, [
        { choices: [{ delta: { reasoning_content: '需要先在工作区创建 hello.txt 文件' } }] },
        {
          choices: [
            {
              delta: {
                tool_calls: [
                  {
                    index: 0,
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
    // 第 3 次：拿到工具结果后输出最终答复
    sendSse(res, [
      { choices: [{ delta: { content: '已完成文件写入：hello.txt' } }] },
      { choices: [{ delta: {}, finish_reason: 'stop' }], usage: { prompt_tokens: 120, completion_tokens: 18, total_tokens: 138 } },
    ]);
  });

  const service = new WorkspaceService({ dataDir: tmpDir });
  await service.init();
  service.store.updateConfig({
    providers: [
      {
        id: 'mock-openai',
        name: 'Mock OpenAI',
        kind: 'openai-compatible',
        baseUrl: mock.url,
        apiKey: 'mock-key-123456',
        models: ['mock-model'],
        defaultModel: 'mock-model',
      },
    ],
    routing: {
      chat: { providerId: 'mock-openai', model: 'mock-model' },
      dream: { providerId: 'mock-openai', model: 'mock-model' },
    },
    approval: { policy: 'ask' },
  });

  const conv = service.store.createConversation({ title: '测试会话' });
  const receivedEvents = [];

  service.subscribe((ev) => {
    receivedEvents.push(ev);
    if (ev.type === 'approval_required') {
      // 模拟用户在前端点击「允许一次」
      setTimeout(() => {
        service.agentLoop.resolveApproval(ev.approvalId, 'allow_once');
      }, 20);
    }
  });

  const result = await service.agentLoop.sendMessage({ convId: conv.id, content: '帮我写个 hello.txt' });
  assert.equal(result.content, '已完成文件写入：hello.txt');
  assert.ok(receivedEvents.some((e) => e.type === 'retry'), '应触发 503 自动退避重试事件');
  assert.ok(receivedEvents.some((e) => e.type === 'approval_required'), '写工作区文件应触发审批门控');
  assert.ok(receivedEvents.some((e) => e.type === 'reasoning_delta'), '应收到思考流 delta');

  // 确认文件真实写入
  const written = fs.readFileSync(path.join(service.store.resolveWorkspaceDir(), 'hello.txt'), 'utf8');
  assert.equal(written, 'Palimpsest OK');

  // 确认完整事件流已落盘 JSONL
  const persisted = service.store.readConversationEvents(conv.id);
  assert.ok(persisted.some((e) => e.type === 'user'));
  assert.ok(persisted.some((e) => e.type === 'reasoning'));
  assert.ok(persisted.some((e) => e.type === 'tool_call' && e.name === 'write_workspace_file'));
  assert.ok(persisted.some((e) => e.type === 'approval' && e.decision === 'allow_once'));
  assert.ok(persisted.some((e) => e.type === 'assistant' && e.content.includes('hello.txt')));

  await service.shutdown();
  await mock.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});
