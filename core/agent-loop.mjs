import crypto from 'node:crypto';
import { estimateTokens } from './memory/fs-repo.mjs';

const DEFAULT_MAX_PARALLEL_TOOLS = 6;
const PRUNE_THRESHOLD_CHARS = 8192;
const PRUNE_HEAD_CHARS = 4096;
const PRUNE_TAIL_CHARS = 1024;

/**
 * 借鉴 deepseek-harness dsh-compaction-tool-result-pruner：
 * 按 Unicode 码点安全修剪超长历史工具输出（保留头尾，不截断 emoji 代理对），原始完整内容永久保留在 JSONL 中
 */
export function pruneLongToolOutput(text = '', { threshold = PRUNE_THRESHOLD_CHARS, head = PRUNE_HEAD_CHARS, tail = PRUNE_TAIL_CHARS } = {}) {
  const codePoints = Array.from(String(text || ''));
  if (codePoints.length <= threshold) {
    return { pruned: false, text: String(text || ''), savedChars: 0 };
  }
  const omitted = codePoints.length - head - tail;
  const marker = `\n\n[… middle pruned: ${omitted} chars omitted to preserve context; full output remains in session log …]\n\n`;
  const result = codePoints.slice(0, head).join('') + marker + codePoints.slice(codePoints.length - tail).join('');
  return { pruned: true, text: result, savedChars: omitted };
}

/**
 * 稳健状态机驱动的高效 AgentLoop（融合 deepseek-harness 核心工程架构）：
 * 1. System Prompt 会话级冻结 + 尾部 <system-reminder> 动态注入，最大化 KV Prefix Cache 命中率
 * 2. 只读并发 + 写入屏障的工具批调度（executeToolBatch），模型顺序严格提交
 * 3. 两级无损上下文压缩（先零成本确定性工具输出修剪，仍超限再 LLM 摘要压缩）
 * 4. 实时性能与缓存遥测（cacheHitPercent / ttftMs / tokensPerSec / toolMs）
 */
export class AgentLoop {
  constructor({ store, repo, index, temporalFacts, dreamEngine, providers, tools, skillManager, mcpManager, onEvent }) {
    this.store = store;
    this.repo = repo;
    this.index = index;
    this.temporalFacts = temporalFacts;
    this.dreamEngine = dreamEngine;
    this.providers = providers;
    this.tools = tools;
    this.skillManager = skillManager;
    this.mcpManager = mcpManager;
    this.onEvent = typeof onEvent === 'function' ? onEvent : () => {};

    // convId -> { running, abortController, queue, sessionApprovedTools, frozenSystemPrompt, frozenPrefixHash, stats }
    this.sessions = new Map();
    this.pendingApprovals = new Map();
    this.stepsSinceLastDream = 0;
  }

  _getSession(convId) {
    if (!this.sessions.has(convId)) {
      this.sessions.set(convId, {
        running: false,
        abortController: null,
        queue: [],
        sessionApprovedTools: new Set(),
        frozenSystemPrompt: null,
        frozenPrefixHash: null,
        stats: {
          turns: 0,
          steps: 0,
          billedInputTokens: 0,
          cacheReadTokens: 0,
          cacheWriteTokens: 0,
          outputTokens: 0,
          llmMs: 0,
          toolMs: 0,
          ttftSumMs: 0,
          ttftCount: 0,
          decodeMs: 0,
          decodeTokens: 0,
        },
      });
    }
    return this.sessions.get(convId);
  }

  getSessionStats(convId) {
    const s = this.sessions.get(convId);
    const st = s ? s.stats : this._deriveStatsFromLog(convId);
    const cacheHitPercent =
      st.billedInputTokens > 0 ? Math.round((st.cacheReadTokens / st.billedInputTokens) * 100) : null;
    const avgTtftMs = st.ttftCount > 0 ? Math.round(st.ttftSumMs / st.ttftCount) : null;
    const tokensPerSec = st.decodeMs > 0 && st.decodeTokens > 0 ? Number(((st.decodeTokens * 1000) / st.decodeMs).toFixed(1)) : null;
    return { ...st, cacheHitPercent, avgTtftMs, tokensPerSec };
  }

