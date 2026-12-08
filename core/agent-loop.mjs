import crypto from 'node:crypto';
import { estimateTokens } from './memory/fs-repo.mjs';

/**
 * 稳健状态机驱动的 AgentLoop
 * 特性：回合队列 / 自动三路预取召回 / 工具审批挂起与恢复 / 有界指数退避重试 / 自动上下文压缩 / 步数触发本地梦境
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

    // convId -> { abortController, running, queue: [], sessionApprovedTools: Set }
    this.sessions = new Map();
    // approvalId -> { resolve, convId, toolName }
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
      });
    }
    return this.sessions.get(convId);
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
    if (s.abortController) {
      s.abortController.abort();
    }
    // 同时取消该会话挂起的审批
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

  /**
   * 入口：发送用户消息（若当前会话正在生成，自动进入回合队列安全排队）
   */
  async sendMessage({ convId, content, maxToolRounds = 12 }) {
    const text = String(content || '').trim();
    if (!text) throw new Error('消息内容不能为空');

    const session = this._getSession(convId);
    if (session.running) {
      const queuedItem = { id: `q_${crypto.randomBytes(3).toString('hex')}`, content: text, maxToolRounds };
      session.queue.push(queuedItem);
      this.onEvent({ type: 'turn_queued', convId, queueLength: session.queue.length, item: queuedItem });
      return { queued: true, queueLength: session.queue.length };
    }

    return this._runTurnWithDrain(convId, text, maxToolRounds);
  }

  async _runTurnWithDrain(convId, initialText, maxToolRounds) {
    const session = this._getSession(convId);
    let currentText = initialText;
    let currentMaxRounds = maxToolRounds;
    let lastResult = null;

    session.running = true;
    try {
      while (currentText) {
        lastResult = await this._executeSingleTurn(convId, currentText, currentMaxRounds, session);
        const next = session.queue.shift();
        if (next) {
          currentText = next.content;
          currentMaxRounds = next.maxToolRounds;
        } else {
          currentText = null;
        }
      }
      return lastResult;
    } finally {
      session.running = false;
      session.abortController = null;
    }
  }

  async _executeSingleTurn(convId, userText, maxToolRounds, session) {
    const turnId = `turn_${crypto.randomBytes(4).toString('hex')}`;
    const ac = new AbortController();
    session.abortController = ac;

    // 1. 解析用户斜杠触发的本地 Skill（例如 `/memory-curator 帮我体检记忆库`）
    let effectiveUserText = userText;
    const skillCmd = userText.match(/^\/([a-zA-Z0-9\u4e00-\u9fff_-]+)(?:\s+([\s\S]*))?$/);
    if (skillCmd) {
      const maybeSkill = this.skillManager.listSkills().find((s) => s.enabled && s.name === skillCmd[1]);
      if (maybeSkill) {
        effectiveUserText = `[已激活本地技能 /${maybeSkill.name}]\n\n<skill_instructions name="${maybeSkill.name}">\n${maybeSkill.body}\n</skill_instructions>\n\n用户请求：${skillCmd[2] || `请执行技能 ${maybeSkill.name}`}`;
      }
    }

    const userEvent = this.store.appendEvent(convId, { type: 'user', turnId, content: userText });
    this.onEvent({ type: 'turn_start', convId, turnId, userEvent });

    const cfg = this.store.getConfig();
    const memCfg = cfg.memory || {};

    // 2. 自动 L2 三路预取 + L3 有效时序事实注入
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

    // 3. 编译 Prompt Cache 友好系统提示词
    const compiled = this.repo.compileSystemContext({
      systemInstructions: cfg.agent?.systemInstructions || '',
      activeRecall,
      temporalFacts,
      skillsSummary: this.skillManager.getSkillsSummary(),
      mcpSummary: this.mcpManager.getMcpSummary(),
      agentName: cfg.agent?.name || 'Palimpsest',
    });

    // 4. 还原历史对话并检查上下文窗口自动压缩
    let historyMessages = this._buildHistoryMessages(convId, userEvent.id);
    const contextLimit = memCfg.contextWindowTokens || 128000;
    const historyTokens = estimateTokens(JSON.stringify(historyMessages));
    if (compiled.breakdown.totalSystemTokens + historyTokens > contextLimit * (memCfg.compactionThreshold || 0.8)) {
      historyMessages = await this._compactHistory(convId, historyMessages, ac.signal);
    }

    const messages = [
      { role: 'system', content: compiled.prompt },
      ...historyMessages,
      { role: 'user', content: effectiveUserText },
    ];

    const toolDefs = this.tools.getToolDefinitions();
    let finalAssistantText = '';
    let lastUsage = null;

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

        if (resp.usage) lastUsage = resp.usage;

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
            recallPaths: activeRecall.map((r) => r.path),
          });
          this.onEvent({ type: 'assistant_done', convId, turnId, event: assistantEvent, usage: lastUsage });
          break;
        }

        // 执行本轮工具调用
        for (const tc of resp.toolCalls) {
          const toolName = tc.function.name;
          let args = {};
          try {
            args = JSON.parse(tc.function.arguments || '{}');
          } catch {
            args = { _raw: tc.function.arguments };
          }

          const callEvent = this.store.appendEvent(convId, {
            type: 'tool_call',
            turnId,
            toolCallId: tc.id,
            name: toolName,
            args,
          });
          this.onEvent({ type: 'tool_call', convId, turnId, event: callEvent });

          // 审批策略检查
          const decisionPolicy = this.tools.checkPolicy(toolName, session.sessionApprovedTools);
          let allowed = decisionPolicy === 'allow';
          let denyReason = '';

          if (decisionPolicy === 'deny') {
            allowed = false;
            denyReason = '当前处于只读模式（readonly），禁止执行写入或命令操作。';
          } else if (decisionPolicy === 'ask') {
            const approvalId = `apr_${crypto.randomBytes(4).toString('hex')}`;
            this.onEvent({
              type: 'approval_required',
              convId,
              turnId,
              approvalId,
              toolCallId: tc.id,
              name: toolName,
              args,
            });
            const userDecision = await new Promise((resolve) => {
              this.pendingApprovals.set(approvalId, { resolve, convId, toolName });
            });
            this.store.appendEvent(convId, {
              type: 'approval',
              turnId,
              approvalId,
              name: toolName,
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

          let resultPayload;
          if (!allowed) {
            resultPayload = { ok: false, summary: denyReason, text: denyReason };
          } else {
            try {
              resultPayload = await this.tools.execute(toolName, args);
            } catch (err) {
              resultPayload = { ok: false, summary: err.message, text: `工具执行出错: ${err.message}` };
            }
          }

          const resEvent = this.store.appendEvent(convId, {
            type: 'tool_result',
            turnId,
            toolCallId: tc.id,
            name: toolName,
            ok: resultPayload.ok,
            summary: resultPayload.summary,
            content: resultPayload.text,
          });
          this.onEvent({ type: 'tool_result', convId, turnId, event: resEvent });

          messages.push({
            role: 'tool',
            tool_call_id: tc.id,
            content: resultPayload.text || '(无输出)',
          });
        }
      }

      // 5. 统计对话步数，达到阈值后后台异步触发本地梦境整理（不阻塞当前返回）
      this.stepsSinceLastDream += 1;
      const interval = Number(memCfg.dreamAutoStepInterval || 0);
      if (interval > 0 && this.stepsSinceLastDream >= interval && !this.dreamEngine.isRunning()) {
        this.stepsSinceLastDream = 0;
        this._triggerBackgroundDream('auto_step');
      }

      this.onEvent({ type: 'turn_end', convId, turnId, status: 'completed', usage: lastUsage });
      return { turnId, content: finalAssistantText, usage: lastUsage };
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

  _buildHistoryMessages(convId, excludeEventId) {
    const events = this.store.readConversationEvents(convId);
    // 如果存在 compaction 事件，仅取最后一次压缩之后的上下文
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
      // 梦境模型不可用时使用本地截断摘要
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
