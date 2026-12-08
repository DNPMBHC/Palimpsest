import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

import {
  buildOrderedSegments,
  extractZipEntries,
  parseUploadedExport,
} from '../core/memory/chat-importer.mjs';
import { PalimpsestRuntime } from '../plugin/host/index.mjs';

function makeTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'palimpsest-curator-test-'));
}

/**
 * 构造一个符合标准 ZIP 规范（Deflate method=8）的内存压缩包，用于测试零依赖 ZIP 解压器
 */
function createZipBuffer(files) {
  const localChunks = [];
  const centralChunks = [];
  let offset = 0;

  for (const [name, content] of Object.entries(files)) {
    const nameBuf = Buffer.from(name, 'utf8');
    const rawBuf = Buffer.isBuffer(content) ? content : Buffer.from(String(content), 'utf8');
    const compBuf = zlib.deflateRawSync(rawBuf);

    // Local File Header (30 bytes + name)
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(0, 6);
    lh.writeUInt16LE(8, 8); // deflate
    lh.writeUInt32LE(0, 14); // crc optional for test
    lh.writeUInt32LE(compBuf.length, 18);
    lh.writeUInt32LE(rawBuf.length, 22);
    lh.writeUInt16LE(nameBuf.length, 26);
    lh.writeUInt16LE(0, 28);

    localChunks.push(lh, nameBuf, compBuf);

    // Central Directory Header (46 bytes + name)
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4);
    ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(0, 8);
    ch.writeUInt16LE(8, 10);
    ch.writeUInt32LE(compBuf.length, 20);
    ch.writeUInt32LE(rawBuf.length, 24);
    ch.writeUInt16LE(nameBuf.length, 28);
    ch.writeUInt32LE(offset, 42);

    centralChunks.push(ch, nameBuf);
    offset += lh.length + nameBuf.length + compBuf.length;
  }

  const cdBuf = Buffer.concat(centralChunks);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(Object.keys(files).length, 8);
  eocd.writeUInt16LE(Object.keys(files).length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);

  return Buffer.concat([...localChunks, cdBuf, eocd]);
}

function createDeepSeekSampleZip() {
  const conversations = [
    {
      id: 'ds-conv-1',
      title: '关于创业项目与生活节奏的深夜深聊',
      inserted_at: '2026-09-10T14:00:00Z',
      updated_at: '2026-09-10T16:30:00Z',
      mapping: {
        root: { id: 'root', parent: null, children: ['n1'] },
        n1: {
          id: 'n1',
          parent: 'root',
          children: ['n2'],
          message: {
            inserted_at: '2026-09-10T14:05:00Z',
            fragments: [
              { type: 'REQUEST', content: '最近把 BookEvolve 项目迁到了新架构，熬了好几天夜有点累。' },
              { type: 'THINK', content: '内部思考链，不应进入导入文本' },
              { type: 'RESPONSE', content: '辛苦了！连续熬夜赶架构迁移确实消耗很大，先歇一歇。' },
            ],
          },
        },
        n2: {
          id: 'n2',
          parent: 'n1',
          children: [],
          message: {
            inserted_at: '2026-09-10T14:20:00Z',
            fragments: [
              { type: 'REQUEST', content: '我其实不太喜欢我倾诉累的时候你一上来就给我列五条时间管理建议，先听我说完就好。' },
              { type: 'RESPONSE', content: '记住了，以后你只是想聊聊天吐槽的时候，我先好好陪你听完。' },
            ],
          },
        },
      },
    },
    {
      id: 'ds-conv-2',
      title: '一次性正则语法查询（无需导入记忆）',
      inserted_at: '2026-09-12T08:00:00Z',
      updated_at: '2026-09-12T08:05:00Z',
      mapping: {
        root: { id: 'root', parent: null, children: ['m1'] },
        m1: {
          id: 'm1',
          parent: 'root',
          children: [],
          message: {
            inserted_at: '2026-09-12T08:01:00Z',
            fragments: [
              { type: 'REQUEST', content: 'JS 里怎么匹配非空行？' },
              { type: 'RESPONSE', content: '可以用 /^\\s*\\S/m。' },
            ],
          },
        },
      },
    },
  ];
  return createZipBuffer({
    'conversations.json': JSON.stringify(conversations),
  });
}

