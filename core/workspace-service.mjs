import fs from 'node:fs';
import path from 'node:path';
import { LocalStore } from './store.mjs';
import { MemFsRepo, estimateTokens } from './memory/fs-repo.mjs';
import { HybridMemoryIndex } from './memory/hybrid-index.mjs';
import { TemporalFactsStore } from './memory/temporal-facts.mjs';
import { DreamEngine } from './memory/dream-engine.mjs';
import { ProviderManager } from './providers.mjs';
import { McpManager } from './mcp-manager.mjs';
import { SkillManager } from './skill-manager.mjs';
import { ToolPipeline } from './tools.mjs';
import { AgentLoop } from './agent-loop.mjs';
import { CronScheduler } from './scheduler.mjs';

/**
 * Palimpsest 统一微内核门面（WorkspaceService）
 * Electron IPC 与 Web HTTP/SSE 均通过同一实例驱动，确保双端体验 100% 一致
 */
export class WorkspaceService {
  constructor({ dataDir } = {}) {
    this.listeners = new Set();
    this.store = new LocalStore({ dataDir });
    this.providers = new ProviderManager(this.store);

    this.repo = null;
    this.index = null;
    this.temporalFacts = null;
    this.dreamEngine = null;
    this.skillManager = null;
    this.mcpManager = null;
    this.tools = null;
    this.agentLoop = null;
    this.scheduler = null;
    this.initialized = false;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  emit(event) {
    const payload = { timestamp: new Date().toISOString(), ...event };
    for (const fn of this.listeners) {
      try {
        fn(payload);
      } catch {
        // ignore subscriber errors
      }
    }
  }

  async init() {
    if (this.initialized) return this.getBootstrap();

    const cfg = this.store.getConfig();
    const memoryDir = this.store.resolveMemoryDir();

    this.repo = new MemFsRepo({
      memoryDir,
      agentName: cfg.agent?.name || 'Palimpsest',
    });
    this.repo.ensureInitialized();

    this.index = new HybridMemoryIndex(this.store.resolveIndexDbPath());
    this.temporalFacts = new TemporalFactsStore(this.index.db, {
      backupPath: this.store.resolveFactsBackupPath(),
    });
    this.temporalFacts.restoreFromBackupIfEmpty();

    await this.index.syncFromRepo(this.repo, { embedder: this.providers.createEmbedder() });
    if (this.temporalFacts.getStats().total === 0) {
      this.temporalFacts.extractHeuristicFactsFromRepo(this.repo);
    }

    this.dreamEngine = new DreamEngine({
      repo: this.repo,
      index: this.index,
      temporalFacts: this.temporalFacts,
      statePath: this.store.resolveDreamStatePath(),
      onEvent: (ev) => this.emit(ev),
    });

    this.skillManager = new SkillManager({ store: this.store, memoryDir });
    this.mcpManager = new McpManager({ store: this.store, onEvent: (ev) => this.emit(ev) });

    this.tools = new ToolPipeline({
      store: this.store,
      repo: this.repo,
      index: this.index,
      temporalFacts: this.temporalFacts,
      skillManager: this.skillManager,
      mcpManager: this.mcpManager,
      providers: this.providers,
    });

    this.agentLoop = new AgentLoop({
      store: this.store,
      repo: this.repo,
      index: this.index,
      temporalFacts: this.temporalFacts,
      dreamEngine: this.dreamEngine,
      providers: this.providers,
      tools: this.tools,
      skillManager: this.skillManager,
      mcpManager: this.mcpManager,
      onEvent: (ev) => this.emit(ev),
    });

    this.scheduler = new CronScheduler({
      store: this.store,
      onEvent: (ev) => this.emit(ev),
      onTrigger: async (task) => {
        if (task.kind === 'dream') {
          const run = await this.triggerDream({ trigger: 'cron', focusPrompt: task.prompt });
          return run.summary || run.status;
        }
        const conv = this.store.createConversation({ title: `[定时] ${task.name}` });
        const res = await this.agentLoop.sendMessage({ convId: conv.id, content: task.prompt || task.name });
        return res?.content || '定时指令已执行';
      },
    });
    this.scheduler.start();

    // 后台非阻塞连接已启用的 MCP 服务器
    this.mcpManager.connectAllEnabled().catch(() => {});

    this.initialized = true;
    return this.getBootstrap();
  }

  async shutdown() {
    this.scheduler?.stop();
    await this.mcpManager?.disconnectAll();
    this.index?.close();
  }

  hasActiveWork() {
    return Boolean(
      this.agentLoop?.hasActiveTurns() ||
        this.dreamEngine?.isRunning() ||
        this.scheduler?.hasActiveTasks()
    );
  }

  getBootstrap() {
    const config = this.store.getConfig({ maskSecrets: true });
    const hasChatModel = Boolean(this.providers.resolveRoute('chat'));
    const hasDreamModel = Boolean(this.providers.resolveRoute('dream'));
    const memFiles = this.repo.listFiles({ includeAssets: false });
    const pendingDreams = this.dreamEngine.getPendingReviews();

    return {
      appName: 'Palimpsest',
      appSubtitle: '重卷 / 叠书',
      version: '1.0.0',
      dataDir: this.store.rootDataDir,
      memoryDir: this.repo.memoryDir,
      workspaceDir: this.store.resolveWorkspaceDir(),
      config,
      hasChatModel,
      hasDreamModel,
      conversations: this.store.listConversations(),
      activeConvIds: this.agentLoop.getActiveConversationIds(),
      pendingDreamCount: pendingDreams.length,
      stats: {
        memoryFiles: memFiles.length,
        index: this.index.getStats(),
        facts: this.temporalFacts.getStats(),
        git: this.repo.getStatus(),
      },
    };
  }

  // ===== 首次引导与无损挂载已有 MemFS 目录 =====

  async mountExternalDataDir(sourcePath) {
    const abs = path.resolve(String(sourcePath || '').trim());
    if (!abs || !fs.existsSync(abs)) {
      throw new Error(`目标目录不存在: ${sourcePath}`);
    }

    const detected = this.store._detectExistingMemfs(abs);
    if (!detected) {
      throw new Error('该目录下未检测到 MemFS 记忆仓库（需要包含 MEMORY.md 或 memfs/<agentId>/memory/）');
    }

    const patch = {
      mountedDataDir: abs,
      mountedMemoryDir: detected.memoryDir,
      onboarded: true,
      agent: {
        id: detected.agentId,
        name: detected.agentName || this.store.config.agent.name,
      },
    };
    this.store.updateConfig(patch);

    // 切换 MemFsRepo 指向挂载目录并全量重建派生索引（不修改原目录历史）
    this.repo = new MemFsRepo({
      memoryDir: detected.memoryDir,
      agentName: patch.agent.name,
    });
    this.repo.ensureInitialized();
    this.skillManager.setMemoryDir(detected.memoryDir);
    this.tools.repo = this.repo;
    this.agentLoop.repo = this.repo;
    this.dreamEngine.repo = this.repo;

    // 自动检查是否存在旧版 MCP 配置（settings.json 或 letta-home/.letta/settings.json）
    let mcpImported = { imported: 0, names: [] };
    for (const candidate of [
      path.join(abs, 'settings.json'),
      path.join(abs, 'letta-home', '.letta', 'settings.json'),
    ]) {
      if (fs.existsSync(candidate)) {
        const res = this.mcpManager.importFromSettingsJson(candidate);
        if (res.imported > 0) {
          mcpImported = res;
          break;
        }
      }
    }

    const sync = await this.index.syncFromRepo(this.repo, { forceRebuild: true, embedder: this.providers.createEmbedder() });
    this.temporalFacts.extractHeuristicFactsFromRepo(this.repo);

    this.emit({ type: 'workspace_reloaded', memoryDir: detected.memoryDir });
    return {
      ok: true,
      memoryDir: detected.memoryDir,
      agentName: patch.agent.name,
      filesCount: sync.filesTotal,
      mcpImported,
      archivesCount: this.store.listArchives().length,
      bootstrap: this.getBootstrap(),
    };
  }

  // ===== 记忆操作门面 =====

  async writeMemoryFile(relPath, content, commitMessage) {
    const res = this.repo.writeFile(relPath, content, { commitMessage });
    await this.index.syncFromRepo(this.repo, { embedder: this.providers.createEmbedder() });
    this.emit({ type: 'memory_updated', path: res.path, commitHash: res.commitHash });
    return res;
  }

  async deleteMemoryFile(relPath, commitMessage) {
    const res = this.repo.deleteFile(relPath, { commitMessage });
    await this.index.syncFromRepo(this.repo, { embedder: this.providers.createEmbedder() });
    this.emit({ type: 'memory_updated', path: res.path, deleted: true });
    return res;
  }

  async triggerDream({ trigger = 'manual', focusPrompt = '', mergePolicy, forceLintOnly = false } = {}) {
    const cfg = this.store.getConfig();
    const policy = mergePolicy || cfg.memory?.dreamMode || 'review';
    const hasModel = !forceLintOnly && Boolean(this.providers.resolveRoute('dream'));
    return this.dreamEngine.runDream({
      trigger: hasModel ? trigger : 'lint_only',
      mergePolicy: policy,
      focusPrompt,
      recentTranscripts: this.store.getRecentTranscripts(40),
      callDreamModel: hasModel
        ? ({ messages, tools }) => this.providers.chatCompletionOnce({ role: 'dream', messages, tools })
        : null,
    });
  }

  getContextWindowBreakdown(convId) {
    const cfg = this.store.getConfig();
    const compiled = this.repo.compileSystemContext({
      systemInstructions: cfg.agent?.systemInstructions || '',
      skillsSummary: this.skillManager.getSkillsSummary(),
      mcpSummary: this.mcpManager.getMcpSummary(),
      agentName: cfg.agent?.name || 'Palimpsest',
    });
    const events = convId ? this.store.readConversationEvents(convId) : [];
    const convTokens = events
      .filter((e) => e.type === 'user' || e.type === 'assistant')
      .reduce((acc, e) => acc + estimateTokens(e.content), 0);
    const totalWindow = cfg.memory?.contextWindowTokens || 128000;
    const usedTokens = compiled.breakdown.totalSystemTokens + convTokens;
    return {
      totalWindow,
      usedTokens,
      ratio: Math.min(1, usedTokens / totalWindow),
      segments: {
        system: compiled.breakdown.systemInstructionsTokens,
        coreMemory: compiled.breakdown.coreMemoryTokens,
        indexTree: compiled.breakdown.indexTreeTokens,
        skills: compiled.breakdown.skillsTokens,
        conversation: convTokens,
      },
    };
  }

  // ===== 工作区文件浏览器（供右栏与 ComputerView 使用） =====

  listWorkspaceEntries(relPath = '') {
    const root = this.store.resolveWorkspaceDir();
    const target = path.resolve(root, String(relPath || '.'));
    if (target !== root && !target.startsWith(root + path.sep)) {
      throw new Error('工作区路径越界');
    }
    if (!fs.existsSync(target)) return { root, relPath: '.', entries: [] };
    const entries = fs
      .readdirSync(target, { withFileTypes: true })
      .filter((e) => e.name !== '.git' && e.name !== 'node_modules' && e.name !== '.DS_Store')
      .slice(0, 300)
      .map((e) => {
        const full = path.join(target, e.name);
        const stat = fs.statSync(full);
        return {
          name: e.name,
          path: path.relative(root, full).replace(/\\/g, '/'),
          type: e.isDirectory() ? 'dir' : 'file',
          size: e.isDirectory() ? 0 : stat.size,
          updatedAt: stat.mtime.toISOString(),
        };
      })
      .sort((a, b) => (a.type !== b.type ? (a.type === 'dir' ? -1 : 1) : a.name.localeCompare(b.name)));
    return { root, relPath: path.relative(root, target).replace(/\\/g, '/') || '.', entries };
  }

  readWorkspaceFilePreview(relPath) {
    const root = this.store.resolveWorkspaceDir();
    const target = path.resolve(root, String(relPath || ''));
    if (target !== root && !target.startsWith(root + path.sep)) throw new Error('路径越界');
    const stat = fs.statSync(target);
    if (stat.size > 512 * 1024) {
      return { path: relPath, truncated: true, content: fs.readFileSync(target, 'utf8').slice(0, 60000) };
    }
    return { path: relPath, truncated: false, content: fs.readFileSync(target, 'utf8') };
  }

  // ===== 全局统一搜索（记忆 + 对话 + 归档 + 时序事实） =====

  async globalSearch(query) {
    const q = String(query || '').trim();
    if (!q) return { memory: [], facts: [], conversations: [], archives: [] };
    const low = q.toLowerCase();

    const memRes = await this.index.search(q, { topK: 8, embedder: this.providers.createEmbedder() });
    const facts = this.temporalFacts.listFacts({ query: q, limit: 10 });

    const conversations = [];
    for (const c of this.store.listConversations().slice(0, 40)) {
      const evs = this.store.readConversationEvents(c.id);
      for (const e of evs) {
        if ((e.type === 'user' || e.type === 'assistant') && String(e.content || '').toLowerCase().includes(low)) {
          conversations.push({
            convId: c.id,
            title: c.title,
            role: e.type,
            snippet: String(e.content).slice(0, 140),
            timestamp: e.timestamp,
          });
          if (conversations.length >= 12) break;
        }
      }
      if (conversations.length >= 12) break;
    }

    const archives = [];
    for (const a of this.store.listArchives().slice(0, 20)) {
      if (a.title.toLowerCase().includes(low)) {
        archives.push({ id: a.id, title: a.title, snippet: `归档对话（${a.messageCount} 条消息）` });
      }
    }

    return { memory: memRes.results, facts, conversations, archives };
  }
}