  _deriveStatsFromLog(convId) {
    const base = {
      turns: 0,
      steps: 0,
      billedInputTokens: 0,
      cacheReadTokens: 0,
      cacheWriteTokens: 0,
      outputTokens: 0,
      llmMs: 0,
      toolMs: 0,
      ttftSumMs: 0,
      ttftCount: 0,
      decodeMs: 0,
      decodeTokens: 0,
    };
    if (!convId) return base;
    for (const ev of this.store.readConversationEvents(convId)) {
      if (ev.type === 'assistant' && ev.usage) {
        base.turns += 1;
        base.steps += 1;
        base.billedInputTokens += Number(ev.usage.inputTokens || 0);
        base.cacheReadTokens += Number(ev.usage.cacheReadTokens || 0);
        base.cacheWriteTokens += Number(ev.usage.cacheWriteTokens || 0);
        base.outputTokens += Number(ev.usage.outputTokens || 0);
        if (ev.metrics?.ttftMs) {
          base.ttftSumMs += ev.metrics.ttftMs;
          base.ttftCount += 1;
        }
        if (ev.metrics?.decodeMs && ev.usage.outputTokens) {
          base.decodeMs += ev.metrics.decodeMs;
          base.decodeTokens += ev.usage.outputTokens;
        }
      }
    }
    return base;
  }

  hasActiveTurns() {
    for (const s of this.sessions.values()) {
      if (s.running) return true;
    }
    return false;
  }

  getActiveConversationIds() {
    const ids = [];
    for (const [id, s] of this.sessions.entries()) {
      if (s.running) ids.push(id);
    }
    return ids;
  }

  abortTurn(convId) {
    const s = this.sessions.get(convId);
    if (!s) return { aborted: false };
    s.queue = [];
    if (s.abortController) s.abortController.abort();
    for (const [aid, entry] of this.pendingApprovals.entries()) {
      if (entry.convId === convId) {
        entry.resolve('reject');
        this.pendingApprovals.delete(aid);
      }
    }
    return { aborted: true };
  }

  resolveApproval(approvalId, decision) {
    const pending = this.pendingApprovals.get(approvalId);
    if (!pending) return { ok: false, error: '审批请求不存在或已超时' };
    this.pendingApprovals.delete(approvalId);
    if (decision === 'allow_session') {
      this._getSession(pending.convId).sessionApprovedTools.add(pending.toolName);
    }
    pending.resolve(decision);
    return { ok: true, approvalId, decision };
  }

  async sendMessage({ convId, content, references = [], maxToolRounds = 12 }) {
    const text = String(content || '').trim();
    if (!text) throw new Error('消息内容不能为空');

    const session = this._getSession(convId);
    if (session.running) {
      const queuedItem = { id: `q_${crypto.randomBytes(3).toString('hex')}`, content: text, references, maxToolRounds };
      session.queue.push(queuedItem);
      this.onEvent({ type: 'turn_queued', convId, queueLength: session.queue.length, queue: session.queue.map((q) => ({ id: q.id, preview: q.content.slice(0, 60) })) });
      return { queued: true, queueLength: session.queue.length };
    }

    return this._runTurnWithDrain(convId, { content: text, references, maxToolRounds });
  }

  async _runTurnWithDrain(convId, firstItem) {
    const session = this._getSession(convId);
    let current = firstItem;
    let lastResult = null;

    session.running = true;
    try {
      while (current) {
        lastResult = await this._executeSingleTurn(convId, current, session);
        const next = session.queue.shift();
        this.onEvent({ type: 'turn_queue_updated', convId, queueLength: session.queue.length, queue: session.queue.map((q) => ({ id: q.id, preview: q.content.slice(0, 60) })) });
        current = next || null;
      }
      return lastResult;
    } finally {
      session.running = false;
      session.abortController = null;
    }
  }

