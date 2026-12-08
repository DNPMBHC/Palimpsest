/**
 * Palimpsest（重卷 / 叠书）— DeepSeek Harness 原生 Cordis 宿主插件
 *
 * 完整融合四层混合记忆引擎到 DeepSeek Harness：
 * - L1 MemFS v2 Git 仓库 → 注册冻结系统段到 ctx.systemPrompt.section()（零缓存破坏）
 * - L2 SQLite FTS5 trigram + HippoRAG 2 PPR + L3 双时态事实 → 监听用户消息自动预取，经 ctx.systemPrompt.context() 注入尾部 <system-reminder>
 * - L4 本地 Worktree 梦境引擎 → 直接复用 DSH 宿主或离线规范整理，输出 Pending Dream PR
 * - 7 个原生模型工具 → 注册到 ctx.tools.register()
 * - 受 DSH 鉴权保护的 HTTP RPC 路由 → 注册到 ctx.connection.fetch.register('/api/palimpsest/rpc')
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MemFsRepo } from '../../core/memory/fs-repo.mjs';
import { HybridMemoryIndex } from '../../core/memory/hybrid-index.mjs';
import { TemporalFactsStore } from '../../core/memory/temporal-facts.mjs';
import { DreamEngine } from '../../core/memory/dream-engine.mjs';

export const name = 'palimpsest';
export const inject = [];

function expandHome(p = '') {
  const s = String(p || '').trim();
  if (!s) return '';
  if (s === '~') return os.homedir();
  if (s.startsWith('~/')) return path.join(os.homedir(), s.slice(2));
  return path.resolve(s);
}

function detectMemfsDir(inputDir) {
  const abs = expandHome(inputDir);
  if (!abs) return null;
  if (fs.existsSync(path.join(abs, 'MEMORY.md'))) return abs;
  if (fs.existsSync(path.join(abs, 'memory', 'MEMORY.md'))) return path.join(abs, 'memory');
  const memfsRoot = path.join(abs, 'memfs');
  if (fs.existsSync(memfsRoot)) {
    for (const entry of fs.readdirSync(memfsRoot, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const candidate = path.join(memfsRoot, entry.name, 'memory');
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return abs;
}

function guessAgentName(memoryDir) {
  try {
    const persona = path.join(memoryDir, 'persona.md');
    if (fs.existsSync(persona)) {
      const text = fs.readFileSync(persona, 'utf8');
      const h1 = text.match(/^#\s+([^\n]+)/m)?.[1]?.trim();
      if (h1 && h1.length <= 24) return h1.replace(/[^\u4e00-\u9fffA-Za-z0-9 _-]/g, '').trim();
    }
  } catch {
    // ignore
  }
  return 'Palimpsest';
}

function readPersistedPluginSettings(stateDir) {
  const file = path.join(stateDir, 'plugin-settings.json');
  if (!fs.existsSync(file)) return {};
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return {};
  }
}

function writePersistedPluginSettings(stateDir, data) {
  fs.mkdirSync(stateDir, { recursive: true });
  fs.writeFileSync(path.join(stateDir, 'plugin-settings.json'), JSON.stringify(data, null, 2), 'utf8');
}

/**
 * 独立的 Palimpsest 记忆运行时控制器（既可被 DSH Cordis 宿主挂载，也可被单测与开发预览复用）
 */
export class PalimpsestRuntime {
  constructor(options = {}) {
    this.stateDir = expandHome(options.stateDir || process.env.PALIMPSEST_STATE_DIR || '~/.palimpsest');
    fs.mkdirSync(this.stateDir, { recursive: true });

    const saved = readPersistedPluginSettings(this.stateDir);
    this.settings = {
      memoryDir: options.memoryDir || process.env.PALIMPSEST_MEMORY_DIR || saved.memoryDir || '',
      autoPrefetch: options.autoPrefetch ?? saved.autoPrefetch ?? true,
      prefetchTopK: Number(options.prefetchTopK ?? saved.prefetchTopK ?? 5),
      prefetchTokenBudget: Number(options.prefetchTokenBudget ?? saved.prefetchTokenBudget ?? 1500),
      dreamMode: options.dreamMode || saved.dreamMode || 'review',
      dreamAutoStepInterval: Number(options.dreamAutoStepInterval ?? saved.dreamAutoStepInterval ?? 12),
    };

    this.repo = null;
    this.index = null;
    this.facts = null;
    this.dream = null;
    this.agentName = 'Palimpsest';
    this.latestPrefetchBySession = new Map(); // sessionId -> { text, query, at }
    this.recentTranscripts = [];
    this.turnCount = 0;
  }

