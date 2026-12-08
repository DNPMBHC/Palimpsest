/**
 * Palimpsest（重卷 / 叠书）— DeepSeek Harness 原生 Cordis 宿主插件
 *
 * 完整融合四层混合记忆引擎与多记忆体（Memory Bodies）模型到 DeepSeek Harness：
 * - 多记忆体隔离（MemoryBodyManager）：支持多个独立人设记忆体与一键挂载本地已有 MemFS 目录
 * - 按会话（sessionId）双态切换：默认绑定默认记忆体（可随时切为「无记忆工作模式」，实现 0 提示词注入 + 工具彻底隐藏）
 * - L1 MemFS v2 Git 仓 + 串行写锁 + 单文件版本回滚 → ctx.systemPrompt.section() 字节冻结前缀
 * - L2 SQLite FTS5 trigram + 向量 + HippoRAG 2 PPR + L3 双时态事实 → 监听 session/event 自动预取，经 ctx.systemPrompt.context() 动态注入
 * - L4 本地 Git Worktree 梦境整理（默认自动合并入库，随时可追溯 Diff 与单文件一键回滚）
 * - 7 个原生模型工具（通过 when() 按会话动态显隐，只读工具支持并行）
 * - 独立受鉴权保护的 Fetch 路由 /api/palimpsest/rpc（不占用 /api 共享拦截器，与 DSH apiGateway 零冲突）
 */
import { MemoryBodyManager } from '../../core/memory/body-manager.mjs';

export const name = 'palimpsest';
export const inject = [];

function resolveSessionId(ctxObj) {
  return (
    ctxObj?.agent?.sessionId ||
    ctxObj?.session?.id ||
    (typeof ctxObj?.scope === 'string' ? ctxObj.scope : null) ||
    '__default__'
  );
}

/**
 * Palimpsest 多记忆体运行时控制器（供 DSH Cordis 宿主、单测与开发预览共同复用）
 */
export class PalimpsestRuntime {
  constructor(options = {}) {
    this.manager = new MemoryBodyManager(options);
  }

  async init() {
    await this.manager.init();
    return this.manager.getBodySummary(this.manager.config.defaultBodyId);
  }

  close() {
    this.manager.close();
  }

  isMemoryEnabledForSession(sessionId) {
    return this.manager.isMemoryEnabledForSession(sessionId);
  }

  renderFrozenSystemSection(sessionId) {
    return this.manager.renderFrozenSystemSectionForSession(sessionId);
  }

  getDynamicContextForSession(sessionId) {
    return this.manager.getDynamicContextForSession(sessionId);
  }

  async prefetchForUserMessage(sessionId, userText) {
    return this.manager.onUserMessage(sessionId, userText);
  }

  async resolveBody(bodyIdOrSession, { bySession = false } = {}) {
    if (bySession) {
      return this.manager.resolveBodyForSession(bodyIdOrSession);
    }
    return this.manager.getBodyInstance(bodyIdOrSession || this.manager.config.defaultBodyId);
  }

