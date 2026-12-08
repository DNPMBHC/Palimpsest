/**
 * 统一 RPC 分发层（Electron IPC 与 Web HTTP 共用同一份方法契约）
 */
export async function dispatchRpc(service, method, params = {}) {
  switch (method) {
    // ===== 引导、配置与健康 =====
    case 'app:bootstrap':
      return service.getBootstrap();
    case 'app:updateConfig':
      return service.store.updateConfig(params || {});
    case 'app:mountExternalDataDir':
      return service.mountExternalDataDir(params.path);
    case 'app:globalSearch':
      return service.globalSearch(params.query);
    case 'app:contextWindow':
      return service.getContextWindowBreakdown(params.convId);

    // ===== 会话与对话 =====
    case 'chat:listConversations':
      return service.store.listConversations();
    case 'chat:createConversation':
      return service.store.createConversation({ title: params.title });
    case 'chat:updateConversation':
      return service.store.updateConversationMeta(params.id, params.patch || {});
    case 'chat:deleteConversation':
      return service.store.deleteConversation(params.id);
    case 'chat:getEvents':
      return service.store.readConversationEvents(params.convId);
    case 'chat:getStats':
      return service.agentLoop.getSessionStats(params.convId);
    case 'chat:send':
      if (params.awaitResult) {
        return service.agentLoop.sendMessage({ convId: params.convId, content: params.content, references: params.references || [] });
      }
      service.agentLoop.sendMessage({ convId: params.convId, content: params.content, references: params.references || [] }).catch((err) => {
        service.emit({ type: 'turn_error', convId: params.convId, error: err.message });
      });
      return { accepted: true, convId: params.convId };
    case 'chat:abort':
      return service.agentLoop.abortTurn(params.convId);
    case 'chat:resolveApproval':
      return service.agentLoop.resolveApproval(params.approvalId, params.decision);

    // ===== L1: MemFS v2 记忆文件、图谱、历史、Diff、Linter =====
    case 'memory:list':
      return service.repo.listFiles({ includeAssets: params.includeAssets !== false });
    case 'memory:read':
      return service.repo.readFile(params.path, { startLine: params.startLine, endLine: params.endLine });
    case 'memory:write':
      return service.writeMemoryFile(params.path, params.content, params.commitMessage);
    case 'memory:delete':
      return service.deleteMemoryFile(params.path, params.commitMessage);
    case 'memory:graph':
      return service.repo.getGraphData();
    case 'memory:history':
      return service.repo.getHistory({ limit: params.limit || 80 });
    case 'memory:commitDiff':
      return service.repo.getCommitDiff(params.hash);
    case 'memory:status':
      return service.repo.getStatus();
    case 'memory:commitAll':
      return service.repo.commitAll(params.message);
    case 'memory:lint':
      return service.repo.lint();
    case 'memory:autoFixLint': {
      const res = service.repo.autoFixLint();
      await service.index.syncFromRepo(service.repo, { embedder: service.providers.createEmbedder() });
      return res;
    }

    // ===== L2: 三路混合检索与召回调试台（Recall Inspector） =====
    case 'memory:search':
      return service.index.search(params.query, {
        topK: params.topK || 8,
        tokenBudget: params.tokenBudget ?? 2400,
        embedder: service.providers.createEmbedder(),
        weights: params.weights,
      });
    case 'memory:rebuildIndex':
      return service.index.syncFromRepo(service.repo, {
        forceRebuild: true,
        embedder: service.providers.createEmbedder(),
      });
    case 'memory:indexStats':
      return service.index.getStats();

    // ===== L3: 双时态事实层 =====
    case 'facts:list':
      return service.temporalFacts.listFacts(params || {});
    case 'facts:upsert':
      return service.temporalFacts.upsertFact(params || {});
    case 'facts:lineage':
      return service.temporalFacts.getLineage(params.id);
    case 'facts:archive':
      return service.temporalFacts.archiveFact(params.id);
    case 'facts:delete':
      return service.temporalFacts.deleteFact(params.id);
    case 'facts:extractHeuristic':
      return service.temporalFacts.extractHeuristicFactsFromRepo(service.repo);

    // ===== L4: 本地自主梦境引擎（Sleep-time Compute + PR 审核） =====
    case 'dream:list':
      return service.dreamEngine.listRuns();
    case 'dream:run':
      return service.triggerDream(params || {});
    case 'dream:approve':
      return service.dreamEngine.approveDream(params.runId);
    case 'dream:reject':
      return service.dreamEngine.rejectDream(params.runId);

    // ===== 通用三协议连通性与测速 =====
    case 'providers:test':
      return service.providers.testConnection(params || {});

    // ===== MCP 连接管理与在线调试 =====
    case 'mcp:list':
      return service.mcpManager.listServers();
    case 'mcp:save':
      return service.mcpManager.saveServer(params.name, params.spec || {});
    case 'mcp:toggle':
      return service.mcpManager.toggleServer(params.name, params.enabled);
    case 'mcp:remove':
      return service.mcpManager.removeServer(params.name);
    case 'mcp:probe':
      return service.mcpManager.probeServer(params.name);
    case 'mcp:callTool':
      return service.mcpManager.callTool(params.serverName, params.toolName, params.args || {});

    // ===== Skills 技能管理 =====
    case 'skills:list':
      return service.skillManager.listSkills();
    case 'skills:save':
      return service.skillManager.saveSkill(params || {});
    case 'skills:delete':
      return service.skillManager.deleteSkill(params.name);
    case 'skills:toggle':
      return service.skillManager.toggleSkill(params.name, params.enabled);

    // ===== 定时任务 =====
    case 'schedules:list':
      return service.scheduler.list();
    case 'schedules:save':
      return service.scheduler.save(params || {});
    case 'schedules:remove':
      return service.scheduler.remove(params.id);
    case 'schedules:runNow':
      return service.scheduler.runNow(params.id);

    // ===== Vault 凭据 =====
    case 'vault:list':
      return service.store.listSecrets();
    case 'vault:set':
      return service.store.setSecret(params || {});
    case 'vault:delete':
      return service.store.deleteSecret(params.key);

    // ===== 历史归档与本地工作区 =====
    case 'archives:list':
      return service.store.listArchives();
    case 'archives:read':
      return service.store.readArchive(params.id);
    case 'workspace:list':
      return service.listWorkspaceEntries(params.path);
    case 'workspace:read':
      return service.readWorkspaceFilePreview(params.path);

    default:
      throw new Error(`未知 RPC 方法: ${method}`);
  }
}