  async init() {
    const resolvedMemoryDir =
      detectMemfsDir(this.settings.memoryDir) || path.join(this.stateDir, 'memory');

    this.agentName = guessAgentName(resolvedMemoryDir);
    this.repo = new MemFsRepo({
      memoryDir: resolvedMemoryDir,
      worktreesDir: path.join(this.stateDir, 'worktrees'),
      agentName: this.agentName,
    });
    this.repo.ensureInitialized();

    const dbPath = path.join(this.stateDir, 'memory-index.sqlite');
    this.index = new HybridMemoryIndex(dbPath);
    this.facts = new TemporalFactsStore(this.index.db, {
      backupPath: path.join(this.stateDir, 'temporal-facts-backup.json'),
    });
    this.facts.restoreFromBackupIfEmpty();

    await this.index.syncFromRepo(this.repo);
    if (this.facts.getStats().total === 0) {
      this.facts.extractHeuristicFactsFromRepo(this.repo);
    }

    this.dream = new DreamEngine({
      repo: this.repo,
      index: this.index,
      temporalFacts: this.facts,
      statePath: path.join(this.stateDir, 'dream-runs.json'),
    });

    return this.getStatusSummary();
  }

  async switchMemoryDir(newDir) {
    const abs = expandHome(newDir);
    if (!abs || !fs.existsSync(abs)) {
      throw new Error(`目录不存在：${newDir}`);
    }
    const detected = detectMemfsDir(abs);
    if (!detected) throw new Error('未能识别有效的记忆目录');

    this.settings.memoryDir = abs;
    writePersistedPluginSettings(this.stateDir, this.settings);

    this.agentName = guessAgentName(detected);
    this.repo = new MemFsRepo({
      memoryDir: detected,
      worktreesDir: path.join(this.stateDir, 'worktrees'),
      agentName: this.agentName,
    });
    this.repo.ensureInitialized();

    await this.index.syncFromRepo(this.repo, { forceRebuild: true });
    this.facts.extractHeuristicFactsFromRepo(this.repo);

    this.dream = new DreamEngine({
      repo: this.repo,
      index: this.index,
      temporalFacts: this.facts,
      statePath: path.join(this.stateDir, 'dream-runs.json'),
    });

    return this.getStatusSummary();
  }

  updateSettings(patch = {}) {
    this.settings = { ...this.settings, ...patch };
    writePersistedPluginSettings(this.stateDir, this.settings);
    return this.settings;
  }

  close() {
    this.index?.close();
  }

  getStatusSummary() {
    const files = this.repo.listFiles({ includeAssets: false });
    return {
      agentName: this.agentName,
      memoryDir: this.repo.memoryDir,
      configuredDir: this.settings.memoryDir || this.repo.memoryDir,
      settings: this.settings,
      filesCount: files.length,
      pendingDreamCount: this.dream.getPendingReviews().length,
      indexStats: this.index.getStats(),
      factsStats: this.facts.getStats(),
      git: this.repo.getStatus(),
    };
  }

  /**
   * 供 DSH ctx.systemPrompt.section() 调用：返回绝对稳定的冻结记忆段（不放动态时间或单轮召回）
   */
  renderFrozenSystemSection() {
    const { stablePrefix } = this.repo.compileFrozenSystemPrefix({
      systemInstructions: [
        '你已挂载 Palimpsest 四层混合长程记忆引擎（MemFS v2 Git 仓库 + SQLite FTS5/HippoRAG 2 图谱检索 + 双时态事实层 + 本地 Worktree 梦境引擎）。',
        '请优先依据下方核心记忆、外部目录树与每轮自动预取的关联记忆片段作答；需要深入外部文件时调用 `palimpsest_memory_search` / `palimpsest_memory_read`，需要沉淀新长期记忆或演化事实时调用 `palimpsest_memory_write` / `palimpsest_record_fact`。',
      ].join('\n'),
      agentName: this.agentName,
    });
    return stablePrefix;
  }