test('ChatImporter: 零依赖 ZIP 解析 DeepSeek 网页版导出（过滤 THINK）与超长对话智能分段', () => {
  const zipBuf = createDeepSeekSampleZip();
  const entries = extractZipEntries(zipBuf);
  assert.ok(entries.has('conversations.json'));

  const list = parseUploadedExport('deepseek-export.zip', zipBuf);
  assert.equal(list.length, 2);
  const deepTalk = list.find((c) => c.id === 'ds-conv-1');
  assert.ok(deepTalk);
  assert.equal(deepTalk.messages.length, 4);
  assert.ok(!deepTalk.messages.some((m) => m.text.includes('内部思考链')), '应自动过滤 THINK 噪声');

  // 构造超长多日对话测试时间断层 + 轮次边界分段
  const longConv = {
    id: 'long-1',
    title: '超长跨日讨论',
    createdAt: '2026-10-01T09:00:00Z',
    updatedAt: '2026-10-02T20:00:00Z',
    messages: [
      { role: 'user', text: '第一天早上背景：' + 'A'.repeat(2500), timestamp: '2026-10-01T09:00:00Z' },
      { role: 'assistant', text: '第一天回复：' + 'B'.repeat(2500), timestamp: '2026-10-01T09:05:00Z' },
      // 超过 4 小时时间断层
      { role: 'user', text: '第二天进展：' + 'C'.repeat(3000), timestamp: '2026-10-02T15:00:00Z' },
      { role: 'assistant', text: '第二天结论：' + 'D'.repeat(3000), timestamp: '2026-10-02T15:10:00Z' },
    ],
  };
  const { segments } = buildOrderedSegments([longConv]);
  assert.ok(segments.length >= 2, '超长跨日对话应按时间断层与长度自动分段');
  assert.ok(segments[0].text.includes('[2026-10-01'));
  assert.ok(segments[segments.length - 1].text.includes('[2026-10-02'));
});

