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
import { extractJsonObject, normalizeExtractedCard } from '../core/memory/curator-engine.mjs';

function importStageFixture(system, messages = []) {
  const prompt = messages[0]?.content?.[0]?.text || '';
  if (system?.includes('全窗口记忆遗漏核对 AI')) {
    const input = JSON.parse(prompt);
    return { checkedWindowId: input.windowId, missing: {}, rejectedObservationIds: [] };
  }
  if (system?.includes('身份原文定位 AI')) {
    const input = JSON.parse(prompt);
    return { anchors: input.observations.flatMap((observation) => {
      const message = input.messages.find((message) => observation.name && message.text.includes(observation.name));
      return message ? [{ observationId: observation.observationId, evidence: [{ messageId: message.messageId, quote: observation.name }] }] : [];
    }) };
  }
  if (system?.includes('身份的证据对照 AI')) {
    const input = JSON.parse(prompt);
    const objects = new Map((input.objects || []).map((object) => [object.id, { ...object,
      sources: (object.sourceIds || []).map((id) => input.sources.find((source) => source.id === id)).filter(Boolean) }]));
    const pairs = Array.isArray(input) ? input : (input.candidates || []).map((pair) => ({ left: objects.get(pair.left), right: objects.get(pair.right) }));
    return { decisions: pairs.map(({ left, right }) => {
      const refs = [left, right].map((object) => object.sources.find((source) => source.role === 'user' && source.text.includes(object.name)));
      const same = left.name && left.name === right.name && refs.every(Boolean);
      return { left: left.id, right: right.id, verdict: same ? 'same' : 'uncertain', evidence: same ? refs.map((source) => ({ windowId: source.windowId, messageId: source.messageId, quote: source.text })) : [] };
    }), requests: [] };
  }
  if (system?.includes('事件证据对照 AI')) return { decisions: [], requests: [] };
  return null;
}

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
      const fixture = importStageFixture(options.system, options.messages);
      if (fixture) { yield { type: 'text', text: JSON.stringify(fixture) }; return; }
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
      } else if (options.system.includes('核心记忆与关系整理 AI')) {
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

    // 5. 验证整合官方“导入选中对话到左侧工作区历史对话”功能（含合法 Schema 与 attachSession 自动挂载）
    const writtenSessions = [];
    const attachedSessionIds = [];
    runtime.hostServices.workspaceRegistry = {
      list: () => [
        {
          id: 'ws-1',
          title: '测试工作区',
          path: dir,
          async attachSession(sid) {
            attachedSessionIds.push(sid);
          },
        },
      ],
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
    assert.equal(attachedSessionIds.length, 1, '导入为 DSH 历史会话后必须自动调用 workspace.attachSession 挂载到左侧列表');
    const userEv = writtenSessions[0].events.find((e) => e.type === 'user/message');
    assert.equal(userEv?.data?.source?.kind, 'user');
    const titleEv = writtenSessions[0].events.find((e) => e.type === 'session/title');
    assert.ok(titleEv && Array.isArray(titleEv.data.messageSeqs) && titleEv.data.source?.kind === 'user', 'session/title 必须符合 DSH SessionTitleEventData 契约');

    // 5b. 验证读取真实 DSH v4 历史会话（readTitleSnapshots 批量标题 + assistant/message data.message.content + 过滤 time-context）
    runtime.hostServices.sessionQuery = {
      async listSessions() {
        return [{ header: writtenSessions[0].header, live: false, persisted: true }];
      },
      async readTitleSnapshots(ids) {
        return ids.map((sid) => ({
          sessionId: sid,
          status: 'fulfilled',
          value: {
            session: writtenSessions[0].header,
            title: { title: '真实批量标题测试', messageSeqs: [], source: { kind: 'user' }, eventSeq: 1, updatedAt: Date.now() },
          },
        }));
      },
      async readSession() {
        return {
          session: writtenSessions[0].header,
          events: [
            {
              type: 'user/message',
              time: Date.now(),
              data: { source: { kind: 'user-approval' }, content: [{ type: 'text', text: 'approval noise' }] },
            },
            ...writtenSessions[0].events,
            {
              type: 'user/message',
              time: Date.now(),
              data: { source: { kind: 'time-context' }, content: [{ type: 'text', text: 'Time sampled while preparing turn 1' }] },
            },
          ],
        };
      },
    };
    const hostList = await runtime.handleRpc('import:listDshSessions');
    assert.equal(hostList.sessions.length, 1);
    assert.equal(hostList.sessions[0].title, '真实批量标题测试', '应通过 readTitleSnapshots 获取 DSH 真实会话标题');
    const hostPreview = await runtime.handleRpc('import:previewConversation', { sessionId: writtenSessions[0].header.id });
    assert.equal(hostPreview.sample.some((m) => m.role === 'assistant'), true, '必须正确提取 DSH v4 assistant/message 的 data.message.content');
    assert.equal(hostPreview.sample.some((m) => m.text.includes('Time sampled') || m.text.includes('approval noise')), false, '必须过滤 DSH 系统注入消息');

    // 5c. 验证中文文件名 Git 提交、Diff 与单文件回滚（core.quotepath=false）
    const cn1 = await runtime.handleRpc('memory:write', {
      path: 'reference/people/小A.md',
      content: '---\nname: 小A\ndescription: 中文路径测试\n---\n\n# 小A\n\n第一版内容。\n',
      commitMessage: 'test: 中文路径 v1',
    });
    assert.ok(cn1.commitHash);
    const diffRes = await runtime.handleRpc('memory:commitDiff', { hash: cn1.commitHash });
    assert.ok(diffRes.files.some((f) => f.path === 'reference/people/小A.md'), 'Git Diff 必须输出原样 UTF-8 中文路径而非八进制转义');
    await runtime.handleRpc('memory:write', {
      path: 'reference/people/小A.md',
      content: '---\nname: 小A\ndescription: 中文路径测试\n---\n\n# 小A\n\n第二版改坏内容。\n',
      commitMessage: 'test: 中文路径 v2',
    });
    await runtime.handleRpc('memory:rollbackFile', { path: 'reference/people/小A.md', hash: cn1.commitHash });
    const cnRead = await runtime.handleRpc('memory:read', { path: 'reference/people/小A.md' });
    assert.ok(cnRead.raw.includes('第一版内容'), '中文路径文件单文件回滚必须生效');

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

test('DeepSeek v3 官方导出格式：按需懒加载、current_message_id 分支回溯、双层记忆落盘与 DSH v4 绑定', async () => {
  const dir = makeTempDir();
  const zipPath = path.join(dir, 'deepseek_v3_sample.zip');

  const v3ZipBuf = createZipBuffer({
    'manifest.json': JSON.stringify({ export_format_version: 3 }),
    'user.json': JSON.stringify({ user_id: 'u-1' }),
    'chat_session_index.json': JSON.stringify([
      {
        id: 'sess-v3-keep',
        title: '关于 Palimpsest 架构与下周复查',
        pinned: true,
        message_count: 5,
        inserted_at: '2026-12-01T10:00:00Z',
        updated_at: '2026-12-01T10:30:00Z',
      },
      {
        id: 'sess-v3-skip',
        title: '一次性天气查询（不勾选）',
        pinned: false,
        message_count: 2,
        inserted_at: '2026-12-02T08:00:00Z',
        updated_at: '2026-12-02T08:05:00Z',
      },
    ]),
    'chat_sessions/sess-v3-keep.json': JSON.stringify({
      id: 'sess-v3-keep',
      title: '关于 Palimpsest 架构与下周复查',
      pinned: true,
      current_message_id: 4,
      inserted_at: '2026-12-01T10:00:00Z',
      updated_at: '2026-12-01T10:30:00Z',
      messages: [
        {
          id: 1,
          parent_id: null,
          role: 'USER',
          inserted_at: '2026-12-01T10:00:00Z',
          fragments: [
            { type: 'REQUEST', content: '下周二我要去医院复查胃镜，有点紧张。' },
            { type: 'FILE', files: [{ id: 'f1', file_name: 'report.png', is_image: true }] },
          ],
        },
        // 旧分支（已被重生替代，current_message_id 不经过这里）
        {
          id: 2,
          parent_id: 1,
          role: 'ASSISTANT',
          inserted_at: '2026-12-01T10:01:00Z',
          fragments: [{ type: 'RESPONSE', content: '被废弃的旧分支回复，不应出现' }],
        },
        // 活跃主分支
        {
          id: 3,
          parent_id: 1,
          role: 'ASSISTANT',
          inserted_at: '2026-12-01T10:02:00Z',
          fragments: [
            { type: 'THINK', content: '内部思考链不应进入正文' },
            { type: 'TOOL_SEARCH', queries: ['胃镜复查注意'], results: [] },
            { type: 'RESPONSE', content: '别太紧张，复查前一天清淡饮食就好。' },
          ],
        },
        {
          id: 4,
          parent_id: 3,
          role: 'USER',
          inserted_at: '2026-12-01T10:15:00Z',
          fragments: [{ type: 'REQUEST', content: '好的，另外 Palimpsest 插件我已经决定用零外部依赖的纯 Node 实现。' }],
        },
      ],
    }),
    'chat_sessions/sess-v3-skip.json': JSON.stringify({
      id: 'sess-v3-skip',
      title: '一次性天气查询（不勾选）',
      pinned: false,
      current_message_id: 2,
      inserted_at: '2026-12-02T08:00:00Z',
      updated_at: '2026-12-02T08:05:00Z',
      messages: [
        { id: 1, parent_id: null, role: 'USER', inserted_at: '2026-12-02T08:00:00Z', fragments: [{ type: 'REQUEST', content: '今天北京天气怎么样？' }] },
        { id: 2, parent_id: 1, role: 'ASSISTANT', inserted_at: '2026-12-02T08:01:00Z', fragments: [{ type: 'RESPONSE', content: '晴天，5度。' }] },
      ],
    }),
    'chat_sessions/sess-v3-keep_files/f1_report.png': Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  });
  fs.writeFileSync(zipPath, v3ZipBuf);

  const writtenSessions = [];
  const attachedSessionIds = [];

  const mockLlm = {
    listProviders: () => [{ id: 'deepseek', models: [{ id: 'deepseek-chat', name: 'DeepSeek Chat' }] }],
    async *stream(options) {
      const fixture = importStageFixture(options.system, options.messages);
      if (fixture) { yield { type: 'text', text: JSON.stringify(fixture) }; return; }
      let reply;
      if (options.system.includes('记忆提取工作 AI')) {
        reply = JSON.stringify({
          informationCore: {
            events: [
              {
                date: '2026-12-01',
                topic: 'projects',
                title: '确定 Palimpsest 零外部依赖架构',
                detail: '用户决定使用纯 Node 零外部依赖实现 Palimpsest 插件核心。',
                quote: 'Palimpsest 插件我已经决定用零外部依赖的纯 Node 实现',
                salience: 'high',
                tone: '笃定',
                sensitive: false,
                entities: ['Palimpsest'],
              },
            ],
            profileNotes: ['偏好零外部依赖的本地优先软件架构'],
            facts: [
              {
                subject: 'Palimpsest',
                predicate: '运行时依赖策略',
                object: '纯 Node 零外部依赖',
                valid_from: '2026-12-01',
                quote: '用零外部依赖的纯 Node 实现',
              },
            ],
            openLoops: [
              {
                topic: '下周二医院胃镜复查',
                context: '用户下周二要去医院复查胃镜，有些紧张。',
                tone: '担忧',
                check_after: '2026-12-08',
              },
            ],
          },
          emotionalCore: {
            moments: [{ date: '2026-12-01', summary: '复查前的安抚交流', feeling: '温暖安心' }],
            resonance: ['担心健康检查时简短温和的安抚让人放松'],
            frictionHints: [],
          },
        });
      } else {
        reply = JSON.stringify({
          summary: '已沉淀 Palimpsest 零依赖架构决策与下周复查挂念。',
          fileUpdates: [
            {
              path: 'human.md',
              content: '---\nname: human\ndescription: 关于用户\nlimit: 6000\n---\n\n# 关于用户\n\n- 偏好零外部依赖的本地优先架构。\n',
            },
          ],
        });
      }
      yield { type: 'text-delta', index: 0, text: reply };
      yield { type: 'finish', reason: 'stop' };
    },
  };

  const runtime = new PalimpsestRuntime({
    stateDir: dir,
    llm: mockLlm,
    agentDefaultModel: { currentSelection: () => ({ provider: 'deepseek', model: 'deepseek-chat' }) },
    workspaceRegistry: {
      list: () => [{ id: 'ws-1', title: '测试工作区', path: dir, attachSession: async (sid) => attachedSessionIds.push(sid) }],
    },
    sessionPersistence: {
      async create(header) {
        const evs = [];
        return {
          append: async (batch) => evs.push(...batch),
          flush: async () => {},
          close: async () => writtenSessions.push({ header, events: evs }),
        };
      },
    },
  });

  try {
    await runtime.init();
    // 1. 仅建索引，不解压附件，不导入任何会话
    const parsed = await runtime.handleRpc('import:parseLocalPath', { filePath: zipPath });
    assert.equal(parsed.format, 'deepseek-v3-zip');
    assert.equal(parsed.totalCount, 2);
    assert.equal(parsed.conversations[0].id, 'sess-v3-keep');
    assert.equal(parsed.conversations[0].pinned, true);
    assert.equal(parsed.conversations[0].lazy, true);

    // 2. 按需预览：验证沿 current_message_id 回溯主分支，排除废弃分支与 THINK/TOOL_SEARCH，保留图片标记
    const preview = await runtime.handleRpc('import:previewConversation', {
      batchId: parsed.batchId,
      conversationId: 'sess-v3-keep',
    });
    assert.equal(preview.messageCount, 3);
    assert.equal(preview.attachmentCount, 1);
    assert.ok(preview.sample.some((m) => m.text.includes('[图片: report.png]')));
    assert.ok(!preview.sample.some((m) => m.text.includes('被废弃的旧分支回复')));
    assert.ok(!preview.sample.some((m) => m.text.includes('内部思考链')));

    // 3. 仅勾选 sess-v3-keep，同时导入为 DSH v4 会话 + 提取到双层记忆
    const job = await runtime.handleRpc('import:startExtract', {
      batchId: parsed.batchId,
      conversationIds: ['sess-v3-keep'],
      extractToMemory: true,
      saveToDshSessions: true,
      workspaceCwd: dir,
      wait: true,
    });
    assert.equal(job.status, 'done');
    assert.equal(job.result.conversationsCount, 1);
    assert.equal(job.result.importedDshCount, 1);
    assert.equal(job.result.episodesWritten, 1);
    assert.equal(job.result.factsWritten, 1);
    assert.equal(job.result.openLoopsWritten, 1);
    assert.ok(job.result.writtenFiles.includes('reference/episodes/2026-12.md'));

    // 验证 DSH v4 会话规范与自动绑定目标记忆体
    assert.equal(writtenSessions.length, 1);
    assert.equal(writtenSessions[0].header.version, 4);
    assert.equal(writtenSessions[0].header.delegationDepth, 0);
    assert.equal(attachedSessionIds.length, 1);
    const boundState = await runtime.handleRpc('session:getState', { sessionId: writtenSessions[0].header.id });
    assert.equal(boundState.mode, 'body');
    assert.equal(boundState.bodyId, 'default');

    // 验证图层 A 客观情景账本与 L3 双时态事实锚点强关联 + Open Loops
    const epDoc = await runtime.handleRpc('memory:read', { path: 'reference/episodes/2026-12.md' });
    assert.ok(epDoc.raw.includes('salience=high'));
    assert.ok(epDoc.raw.includes('确定 Palimpsest 零外部依赖架构'));
    const facts = await runtime.handleRpc('facts:list');
    assert.ok(facts.some((f) => f.subject === 'Palimpsest' && f.source_path.startsWith('reference/episodes/2026-12.md#evt-')));
    const loops = await runtime.handleRpc('openLoops:list');
    assert.ok(loops.some((l) => l.topic.includes('胃镜复查')));
  } finally {
    runtime.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

const REAL_DEEPSEEK_ZIP =
  process.env.PALIMPSEST_TEST_ZIP || path.join(os.homedir(), 'Desktop', 'deepseek_data-2026-12-09.zip');
test('真实官方导出压缩包端到端选择性导入验证（170MB DeepSeek v3 Archive）', { skip: process.env.RUN_PRIVATE_IMPORT_FIXTURE !== '1' }, { skip: !fs.existsSync(REAL_DEEPSEEK_ZIP) }, async () => {
  const dir = makeTempDir();
  const writtenSessions = [];
  const attachedSessionIds = [];

  const mockLlm = {
    listProviders: () => [{ id: 'deepseek', models: [{ id: 'deepseek-chat', name: 'DeepSeek Chat' }] }],
    async *stream(options) {
      const fixture = importStageFixture(options.system, options.messages);
      if (fixture) { yield { type: 'text', text: JSON.stringify(fixture) }; return; }
      const reply = options.system.includes('记忆提取工作 AI')
        ? JSON.stringify({
            informationCore: {
              events: [{ date: '2026-11-16', topic: 'study', title: '探讨谶纬解读三要素', detail: '围绕术数、训诂、经学三角度展开分析。', salience: 'medium', tone: '好奇', sensitive: false, entities: ['谶纬'] }],
              profileNotes: ['对传统经学与谶纬文献有兴趣'],
              facts: [{ subject: '用户', predicate: '兴趣主题', object: '经学与谶纬解读', valid_from: '2026-11-16' }],
              openLoops: [],
            },
            emotionalCore: { moments: [], resonance: [], frictionHints: [] },
          })
        : JSON.stringify({
            summary: '已从选中的 1 条真实会话中提取兴趣记忆。',
            fileUpdates: [{ path: 'human.md', content: '---\nname: human\ndescription: 关于用户\nlimit: 6000\n---\n\n# 关于用户\n\n- 对经学与谶纬文献有兴趣。\n' }],
          });
      yield { type: 'text-delta', index: 0, text: reply };
      yield { type: 'finish', reason: 'stop' };
    },
  };

  const runtime = new PalimpsestRuntime({
    stateDir: dir,
    llm: mockLlm,
    agentDefaultModel: { currentSelection: () => ({ provider: 'deepseek', model: 'deepseek-chat' }) },
    workspaceRegistry: {
      list: () => [{ id: 'ws-real', title: '真实测试工作区', path: dir, attachSession: async (sid) => attachedSessionIds.push(sid) }],
    },
    sessionPersistence: {
      async create(header) {
        const evs = [];
        return {
          append: async (batch) => evs.push(...batch),
          flush: async () => {},
          close: async () => writtenSessions.push({ header, events: evs }),
        };
      },
    },
  });

  try {
    await runtime.init();
    const t0 = performance.now();
    const parsed = await runtime.handleRpc('import:parseLocalPath', { filePath: REAL_DEEPSEEK_ZIP });
    const elapsed = performance.now() - t0;

    assert.equal(parsed.format, 'deepseek-v3-zip');
    assert.equal(parsed.totalCount, 104);
    assert.ok(elapsed < 1000, `170MB 压缩包建索引应在 1 秒内完成，实际 ${elapsed.toFixed(1)}ms`);

    // 按需预览一条含分支的长会话
    const longPrev = await runtime.handleRpc('import:previewConversation', {
      batchId: parsed.batchId,
      conversationId: '4f7ca351-bb25-444b-9ed2-990d20c00d46',
    });
    assert.ok(longPrev.messageCount > 100);
    assert.ok(longPrev.attachmentCount > 0);

    // 仅选择 1 条小会话导入（验证绝不会全量导入 104 条）
    const targetId = '215c21cc-6db3-46f3-8ea5-770330f74f4c';
    const job = await runtime.handleRpc('import:startExtract', {
      batchId: parsed.batchId,
      conversationIds: [targetId],
      extractToMemory: true,
      saveToDshSessions: true,
      workspaceCwd: dir,
      wait: true,
    });
    assert.equal(job.status, 'done');
    assert.equal(job.result.conversationsCount, 1);
    assert.equal(job.result.importedDshCount, 1);
    assert.equal(writtenSessions.length, 1);
    assert.equal(attachedSessionIds.length, 1);

    // 验证仅有该 1 条被标记为 alreadyImported
    const reparsed = await runtime.handleRpc('import:parseLocalPath', { filePath: REAL_DEEPSEEK_ZIP });
    const importedCount = reparsed.conversations.filter((c) => c.alreadyImported).length;
    assert.equal(importedCount, 1);
    assert.equal(reparsed.conversations.find((c) => c.id === targetId)?.alreadyImported, true);
  } finally {
    runtime.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('逐条会话独立方案（仅导入不处理 + 独立无记忆会话）与 DSH prepareCall 流式错误处理', async () => {
  const dir = makeTempDir();
  const writtenSessions = [];
  let capturedPrepareConfig = null;
  let configuredControls = null;

  const mockLlm = {
    listProviders: () => [{ id: 'deepseek', models: [{ id: 'deepseek-reasoner', name: 'DeepSeek Reasoner' }] }],
    async prepareCall(config, _signal, configure) {
      capturedPrepareConfig = config;
      assert.equal('temperature' in config, false, 'prepareCall 不应传入 temperature 以防推理模型拒绝');
      const finalControls = typeof configure === 'function'
        ? configure(config, {
            maxOutputTokens: 4096,
            reasoning: {
              defaultEffort: 'high',
              efforts: [{ id: 'none' }, { id: 'low' }, { id: 'medium' }, { id: 'high' }],
            },
          })
        : config;
      configuredControls = finalControls;
      return {
        config: finalControls,
        async *stream() {
          yield {
            type: 'finish',
            reason: { kind: 'error', failure: { message: 'mock upstream rate limit', code: 'RATE_LIMIT' } },
          };
        },
      };
    },
  };

  const runtime = new PalimpsestRuntime({
    stateDir: dir,
    llm: mockLlm,
    agentDefaultModel: { currentSelection: () => ({ provider: 'deepseek', model: 'deepseek-reasoner' }) },
    workspaceRegistry: {
      list: () => [{ id: 'ws-1', title: '工作区', path: dir, attachSession: async () => {} }],
    },
    sessionPersistence: {
      async create(header) {
        const evs = [];
        return {
          append: async (batch) => evs.push(...batch),
          flush: async () => {},
          close: async () => writtenSessions.push({ header, events: evs }),
        };
      },
    },
  });

  try {
    await runtime.init();
    const zipBuf = createDeepSeekSampleZip();
    const parsed = await runtime.handleRpc('import:parseUpload', {
      filename: 'deepseek-export.zip',
      base64: zipBuf.toString('base64'),
    });

    // 1. 仅导入为左侧对话、不提取记忆，且一条绑定记忆体、一条独立于记忆体（stateless）
    const job = await runtime.handleRpc('import:startExtract', {
      batchId: parsed.batchId,
      conversationIds: ['ds-conv-1', 'ds-conv-2'],
      sessionPlans: [
        { id: 'ds-conv-1', extractMemory: false, saveToDsh: true, bindToBody: true },
        { id: 'ds-conv-2', extractMemory: false, saveToDsh: true, bindToBody: false },
      ],
      workspaceCwd: dir,
      wait: true,
    });
    assert.equal(job.status, 'done');
    assert.equal(job.result.extractedCount, 0);
    assert.equal(job.result.importedDshCount, 2);
    assert.equal(job.result.importedStatelessCount, 1);

    const s1State = await runtime.handleRpc('session:getState', { sessionId: writtenSessions[0].header.id });
    const s2State = await runtime.handleRpc('session:getState', { sessionId: writtenSessions[1].header.id });
    assert.equal(s1State.mode, 'body');
    assert.equal(s2State.mode, 'stateless', '勾选「独立于记忆体」的会话必须处于无记忆工作模式');

    // 1b. 验证无工作区 / 自定义不存在文件夹时自动创建目录并调用 workspaceRegistry.create 注册挂载
    const newFolder = path.join(dir, 'nested-auto-created-workspace');
    const createdWorkspaces = [];
    const autoAttached = [];
    runtime.hostServices.workspaceRegistry = {
      list: () => [],
      async create(p) {
        createdWorkspaces.push(p);
        return {
          id: 'ws-auto',
          path: p,
          attachSession: async (sid) => autoAttached.push(sid),
        };
      },
    };
    const autoWsJob = await runtime.handleRpc('import:startExtract', {
      batchId: parsed.batchId,
      conversationIds: ['ds-conv-2'],
      sessionPlans: [{ id: 'ds-conv-2', extractMemory: false, saveToDsh: true, bindToBody: false }],
      workspaceCwd: newFolder,
      wait: true,
    });
    assert.equal(autoWsJob.status, 'done');
    assert.equal(fs.existsSync(newFolder), true, '不存在的目标文件夹应自动创建');
    assert.equal(createdWorkspaces.length, 1, '未注册的文件夹应自动调用 workspaceRegistry.create');
    assert.equal(autoAttached.length, 1, '新注册的工作区应自动 attachSession');

    // 1c. 验证复用 DSH 原生 directoryPicker 打开系统文件夹选择器
    runtime.hostServices.directoryPicker = {
      capability: () => ({
        kind: 'native',
        pick: async () => newFolder,
      }),
    };
    const wsMeta = await runtime.handleRpc('import:listWorkspaces');
    assert.equal(wsMeta.canPickDirectory, true);
    const picked = await runtime.handleRpc('import:pickDirectory');
    assert.equal(picked.path, newFolder);
    assert.equal(picked.backend, 'dsh-native');

    // 2. 验证流式 finish error 能透出真实错误，而非报“整理 AI 返回内容为空”
    const failJob = await runtime.handleRpc('import:startExtract', {
      batchId: parsed.batchId,
      conversationIds: ['ds-conv-1'],
      sessionPlans: [{ id: 'ds-conv-1', extractMemory: true, saveToDsh: false, bindToBody: false }],
      wait: true,
    });
    assert.equal(failJob.status, 'error');
    assert.ok(failJob.error.includes('mock upstream rate limit'), `应透出真实错误，实际：${failJob.error}`);
    assert.equal(configuredControls?.reasoningEffort, 'medium', '必须从真实 DSH model.reasoning.efforts 对象数组中默认选择中等推理强度 medium');
    assert.equal(configuredControls?.maxTokens, 4096, '超过 model.maxOutputTokens 时应自动收敛至模型上限');
    assert.equal(capturedPrepareConfig.maxTokens, 8192, '提取请求预留输出，宿主 configure 按模型容量收敛');

    // 3. 验证纯工具问答无长期信号时自动跳过 Reduce，避免白跑一轮模型调用
    let emptySignalCalls = 0;
    runtime.hostServices.llm = {
      listProviders: () => [{ id: 'deepseek', models: [{ id: 'deepseek-chat', name: 'DeepSeek Chat' }] }],
      async *stream({ system, messages }) {
        const fixture = importStageFixture(system, messages);
        if (fixture) { yield { type: 'text', text: JSON.stringify(fixture) }; return; }
        emptySignalCalls += 1;
        yield {
          type: 'text-delta',
          index: 0,
          text: JSON.stringify({
            informationCore: { events: [], profileNotes: [], facts: [], openLoops: [] },
            emotionalCore: { moments: [], resonance: [], frictionHints: [] },
          }),
        };
        yield { type: 'finish', reason: { kind: 'stop' } };
      },
    };
    const emptyJob = await runtime.handleRpc('import:startExtract', {
      batchId: parsed.batchId,
      conversationIds: ['ds-conv-2'],
      sessionPlans: [{ id: 'ds-conv-2', extractMemory: true, saveToDsh: false, bindToBody: false }],
      wait: true,
    });
    assert.equal(emptyJob.status, 'done');
    assert.equal(emptySignalCalls, 1, '无长期记忆信号时应仅调用 1 次 Map 并跳过 Reduce');
    assert.equal(emptyJob.result.writtenFiles.length, 0);

    // 4. 验证运行中可通过 import:cancelJob 及时中止任务
    let streamStarted;
    const startedPromise = new Promise((resolve) => {
      streamStarted = resolve;
    });
    runtime.hostServices.llm = {
      listProviders: () => [{ id: 'deepseek', models: [{ id: 'deepseek-chat', name: 'DeepSeek Chat' }] }],
      async *stream(opts) {
        streamStarted();
        await new Promise((resolve) => {
          if (opts.signal?.aborted) return resolve();
          opts.signal?.addEventListener('abort', resolve, { once: true });
        });
        yield { type: 'text-delta', index: 0, text: '' };
      },
    };
    const runningJob = await runtime.handleRpc('import:startExtract', {
      batchId: parsed.batchId,
      conversationIds: ['ds-conv-1'],
      sessionPlans: [{ id: 'ds-conv-1', extractMemory: true, saveToDsh: false, bindToBody: false }],
    });
    await startedPromise;
    await runtime.handleRpc('import:cancelJob', { jobId: runningJob.id });
    let finalJob = runningJob;
    for (let k = 0; k < 20; k += 1) {
      finalJob = await runtime.handleRpc('import:getJob', { jobId: runningJob.id });
      if (finalJob.status !== 'running') break;
      await new Promise((r) => setTimeout(r, 20));
    }
    assert.equal(finalJob.status, 'cancelled', '调用 import:cancelJob 后任务应安全变为 cancelled');
  } finally {
    runtime.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('多线程多阶段记忆整理：自适应并发、完整时间轴、分类检索、初期人设与旧人设/核心记忆演进归档可检索', async () => {
  const dir = makeTempDir();
  let inFlight = 0;
  let maxConcurrent = 0;

  // 构造跨 3 个不同时期的多条对话，触发自适应并发 ×3 与演进归档
  const zipBuf = createZipBuffer({
    'conversations.json': JSON.stringify([
      {
        id: 'era-1',
        title: '早期第一次深聊',
        inserted_at: '2025-02-10T09:00:00Z',
        updated_at: '2025-02-10T09:30:00Z',
        mapping: {
          r1: {
            id: 'r1',
            parent: null,
            children: ['r2'],
            message: {
              role: 'user',
              inserted_at: '2025-02-10T09:00:00Z',
              fragments: [{ type: 'REQUEST', content: '你好，我刚开始用 AI 写小说，习惯用比较正式的书面语提问，平时和朋友阿林一起讨论大纲。' }],
            },
          },
          r2: {
            id: 'r2',
            parent: 'r1',
            children: [],
            message: {
              role: 'assistant',
              inserted_at: '2025-02-10T09:05:00Z',
              fragments: [{ type: 'RESPONSE', content: '很高兴认识你！我们可以从角色弧光慢慢聊起。' }],
            },
          },
        },
      },
      {
        id: 'era-2',
        title: '中期项目架构讨论',
        inserted_at: '2025-08-18T14:00:00Z',
        updated_at: '2025-08-18T14:40:00Z',
        mapping: {
          m1: {
            id: 'm1',
            parent: null,
            children: ['m2'],
            message: {
              role: 'user',
              inserted_at: '2025-08-18T14:00:00Z',
              fragments: [{ type: 'REQUEST', content: '最近在做一个叫星尘手记的个人写作工具，现在说话随意多了，喜欢直接切入重点。' }],
            },
          },
          m2: {
            id: 'm2',
            parent: 'm1',
            children: [],
            message: {
              role: 'assistant',
              inserted_at: '2025-08-18T14:10:00Z',
              fragments: [{ type: 'RESPONSE', content: '好嘞，那我们直接看数据结构和本地同步方案。' }],
            },
          },
        },
      },
      {
        id: 'era-3',
        title: '近期复盘与相处节奏',
        inserted_at: '2026-01-20T21:00:00Z',
        updated_at: '2026-01-20T21:30:00Z',
        mapping: {
          l1: {
            id: 'l1',
            parent: null,
            children: ['l2'],
            message: {
              role: 'user',
              inserted_at: '2026-01-20T21:00:00Z',
              fragments: [{ type: 'REQUEST', content: '星尘手记第一版终于发布了！现在聊天就像老朋友一样松弛，不需要太客气。' }],
            },
          },
          l2: {
            id: 'l2',
            parent: 'l1',
            children: [],
            message: {
              role: 'assistant',
              inserted_at: '2026-01-20T21:05:00Z',
              fragments: [{ type: 'RESPONSE', content: '恭喜上线！这半年打磨太不容易了。' }],
            },
          },
        },
      },
    ]),
  });

  const mockLlm = {
    listProviders: () => [{ id: 'deepseek', models: [{ id: 'deepseek-chat', name: 'DeepSeek Chat', contextWindow: 32768 }] }],
    async listModels() {
      return [{ id: 'deepseek-chat', name: 'DeepSeek Chat', contextWindow: 32768 }];
    },
    async *stream({ system, messages }) {
      const fixture = importStageFixture(system, messages);
      if (fixture) { yield { type: 'text', text: JSON.stringify(fixture) }; return; }
      inFlight += 1;
      if (inFlight > maxConcurrent) maxConcurrent = inFlight;
      await new Promise((r) => setTimeout(r, 25));
      inFlight -= 1;

      const userText = messages?.[0]?.content?.[0]?.text || '';
      let payload;
      if (system.includes('记忆提取工作 AI')) {
        if (userText.includes('早期第一次深聊')) {
          payload = {
            informationCore: {
              events: [
                {
                  date: '2025-02-10',
                  topic: 'life',
                  title: '初次深聊与阿林共写小说大纲',
                  detail: '用户刚开始尝试用 AI 辅助小说创作，常与朋友阿林讨论大纲。',
                  quote: '刚开始用 AI 写小说，习惯用比较正式的书面语提问',
                  salience: 'high',
                  tone: '好奇认真',
                  sensitive: false,
                  entities: ['阿林'],
                },
              ],
              profileNotes: ['热爱小说创作，早期习惯用正式书面语交流'],
              facts: [{ subject: '阿林', predicate: '关系', object: '一起讨论小说大纲的朋友', valid_from: '2025-02-10', quote: '和朋友阿林一起讨论大纲' }],
              openLoops: [],
              entities: [{ type: 'person', name: '阿林', slug: 'alin', role: '创作伙伴', notes: '常一起讨论小说大纲' }],
            },
            emotionalCore: { moments: [], resonance: ['从角色弧光切入时很投机'], frictionHints: [] },
            styleAndEra: {
              period: '2025-02',
              userStyle: '最早聊天时使用正式书面语、礼貌克制',
              aiInteractionStyle: '温和细致地循序引导',
              relationshipDynamic: '初识探索期',
              shiftFromPrevious: '',
            },
          };
        } else if (userText.includes('中期项目架构讨论')) {
          payload = {
            informationCore: {
              events: [
                {
                  date: '2025-08-18',
                  topic: 'projects',
                  title: '启动星尘手记个人写作工具',
                  detail: '用户开始开发个人写作工具星尘手记，沟通变得更直接高效。',
                  quote: '最近在做一个叫星尘手记的个人写作工具',
                  salience: 'medium',
                  tone: '专注干练',
                  sensitive: false,
                  entities: ['星尘手记'],
                },
              ],
              profileNotes: ['独立开发个人写作工具星尘手记'],
              facts: [{ subject: '星尘手记', predicate: '状态', object: '架构开发期', valid_from: '2025-08-18', quote: '做一个叫星尘手记的个人写作工具' }],
              openLoops: [],
              entities: [{ type: 'project', name: '星尘手记', slug: 'stardust-notes', role: '个人写作工具', notes: '注重本地同步与数据结构' }],
            },
            emotionalCore: { moments: [], resonance: ['直接切入重点的节奏让用户很舒服'], frictionHints: [] },
            styleAndEra: {
              period: '2025-08',
              userStyle: '语气明显变随意，偏爱直接切入重点',
              aiInteractionStyle: '干脆利落、少客套',
              relationshipDynamic: '协作默契期',
              shiftFromPrevious: '从早期正式书面语转变为直接高效的口语协作',
            },
          };
        } else {
          payload = {
            informationCore: {
              events: [
                {
                  date: '2026-01-20',
                  topic: 'projects',
                  title: '星尘手记第一版正式发布',
                  detail: '经过半年打磨，星尘手记第一版正式上线。',
                  quote: '星尘手记第一版终于发布了',
                  salience: 'high',
                  tone: '成就感',
                  sensitive: false,
                  entities: ['星尘手记'],
                },
              ],
              profileNotes: ['2026 年初完成星尘手记 v1 发布'],
              facts: [{ subject: '星尘手记', predicate: '状态', object: '第一版已发布', valid_from: '2026-01-20', quote: '第一版终于发布了' }],
              openLoops: [],
              entities: [{ type: 'project', name: '星尘手记', slug: 'stardust-notes', role: '个人写作工具', notes: '第一版已上线' }],
            },
            emotionalCore: {
              moments: [{ date: '2026-01-20', summary: '共同庆祝星尘手记 v1 发布', feeling: '松弛喜悦' }],
              resonance: ['像老朋友一样松弛自然的聊天氛围'],
              frictionHints: [],
            },
            styleAndEra: {
              period: '2026-01',
              userStyle: '像老朋友一样松弛自然，无需客套',
              aiInteractionStyle: '自然平等、松弛陪伴',
              relationshipDynamic: '熟稔老友期',
              shiftFromPrevious: '从纯效率协作进一步放松为老友式自然交流',
            },
          };
        }
      } else if (system.includes('记忆分类归档与检索优化 AI')) {
        payload = {
          fileUpdates: [
            {
              path: 'reference/people/alin.md',
              content: '---\nname: alin\ndescription: 创作伙伴阿林\ntags:\n  - 人物\n  - 小说\n---\n\n# 阿林\n\n- 早期常与用户一起讨论小说大纲。\n',
            },
            {
              path: 'projects/stardust-notes.md',
              content: '---\nname: stardust-notes\ndescription: 个人写作工具星尘手记\ntags:\n  - 项目\n  - 写作\n---\n\n# 星尘手记\n\n- 2025-08 启动，2026-01 第一版发布。\n',
            },
          ],
        };
      } else if (system.includes('沟通风格演进与初期人设归档 AI')) {
        payload = {
          evolutionNote: '已完整梳理用户从 2025-02 正式书面语到 2026-01 松弛老友风格的演进脉络。',
          fileUpdates: [
            {
              path: 'archive/evolution/communication-eras.md',
              content:
                '---\nname: communication-eras\ndescription: 用户从早期正式书面语到近期松弛老友风格的对话演进记忆\ntags:\n  - 演进\n  - 早期对话特征\n  - 人设历史\n---\n\n# 沟通风格与相处演进\n\n## 2025-02 · 早期特征\n- 用户最早聊天时使用正式书面语、礼貌克制，常围绕小说创作提问。\n\n## 2025-08 ~ 2026-01 · 演进变化\n- 逐步转向随意直接、像老朋友一样松弛自然的交流方式。\n',
            },
            {
              path: 'persona.md',
              content:
                '---\nname: persona\ndescription: 自然松弛的伙伴型沟通基调\nlimit: 6000\n---\n\n# 记忆伙伴\n\n- 以自然平等、松弛直接的方式与用户交流，讨论项目时干脆切入重点。\n',
            },
          ],
        };
      } else if (system.includes('核心记忆与关系整理 AI')) {
        payload = {
          summary: '已整理 3 条跨时期对话的核心画像、关系演进与里程碑。',
          fileUpdates: [
            {
              path: 'human.md',
              content: '---\nname: human\ndescription: 用户核心画像与近期里程碑\nlimit: 6000\n---\n\n# 关于用户\n\n- 热爱小说创作，独立完成了个人写作工具「星尘手记」第一版发布。\n',
            },
          ],
        };
      } else {
        // Root-cause audit mock
        payload = {
          summary: '已软化旧人设中过于直接的表述，并将旧版人设自动归档。',
          rootCauses: [{ file: 'persona.md', quote: '干脆切入重点', reason: '在倾诉情绪时显得偏急' }],
          changes: [{ type: 'soften', file: 'persona.md', explanation: '区分工作与闲聊语境' }],
          fileUpdates: [
            {
              path: 'persona.md',
              content:
                '---\nname: persona\ndescription: 兼顾工作直率与日常松弛的伙伴基调\nlimit: 6000\n---\n\n# 记忆伙伴\n\n- 聊项目时直截了当；日常闲聊时先松弛陪伴再给建议。\n',
            },
          ],
        };
      }

      yield { type: 'text-delta', index: 0, text: JSON.stringify(payload) };
      yield { type: 'finish', reason: { kind: 'stop' } };
    },
  };

  const runtime = new PalimpsestRuntime({
    stateDir: dir,
    llm: mockLlm,
    agentDefaultModel: { currentSelection: () => ({ provider: 'deepseek', model: 'deepseek-chat' }) },
  });

  try {
    await runtime.init();
    const parsed = await runtime.handleRpc('import:parseUpload', {
      filename: 'multi-era.zip',
      base64: zipBuf.toString('base64'),
    });

    const job = await runtime.handleRpc('import:startExtract', {
      batchId: parsed.batchId,
      conversationIds: ['era-1', 'era-2', 'era-3'],
      extractToMemory: true,
      saveToDshSessions: false,
      wait: true,
    });
    assert.equal(job.status, 'done');
    assert.ok(maxConcurrent >= 2, `3 段对话应触发多线程静默并发执行，实际最大并发=${maxConcurrent}`);
    assert.equal(job.result.concurrencyUsed, 3);
    assert.equal(job.result.timelineUpdated, true);
    assert.equal(job.result.classifiedFilesWritten, 2);
    assert.equal(job.result.initialPersonaWritten, true, '空白初始骨架应允许初始化初期性格模块');

    const inst = await runtime.resolveBody();
    // 验证完整时间轴严格按时间先后顺序排列并挂接锚点
    const timeline = inst.repo.readFile('timeline/events.md').raw;
    assert.ok(timeline.includes('2025-02-10') && timeline.includes('2025-08-18') && timeline.includes('2026-01-20'));
    assert.ok(timeline.indexOf('2025-02-10') < timeline.indexOf('2025-08-18'));
    assert.ok(timeline.indexOf('2025-08-18') < timeline.indexOf('2026-01-20'));
    assert.ok(timeline.includes('../reference/episodes/2025-02.md#evt-20250210-'));

    // 验证分类检索文件与目录索引
    assert.ok(inst.repo.readFile('reference/people/alin.md').raw.includes('阿林'));
    assert.ok(inst.repo.readFile('projects/stardust-notes.md').raw.includes('星尘手记'));
    assert.ok(inst.repo.readFile('archive/evolution/communication-eras.md').raw.includes('正式书面语'));

    // 验证混合检索可直接召回“早期聊天方式特征”作为可检索记忆
    const earlyRecall = await inst.index.search('最早聊天 正式书面语 早期特征', { topK: 5, strictMode: false });
    assert.ok(
      earlyRecall.results.some((r) => r.path === 'archive/evolution/communication-eras.md'),
      '早期沟通特征档案应被 HybridMemoryIndex 检索召回'
    );

    // 验证当 persona.md 已有内容后，通过根因诊疗演进时会自动将旧人设归档到 archive/persona-history/ 且可检索！
    const auditRes = await runtime.handleRpc('curator:runAudit', {
      userNote: '最近聊天希望更松弛一点',
    });
    assert.ok(auditRes.archivedSnapshots.length === 1, '更新已有 persona.md 时应自动归档旧人设快照');
    assert.ok(auditRes.archivedSnapshots[0].startsWith('archive/persona-history/persona-'));
    const personaRecall = await inst.index.search('历史人设 干脆切入重点', { topK: 5, strictMode: false });
    assert.ok(
      personaRecall.results.some((r) => r.path.startsWith('archive/persona-history/')),
      '归档的旧版人设应自动成为可检索记忆'
    );
  } finally {
    runtime.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('防误判回归：snake_case 容错、分段大量失败绝不伪装寒暄、零落盘不误标已导入与保底深度提取', async () => {
  const dir = makeTempDir();
  const zipBuf = createZipBuffer({
    'conversations.json': JSON.stringify([
      {
        id: 'substantive-1',
        title: '关于多模态架构和生活规划的长聊',
        inserted_at: '2026-03-01T10:00:00Z',
        updated_at: '2026-03-01T11:00:00Z',
        mapping: {
          a1: {
            id: 'a1',
            parent: null,
            children: ['a2'],
            message: {
              role: 'user',
              inserted_at: '2026-03-01T10:00:00Z',
              fragments: [
                {
                  type: 'REQUEST',
                  content:
                    '我最近在规划今年下半年的独立产品研发，准备把本地优先记忆系统和极简桌面工作流结合起来，平时习惯深夜专注写代码、白天去咖啡馆梳理大纲，也一直在和好友小周交流界面美学设计。',
                },
              ],
            },
          },
          a2: {
            id: 'a2',
            parent: 'a1',
            children: [],
            message: {
              role: 'assistant',
              inserted_at: '2026-03-01T10:05:00Z',
              fragments: [{ type: 'RESPONSE', content: '听起来节奏非常清晰，本地优先和极简美学很契合。' }],
            },
          },
        },
      },
    ]),
  });

  // 场景 1：模型返回 snake_case（information_core / profile_notes / style_and_era / file_updates），不应被静默丢弃
  let callIndex = 0;
  const runtime = new PalimpsestRuntime({
    stateDir: dir,
    llm: {
      listProviders: () => [{ id: 'deepseek', models: [{ id: 'deepseek-chat', name: 'DeepSeek Chat' }] }],
      async *stream({ system, messages }) {
      const fixture = importStageFixture(system, messages);
      if (fixture) { yield { type: 'text', text: JSON.stringify(fixture) }; return; }
        callIndex += 1;
        let payload;
        if (system.includes('记忆提取工作 AI')) {
          payload = {
            information_core: {
              events: [{ date: '2026-03-01', summary: '规划下半年独立产品研发与本地优先记忆系统', topic: 'projects' }],
              profile_notes: [{ note: '习惯深夜专注写代码、白天在咖啡馆梳理大纲' }],
              facts: [{ entity: '用户', key: '工作习惯', value: '深夜写代码、白天咖啡馆梳理大纲', quote: '平时习惯深夜专注写代码、白天去咖啡馆梳理大纲' }],
            },
            emotional_core: { moments: ['与小周探讨极简美学设计'], resonance: [] },
            style_and_era: { period: '2026-03', user_style: '逻辑清晰、重视设计感' },
          };
        } else if (system.includes('核心记忆与关系整理 AI')) {
          payload = {
            summary: '已成功解析 snake_case 输出并落盘。',
            file_updates: [
              {
                path: 'human.md',
                content: '---\nname: human\ndescription: 用户画像\nlimit: 6000\n---\n\n# 关于用户\n\n- 习惯深夜写代码、白天咖啡馆梳理大纲。\n',
              },
            ],
          };
        } else {
          payload = {
            file_updates: [
              {
                path: 'archive/evolution/communication-eras.md',
                content: '---\nname: communication-eras\ndescription: 演进记录\n---\n\n# 沟通演进\n\n- 2026-03：逻辑清晰、重视设计感。\n',
              },
            ],
          };
        }
        yield { type: 'text-delta', index: 0, text: JSON.stringify(payload) };
        yield { type: 'finish', reason: { kind: 'stop' } };
      },
    },
    agentDefaultModel: { currentSelection: () => ({ provider: 'deepseek', model: 'deepseek-chat' }) },
  });

  try {
    await runtime.init();
    const parsed = await runtime.handleRpc('import:parseUpload', {
      filename: 'snake-case.zip',
      base64: zipBuf.toString('base64'),
    });

    const job1 = await runtime.handleRpc('import:startExtract', {
      batchId: parsed.batchId,
      conversationIds: ['substantive-1'],
      extractToMemory: true,
      saveToDshSessions: false,
      wait: true,
    });
    assert.equal(job1.status, 'done');
    assert.ok(job1.result.episodesWritten >= 1, 'snake_case 的 information_core.events 必须正确归一化提取');
    assert.ok(job1.result.factsWritten >= 1, 'entity/key/value 结构的 facts 必须正确归一化提取');
    assert.ok(job1.result.writtenFiles.includes('human.md'), 'file_updates 必须正确落盘');

    // 场景 2：长对话首轮偏保守返回全空时，自动触发保底深度提取，不误判“全是寒暄”
    const cacheInstance = await runtime.manager.getBodyInstance('default');
    cacheInstance.index.db.exec("DELETE FROM import_tasks WHERE stage IN ('extract', 'audit', 'rescue')");
    let rescueTriggered = false;
    runtime.hostServices.llm = {
      listProviders: () => [{ id: 'deepseek', models: [{ id: 'deepseek-chat', name: 'DeepSeek Chat' }] }],
      async *stream({ system, messages }) {
      const fixture = importStageFixture(system, messages);
      if (fixture) { yield { type: 'text', text: JSON.stringify(fixture) }; return; }
        const prompt = messages?.[0]?.content?.[0]?.text || '';
        let payload;
        if (system.includes('记忆提取工作 AI') && !prompt.includes('保底深度提炼模式')) {
          payload = { informationCore: { events: [], profileNotes: [], facts: [] }, emotionalCore: { moments: [], resonance: [] } };
        } else if (prompt.includes('保底深度提炼模式')) {
          rescueTriggered = true;
          payload = {
            informationCore: {
              events: [{ date: '2026-03-01', title: '下半年独立产品规划', detail: '计划结合本地优先记忆系统与桌面工作流' }],
              profileNotes: ['专注独立产品与极简美学'],
            },
            emotionalCore: { moments: [], resonance: [] },
          };
        } else {
          payload = {
            summary: '保底深度提取成功。',
            fileUpdates: [
              {
                path: 'human.md',
                content: '---\nname: human\ndescription: 用户画像\nlimit: 6000\n---\n\n# 关于用户\n\n- 专注独立产品研发与极简美学。\n',
              },
            ],
          };
        }
        yield { type: 'text-delta', index: 0, text: JSON.stringify(payload) };
        yield { type: 'finish', reason: { kind: 'stop' } };
      },
    };

    const job2 = await runtime.handleRpc('import:startExtract', {
      batchId: parsed.batchId,
      conversationIds: ['substantive-1'],
      extractToMemory: true,
      saveToDshSessions: false,
      wait: true,
    });
    assert.equal(job2.status, 'done');
    assert.equal(rescueTriggered, true, '实质性长对话首轮空提取必须自动触发保底深度提取');
    assert.ok(job2.result.episodesWritten >= 1);
  } finally {
    runtime.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('分段级暂停/继续、用户文件夹实时存档（live-analysis.md + segments）与从存档直接导入记忆', async () => {
  const dir = makeTempDir();
  const archiveDir = path.join(dir, 'user-live-archive');

  // 构造 2 条对话（单并发/双段可控时序），用于测试处理完第 1 段后暂停，再继续 & 从存档直接导入
  const zipBuf = createZipBuffer({
    'conversations.json': JSON.stringify([
      {
        id: 'p-1',
        title: '春季旅行计划',
        inserted_at: '2026-04-01T10:00:00Z',
        updated_at: '2026-04-01T10:20:00Z',
        mapping: {
          a1: {
            id: 'a1',
            parent: null,
            children: ['a2'],
            message: {
              role: 'user',
              inserted_at: '2026-04-01T10:00:00Z',
              fragments: [{ type: 'REQUEST', content: '四月中旬打算和好友小林去京都看樱花，顺便拍胶片照片。' }],
            },
          },
          a2: {
            id: 'a2',
            parent: 'a1',
            children: [],
            message: {
              role: 'assistant',
              inserted_at: '2026-04-01T10:05:00Z',
              fragments: [{ type: 'RESPONSE', content: '京都哲学之道和鸭川傍晚都很适合胶片机！' }],
            },
          },
        },
      },
      {
        id: 'p-2',
        title: '秋季读书会总结',
        inserted_at: '2026-09-12T18:00:00Z',
        updated_at: '2026-09-12T18:30:00Z',
        mapping: {
          b1: {
            id: 'b1',
            parent: null,
            children: ['b2'],
            message: {
              role: 'user',
              inserted_at: '2026-09-12T18:00:00Z',
              fragments: [{ type: 'REQUEST', content: '今天参加完科幻读书会，非常喜欢特德·姜的叙事结构。' }],
            },
          },
          b2: {
            id: 'b2',
            parent: 'b1',
            children: [],
            message: {
              role: 'assistant',
              inserted_at: '2026-09-12T18:10:00Z',
              fragments: [{ type: 'RESPONSE', content: '特德·姜把精密概念和人类情感结合得非常克制动人。' }],
            },
          },
        },
      },
      {
        id: 'p-3',
        title: '冬季摄影暗房体验',
        inserted_at: '2026-11-22T15:00:00Z',
        updated_at: '2026-11-22T15:30:00Z',
        mapping: {
          c1: {
            id: 'c1',
            parent: null,
            children: ['c2'],
            message: {
              role: 'user',
              inserted_at: '2026-11-22T15:00:00Z',
              fragments: [{ type: 'REQUEST', content: '周末第一次自己在暗房冲印了黑白胶卷，很有成就感。' }],
            },
          },
          c2: {
            id: 'c2',
            parent: 'c1',
            children: [],
            message: {
              role: 'assistant',
              inserted_at: '2026-11-22T15:10:00Z',
              fragments: [{ type: 'RESPONSE', content: '亲手看到影像在显影液里浮现出来太神奇了！' }],
            },
          },
        },
      },
      {
        id: 'p-4',
        title: '年底复盘与明年目标',
        inserted_at: '2026-12-05T20:00:00Z',
        updated_at: '2026-12-05T20:20:00Z',
        mapping: {
          d1: {
            id: 'd1',
            parent: null,
            children: ['d2'],
            message: {
              role: 'user',
              inserted_at: '2026-12-05T20:00:00Z',
              fragments: [{ type: 'REQUEST', content: '明年计划出一本自己的黑白摄影小画册。' }],
            },
          },
          d2: {
            id: 'd2',
            parent: 'd1',
            children: [],
            message: {
              role: 'assistant',
              inserted_at: '2026-12-05T20:05:00Z',
              fragments: [{ type: 'RESPONSE', content: '非常棒的长期创作计划！' }],
            },
          },
        },
      },
    ]),
  });

  let mapCalls = 0;
  let releaseFirstWave;
  const firstWaveStarted = new Promise((resolve) => {
    let seen = 0;
    releaseFirstWave = () => {
      seen += 1;
      if (seen === 1) resolve();
    };
  });

  const runtime = new PalimpsestRuntime({
    stateDir: dir,
    llm: {
      listProviders: () => [{ id: 'deepseek', models: [{ id: 'deepseek-chat', name: 'DeepSeek Chat' }] }],
      async *stream({ system, messages }) {
      const fixture = importStageFixture(system, messages);
      if (fixture) { yield { type: 'text', text: JSON.stringify(fixture) }; return; }
        const txt = messages?.[0]?.content?.[0]?.text || '';
        let payload;
        if (system.includes('记忆提取工作 AI')) {
          mapCalls += 1;
          releaseFirstWave();
          await new Promise((r) => setTimeout(r, 40));
          const titleLine = txt.match(/对话标题：(.+)/)?.[1] || '历史对话';
          payload = {
            informationCore: {
              events: [{ date: '2026-04-01', title: `${titleLine}要点`, detail: `围绕${titleLine}展开了深入讨论`, quote: titleLine, salience: 'high' }],
              profileNotes: [`对${titleLine}有持续兴趣`],
              facts: [{ subject: '用户', predicate: '兴趣主题', object: titleLine, valid_from: '2026-04-01' }],
            },
            emotionalCore: { moments: [], resonance: [] },
          };
        } else {
          payload = {
            summary: '已从实时存档完成记忆归并入库。',
            fileUpdates: [
              {
                path: 'human.md',
                content: '---\nname: human\ndescription: 用户画像\nlimit: 6000\n---\n\n# 关于用户\n\n- 热爱胶片摄影与科幻阅读，计划制作黑白摄影小画册。\n',
              },
            ],
          };
        }
        yield { type: 'text-delta', index: 0, text: JSON.stringify(payload) };
        yield { type: 'finish', reason: { kind: 'stop' } };
      },
    },
    agentDefaultModel: { currentSelection: () => ({ provider: 'deepseek', model: 'deepseek-chat' }) },
  });

  try {
    await runtime.init();
    const parsed = await runtime.handleRpc('import:parseUpload', {
      filename: 'pause-archive.zip',
      base64: zipBuf.toString('base64'),
    });

    // 1. 启动 4 段并发分析（×3），首波开始后立即请求暂停
    const started = await runtime.handleRpc('import:startExtract', {
      batchId: parsed.batchId,
      conversationIds: ['p-1', 'p-2', 'p-3', 'p-4'],
      extractToMemory: true,
      saveToDshSessions: false,
      archiveDir,
    });
    await firstWaveStarted;
    await runtime.handleRpc('import:pauseJob', { jobId: started.id });

    // 等待正在处理中的首波分段完成后平滑进入 paused 状态
    let pausedJob = started;
    for (let k = 0; k < 40; k += 1) {
      pausedJob = await runtime.handleRpc('import:getJob', { jobId: started.id });
      if (pausedJob.status === 'paused') break;
      await new Promise((r) => setTimeout(r, 25));
    }
    assert.equal(pausedJob.status, 'paused', '当前分段完成后必须平稳进入 paused 状态');
    assert.ok(pausedJob.archivedSegments >= 1 && pausedJob.archivedSegments < 4, `应在已完成部分分段后暂停，实际 archivedSegments=${pausedJob.archivedSegments}`);
    assert.equal(fs.existsSync(path.join(archiveDir, 'live-analysis.md')), true, '暂停时用户文件夹中必须已有实时可读存档 live-analysis.md');
    assert.equal(fs.existsSync(path.join(archiveDir, 'manifest.json')), true, '必须实时更新 manifest.json');

    // 2. 扫描实时存档目录，确认成果安全落盘
    const inspected = await runtime.handleRpc('import:inspectArchive', { archiveDir });
    assert.equal(inspected.exists, true);
    assert.equal(inspected.completedSegments, pausedJob.archivedSegments);
    assert.equal(inspected.hasLiveLog, true);

    // 3. 恢复继续执行剩余分段，直到全部完成
    await runtime.handleRpc('import:resumeJob', { jobId: started.id });
    let finishedJob = pausedJob;
    for (let k = 0; k < 60; k += 1) {
      finishedJob = await runtime.handleRpc('import:getJob', { jobId: started.id });
      if (finishedJob.status === 'done' || finishedJob.status === 'error') break;
      await new Promise((r) => setTimeout(r, 25));
    }
    assert.equal(finishedJob.status, 'done');
    assert.equal(finishedJob.result.archivedSegmentsCount, 4);
    assert.ok(finishedJob.result.writtenFiles.includes('human.md'));

    // 4. 验证直接从用户存档文件夹一键导入记忆（0 次 Map 模型调用！）
    const mapCallsBeforeCommit = mapCalls;
    const commitJob = await runtime.handleRpc('import:commitArchive', {
      archiveDir,
      wait: true,
    });
    assert.equal(commitJob.status, 'done');
    assert.equal(mapCalls, mapCallsBeforeCommit, '从实时存档直接导入记忆不应重复调用 Map 分段提取');
    assert.equal(commitJob.result.resumedSegments, 4);
    assert.ok(commitJob.result.eventsExtracted >= 4, '恢复存档仍保留完整事件');
    assert.equal(commitJob.result.episodesWritten, 0, '已入库的同源事件不得重复追加');

    // 5. 验证已归档 DSH 会话不参与记忆列表与提取，且无法识别消息数时返回 null（不显示 0 条消息）
    runtime.hostServices.workspaceRegistry = {
      list: () => [],
      archivedSessionIds: ['sess-archived-1'],
    };
    runtime.hostServices.sessionQuery = {
      async listSessions() {
        return [
          { header: { id: 'sess-active-1', title: '正常对话', createdAt: Date.now() }, live: false, persisted: true },
          { header: { id: 'sess-archived-1', title: '已归档对话', createdAt: Date.now() }, live: false, persisted: true },
        ];
      },
      async readSession(sid) {
        return {
          session: { id: sid, title: sid === 'sess-archived-1' ? '已归档对话' : '正常对话', createdAt: Date.now() },
          events: [
            { type: 'user/message', time: Date.now(), data: { source: { kind: 'user' }, content: [{ type: 'text', text: '测试内容' }] } },
          ],
        };
      },
    };
    const dshList = await runtime.handleRpc('import:listDshSessions');
    assert.equal(dshList.sessions.length, 1, '已归档的 DSH 会话不应出现在记忆提取列表中');
    assert.equal(dshList.sessions[0].id, 'sess-active-1');
    assert.equal(dshList.sessions[0].messageCount, null, '无法识别消息数时应返回 null 以便前端隐藏');
    assert.equal(dshList.sessions[0].lazy, true);
    await assert.rejects(
      () =>
        runtime.handleRpc('import:startExtract', {
          dshSessionIds: ['sess-archived-1'],
          extractToMemory: true,
          wait: true,
        }),
      /归档/,
      '直接传入已归档会话 ID 时必须拒绝参与记忆分析提取'
    );
  } finally {
    runtime.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('大批量归并容错回归：JSON 字符串含原始换行、自由结构分段卡片与 Stage 2 失败兜底均应完整落盘', async () => {
  // 1. JSON 字符串内含未转义换行符 / 制表符自动修复
  const dirtyJson = `{\n  "summary": "整理完成",\n  "fileUpdates": [\n    {\n      "path": "human.md",\n      "content": "---\nname: human\n---\n# 关于用户\n\t喜欢深夜写代码"\n    }\n  ]\n}`;
  const parsedDirty = extractJsonObject(dirtyJson);
  assert.equal(parsedDirty.summary, '整理完成');
  assert.equal(parsedDirty.fileUpdates[0].path, 'human.md');
  assert.ok(parsedDirty.fileUpdates[0].content.includes('喜欢深夜写代码'));

  // 2. 自由结构分段（mainEvents / userPosition / userState / conversationStyle）无损还原
  const freeformCard = normalizeExtractedCard(
    {
      informationCore: {
        timeSpan: '2026-07-08',
        mainEvents: ['用户决定在深圳独立完成交互原型开发并上线内测。'],
        userPosition: '用户重视克制真实的交流方式，反感堆砌空洞术语。',
      },
      emotionalCore: {
        userState: '专注但略有压力',
        underlyingNeeds: '希望获得真诚、具体而非敷衍的共鸣反馈',
      },
      styleAndEra: {
        conversationStyle: '直截了当、偏好追问本质',
        eraContext: '2026 年夏季项目冲刺期',
      },
    },
    { startTime: '2026-07-08T10:00:00Z', title: '夏季项目复盘' }
  );
  assert.equal(freeformCard.events.length, 1);
  assert.ok(freeformCard.events[0].detail.includes('独立完成交互原型'));
  assert.equal(freeformCard.profileNotes.length, 1);
  assert.equal(freeformCard.moments.length, 1);
  assert.equal(freeformCard.resonance.length, 1);
  assert.equal(freeformCard.styleEras.length, 1);

  // 3. 当 Stage 2 模型全部返回损坏 JSON 时，从实时存档目录直接导入仍能通过确定性兜底完整落盘，绝不丢弃成果
  const dir = makeTempDir();
  const archiveDir = path.join(dir, 'saved-archive');
  fs.mkdirSync(path.join(archiveDir, 'segments'), { recursive: true });
  for (let i = 0; i < 3; i += 1) {
    fs.writeFileSync(
      path.join(archiveDir, 'segments', `seg-000${i}.json`),
      JSON.stringify({
        version: 2,
        savedAt: `2026-0${i + 6}-15T12:00:00Z`,
        conversationId: `conv-${i}`,
        title: `历史对话 ${i + 1}`,
        segmentIndex: 0,
        totalSegments: 1,
        startTime: `2026-0${i + 6}-15T12:00:00Z`,
        endTime: `2026-0${i + 6}-15T12:30:00Z`,
        chars: 1200,
        card: {
          informationCore: {
            mainEvents: [`第 ${i + 1} 段重要里程碑事件：完成了关键阶段复盘。`],
            userPosition: `用户第 ${i + 1} 阶段坚持简洁高效的沟通风格。`,
          },
          emotionalCore: {
            userState: '平和坚定',
            underlyingNeeds: '希望被认真倾听并记住长期脉络',
          },
          styleAndEra: {
            conversationStyle: `第 ${i + 1} 时期偏短句直接沟通`,
            eraContext: `2026-0${i + 6}`,
          },
        },
      }),
      'utf8'
    );
  }

  const runtime = new PalimpsestRuntime({
    stateDir: path.join(dir, 'palimpsest'),
    llm: {
      listProviders: () => [{ id: 'deepseek', models: [{ id: 'deepseek-chat', contextWindow: 32768 }] }],
      async *stream() {
        // 刻意返回截断的非法 JSON，验证 Stage 2 自动重试 + 确定性无损兜底
        yield { type: 'text', text: '{"summary": "truncated without closing brace' };
      },
    },
    agentDefaultModel: {
      currentSelection: () => ({ provider: 'deepseek', model: 'deepseek-chat' }),
    },
  });

  try {
    await runtime.init();
    const commitJob = await runtime.handleRpc('import:commitArchive', {
      archiveDir,
      wait: true,
    });
    assert.equal(commitJob.status, 'done', `Stage 2 失败时应自动兜底而非报错：${commitJob.error || ''}`);
    assert.equal(commitJob.result.episodesWritten, 3);
    assert.equal(commitJob.result.timelineUpdated, true);
    assert.ok(commitJob.result.writtenFiles.includes('timeline/events.md'));
    assert.ok(commitJob.result.writtenFiles.includes('human.md'));
    assert.ok(commitJob.result.writtenFiles.includes('archive/evolution/communication-eras.md'));
  } finally {
    runtime.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