  /**
   * 当新用户消息到达时，毫秒级执行 L2 三路预取 + L3 时序事实，存入会话上下文槽供 ctx.systemPrompt.context() 消费
   */
  async prefetchForUserMessage(sessionId, userText) {
    const q = String(userText || '').trim();
    if (!q || !this.settings.autoPrefetch) return '';

    this.recentTranscripts.push({ role: 'user', content: q.slice(0, 800), timestamp: new Date().toISOString() });
    if (this.recentTranscripts.length > 60) this.recentTranscripts.shift();

    const [searchRes, activeFacts] = await Promise.all([
      this.index.search(q, {
        topK: this.settings.prefetchTopK || 5,
        tokenBudget: this.settings.prefetchTokenBudget || 1500,
      }),
      Promise.resolve(this.facts.queryRelevantFacts(q, 5)),
    ]);

    const parts = [];
    if (activeFacts.length > 0) {
      parts.push(
        '当前有效结构化事实：\n' +
          activeFacts
            .map((f) => `- [${f.subject} · ${f.predicate}] ${f.object} (自 ${f.valid_from || f.recorded_at.slice(0, 10)}，出处 ${f.source_path})`)
            .join('\n')
      );
    }
    if (searchRes.results.length > 0) {
      parts.push(
        `Palimpsest 自动预取（${searchRes.debug.elapsedMs}ms，FTS5 + 向量 + HippoRAG PPR）：\n` +
          searchRes.results
            .map((r, i) => `[${i + 1}] ${r.path}${r.heading ? ` > ${r.heading}` : ''} (L${r.lineStart}-L${r.lineEnd})\n${r.snippet}`)
            .join('\n\n')
      );
    }

    const combined = parts.join('\n\n');
    this.latestPrefetchBySession.set(sessionId || '__default__', { text: combined, query: q, at: Date.now() });
    return combined;
  }

  getDynamicContextForSession(sessionId) {
    return this.latestPrefetchBySession.get(sessionId || '__default__')?.text || '';
  }

  /**
   * 统一 RPC 分发（供 DSH 前端记忆中心 UI 通过 /api/palimpsest/rpc 调用）
   */
  async handleRpc(method, params = {}) {
    switch (method) {
      case 'status':
        return this.getStatusSummary();
      case 'settings:update':
        return this.updateSettings(params || {});
      case 'memory:switchDir':
        return this.switchMemoryDir(params.path);
      case 'memory:list':
        return this.repo.listFiles({ includeAssets: params.includeAssets !== false });
      case 'memory:read':
        return this.repo.readFile(params.path, { startLine: params.startLine, endLine: params.endLine });
      case 'memory:write': {
        const res = this.repo.writeFile(params.path, params.content, { commitMessage: params.commitMessage });
        await this.index.syncFromRepo(this.repo);
        return res;
      }
      case 'memory:delete': {
        const res = this.repo.deleteFile(params.path, { commitMessage: params.commitMessage });
        await this.index.syncFromRepo(this.repo);
        return res;
      }
      case 'memory:graph':
        return this.repo.getGraphData();
      case 'memory:history':
        return this.repo.getHistory({ limit: params.limit || 80 });
      case 'memory:commitDiff':
        return this.repo.getCommitDiff(params.hash);
      case 'memory:commitAll':
        return this.repo.commitAll(params.message);
      case 'memory:lint':
        return this.repo.lint();
      case 'memory:autoFixLint': {
        const res = this.repo.autoFixLint();
        await this.index.syncFromRepo(this.repo);
        return res;
      }
      case 'memory:search':
        return this.index.search(params.query, {
          topK: params.topK || 8,
          tokenBudget: params.tokenBudget ?? 2400,
        });
      case 'memory:rebuildIndex':
        return this.index.syncFromRepo(this.repo, { forceRebuild: true });
      case 'facts:list':
        return this.facts.listFacts(params || {});
      case 'facts:upsert':
        return this.facts.upsertFact(params || {});
      case 'facts:lineage':
        return this.facts.getLineage(params.id);
      case 'facts:delete':
        return this.facts.deleteFact(params.id);
      case 'facts:extractHeuristic':
        return this.facts.extractHeuristicFactsFromRepo(this.repo);
      case 'dream:list':
        return this.dream.listRuns();
      case 'dream:run':
        return this.dream.runDream({
          trigger: params.forceLintOnly ? 'lint_only' : 'manual',
          mergePolicy: params.mergePolicy || this.settings.dreamMode || 'review',
          focusPrompt: params.focusPrompt || '',
          recentTranscripts: this.recentTranscripts,
          callDreamModel: null, // 若宿主提供 LLM 桥接则可由外部传入
        });
      case 'dream:approve':
        return this.dream.approveDream(params.runId);
      case 'dream:reject':
        return this.dream.rejectDream(params.runId);
      default:
        throw new Error(`未知 Palimpsest RPC 方法: ${method}`);
    }
  }
}