  _loadUserReferences(refs = []) {
    const loaded = [];
    for (const r of refs || []) {
      if (!r?.path) continue;
      try {
        if (r.kind === 'memory') {
          const f = this.repo.readFile(r.path);
          loaded.push({ kind: 'memory', path: f.path, content: f.raw.slice(0, 12000) });
        } else if (r.kind === 'workspace') {
          const preview = this.tools.execute('read_workspace_file', { path: r.path, max_chars: 12000 });
          if (preview && typeof preview.then !== 'function') {
            loaded.push({ kind: 'workspace', path: r.path, content: preview.text });
          }
        }
      } catch {
        // skip unreadable ref
      }
    }
    return loaded;
  }

  async _executeSingleTurn(convId, { content: userText, references = [], maxToolRounds = 12 }, session) {
    const turnId = `turn_${crypto.randomBytes(4).toString('hex')}`;
    const ac = new AbortController();
    session.abortController = ac;
    session.stats.turns += 1;

    // 1. 解析 /skill-name 斜杠技能指令
    let effectiveUserText = userText;
    const skillCmd = userText.match(/^\/([a-zA-Z0-9\u4e00-\u9fff_-]+)(?:\s+([\s\S]*))?$/);
    if (skillCmd) {
      const maybeSkill = this.skillManager.listSkills().find((s) => s.enabled && s.name === skillCmd[1]);
      if (maybeSkill) {
        effectiveUserText = `[已激活本地技能 /${maybeSkill.name}]\n\n<skill_instructions name="${maybeSkill.name}">\n${maybeSkill.body}\n</skill_instructions>\n\n用户请求：${skillCmd[2] || `请执行技能 ${maybeSkill.name}`}`;
      }
    }

    const userEvent = this.store.appendEvent(convId, {
      type: 'user',
      turnId,
      content: userText,
      references: references.map((r) => ({ kind: r.kind, path: r.path })),
    });
    this.onEvent({ type: 'turn_start', convId, turnId, userEvent });

    const cfg = this.store.getConfig();
    const memCfg = cfg.memory || {};

    // 2. 自动三路预取召回 + 有效时序事实（仅放进尾部 <system-reminder>，绝不污染 system 前缀！）
    let activeRecall = [];
    let recallDebug = null;
    if (memCfg.autoPrefetch !== false) {
      try {
        const searchRes = await this.index.search(userText, {
          topK: memCfg.prefetchTopK || 5,
          tokenBudget: memCfg.prefetchTokenBudget || 1500,
          embedder: this.providers.createEmbedder(),
        });
        activeRecall = searchRes.results;
        recallDebug = searchRes.debug;
      } catch {
        activeRecall = [];
      }
    }
    const temporalFacts = this.temporalFacts.queryRelevantFacts(userText, 6);

    if (activeRecall.length > 0 || temporalFacts.length > 0) {
      this.onEvent({
        type: 'active_recall',
        convId,
        turnId,
        results: activeRecall.map((r) => ({
          path: r.path,
          heading: r.heading,
          lineStart: r.lineStart,
          lineEnd: r.lineEnd,
          rrfScore: r.rrfScore,
          viaGraphAssociation: r.viaGraphAssociation,
        })),
        factsCount: temporalFacts.length,
        elapsedMs: recallDebug?.elapsedMs || 0,
      });
    }

    // 3. System Prompt 会话级冻结（借鉴 dsh-system-prompt/admission.ts）
    const latestCompiled = this.repo.compileFrozenSystemPrefix({
      systemInstructions: cfg.agent?.systemInstructions || '',
      skillsSummary: this.skillManager.getSkillsSummary(),
      mcpSummary: this.mcpManager.getMcpSummary(),
      agentName: cfg.agent?.name || 'Palimpsest',
    });

    let memoryDeltaNotice = '';
    if (!session.frozenSystemPrompt) {
      session.frozenSystemPrompt = latestCompiled.stablePrefix;
      session.frozenPrefixHash = latestCompiled.prefixHash;
    } else if (session.frozenPrefixHash !== latestCompiled.prefixHash) {
      // 核心记忆在会话中途发生了更新：不改写 messages[0] 以保全缓存，而是在最新 reminder 附带更新片段
      memoryDeltaNotice = `核心记忆或外部索引在对话中途发生了更新，以下为最新快照（请以此覆盖早期 system 中的旧内容）：\n${latestCompiled.stablePrefix}`;
    }

    // 读取用户显式 @ 引用的记忆或工作区文件
    const loadedRefs = [];
    for (const r of references || []) {
      if (!r?.path) continue;
      try {
        if (r.kind === 'memory') {
          const f = this.repo.readFile(r.path);
          loadedRefs.push({ kind: 'memory', path: f.path, content: f.raw.slice(0, 12000) });
        } else if (r.kind === 'workspace') {
          const res = await this.tools.execute('read_workspace_file', { path: r.path, max_chars: 12000 });
          loadedRefs.push({ kind: 'workspace', path: r.path, content: res.text });
        }
      } catch {
        // ignore missing reference
      }
    }

    const turnReminder = this.repo.buildTurnReminder({
      activeRecall,
      temporalFacts,
      references: loadedRefs,
      memoryDeltaNotice,
    });

    // 4. 还原历史消息并执行两级无损上下文压力缓解（Pruner -> Compaction）
    let historyMessages = this._buildHistoryMessages(convId, userEvent.id);
    const contextLimit = memCfg.contextWindowTokens || 128000;
    const pressureLimit = contextLimit * (memCfg.compactionThreshold || 0.8);
    const sysTokens = estimateTokens(session.frozenSystemPrompt);

    if (sysTokens + estimateTokens(JSON.stringify(historyMessages)) > pressureLimit) {
      // 第一级：零 LLM 成本修剪早期超长工具结果
      const pruneRes = this._pruneHistoryToolResults(historyMessages);
      historyMessages = pruneRes.messages;
      if (pruneRes.prunedCount > 0) {
        this.onEvent({ type: 'tool_results_pruned', convId, turnId, prunedCount: pruneRes.prunedCount, savedChars: pruneRes.savedChars });
      }
      // 第二级：修剪后仍超预算才执行 LLM 摘要压缩并刷新冻结头部
      if (sysTokens + estimateTokens(JSON.stringify(historyMessages)) > pressureLimit) {
        historyMessages = await this._compactHistory(convId, historyMessages, ac.signal);
        session.frozenSystemPrompt = latestCompiled.stablePrefix;
        session.frozenPrefixHash = latestCompiled.prefixHash;
      }
    }

    const messages = [
      { role: 'system', content: session.frozenSystemPrompt },
      ...historyMessages,
      { role: 'user', content: `${effectiveUserText}\n\n${turnReminder}` },
    ];

    const toolDefs = this.tools.getToolDefinitions();
    let finalAssistantText = '';
    let lastUsage = null;
    let lastMetrics = null;

    try {
      for (let round = 1; round <= maxToolRounds; round += 1) {
        if (ac.signal.aborted) throw new Error('操作已中止');

        const resp = await this.providers.chatCompletionStream({
          role: 'chat',
          messages,
          tools: toolDefs,
          signal: ac.signal,
          onDelta: ({ type, delta }) => {
            this.onEvent({ type: type === 'reasoning' ? 'reasoning_delta' : 'assistant_delta', convId, turnId, round, delta });
          },
          onRetry: (retryInfo) => {
            this.onEvent({ type: 'retry', convId, turnId, ...retryInfo });
          },
        });

        // 累加本步精准性能与缓存统计
        session.stats.steps += 1;
        if (resp.usage) {
          lastUsage = resp.usage;
          session.stats.billedInputTokens += resp.usage.inputTokens || 0;
          session.stats.cacheReadTokens += resp.usage.cacheReadTokens || 0;
          session.stats.cacheWriteTokens += resp.usage.cacheWriteTokens || 0;
          session.stats.outputTokens += resp.usage.outputTokens || 0;
        }
        if (resp.metrics) {
          lastMetrics = resp.metrics;
          session.stats.llmMs += resp.metrics.totalMs || 0;
          if (resp.metrics.ttftMs) {
            session.stats.ttftSumMs += resp.metrics.ttftMs;
            session.stats.ttftCount += 1;
          }
          if (resp.metrics.decodeMs && resp.usage?.outputTokens) {
            session.stats.decodeMs += resp.metrics.decodeMs;
            session.stats.decodeTokens += resp.usage.outputTokens;
          }
        }

        if (resp.reasoning) {
          this.store.appendEvent(convId, { type: 'reasoning', turnId, round, content: resp.reasoning });
        }

        const assistantMsg = { role: 'assistant', content: resp.content || '' };
        if (resp.toolCalls && resp.toolCalls.length > 0) {
          assistantMsg.tool_calls = resp.toolCalls;
        }
        messages.push(assistantMsg);

        if (!resp.toolCalls || resp.toolCalls.length === 0) {
          finalAssistantText = resp.content || '';
          const assistantEvent = this.store.appendEvent(convId, {
            type: 'assistant',
            turnId,
            content: finalAssistantText,
            usage: lastUsage,
            metrics: lastMetrics,
            recallPaths: activeRecall.map((r) => r.path),
          });
          this.onEvent({
            type: 'assistant_done',
            convId,
            turnId,
            event: assistantEvent,
            usage: lastUsage,
            metrics: lastMetrics,
            sessionStats: this.getSessionStats(convId),
          });
          break;
        }

        // ===== 并行只读 + 写入屏障的工具批处理（借鉴 deepseek-harness batch.ts） =====
        const batchStart = Date.now();
        const batchOutcomes = await this._executeToolBatch({
          convId,
          turnId,
          toolCalls: resp.toolCalls,
          session,
          signal: ac.signal,
        });
        session.stats.toolMs += Date.now() - batchStart;

        for (const outcome of batchOutcomes) {
          const resEvent = this.store.appendEvent(convId, {
            type: 'tool_result',
            turnId,
            toolCallId: outcome.toolCallId,
            name: outcome.name,
            ok: outcome.ok,
            summary: outcome.summary,
            content: outcome.text,
            durationMs: outcome.durationMs,
            parallel: outcome.parallel,
          });
          this.onEvent({ type: 'tool_result', convId, turnId, event: resEvent });
          messages.push({
            role: 'tool',
            tool_call_id: outcome.toolCallId,
            content: outcome.text || '(无输出)',
          });
        }
      }

      // 5. 自动步数触发后台 Dreaming
      this.stepsSinceLastDream += 1;
      const interval = Number(memCfg.dreamAutoStepInterval || 0);
      if (interval > 0 && this.stepsSinceLastDream >= interval && !this.dreamEngine.isRunning()) {
        this.stepsSinceLastDream = 0;
        this._triggerBackgroundDream('auto_step');
      }

      this.onEvent({
        type: 'turn_end',
        convId,
        turnId,
        status: 'completed',
        usage: lastUsage,
        metrics: lastMetrics,
        sessionStats: this.getSessionStats(convId),
      });
      return { turnId, content: finalAssistantText, usage: lastUsage, metrics: lastMetrics, sessionStats: this.getSessionStats(convId) };
    } catch (err) {
      const isAbort = err.message === '操作已中止';
      this.store.appendEvent(convId, {
        type: 'error',
        turnId,
        aborted: isAbort,
        message: err.message,
      });
      this.onEvent({ type: 'turn_end', convId, turnId, status: isAbort ? 'aborted' : 'error', error: err.message });
      if (!isAbort) throw err;
      return { turnId, aborted: true };
    }
  }