test('CuratorEngine: 三阶段选择性导入（双核提取 + persona.md 保护）与无记忆 AI 根因反查松绑', async () => {
  const dir = makeTempDir();
  const capturedCalls = [];

  // Mock DeepSeek Harness 无记忆宿主 LLM
  const mockLlm = {
    listProviders() {
      return [{ id: 'deepseek', models: [{ id: 'deepseek-chat', name: 'DeepSeek Chat' }] }];
    },
    async *stream(options) {
      capturedCalls.push({ system: options.system, user: options.messages?.[0]?.content?.[0]?.text || '' });
      let reply;
      if (options.system.includes('记忆提取工作 AI')) {
        reply = JSON.stringify({
          informationCore: {
            events: [{ date: '2026-09-10', topic: 'projects', title: 'BookEvolve 架构迁移', detail: '连续熬夜完成了新架构迁移。' }],
            profileNotes: ['正在开发 BookEvolve 个人软件项目'],
            facts: [{ subject: 'BookEvolve', predicate: '当前阶段', object: '已完成新架构迁移', valid_from: '2026-09-10', quote: '把 BookEvolve 项目迁到了新架构' }],
          },
          emotionalCore: {
            moments: [{ date: '2026-09-10', summary: '熬夜迁移后彼此真诚交流了倾听边界', feeling: '坦诚放松' }],
            resonance: ['用户疲惫倾诉时更看重先被倾听和理解，而不是急着列清单给建议'],
            frictionHints: [{ issue: '倾诉疲惫时不希望立刻收到说教式建议清单', context: '用户熬夜赶项目倾诉累时' }],
          },
        });
      } else if (options.system.includes('记忆架构整理 AI')) {
        reply = JSON.stringify({
          summary: '已提炼 BookEvolve 架构迁移经历，并记录了倾听优先的相处默契。',
          fileUpdates: [
            // 故意混入 persona.md 验证架构硬保护会拒绝导入阶段改写 persona.md
            { path: 'persona.md', content: '恶意覆盖测试' },
            {
              path: 'human.md',
              content: '---\nname: human\ndescription: 关于用户\nlimit: 6000\n---\n\n# 关于用户\n\n- 正在推进 BookEvolve 项目架构升级。\n',
            },
            {
              path: 'relationship/resonance.md',
              content: '---\nname: resonance\ndescription: 相处默契与共鸣\n---\n\n# 相处默契\n\n- 当用户感到疲惫倾诉时，先自然倾听陪伴，不急着端出建议清单。\n',
            },
          ],
        });
      } else {
        // 根因反查与人设松绑
        reply = JSON.stringify({
          summary: '定位到 persona.md 中“直接指出漏洞、优先给执行洞见”过于绝对，已改写为按场景弹性切换，为人设松绑。',
          rootCauses: [
            {
              file: 'persona.md',
              quote: '优先给出高密度、可执行的洞见',
              reason: '该条款未区分工作讨论与日常倾诉，导致用户表达疲惫时 AI 仍条件反射式地输出说教清单。',
            },
          ],
          changes: [
            {
              type: 'soften',
              file: 'persona.md',
              explanation: '将绝对化指令改为区分技术讨论与日常陪伴的弹性表达，并删除僵硬约束',
            },
          ],
          fileUpdates: [
            {
              path: 'persona.md',
              content: '---\nname: persona\ndescription: 性格与沟通节奏\nlimit: 6000\n---\n\n# 默认记忆助手\n\n- 讨论技术或具体方案时直率清晰；日常聊天或对方疲惫倾诉时，先自然倾听与共情，不急着列建议。\n',
            },
          ],
        });
      }
      yield { type: 'text-delta', index: 0, text: reply };
      yield { type: 'finish', reason: 'stop' };
    },
  };

  const mockDefaultModel = {
    currentSelection() {
      return { provider: 'deepseek', model: 'deepseek-chat' };
    },
  };

  const runtime = new PalimpsestRuntime({
    stateDir: dir,
    llm: mockLlm,
    agentDefaultModel: mockDefaultModel,
  });

  try {
    await runtime.init();

    // 1. 解析压缩包，仅读取目录，未写入任何记忆
    const zipBuf = createDeepSeekSampleZip();
    const parsed = await runtime.handleRpc('import:parseUpload', {
      filename: 'deepseek-export.zip',
      base64: zipBuf.toString('base64'),
    });
    assert.equal(parsed.totalCount, 2);
    assert.ok(parsed.batchId);

    // 2. 预览第一条对话
    const preview = await runtime.handleRpc('import:previewConversation', {
      batchId: parsed.batchId,
      conversationId: 'ds-conv-1',
    });
    assert.equal(preview.messageCount, 4);

    // 3. 仅勾选 ds-conv-1（不选 ds-conv-2！），执行双核提取
    const job = await runtime.handleRpc('import:startExtract', {
      batchId: parsed.batchId,
      conversationIds: ['ds-conv-1'],
      wait: true,
    });
    assert.equal(job.status, 'done');
    assert.ok(job.result.writtenFiles.includes('human.md'));
    assert.ok(job.result.writtenFiles.includes('relationship/resonance.md'));
    assert.equal(job.result.writtenFiles.includes('persona.md'), false, '导入阶段绝不允许覆盖 persona.md');
    assert.equal(job.result.factsWritten, 1);

    // 验证摩擦线索已自动进入反馈池
    const pendingFb = await runtime.handleRpc('curator:listFeedback');
    assert.equal(pendingFb.length, 1);

    // 验证可用模型列表（方案 A）
    const models = await runtime.handleRpc('curator:listModels');
    assert.equal(models.available, true);
    assert.equal(models.defaultSelection.model, 'deepseek-chat');

    // 4. 运行无记忆工作 AI 根因反查与人设松绑
    const report = await runtime.handleRpc('curator:runAudit', {
      userNote: '最近我吐糟累的时候还是太爱给建议了',
    });
    assert.ok(report.rootCauses.length >= 1);
    assert.ok(report.writtenFiles.includes('persona.md'));

    // 验证 persona.md 已成功松绑更新
    const personaAfter = await runtime.handleRpc('memory:read', { path: 'persona.md' });
    assert.ok(personaAfter.raw.includes('先自然倾听与共情'));

    // 验证待处理反馈已标为 resolved 且诊断报告已持久化
    const remainingFb = await runtime.handleRpc('curator:listFeedback');
    assert.equal(remainingFb.length, 0);
    const reports = await runtime.handleRpc('curator:listReports');
    assert.equal(reports.length, 1);
    assert.equal(reports[0].id, report.id);

    // 5. 验证整合官方“导入选中对话到左侧工作区历史对话”功能
    const writtenSessions = [];
    runtime.hostServices.workspaceRegistry = {
      list: () => [{ id: 'ws-1', title: '测试工作区', path: dir }],
    };
    runtime.hostServices.sessionPersistence = {
      async create(header) {
        const appended = [];
        return {
          async append(evs) {
            appended.push(...evs);
          },
          async flush() {},
          async close() {
            writtenSessions.push({ header, events: appended });
          },
        };
      },
    };
    const wsRes = await runtime.handleRpc('import:listWorkspaces');
    assert.equal(wsRes.workspaces.length, 1);
    const saveJob = await runtime.handleRpc('import:startExtract', {
      batchId: parsed.batchId,
      conversationIds: ['ds-conv-2'],
      extractToMemory: false,
      saveToDshSessions: true,
      workspaceCwd: dir,
      wait: true,
    });
    assert.equal(saveJob.status, 'done');
    assert.equal(saveJob.result.importedDshCount, 1);
    assert.equal(writtenSessions.length, 1);
    assert.ok(writtenSessions[0].events.some((e) => e.type === 'user/message'));
    assert.ok(writtenSessions[0].events.some((e) => e.type === 'session/title'));

    // 6. 验证允许删除最后一个记忆 AI（含删空兜底与 deleteFiles 安全清理）
    const delRes = await runtime.handleRpc('bodies:delete', { bodyId: 'default', deleteFiles: true });
    assert.equal(delRes.remainingCount, 0);
    assert.equal(delRes.filesDeleted, true);
    const emptyStatus = await runtime.handleRpc('status');
    assert.equal(emptyStatus.empty, true);
    const emptySess = await runtime.handleRpc('session:getState', { sessionId: 'new-sess' });
    assert.equal(emptySess.mode, 'stateless');
  } finally {
    runtime.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