/**
 * DeepSeek Harness Cordis 插件主入口
 */
export function apply(ctx, config = {}) {
  const readVal = (v) => (v && typeof v === 'object' && typeof v.get === 'function' ? v.get() : v);

  const runtime = new PalimpsestRuntime({
    memoryDir: readVal(config?.memoryDir) || '',
    autoPrefetch: readVal(config?.autoPrefetch),
    prefetchTopK: readVal(config?.prefetchTopK),
    dreamMode: readVal(config?.dreamMode),
    dreamAutoStepInterval: readVal(config?.dreamAutoStepInterval),
  });

  const readyPromise = runtime.init().catch((err) => {
    ctx.logger?.warn?.('[palimpsest] 初始化记忆引擎失败:', err?.message || err);
  });

  ctx.effect(() => () => {
    runtime.close();
  }, 'palimpsest: runtime cleanup');

  // 1. 注册冻结的核心记忆 + 外部索引树到 DSH systemPrompt（不破坏 Prefix Cache）
  ctx.inject(['systemPrompt'], (scope) => {
    scope.effect(() => {
      const disposeSection = scope.systemPrompt.section({
        name: 'palimpsest:core-memory',
        order: 260,
        interpolate: false,
        text: () => (runtime.repo ? runtime.renderFrozenSystemSection() : ''),
      });

      const disposeContext =
        typeof scope.systemPrompt.context === 'function'
          ? scope.systemPrompt.context({
              name: 'palimpsest:active-recall',
              order: 260,
              interpolate: false,
              text: (assembleCtx) => {
                const sid = assembleCtx?.session?.id || assembleCtx?.scope || '__default__';
                return (
                  runtime.getDynamicContextForSession(sid) ||
                  runtime.getDynamicContextForSession('__default__')
                );
              },
            })
          : () => {};

      return () => {
        disposeSection?.();
        disposeContext?.();
      };
    }, 'palimpsest: systemPrompt');
  });

  // 2. 监听用户消息到达，毫秒级执行三路混合预取（不阻塞主循环）
  ctx.on?.('session/event', (session, event) => {
    if (!event || event.type !== 'user/message') return;
    const blocks = event.data?.content || [];
    const text = Array.isArray(blocks)
      ? blocks.filter((b) => b?.type === 'text').map((b) => b.text).join('\n')
      : String(blocks || '');
    if (!text.trim() || text.includes('<system-reminder>')) return;
    readyPromise
      .then(async () => {
        const sid = session?.id || '__default__';
        const recall = await runtime.prefetchForUserMessage(sid, text);
        if (sid !== '__default__' && recall) {
          runtime.latestPrefetchBySession.set('__default__', {
            text: recall,
            query: text.trim(),
            at: Date.now(),
          });
        }
      })
      .catch(() => {});
  });

  // 3. 向 DSH 工具注册表注册 7 个一等公民记忆工具（自动支持 Native 与 PTC 模式）
  ctx.inject(['tools'], (scope) => {
    const registerRaw = (def) => {
      if (typeof scope.tools?.register === 'function') {
        return scope.tools.register(def);
      }
      return () => {};
    };

    scope.effect(() => {
      const disposers = [
        registerRaw({
          name: 'palimpsest_memory_search',
          description: '在 Palimpsest 长期记忆库执行三路混合检索（SQLite FTS5 trigram + 语义向量 + HippoRAG 2 图谱多跳联想）。',
          parameters: {
            type: 'object',
            properties: {
              query: { type: 'string', description: '检索关键词或自然语言问题' },
              top_k: { type: 'number', description: '返回片段数，默认 6' },
            },
            required: ['query'],
            additionalProperties: false,
          },
          output: {
            schema: { type: 'object', additionalProperties: true },
            render: (_args, val) => [{ type: 'text', text: val?.formatted || '未命中记忆。' }],
          },
          allowParallel: () => true,
          async execute(args) {
            await readyPromise;
            const res = await runtime.index.search(args.query, { topK: args.top_k || 6 });
            const formatted =
              res.results.length === 0
                ? '未检索到匹配记忆。'
                : res.results
                    .map(
                      (r, i) =>
                        `[${i + 1}] ${r.path}${r.heading ? ` > ${r.heading}` : ''} (L${r.lineStart}-L${r.lineEnd}, RRF=${r.rrfScore}${r.viaGraphAssociation ? ', 图谱联想' : ''})\n${r.snippet}`
                    )
                    .join('\n\n');
            return { count: res.results.length, elapsedMs: res.debug.elapsedMs, results: res.results, formatted };
          },
        }),

        registerRaw({
          name: 'palimpsest_memory_read',
          description: '读取 Palimpsest 记忆仓库中指定相对路径的 Markdown 文件，可按行号区间精确读取。',
          parameters: {
            type: 'object',
            properties: {
              path: { type: 'string', description: '相对路径，如 persona.md 或 reference/people.md' },
              start_line: { type: 'number' },
              end_line: { type: 'number' },
            },
            required: ['path'],
            additionalProperties: false,
          },
          output: {
            schema: { type: 'object', additionalProperties: true },
            render: (_args, val) => [{ type: 'text', text: val?.content || '' }],
          },
          allowParallel: () => true,
          async execute(args) {
            await readyPromise;
            const f = runtime.repo.readFile(args.path, { startLine: args.start_line, endLine: args.end_line });
            return { path: f.path, lines: f.lines, content: f.slice };
          },
        }),

        registerRaw({
          name: 'palimpsest_memory_write',
          description: '创建或更新 Palimpsest 记忆文件（自动 Git 提交并刷新混合检索索引）。',
          parameters: {
            type: 'object',
            properties: {
              path: { type: 'string' },
              content: { type: 'string' },
              commit_message: { type: 'string' },
            },
            required: ['path', 'content'],
            additionalProperties: false,
          },
          output: {
            schema: { type: 'object', additionalProperties: true },
            render: (_args, val) => [{ type: 'text', text: `已保存 ${val.path}（提交 ${val.commitHash || '无变更'}）` }],
          },
          async execute(args) {
            await readyPromise;
            const res = runtime.repo.writeFile(args.path, args.content, { commitMessage: args.commit_message });
            await runtime.index.syncFromRepo(runtime.repo);
            return { path: res.path, commitHash: res.commitHash };
          },
        }),

        registerRaw({
          name: 'palimpsest_memory_edit',
          description: '精确替换 Palimpsest 记忆文件中的指定片段并自动 Git 提交。',
          parameters: {
            type: 'object',
            properties: {
              path: { type: 'string' },
              old_string: { type: 'string' },
              new_string: { type: 'string' },
              commit_message: { type: 'string' },
            },
            required: ['path', 'old_string', 'new_string'],
            additionalProperties: false,
          },
          output: {
            schema: { type: 'object', additionalProperties: true },
            render: (_args, val) => [{ type: 'text', text: `已更新 ${val.path}（提交 ${val.commitHash || '无变更'}）` }],
          },
          async execute(args) {
            await readyPromise;
            const res = runtime.repo.editFile(args.path, {
              oldString: args.old_string,
              newString: args.new_string,
              commitMessage: args.commit_message,
            });
            await runtime.index.syncFromRepo(runtime.repo);
            return { path: res.path, commitHash: res.commitHash };
          },
        }),

        registerRaw({
          name: 'palimpsest_memory_lint',
          description: '体检 MemFS v2 记忆库健康度（检查 frontmatter、超长文件、死链、目录索引和未提交变更）。',
          parameters: { type: 'object', properties: {}, additionalProperties: false },
          output: {
            schema: { type: 'object', additionalProperties: true },
            render: (_args, val) => [{ type: 'text', text: JSON.stringify(val, null, 2) }],
          },
          allowParallel: () => true,
          async execute() {
            await readyPromise;
            return runtime.repo.lint();
          },
        }),

        registerRaw({
          name: 'palimpsest_record_fact',
          description: '记录或演化一条双时态结构化事实（同名 subject+predicate 旧值会自动标为 superseded 并保留演化链与出处）。',
          parameters: {
            type: 'object',
            properties: {
              subject: { type: 'string' },
              predicate: { type: 'string' },
              object: { type: 'string' },
              valid_from: { type: 'string' },
              source_path: { type: 'string' },
              source_quote: { type: 'string' },
            },
            required: ['subject', 'predicate', 'object', 'source_path'],
            additionalProperties: false,
          },
          output: {
            schema: { type: 'object', additionalProperties: true },
            render: (_args, val) => [
              { type: 'text', text: `已${val.action === 'superseded' ? '演化并取代旧事实' : '记录事实'}：${val.fact.subject} · ${val.fact.predicate} = ${val.fact.object}` },
            ],
          },
          async execute(args) {
            await readyPromise;
            return runtime.facts.upsertFact({
              subject: args.subject,
              predicate: args.predicate,
              object: args.object,
              validFrom: args.valid_from,
              sourcePath: args.source_path,
              sourceQuote: args.source_quote,
            });
          },
        }),

        registerRaw({
          name: 'palimpsest_trigger_dream',
          description: '触发一次本地 Git Worktree 沙箱梦境整理（输出待审核 Dream PR Diff，支持按规范自动修复并隔离主仓）。',
          parameters: {
            type: 'object',
            properties: {
              focus_prompt: { type: 'string', description: '本次整理关注的主题（可选）' },
              merge_policy: { type: 'string', enum: ['review', 'auto'], description: '默认 review（生成待审核 Diff）' },
            },
            additionalProperties: false,
          },
          output: {
            schema: { type: 'object', additionalProperties: true },
            render: (_args, val) => [
              { type: 'text', text: `梦境整理完成：状态 ${val.status}，变更文件 ${val.changedFiles?.length || 0} 个（Run ID: ${val.id}）` },
            ],
          },
          async execute(args) {
            await readyPromise;
            return runtime.dream.runDream({
              trigger: 'lint_only',
              mergePolicy: args?.merge_policy || runtime.settings.dreamMode || 'review',
              focusPrompt: args?.focus_prompt || '',
              recentTranscripts: runtime.recentTranscripts,
              callDreamModel: null,
            });
          },
        }),
      ];

      return () => {
        for (const d of disposers) {
          if (typeof d === 'function') d();
        }
      };
    }, 'palimpsest: tools');
  });

  // 4. 向 DSH Connection 同时注册：
  //    (a) 传输无关 RPC 拦截器 (/api -> palimpsest/*)，同时打通 Desktop Electron IPC 与 Web HTTP
  //    (b) 受鉴权保护的 HTTP Fetch 端点 (/api/palimpsest/rpc)，便于浏览器直接请求与独立调试
  ctx.inject(['connection'], (scope) => {
    const disposers = [];

    if (typeof scope.connection?.rpc?.intercept === 'function') {
      scope.effect(() => {
        const disposeRpc = scope.connection.rpc.intercept(
          '/api',
          (endpoint) => endpoint === 'palimpsest/invoke',
          async (_endpoint, payload) => {
            try {
              await readyPromise;
              const method = payload?.method;
              const params = payload?.params || {};
              const value = await runtime.handleRpc(method, params);
              return { ok: true, value };
            } catch (err) {
              return {
                ok: false,
                error: {
                  code: 'palimpsest/error',
                  message: err?.message || String(err),
                  details: {},
                },
              };
            }
          }
        );
        disposers.push(disposeRpc);
        return () => disposeRpc?.();
      }, 'palimpsest: rpc intercept');
    }

    if (typeof scope.connection?.fetch?.register === 'function') {
      scope.effect(
        () =>
          scope.connection.fetch.register({
            path: '/api/palimpsest/rpc',
            methods: ['POST'],
            requestBody: 'buffered',
            fetch: async (request) => {
              try {
                await readyPromise;
                const body = await request.json().catch(() => ({}));
                const result = await runtime.handleRpc(body.method, body.params || {});
                return new Response(JSON.stringify({ ok: true, result }), {
                  status: 200,
                  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
                });
              } catch (err) {
                return new Response(JSON.stringify({ ok: false, error: err?.message || String(err) }), {
                  status: 400,
                  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
                });
              }
            },
          }),
        'palimpsest: /api/palimpsest/rpc'
      );
    }
  });
}
