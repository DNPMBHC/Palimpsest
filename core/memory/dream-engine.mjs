import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/**
 * L4 · 本地自主梦境引擎（Sleep-time Compute + A-MEM 双向演化 + Git Worktree PR 审核）
 * 100% 本机运行，无需云端锁定。
 */
export class DreamEngine {
  constructor({ repo, index, temporalFacts, statePath, onEvent }) {
    this.repo = repo;
    this.index = index;
    this.temporalFacts = temporalFacts;
    this.statePath = path.resolve(statePath);
    this.onEvent = typeof onEvent === 'function' ? onEvent : () => {};
    this.activeRunId = null;
    this.runs = this._loadRuns();
  }

  _loadRuns() {
    if (!fs.existsSync(this.statePath)) return [];
    try {
      const data = JSON.parse(fs.readFileSync(this.statePath, 'utf8'));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  _saveRuns() {
    fs.mkdirSync(path.dirname(this.statePath), { recursive: true });
    fs.writeFileSync(this.statePath, JSON.stringify(this.runs.slice(0, 50), null, 2), 'utf8');
  }

  listRuns() {
    return this.runs;
  }

  getPendingReviews() {
    return this.runs.filter((r) => r.status === 'pending_review');
  }

  getRun(runId) {
    return this.runs.find((r) => r.id === runId) || null;
  }

  isRunning() {
    return Boolean(this.activeRunId);
  }

  /**
   * 触发一次本机异步梦境整理
   * @param {object} opts
   * @param {'manual'|'auto_step'|'compaction'|'cron'|'lint_only'} opts.trigger
   * @param {'review'|'auto'} opts.mergePolicy
   * @param {string} opts.focusPrompt
   * @param {Array} opts.recentTranscripts
   * @param {Function|null} opts.callDreamModel - async ({ messages, tools }) => { content, toolCalls, usage }
   */
  async runDream({
    trigger = 'manual',
    mergePolicy = 'review',
    focusPrompt = '',
    recentTranscripts = [],
    callDreamModel = null,
    maxSteps = 8,
  } = {}) {
    if (this.activeRunId) {
      throw new Error(`已有梦境任务正在运行（${this.activeRunId}），请等待完成`);
    }

    const runId = `dream_${new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14)}_${crypto.randomBytes(2).toString('hex')}`;
    this.activeRunId = runId;

    const run = {
      id: runId,
      trigger,
      mergePolicy,
      focusPrompt,
      status: 'running',
      startedAt: new Date().toISOString(),
      finishedAt: null,
      branch: `dream/${runId}`,
      summary: '',
      steps: [],
      files: [],
      factChanges: [],
      error: null,
    };
    this.runs.unshift(run);
    this._saveRuns();
    this.onEvent({ type: 'dream_started', run });

    let wt = null;
    try {
      wt = this.repo.createWorktree(runId);
      const wtDir = wt.worktreePath;

      if (trigger === 'lint_only' || !callDreamModel) {
        // 零 LLM 离线整理模式：在 Worktree 沙箱内修复 MemFS 规范并生成可审核 PR
        const { fixed, summary } = this._runDeterministicConsolidation(wtDir, run);
        run.summary = summary;
        if (fixed.length === 0) {
          this.repo.discardWorktree(runId);
          run.status = 'no_changes';
          run.finishedAt = new Date().toISOString();
          this._saveRuns();
          this.onEvent({ type: 'dream_finished', run });
          return run;
        }
      } else {
        await this._runLlmDreamLoop({ wtDir, run, focusPrompt, recentTranscripts, callDreamModel, maxSteps });
      }

      // 在 worktree 沙箱内计算变更 diff
      const filesDiff = this.repo.getWorktreeDiff(runId);
      run.files = filesDiff;

      if (filesDiff.length === 0 && run.factChanges.length === 0) {
        this.repo.discardWorktree(runId);
        run.status = 'no_changes';
        run.summary = run.summary || '本次反思未发现需要写入的新增或修订记忆。';
        run.finishedAt = new Date().toISOString();
        this._saveRuns();
        this.onEvent({ type: 'dream_finished', run });
        return run;
      }

      if (filesDiff.length > 0) {
        this.repo.commitWorktree(runId, `dream(${runId}): ${run.summary.slice(0, 72) || '离线记忆巩固'}`);
      }

      if (mergePolicy === 'auto') {
        if (filesDiff.length > 0) {
          const merged = this.repo.mergeWorktree(runId, `dream: ${run.summary.slice(0, 72) || runId}`);
          run.mergeCommit = merged.shortHash;
        } else {
          this.repo.discardWorktree(runId);
        }
        await this.index.syncFromRepo(this.repo);
        run.status = 'merged';
      } else {
        run.status = 'pending_review';
      }

      run.finishedAt = new Date().toISOString();
      this._saveRuns();
      this.onEvent({ type: 'dream_finished', run });
      return run;
    } catch (err) {
      if (wt) {
        try {
          this.repo.discardWorktree(runId);
        } catch {
          // ignore
        }
      }
      run.status = 'failed';
      run.error = err.message;
      run.finishedAt = new Date().toISOString();
      this._saveRuns();
      this.onEvent({ type: 'dream_failed', run, error: err.message });
      throw err;
    } finally {
      this.activeRunId = null;
    }
  }

  _runDeterministicConsolidation(wtDir, run) {
    const lintBefore = this.repo.lint({ baseDir: wtDir });
    const fixed = [];
    for (const issue of lintBefore.issues) {
      if (!issue.fixable) continue;
      if (issue.code === 'MISSING_FRONTMATTER') {
        const f = this.repo.readFile(issue.path, { baseDir: wtDir });
        const heading = f.body.match(/^#\s+(.+)$/m)?.[1]?.trim() || f.label;
        const content = `---\nname: ${JSON.stringify(f.label)}\ndescription: ${JSON.stringify(heading)}\n---\n\n${f.body.replace(/^\n+/, '')}`;
        this.repo.writeFile(issue.path, content, { autoCommit: false, baseDir: wtDir });
        fixed.push(`补全 ${issue.path} frontmatter`);
      } else if (issue.code === 'INDEX_HAS_FRONTMATTER') {
        const f = this.repo.readFile(issue.path, { baseDir: wtDir });
        this.repo.writeFile(issue.path, f.body, { autoCommit: false, baseDir: wtDir });
        fixed.push(`清理索引 ${issue.path} 多余 frontmatter`);
      } else if (issue.code === 'MISSING_DIR_INDEX') {
        const dir = path.posix.dirname(issue.path);
        const siblings = this.repo.listFiles({ baseDir: wtDir, includeAssets: false }).filter((x) => path.posix.dirname(x.path) === dir);
        const lines = [`# ${dir}`, '', '自动生成的目录索引：', ''];
        for (const s of siblings) {
          lines.push(`- [${s.name}](${path.posix.basename(s.path)})${s.description ? ` — ${s.description}` : ''}`);
        }
        this.repo.writeFile(issue.path, lines.join('\n') + '\n', { autoCommit: false, baseDir: wtDir });
        fixed.push(`创建目录索引 ${issue.path}`);
      }
    }
    run.steps.push({ step: 1, action: 'lint_consolidation', details: fixed.join('；') || '记忆库规范健康，无需改动' });
    return {
      fixed,
      summary: fixed.length ? `离线规范整理：${fixed.slice(0, 3).join('、')}` : '记忆库已符合全部 MemFS v2 规范',
    };
  }

  async _runLlmDreamLoop({ wtDir, run, focusPrompt, recentTranscripts, callDreamModel, maxSteps }) {
    const files = this.repo.listFiles({ baseDir: wtDir, includeAssets: false });
    const treeSummary = files
      .map((f) => `- [${f.tier}] ${f.path}${f.description ? `: ${f.description}` : ''} (${f.chars} chars)`)
      .join('\n');

    const activeFacts = this.temporalFacts.listFacts({ status: 'active', limit: 30 });
    const factsSummary = activeFacts
      .map((f) => `- (${f.subject} · ${f.predicate}) = ${f.object} [since ${f.valid_from || ''}, src: ${f.source_path}]`)
      .join('\n');

    const transcriptText = recentTranscripts
      .slice(-40)
      .map((m) => `[${m.role}] ${String(m.content || '').slice(0, 600)}`)
      .join('\n');

    const systemPrompt = [
      '你是 Palimpsest 的异步离线梦境整理器（Sleep-time Compute Engine）。',
      '你运行在隔离的 Git Worktree 沙箱内，任何修改都会被生成 Diff 供审查，请大胆、严谨且克制地维护长期记忆质量。',
      '',
      '你的核心任务：',
      '1. 从近期对话轨迹中提炼值得长期记住的新事实、用户偏好、关系演进、项目决策，写入合适的记忆文件（核心摘要进 core，细节进 reference/ 或 projects/）。',
      '2. 若新信息与旧事实冲突或更新，用 `record_temporal_fact` 记录双时态演进（系统会自动将旧事实标为 superseded 并保留出处），同时更新对应 Markdown。',
      '3. 遵循 A-MEM 双向链接规范：新增或修改文件时，补全相关文件之间的相对 Markdown 链接 `[标题](relative.md)` 并更新所属目录 `MEMORY.md` 索引。',
      '4. 遵守 MemFS v2：非 `MEMORY.md` 文件必须带 `name` 与 `description` YAML frontmatter；`MEMORY.md` 不带 frontmatter。',
      '5. 严禁直接修改 `persona.md`（人设由独立反馈反查流程维护）；可将高频印证的用户特征精炼进 `human.md`，将已结束的短期事件归档到 `archive/`。',
      '6. 如果近期没有值得沉淀的新信息，不要强行改写文件，直接总结原因即可。',
    ].join('\n');

    const userPrompt = [
      focusPrompt ? `本次梦境重点指示：${focusPrompt}\n` : '',
      '### 当前记忆文件树',
      treeSummary || '(空)',
      '',
      '### 当前有效时序事实（节选）',
      factsSummary || '(暂无)',
      '',
      '### 近期对话增量轨迹',
      transcriptText || '(无新增对话，可检查并优化现有记忆链接与结构)',
    ].join('\n');

    const tools = [
      {
        type: 'function',
        function: {
          name: 'dream_memory_read',
          description: '读取沙箱内某个记忆文件的完整内容',
          parameters: {
            type: 'object',
            properties: { path: { type: 'string' } },
            required: ['path'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'dream_memory_write',
          description: '创建或覆写沙箱内某个记忆文件（Markdown）',
          parameters: {
            type: 'object',
            properties: {
              path: { type: 'string' },
              content: { type: 'string' },
            },
            required: ['path', 'content'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'dream_memory_edit',
          description: '精确替换沙箱内某个记忆文件的指定文本片段',
          parameters: {
            type: 'object',
            properties: {
              path: { type: 'string' },
              old_string: { type: 'string' },
              new_string: { type: 'string' },
            },
            required: ['path', 'old_string', 'new_string'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'record_temporal_fact',
          description: '记录或更新一条双时态结构化事实（若同一 subject+predicate 已有旧值会自动标为 superseded）',
          parameters: {
            type: 'object',
            properties: {
              subject: { type: 'string' },
              predicate: { type: 'string' },
              object: { type: 'string' },
              valid_from: { type: 'string', description: 'YYYY-MM-DD' },
              source_path: { type: 'string' },
              source_quote: { type: 'string' },
            },
            required: ['subject', 'predicate', 'object', 'source_path'],
          },
        },
      },
    ];

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ];

    for (let step = 1; step <= maxSteps; step += 1) {
      const resp = await callDreamModel({ messages, tools });
      const assistantMsg = { role: 'assistant', content: resp.content || '' };
      if (resp.toolCalls && resp.toolCalls.length > 0) {
        assistantMsg.tool_calls = resp.toolCalls;
      }
      messages.push(assistantMsg);

      if (!resp.toolCalls || resp.toolCalls.length === 0) {
        run.summary = (resp.content || '完成本轮离线记忆整理').trim().slice(0, 400);
        break;
      }

      for (const tc of resp.toolCalls) {
        const name = tc.function?.name;
        let args = {};
        try {
          args = JSON.parse(tc.function?.arguments || '{}');
        } catch {
          args = {};
        }

        let toolOutput = '';
        try {
          if (name === 'dream_memory_read') {
            const f = this.repo.readFile(args.path, { baseDir: wtDir });
            toolOutput = f.raw;
          } else if (name === 'dream_memory_write') {
            const normTarget = path.posix.normalize(String(args.path || '').replace(/\\/g, '/').replace(/^\/+/, ''));
            if (normTarget.toLowerCase() === 'persona.md') {
              throw new Error('persona.md 受人设硬保护，梦境整理禁止直接修改 persona.md');
            }
            this.repo.writeFile(args.path, args.content, { autoCommit: false, baseDir: wtDir });
            toolOutput = `已写入 ${args.path}`;
          } else if (name === 'dream_memory_edit') {
            const normTarget = path.posix.normalize(String(args.path || '').replace(/\\/g, '/').replace(/^\/+/, ''));
            if (normTarget.toLowerCase() === 'persona.md') {
              throw new Error('persona.md 受人设硬保护，梦境整理禁止直接修改 persona.md');
            }
            this.repo.editFile(args.path, {
              oldString: args.old_string,
              newString: args.new_string,
              autoCommit: false,
              baseDir: wtDir,
            });
            toolOutput = `已编辑 ${args.path}`;
          } else if (name === 'record_temporal_fact') {
            // 先暂存在 run.factChanges，待审批通过（或 auto 合并）后再正式写入主表
            run.factChanges.push({
              subject: args.subject,
              predicate: args.predicate,
              object: args.object,
              validFrom: args.valid_from || new Date().toISOString().slice(0, 10),
              sourcePath: args.source_path,
              sourceQuote: args.source_quote || '',
            });
            toolOutput = `已登记时序事实: ${args.subject} · ${args.predicate} = ${args.object}`;
          } else {
            toolOutput = `未知工具: ${name}`;
          }
        } catch (err) {
          toolOutput = `工具执行失败: ${err.message}`;
        }

        run.steps.push({ step, action: name, target: args.path || args.subject || '', details: toolOutput.slice(0, 140) });
        messages.push({
          role: 'tool',
          tool_call_id: tc.id || `call_${step}`,
          content: toolOutput,
        });
      }
    }

    if (run.mergePolicy === 'auto' && run.factChanges.length > 0) {
      for (const fc of run.factChanges) {
        this.temporalFacts.upsertFact(fc);
      }
    }
  }

  async approveDream(runId) {
    const run = this.getRun(runId);
    if (!run) throw new Error(`未找到梦境记录: ${runId}`);
    if (run.status !== 'pending_review') throw new Error(`该梦境状态为 ${run.status}，无法审批合并`);

    if (run.files && run.files.length > 0) {
      const merged = this.repo.mergeWorktree(runId, `dream: ${run.summary.slice(0, 72) || runId}`);
      run.mergeCommit = merged.shortHash;
    } else {
      this.repo.discardWorktree(runId);
    }

    const appliedFacts = [];
    for (const fc of run.factChanges || []) {
      appliedFacts.push(this.temporalFacts.upsertFact(fc));
    }

    await this.index.syncFromRepo(this.repo);
    run.status = 'merged';
    run.reviewedAt = new Date().toISOString();
    this._saveRuns();
    this.onEvent({ type: 'dream_approved', run, appliedFacts });
    return { run, appliedFacts };
  }

  rejectDream(runId) {
    const run = this.getRun(runId);
    if (!run) throw new Error(`未找到梦境记录: ${runId}`);
    if (run.status !== 'pending_review') throw new Error(`该梦境状态为 ${run.status}，无法驳回`);

    this.repo.discardWorktree(runId);
    run.status = 'rejected';
    run.reviewedAt = new Date().toISOString();
    this._saveRuns();
    this.onEvent({ type: 'dream_rejected', run });
    return { run };
  }
}