  /**
   * 借鉴 deepseek-harness packages/core/tools/src/batch.ts：
   * 连续的只读 parallel 工具在有界并发池内并行执行；遇到 exclusive 工具形成同步屏障，
   * 最终严格按模型原始 tool_calls 顺序返回结果。
   */
  async _executeToolBatch({ convId, turnId, toolCalls, session, signal }) {
    const parsed = toolCalls.map((tc) => {
      let args = {};
      try {
        args = JSON.parse(tc.function?.arguments || '{}');
      } catch {
        args = { _raw: tc.function?.arguments };
      }
      const name = tc.function?.name || '';
      const policy = this.tools.checkPolicy(name, session.sessionApprovedTools);
      const execMode = policy === 'allow' ? this.tools.getExecutionMode(name) : 'exclusive';
      return { tc, name, args, policy, execMode };
    });

    // 先按顺序记录 tool_call 事件（保证回放顺序）
    for (const item of parsed) {
      const callEvent = this.store.appendEvent(convId, {
        type: 'tool_call',
        turnId,
        toolCallId: item.tc.id,
        name: item.name,
        args: item.args,
        executionMode: item.execMode,
      });
      this.onEvent({ type: 'tool_call', convId, turnId, event: callEvent });
    }

    const results = new Array(parsed.length);
    let idx = 0;

    while (idx < parsed.length) {
      if (signal?.aborted) {
        for (let k = idx; k < parsed.length; k += 1) {
          results[k] = {
            toolCallId: parsed[k].tc.id,
            name: parsed[k].name,
            ok: false,
            summary: '已中止，跳过执行',
            text: '操作已中止，跳过工具执行。',
            durationMs: 0,
            parallel: false,
          };
        }
        break;
      }

      if (parsed[idx].execMode === 'parallel') {
        // 收集连续 parallel 工具组
        const groupIndices = [];
        while (idx < parsed.length && parsed[idx].execMode === 'parallel') {
          groupIndices.push(idx);
          idx += 1;
        }
        // 有界并发池（DEFAULT_MAX_PARALLEL_TOOLS = 6）
        let cursor = 0;
        const workerCount = Math.min(DEFAULT_MAX_PARALLEL_TOOLS, groupIndices.length);
        const workers = Array.from({ length: workerCount }, async () => {
          while (cursor < groupIndices.length) {
            const slotIdx = groupIndices[cursor++];
            const item = parsed[slotIdx];
            const t0 = Date.now();
            try {
              const res = await this.tools.execute(item.name, item.args);
              results[slotIdx] = {
                toolCallId: item.tc.id,
                name: item.name,
                ok: res.ok,
                summary: res.summary,
                text: res.text,
                durationMs: Date.now() - t0,
                parallel: groupIndices.length > 1,
              };
            } catch (err) {
              results[slotIdx] = {
                toolCallId: item.tc.id,
                name: item.name,
                ok: false,
                summary: err.message,
                text: `工具执行出错: ${err.message}`,
                durationMs: Date.now() - t0,
                parallel: groupIndices.length > 1,
              };
            }
          }
        });
        await Promise.all(workers);
      } else {
        // 排他同步屏障（写操作 / Shell / 需审批工具）
        const slotIdx = idx++;
        const item = parsed[slotIdx];
        const t0 = Date.now();
        const currentPolicy = this.tools.checkPolicy(item.name, session.sessionApprovedTools);
        let allowed = currentPolicy === 'allow';
        let denyReason = '';

        if (currentPolicy === 'deny') {
          allowed = false;
          denyReason = '当前处于只读模式（readonly），禁止执行写入或命令操作。';
        } else if (currentPolicy === 'ask') {
          const approvalId = `apr_${crypto.randomBytes(4).toString('hex')}`;
          this.onEvent({
            type: 'approval_required',
            convId,
            turnId,
            approvalId,
            toolCallId: item.tc.id,
            name: item.name,
            args: item.args,
          });
          const userDecision = await new Promise((resolve) => {
            this.pendingApprovals.set(approvalId, { resolve, convId, toolName: item.name });
          });
          this.store.appendEvent(convId, {
            type: 'approval',
            turnId,
            approvalId,
            name: item.name,
            decision: userDecision,
          });
          this.onEvent({ type: 'approval_resolved', convId, turnId, approvalId, decision: userDecision });
          if (userDecision === 'allow_once' || userDecision === 'allow_session') {
            allowed = true;
          } else {
            allowed = false;
            denyReason = '用户拒绝了此次工具执行。';
          }
        }

        if (!allowed) {
          results[slotIdx] = {
            toolCallId: item.tc.id,
            name: item.name,
            ok: false,
            summary: denyReason,
            text: denyReason,
            durationMs: Date.now() - t0,
            parallel: false,
          };
        } else {
          try {
            const res = await this.tools.execute(item.name, item.args);
            results[slotIdx] = {
              toolCallId: item.tc.id,
              name: item.name,
              ok: res.ok,
              summary: res.summary,
              text: res.text,
              durationMs: Date.now() - t0,
              parallel: false,
            };
          } catch (err) {
            results[slotIdx] = {
              toolCallId: item.tc.id,
              name: item.name,
              ok: false,
              summary: err.message,
              text: `工具执行出错: ${err.message}`,
              durationMs: Date.now() - t0,
              parallel: false,
            };
          }
        }
      }
    }

    return results;
  }