  /**
   * 统一 RPC 分发（供 DSH 记忆中心与对话界面插槽调用，所有 memory/facts/dream 方法均支持 params.bodyId）
   */
  async handleRpc(method, params = {}) {
    const bodyId = params?.bodyId || this.manager.config.defaultBodyId;

    switch (method) {
      // --- 全局与记忆体管理 ---
      case 'status':
        return this.manager.getBodySummary(bodyId);
      case 'overview':
        return this.manager.getOverview();
      case 'settings:update':
        return this.manager.updateGlobalSettings(params || {});
      case 'bodies:list':
        return {
          defaultMode: this.manager.config.defaultMode,
          defaultBodyId: this.manager.config.defaultBodyId,
          defaultMergePolicy: this.manager.config.defaultMergePolicy,
          bodies: this.manager.listBodies(),
        };
      case 'bodies:create':
        return this.manager.createBody(params || {});
      case 'bodies:mount':
        return this.manager.mountBody(params || {});
      case 'bodies:update':
        return this.manager.updateBody(params.bodyId || bodyId, params || {});
      case 'bodies:delete':
        return this.manager.deleteBody(params.bodyId);

      // --- 会话模式绑定（无记忆工作模式 <-> 指定记忆体） ---
      case 'session:getState':
        return this.manager.getSessionState(params.sessionId);
      case 'session:setState':
        return this.manager.setSessionState(params.sessionId, params || {});

      // --- 兼容旧版目录挂载（直接挂载为新记忆体并设为默认） ---
      case 'memory:switchDir':
        return this.manager.mountBody({ path: params.path, setAsDefault: true });

      // --- 记忆文件与 Git 演化操作（写操作全部受 withWriteLock 串行保护） ---
      case 'memory:list': {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.listFiles({ includeAssets: params.includeAssets !== false });
      }
      case 'memory:read': {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.readFile(params.path, { startLine: params.startLine, endLine: params.endLine });
      }
      case 'memory:write': {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.withWriteLock(async () => {
          const res = inst.repo.writeFile(params.path, params.content, { commitMessage: params.commitMessage });
          await inst.index.syncFromRepo(inst.repo);
          return res;
        });
      }
      case 'memory:delete': {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.withWriteLock(async () => {
          const res = inst.repo.deleteFile(params.path, { commitMessage: params.commitMessage });
          await inst.index.syncFromRepo(inst.repo);
          return res;
        });
      }
      case 'memory:graph': {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.getGraphData();
      }
      case 'memory:history': {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.getHistory({ limit: params.limit || 80 });
      }
      case 'memory:commitDiff': {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.getCommitDiff(params.hash);
      }
      case 'memory:fileAtCommit': {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.getFileAtCommit(params.path, params.hash);
      }
      case 'memory:rollbackFile': {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.withWriteLock(async () => {
          const res = inst.repo.rollbackFileToCommit(params.path, params.hash);
          await inst.index.syncFromRepo(inst.repo);
          return res;
        });
      }
      case 'memory:commitAll': {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.withWriteLock(() => inst.repo.commitAll(params.message));
      }
      case 'memory:lint': {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.lint();
      }
      case 'memory:autoFixLint': {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.withWriteLock(async () => {
          const res = inst.repo.autoFixLint();
          await inst.index.syncFromRepo(inst.repo);
          return res;
        });
      }
      case 'memory:search': {
        const inst = await this.resolveBody(bodyId);
        return inst.index.search(params.query, {
          topK: params.topK || 8,
          tokenBudget: params.tokenBudget ?? 2400,
        });
      }
      case 'memory:rebuildIndex': {
        const inst = await this.resolveBody(bodyId);
        return inst.index.syncFromRepo(inst.repo, { forceRebuild: true });
      }

      // --- L3 双时态事实 ---
      case 'facts:list': {
        const inst = await this.resolveBody(bodyId);
        return inst.facts.listFacts(params || {});
      }
      case 'facts:upsert': {
        const inst = await this.resolveBody(bodyId);
        return inst.facts.upsertFact(params || {});
      }
      case 'facts:lineage': {
        const inst = await this.resolveBody(bodyId);
        return inst.facts.getLineage(params.id);
      }
      case 'facts:delete': {
        const inst = await this.resolveBody(bodyId);
        return inst.facts.deleteFact(params.id);
      }
      case 'facts:extractHeuristic': {
        const inst = await this.resolveBody(bodyId);
        return inst.facts.extractHeuristicFactsFromRepo(inst.repo);
      }

      // --- L4 梦境整理（默认 auto 自动合并入仓） ---
      case 'dream:list': {
        const inst = await this.resolveBody(bodyId);
        return inst.dream.listRuns();
      }
      case 'dream:run': {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.withWriteLock(() =>
          inst.dream.runDream({
            trigger: params.forceLintOnly ? 'lint_only' : 'manual',
            mergePolicy: params.mergePolicy || this.manager.config.defaultMergePolicy || 'auto',
            focusPrompt: params.focusPrompt || '',
            recentTranscripts: inst.transcripts,
            callDreamModel: null,
          })
        );
      }
      case 'dream:approve': {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.withWriteLock(() => inst.dream.approveDream(params.runId));
      }
      case 'dream:reject': {
        const inst = await this.resolveBody(bodyId);
        return inst.repo.withWriteLock(() => inst.dream.rejectDream(params.runId));
      }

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
    dreamMode: readVal(config?.dreamMode) || 'auto',
    dreamAutoStepInterval: readVal(config?.dreamAutoStepInterval),
  });

