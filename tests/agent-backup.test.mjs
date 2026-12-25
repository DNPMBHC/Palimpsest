import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PalimpsestRuntime } from '../plugin/host/index.mjs';
import { MemoryBodyManager } from '../core/memory/body-manager.mjs';
import {
  StreamingZipWriter,
  analyzeAgentConflict,
  estimateExportSizes,
  exportAgentsBackup,
  importAgentsBackup,
  inspectBackupArchive,
} from '../core/memory/agent-backup.mjs';
import { ZipArchiveReader } from '../core/memory/chat-importer.mjs';

function makeTempDir(prefix = 'palimpsest-bk-test-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function createMockHostServices(workspacePath, archivedIds = []) {
  const sessions = new Map();
  const attached = new Set();
  const workspace = {
    id: 'ws-default',
    title: 'Test Workspace',
    path: workspacePath,
    async attachSession(id) {
      attached.add(id);
    },
  };
  return {
    sessions,
    attached,
    services: {
      sessionQuery: {
        async readSession(id) {
          return sessions.get(id) || null;
        },
        async listSessions() {
          return [...sessions.entries()].map(([id, snap]) => ({ id, header: snap.session }));
        },
      },
      sessionPersistence: {
        async create(header) {
          const events = [];
          return {
            async append(evs) {
              events.push(...evs);
            },
            async flush() {
              sessions.set(header.id, { session: { ...header }, events: [...events] });
            },
            async close() {},
          };
        },
        async inspect(id) {
          const s = sessions.get(id);
          return s ? { meta: s.session, events: s.events } : null;
        },
        async delete(id) {
          sessions.delete(id);
        },
      },
      workspaceRegistry: {
        list() {
          return [workspace];
        },
        get(id) {
          return id === workspace.id ? workspace : null;
        },
        async resolveByPath(p) {
          const rp = fs.existsSync(p) ? fs.realpathSync(p) : path.resolve(p);
          const rw = fs.existsSync(workspacePath) ? fs.realpathSync(workspacePath) : path.resolve(workspacePath);
          return rp === rw ? workspace : null;
        },
        getArchivedSessionIds() {
          return archivedIds;
        },
      },
    },
  };
}

test('旧版 bodies.json 缺少 agentUid 时启动自动生成并持久化', () => {
  const stateDir = makeTempDir();
  try {
    const legacyBodies = {
      defaultMode: 'body',
      defaultBodyId: 'alpha',
      bodies: [
        { id: 'alpha', name: 'Alpha', tagline: '', color: '#2563eb', memoryDir: path.join(stateDir, 'bodies/alpha/memory'), mounted: false, createdAt: '2026-01-01T00:00:00.000Z' },
        { id: 'beta', name: 'Beta', tagline: '', color: '#0f766e', memoryDir: path.join(stateDir, 'bodies/beta/memory'), mounted: false, createdAt: '2026-01-02T00:00:00.000Z' },
      ],
    };
    fs.writeFileSync(path.join(stateDir, 'bodies.json'), JSON.stringify(legacyBodies, null, 2));

    const mgr = new MemoryBodyManager({ stateDir });
    assert.equal(mgr.config.bodies.length, 2);
    const uidA = mgr.config.bodies[0].agentUid;
    const uidB = mgr.config.bodies[1].agentUid;
    assert.ok(uidA && uidA.length >= 32, '应自动生成合法 UUID');
    assert.ok(uidB && uidB.length >= 32);
    assert.notEqual(uidA, uidB);

    // 重新加载必须保持已生成编号不变
    const mgr2 = new MemoryBodyManager({ stateDir });
    assert.equal(mgr2.config.bodies[0].agentUid, uidA);
    assert.equal(mgr2.config.bodies[1].agentUid, uidB);
    mgr.close();
    mgr2.close();
  } finally {
    fs.rmSync(stateDir, { recursive: true, force: true });
  }
});