  _pruneHistoryToolResults(messages) {
    let prunedCount = 0;
    let savedChars = 0;
    const next = messages.map((m) => {
      if (m.role !== 'tool' && !(m.role === 'assistant' && String(m.content || '').length > PRUNE_THRESHOLD_CHARS)) {
        return m;
      }
      const p = pruneLongToolOutput(m.content);
      if (p.pruned) {
        prunedCount += 1;
        savedChars += p.savedChars;
        return { ...m, content: p.text };
      }
      return m;
    });
    return { messages: next, prunedCount, savedChars };
  }

  _buildHistoryMessages(convId, excludeEventId) {
    const events = this.store.readConversationEvents(convId);
    let startIdx = 0;
    for (let i = events.length - 1; i >= 0; i -= 1) {
      if (events[i].type === 'compaction') {
        startIdx = i;
        break;
      }
    }
    const msgs = [];
    for (let i = startIdx; i < events.length; i += 1) {
      const e = events[i];
      if (e.id === excludeEventId) continue;
      if (e.type === 'compaction') {
        msgs.push({ role: 'assistant', content: `[历史对话压缩摘要]\n${e.summary}` });
      } else if (e.type === 'user') {
        msgs.push({ role: 'user', content: e.content });
      } else if (e.type === 'assistant') {
        msgs.push({ role: 'assistant', content: e.content });
      }
    }
    return msgs.slice(-30);
  }