  const readyPromise = runtime.init().catch((err) => {
    ctx.logger?.warn?.('[palimpsest] 初始化记忆引擎失败:', err?.message || err);
  });

  ctx.effect(() => () => {
    runtime.close();
  }, 'palimpsest: runtime cleanup');

  // 1. 按会话注册冻结核心记忆前缀 + 每轮动态预取（无记忆工作模式严格返回空字符串，0 Token 污染）
  ctx.inject(['systemPrompt'], (scope) => {
    scope.effect(() => {
      const disposeSection = scope.systemPrompt.section({
        name: 'palimpsest:core-memory',
        order: 260,
        interpolate: false,
        text: (assembleCtx) => {
          const sid = resolveSessionId(assembleCtx);
          return runtime.renderFrozenSystemSection(sid);
        },
      });

      const disposeContext =
        typeof scope.systemPrompt.context === 'function'
          ? scope.systemPrompt.context({
              name: 'palimpsest:active-recall',
              order: 260,
              interpolate: false,
              text: (assembleCtx) => {
                const sid = resolveSessionId(assembleCtx);
                return runtime.getDynamicContextForSession(sid);
              },
            })
          : () => {};

      return () => {
        disposeSection?.();
        disposeContext?.();
      };
    }, 'palimpsest: systemPrompt');
  });

  // 2. 监听用户消息到达，按会话执行所选记忆体的三路混合预取与后台周期整理
  ctx.on?.('session/event', (session, event) => {
    if (!event || event.type !== 'user/message') return;
    const blocks = event.data?.content || [];
    const text = Array.isArray(blocks)
      ? blocks.filter((b) => b?.type === 'text').map((b) => b.text).join('\n')
      : String(blocks || '');
    if (!text.trim() || text.includes('<system-reminder>')) return;
    const sid = session?.id || '__default__';
    readyPromise.then(() => runtime.prefetchForUserMessage(sid, text)).catch(() => {});
  });