test('StreamingZipWriter (>1MB ZIP64 流式路径) 与 ZipArchiveReader 往返无损校验', async () => {
  const dir = makeTempDir();
  try {
    const srcBin = path.join(dir, 'big.bin');
    const zipPath = path.join(dir, 'big.palimpsest.zip');
    const payload = crypto.randomBytes(1500 * 1024); // 1.5MB 随机数据，触发 addFile 流式 ZIP64
    fs.writeFileSync(srcBin, payload);

    const writer = new StreamingZipWriter(zipPath);
    const entryMeta = await writer.addFile('data/big.bin', srcBin, { compress: false });
    writer.addJson('manifest.json', { ok: true, count: 1 });
    writer.finalize();

    const reader = new ZipArchiveReader(zipPath);
    try {
      const extracted = reader.readEntry('data/big.bin', { maxBytes: 10 * 1024 * 1024 });
      assert.ok(Buffer.isBuffer(extracted));
      assert.equal(extracted.length, payload.length);
      assert.equal(crypto.createHash('sha256').update(extracted).digest('hex'), entryMeta.sha256);
      assert.deepEqual(JSON.parse(reader.readEntry('manifest.json').toString('utf8')), { ok: true, count: 1 });
    } finally {
      reader.close();
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('完整导出(排除已归档会话) -> 新环境瞬间导入保留编号 -> 同名不同编号改名 -> 同编号差异合并与覆盖 -> SHA256 校验', async () => {
  const srcState = makeTempDir('plm-src-');
  const dstState = makeTempDir('plm-dst-');
  const exportDir = makeTempDir('plm-out-');
  const wsDir = makeTempDir('plm-ws-');

  const srcHost = createMockHostServices(wsDir, ['sess-archived-1']);
  srcHost.sessions.set('sess-active-1', {
    session: { id: 'sess-active-1', version: 4, cwd: wsDir, createdAt: 1700000000000 },
    events: [
      { seq: 0, type: 'user/message', data: { content: [{ type: 'text', text: '记住我喜欢绿茶' }] } },
      { seq: 1, type: 'tool/call', data: { name: 'palimpsest_memory_write', args: { path: 'human.md' } } },
      { seq: 2, type: 'assistant/message', data: { message: { content: [{ type: 'text', text: '记住了，绿茶。' }] } } },
    ],
  });
  srcHost.sessions.set('sess-archived-1', {
    session: { id: 'sess-archived-1', version: 4, cwd: wsDir, createdAt: 1700000001000 },
    events: [
      { seq: 0, type: 'user/message', data: { content: [{ type: 'text', text: '这是已归档会话，绝不应导出' }] } },
    ],
  });

  const srcRuntime = new PalimpsestRuntime({ stateDir: srcState, ...srcHost.services });
  const dstHost = createMockHostServices(wsDir, []);
  const dstRuntime = new PalimpsestRuntime({ stateDir: dstState, ...dstHost.services });

  try {
    await srcRuntime.init();
    await dstRuntime.init();

    // 在源环境创建智能体 Alpha 与 Beta，只导出 Alpha
    const alpha = await srcRuntime.handleRpc('bodies:create', { name: '梓清测试', tagline: '伙伴', personaPrompt: '温柔且真诚。' });
    await srcRuntime.handleRpc('bodies:create', { name: 'Beta助手', tagline: '不导出' });
    const alphaUid = alpha.agentUid;

    await srcRuntime.handleRpc('memory:write', {
      bodyId: alpha.bodyId,
      path: 'projects/plan.md',
      content: '---\ndescription: 计划文档\n---\n\n# 计划\n\n第一版内容\n',
      commitMessage: 'add plan v1',
    });
    await srcRuntime.handleRpc('facts:upsert', {
      bodyId: alpha.bodyId,
      subject: '用户',
      predicate: '饮品偏好',
      object: '绿茶',
      sourcePath: 'human.md',
    });
    await srcRuntime.handleRpc('openLoops:upsert', {
      bodyId: alpha.bodyId,
      topic: '周末爬山',
      context: '记得查看天气',
    });
    await srcRuntime.manager.addFeedback(alpha.bodyId, { issue: '太正式了', context: '测试' });

    // 绑定活跃与已归档两条会话到 Alpha
    srcRuntime.manager.sessionBindings.set('sess-active-1', { mode: 'body', bodyId: alpha.bodyId, locked: true, updatedAt: 1700000005000 });
    srcRuntime.manager.sessionBindings.set('sess-archived-1', { mode: 'body', bodyId: alpha.bodyId, locked: true, updatedAt: 1700000006000 });
    srcRuntime.manager._saveSessions();

    // 1. 体积估算与活跃/归档会话统计
    const est = await estimateExportSizes({ runtime: srcRuntime, bodyIds: [alpha.bodyId] });
    assert.equal(est.totals.activeSessionsCount, 1);
    assert.equal(est.totals.archivedSessionsSkipped, 1);
    assert.ok(est.totals.memoryFiles > 0);
    assert.ok(est.totals.indexAndFacts > 0);

    // 2. 导出 Alpha 到指定文件夹（默认自定义选项：不含 turns / repairBackups / importPublications）
    const exp = await exportAgentsBackup({
      runtime: srcRuntime,
      bodyIds: [alpha.bodyId],
      outputDir: exportDir,
      selection: { memoryFiles: true, gitHistory: true, indexAndFacts: true, activeSessions: true, metadataState: true, turns: false },
    });
    assert.ok(fs.existsSync(exp.outputPath));
    assert.equal(exp.agents.length, 1);
    assert.equal(exp.agents[0].activeSessionsCount, 1);
    assert.equal(exp.agents[0].archivedSessionsSkipped, 1);

    // 验证压缩包内绝不包含已归档会话
    const reader = new ZipArchiveReader(exp.outputPath);
    try {
      const names = reader.listNames();
      assert.ok(names.some((n) => n.includes('sess-active-1.json')));
      assert.ok(!names.some((n) => n.includes('sess-archived-1')));
    } finally {
      reader.close();
    }

    // 3. 目标环境预检：无冲突 -> 一键瞬间导入并保留原 agentUid + 工具调用事件流
    const preview1 = inspectBackupArchive(exp.outputPath, { runtime: dstRuntime });
    assert.equal(preview1.agents[0].conflictType, 'none');
    assert.equal(preview1.agents[0].agentUid, alphaUid);

    const imp1 = await importAgentsBackup({ runtime: dstRuntime, zipPath: exp.outputPath });
    assert.equal(imp1.importedCount, 1);
    const importedBodyId = imp1.results[0].bodyId;
    const importedMeta = dstRuntime.manager.getBodyMeta(importedBodyId);
    assert.equal(importedMeta.agentUid, alphaUid, '导入后必须严格保留导出包内置编号');

    const factsAfter = await dstRuntime.handleRpc('facts:list', { bodyId: importedBodyId });
    assert.ok(factsAfter.some((f) => f.object === '绿茶'));
    const loopsAfter = await dstRuntime.handleRpc('openLoops:list', { bodyId: importedBodyId });
    assert.ok(loopsAfter.some((l) => l.topic === '周末爬山'));
    const restoredSess = dstHost.sessions.get('sess-active-1');
    assert.ok(restoredSess, '活跃会话应无损恢复');
    assert.equal(restoredSess.events.length, 3, '应保留含 tool/call 在内的完整事件流');
    assert.ok(dstHost.attached.has('sess-active-1'), '活跃会话应挂载到目标工作区');
    assert.equal(dstRuntime.manager.sessionBindings.get('sess-active-1').bodyId, importedBodyId);

    // 4. 仅导出 Markdown（不含 indexAndFacts 与 gitHistory），验证导入后可自动建仓重建索引
    const slimExp = await exportAgentsBackup({
      runtime: srcRuntime,
      bodyIds: [alpha.bodyId],
      outputDir: exportDir,
      filename: 'slim-alpha',
      selection: { memoryFiles: true, gitHistory: false, indexAndFacts: false, activeSessions: false, metadataState: false },
    });
    const slimReader = new ZipArchiveReader(slimExp.outputPath);
    assert.ok(!slimReader.listNames().some((n) => n.endsWith('memory-index.sqlite')));
    assert.ok(!slimReader.listNames().some((n) => n.includes('/.git/')));
    slimReader.close();
    const slimState = makeTempDir('plm-slim-');
    const slimRuntime = new PalimpsestRuntime({ stateDir: slimState, ...createMockHostServices(wsDir, []).services });
    try {
      await slimRuntime.init();
      const slimImp = await importAgentsBackup({ runtime: slimRuntime, zipPath: slimExp.outputPath });
      assert.equal(slimImp.importedCount, 1);
      const slimBodyId = slimImp.results[0].bodyId;
      const slimSearch = await slimRuntime.handleRpc('memory:search', { bodyId: slimBodyId, query: '第一版内容' });
      assert.ok(slimSearch.results.length >= 1, '未打包索引时导入后应自动从 Markdown 重建检索索引');
      assert.equal(slimRuntime.manager.getBodyMeta(slimBodyId).agentUid, alphaUid);
    } finally {
      slimRuntime.close();
      fs.rmSync(slimState, { recursive: true, force: true });
    }

    // 5. 同名不同编号测试：在 dstState2 中先创建一个同名不同编号智能体
    const dst2State = makeTempDir('plm-dst2-');
    const dst2Host = createMockHostServices(wsDir, []);
    const dst2Runtime = new PalimpsestRuntime({ stateDir: dst2State, ...dst2Host.services });
    try {
      await dst2Runtime.init();
      const existingSameName = await dst2Runtime.handleRpc('bodies:create', { name: '梓清测试' });
      assert.notEqual(existingSameName.agentUid, alphaUid);

      const pSameName = inspectBackupArchive(exp.outputPath, { runtime: dst2Runtime });
      assert.equal(pSameName.agents[0].conflictType, 'same_name_diff_uid');
      assert.ok(pSameName.agents[0].suggestedName.includes('导入'));

      const impRenamed = await importAgentsBackup({
        runtime: dst2Runtime,
        zipPath: exp.outputPath,
        decisions: { [alphaUid]: { action: 'import', renameTo: '梓清测试 (备份)' } },
      });
      assert.equal(impRenamed.results[0].name, '梓清测试 (备份)');
      assert.equal(impRenamed.results[0].action, 'imported_renamed');
      assert.equal(dst2Runtime.manager.getBodyMeta(impRenamed.results[0].bodyId).agentUid, alphaUid, '改名后仍须保留原编号');
      assert.equal(dst2Runtime.manager.getBodyMeta(existingSameName.bodyId).name, '梓清测试', '本地同名智能体不被影响');
    } finally {
      dst2Runtime.close();
      fs.rmSync(dst2State, { recursive: true, force: true });
    }

    // 6. 同编号冲突测试（差异分析 -> 合并 -> 完全覆盖保留未打包本地文件）
    await dstRuntime.handleRpc('memory:write', {
      bodyId: importedBodyId,
      path: 'projects/plan.md',
      content: '---\ndescription: 计划文档\n---\n\n# 计划\n\n本地修改的第二版\n',
      commitMessage: 'local modify plan',
    });
    await dstRuntime.handleRpc('memory:write', {
      bodyId: importedBodyId,
      path: 'notes/local-only.md',
      content: '# 仅本地\n\n保留我\n',
      commitMessage: 'add local only',
    });
    // 放一个未包含在备份包里的本地 repair-backups/keep.txt 标记，验证覆盖时不误删未打包模块
    const keepDir = path.join(dstRuntime.manager.getBodyStateDir(importedBodyId), 'repair-backups');
    fs.mkdirSync(keepDir, { recursive: true });
    const keepPath = path.join(keepDir, 'keep.txt');
    const keepBytes = Buffer.from('LOCAL-REPAIR-BACKUP-KEEP');
    fs.writeFileSync(keepPath, keepBytes);

    const pSameUid = inspectBackupArchive(exp.outputPath, { runtime: dstRuntime });
    assert.equal(pSameUid.agents[0].conflictType, 'same_uid');

    const diffReport = await analyzeAgentConflict({
      runtime: dstRuntime,
      zipPath: exp.outputPath,
      agentUid: alphaUid,
      localBodyId: importedBodyId,
    });
    assert.ok(diffReport.memoryFilesDiff.modified.some((f) => f.path === 'projects/plan.md'));
    assert.ok(diffReport.memoryFilesDiff.localOnly.some((f) => f.path === 'notes/local-only.md'));

    // 6a. 按差异合并：替换 plan.md，不删 local-only.md
    const mergeRes = await importAgentsBackup({
      runtime: dstRuntime,
      zipPath: exp.outputPath,
      decisions: {
        [alphaUid]: {
          action: 'merge',
          replaceMemoryPaths: ['projects/plan.md'],
          deleteLocalOnlyPaths: [],
          mergeFacts: true,
          factsStrategy: 'add_only',
          mergeSessions: true,
          sessionPolicy: 'skip',
        },
      },
    });
    assert.equal(mergeRes.results[0].action, 'merged');
    assert.ok(fs.existsSync(mergeRes.results[0].rollbackBackupDir));
    const planAfterMerge = await dstRuntime.handleRpc('memory:read', { bodyId: importedBodyId, path: 'projects/plan.md' });
    assert.ok(planAfterMerge.raw.includes('第一版内容'));
    const localOnlyAfterMerge = await dstRuntime.handleRpc('memory:read', { bodyId: importedBodyId, path: 'notes/local-only.md' });
    assert.ok(localOnlyAfterMerge.raw.includes('保留我'));

    // 6b. 完全覆盖：恢复 backup 内包含模块，但未打包的 turns.sqlite 保留
    const overwriteRes = await importAgentsBackup({
      runtime: dstRuntime,
      zipPath: exp.outputPath,
      decisions: { [alphaUid]: { action: 'overwrite' } },
    });
    assert.equal(overwriteRes.results[0].action, 'overwritten');
    assert.ok(fs.existsSync(keepPath), '备份包未包含 repair-backups 时覆盖不应误删');
    assert.deepEqual(fs.readFileSync(keepPath), keepBytes);

    // 7. SHA-256 篡改拒绝测试
    const tamperedZip = path.join(exportDir, 'tampered.palimpsest.zip');
    const origReader = new ZipArchiveReader(exp.outputPath);
    const tamperWriter = new StreamingZipWriter(tamperedZip);
    try {
      for (const name of origReader.listNames()) {
        const buf = origReader.readEntry(name, { maxBytes: 100 * 1024 * 1024 });
        if (name === 'manifest.json') {
          const m = JSON.parse(buf.toString('utf8'));
          const target = m.files.find((f) => f.path.endsWith('projects/plan.md'));
          target.sha256 = '0'.repeat(64);
          tamperWriter.addJson(name, m);
        } else {
          tamperWriter.addBuffer(name, buf, { compress: false });
        }
      }
      tamperWriter.finalize();
    } finally {
      origReader.close();
    }
    await assert.rejects(
      () => importAgentsBackup({ runtime: dstRuntime, zipPath: tamperedZip, decisions: { [alphaUid]: { action: 'overwrite' } } }),
      /校验失败/
    );
  } finally {
    srcRuntime.close();
    dstRuntime.close();
    fs.rmSync(srcState, { recursive: true, force: true });
    fs.rmSync(dstState, { recursive: true, force: true });
    fs.rmSync(exportDir, { recursive: true, force: true });
    fs.rmSync(wsDir, { recursive: true, force: true });
  }
});