  async _compactHistory(convId, historyMessages, signal) {
    if (historyMessages.length <= 6) return historyMessages;
    const early = historyMessages.slice(0, -4);
    const keep = historyMessages.slice(-4);
    const transcript = early.map((m) => `[${m.role}] ${String(m.content || '').slice(0, 500)}`).join('\n');

    let summary = `已压缩早期 ${early.length} 条消息。`;
    try {
      const resp = await this.providers.chatCompletionOnce({
        role: 'dream',
        messages: [
          { role: 'system', content: '请用简洁中文将以下历史对话压缩为关键事实、结论与未完成事项摘要（不超过 400 字）。' },
          { role: 'user', content: transcript },
        ],
        signal,
      });
      if (resp.content) summary = resp.content.trim();
    } catch {
      summary = early
        .slice(-6)
        .map((m) => `${m.role === 'user' ? '用户' : '助手'}: ${String(m.content || '').slice(0, 90)}`)
        .join('\n');
    }

    this.store.appendEvent(convId, { type: 'compaction', compactedCount: early.length, summary });
    this.onEvent({ type: 'compaction', convId, compactedCount: early.length, summary });
    this._triggerBackgroundDream('compaction');
    return [{ role: 'assistant', content: `[历史对话压缩摘要]\n${summary}` }, ...keep];
  }

  _triggerBackgroundDream(trigger) {
    const cfg = this.store.getConfig();
    const dreamRoute = this.providers.resolveRoute('dream');
    if (!dreamRoute) return;
    this.dreamEngine
      .runDream({
        trigger,
        mergePolicy: cfg.memory?.dreamMode || 'review',
        recentTranscripts: this.store.getRecentTranscripts(40),
        callDreamModel: ({ messages, tools }) => this.providers.chatCompletionOnce({ role: 'dream', messages, tools }),
      })
      .catch(() => {});
  }
}