  // 3. 注册 7 个一等公民记忆工具：
  //    - 通过 when({ agent }) 在「无记忆工作模式」下彻底隐藏工具声明与调用
  //    - 执行时通过 exec.agent.sessionId 自动路由到当前会话绑定的那个记忆体
  ctx.inject(['tools'], (scope) => {
    const registerRaw = (def) => {
      if (typeof scope.tools?.register === 'function') {
        return scope.tools.register(def, {
          when: ({ agent } = {}) => runtime.isMemoryEnabledForSession(agent?.sessionId),
        });
      }
      return () => {};
    };

    const requireBody = async (exec) => {
      await readyPromise;
      const sid = resolveSessionId(exec);
      const inst = await runtime.resolveBody(sid, { bySession: true });
      if (!inst) throw new Error('当前会话处于无记忆工作模式，请先切换为记忆体模式。');
      return inst;
    };

    scope.effect(() => {
      const disposers = [
        registerRaw({
          name: 'palimpsest_memory_search',
          description: '在当前记忆体的长期记忆库执行三路混合检索（SQLite FTS5 trigram + 语义向量 + HippoRAG 2 图谱多跳联想）。',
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
          async execute(args, exec) {
            const inst = await requireBody(exec);
            const res = await inst.index.search(args.query, { topK: args.top_k || 6 });
            const formatted =
              res.results.length === 0
                ? '未检索到匹配记忆。'
                : res.results
                    .map(
                      (r, i) =>
                        `[${i + 1}] ${r.path}${r.heading ? ` > ${r.heading}` : ''} (L${r.lineStart}-L${r.lineEnd}, RRF=${r.rrfScore}${r.viaGraphAssociation ? ', 图谱联想' : ''})\n${r.snippet}`
                    )
                    .join('\n\n');
            return { bodyId: inst.meta.id, count: res.results.length, elapsedMs: res.debug.elapsedMs, results: res.results, formatted };
          },
        }),

        registerRaw({
          name: 'palimpsest_memory_read',
          description: '读取当前记忆体仓库中指定相对路径的 Markdown 文件，可按行号区间精确读取。',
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
          async execute(args, exec) {
            const inst = await requireBody(exec);
            const f = inst.repo.readFile(args.path, { startLine: args.start_line, endLine: args.end_line });
            return { bodyId: inst.meta.id, path: f.path, lines: f.lines, content: f.slice };
          },
        }),

        registerRaw({
          name: 'palimpsest_memory_write',
          description: '创建或更新当前记忆体的记忆文件（串行写锁保护，自动 Git 提交并刷新混合检索索引）。',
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
            render: (_args, val) => [{ type: 'text', text: `已保存 [${val.bodyName}] ${val.path}（提交 ${val.commitHash || '无变更'}）` }],
          },
          async execute(args, exec) {
            const inst = await requireBody(exec);
            return inst.repo.withWriteLock(async () => {
              const res = inst.repo.writeFile(args.path, args.content, { commitMessage: args.commit_message });
              await inst.index.syncFromRepo(inst.repo);
              return { bodyId: inst.meta.id, bodyName: inst.meta.name, path: res.path, commitHash: res.commitHash };
            });
          },
        }),

        registerRaw({
          name: 'palimpsest_memory_edit',
          description: '精确替换当前记忆体文件中的指定片段并自动 Git 提交。',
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
            render: (_args, val) => [{ type: 'text', text: `已更新 [${val.bodyName}] ${val.path}（提交 ${val.commitHash || '无变更'}）` }],
          },
          async execute(args, exec) {
            const inst = await requireBody(exec);
            return inst.repo.withWriteLock(async () => {
              const res = inst.repo.editFile(args.path, {
                oldString: args.old_string,
                newString: args.new_string,
                commitMessage: args.commit_message,
              });
              await inst.index.syncFromRepo(inst.repo);
              return { bodyId: inst.meta.id, bodyName: inst.meta.name, path: res.path, commitHash: res.commitHash };
            });
          },
        }),

        registerRaw({
          name: 'palimpsest_memory_lint',
          description: '体检当前记忆体 MemFS v2 健康度（检查 frontmatter、核心块 limit 占比、死链、目录索引和未提交变更）。',
          parameters: { type: 'object', properties: {}, additionalProperties: false },
          output: {
            schema: { type: 'object', additionalProperties: true },
            render: (_args, val) => [{ type: 'text', text: JSON.stringify(val, null, 2) }],
          },
          allowParallel: () => true,
          async execute(_args, exec) {
            const inst = await requireBody(exec);
            return inst.repo.lint();
          },
        }),

        registerRaw({
          name: 'palimpsest_record_fact',
          description: '在当前记忆体记录或演化一条双时态结构化事实（同名 subject+predicate 旧值自动标为 superseded 并保留完整演化链与出处）。',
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
          async execute(args, exec) {
            const inst = await requireBody(exec);
            return inst.facts.upsertFact({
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
          description: '在隔离 Git Worktree 中对当前记忆体执行一次整理（默认自动合并入库，随时可查看提交历史或单文件回滚）。',
          parameters: {
            type: 'object',
            properties: {
              focus_prompt: { type: 'string', description: '本次整理关注的主题（可选）' },
              merge_policy: { type: 'string', enum: ['auto', 'review'], description: '默认 auto（自动合并入主仓）' },
            },
            additionalProperties: false,
          },
          output: {
            schema: { type: 'object', additionalProperties: true },
            render: (_args, val) => [
              { type: 'text', text: `梦境整理完成：状态 ${val.status}，变更文件 ${val.changedFiles?.length || 0} 个（Run ID: ${val.id}）` },
            ],
          },
          async execute(args, exec) {
            const inst = await requireBody(exec);
            return inst.repo.withWriteLock(() =>
              inst.dream.runDream({
                trigger: 'lint_only',
                mergePolicy: args?.merge_policy || runtime.manager.config.defaultMergePolicy || 'auto',
                focusPrompt: args?.focus_prompt || '',
                recentTranscripts: inst.transcripts,
                callDreamModel: null,
              })
            );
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

  // 4. 注册独立受鉴权保护的 Fetch 路由 /api/palimpsest/rpc（绝不占用 /api 共享拦截器）
  ctx.inject(['connection'], (scope) => {
    if (typeof scope.connection?.fetch?.register !== 'function') return;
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
  });
}
