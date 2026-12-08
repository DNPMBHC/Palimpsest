/**
 * Palimpsest 多记忆体注册表与会话状态管理器（MemoryBodyManager）
 *
 * 职责：
 * 1. 管理多个独立“记忆体”（Persona / Memory Body）：每个记忆体拥有独立人设、Git MemFS 仓、SQLite 混合索引、双时态事实与 Worktree 梦境引擎。
 * 2. 支持“新建空白记忆体”与“一键挂载本地已有 MemFS 目录为记忆体”（自动识别 persona.md 名字与完整 Git 历史）。
 * 3. 管理每个 DeepSeek Harness 会话（sessionId）的模式绑定：
 *    - 默认进入「默认记忆体」模式（用户选项 B）
 *    - 可随时按会话切换为「无记忆工作模式 (stateless)」或其他记忆体，完全隔离不串话
 * 4. 所有写操作自动经由 MemFsRepo.withWriteLock 串行化，默认采用自动合并策略（auto），随时支持单文件版本回滚。
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { MemFsRepo, serializeFrontmatter } from './fs-repo.mjs';
import { HybridMemoryIndex } from './hybrid-index.mjs';
import { TemporalFactsStore } from './temporal-facts.mjs';
import { DreamEngine } from './dream-engine.mjs';

const BODY_COLORS = ['#2563eb', '#0f766e', '#b45309', '#475569', '#0369a1', '#15803d', '#be123c'];

export function expandHome(p = '') {
  const s = String(p || '').trim();
  if (!s) return '';
  if (s === '~') return os.homedir();
  if (s.startsWith('~/')) return path.join(os.homedir(), s.slice(2));
  return path.resolve(s);
}

export function detectMemfsDir(inputDir) {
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

export function guessPersonaInfo(memoryDir, fallbackName = '默认记忆助手') {
  let name = fallbackName;
  let tagline = '';
  try {
    const persona = path.join(memoryDir, 'persona.md');
    if (fs.existsSync(persona)) {
      const text = fs.readFileSync(persona, 'utf8');
      const h1 = text.match(/^#\s+([^\n]+)/m)?.[1]?.trim();
      if (h1 && h1.length <= 28) {
        const cleaned = h1.replace(/[^\u4e00-\u9fffA-Za-z0-9 _·-]/g, '').trim();
        if (cleaned) name = cleaned;
      }
      const desc = text.match(/^description\s*:\s*(.+)$/m)?.[1]?.trim()?.replace(/^['"]|['"]$/g, '');
      if (desc && desc.length <= 60) tagline = desc;
    }
  } catch {
    // ignore
  }
  return { name, tagline };
}

function slugifyId(name = '') {
  const ascii = String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);
  if (ascii && ascii.length >= 2) return ascii;
  return `body-${crypto.randomBytes(3).toString('hex')}`;
}

function readJsonSafe(file, fallback) {
  if (!fs.existsSync(file)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmp, file);
}

export class MemoryBodyManager {
  constructor(options = {}) {
    this.stateDir = expandHome(options.stateDir || process.env.PALIMPSEST_STATE_DIR || '~/.palimpsest');
    fs.mkdirSync(this.stateDir, { recursive: true });

    this.registryPath = path.join(this.stateDir, 'bodies.json');
    this.sessionsPath = path.join(this.stateDir, 'sessions.json');

    this.config = this._loadOrMigrateRegistry(options);
    this.sessionBindings = new Map(Object.entries(readJsonSafe(this.sessionsPath, {})));

    // 懒加载的记忆体运行时实例: bodyId -> { meta, repo, index, facts, dream, turnCount, transcripts }
    this.instances = new Map();
    // 每个会话最近一次三路混合预取详情: sessionId -> { bodyId, bodyName, query, text, elapsedMs, results, facts, at }
    this.lastRecallBySession = new Map();
    // 每个记忆 AI 最近一次活跃调用事件（供 3D 记忆星辰空间呈现克制调用光粒动效）
    this.lastActivityByBody = new Map();
  }

  recordActivity(bodyId, { paths = [], kind = 'recall', query = '' } = {}) {
    if (!bodyId) return;
    const cleanPaths = [...new Set((paths || []).filter(Boolean))];
    if (!cleanPaths.length) return;
    this.lastActivityByBody.set(bodyId, {
      bodyId,
      kind, // recall | search | read | write
      query: String(query || '').slice(0, 120),
      paths: cleanPaths.slice(0, 16),
      at: Date.now(),
    });
  }

  getRecentActivity(bodyId, { maxAgeMs = 10 * 60 * 1000 } = {}) {
    const id = bodyId || this.config.defaultBodyId;
    if (!id) return null;
    const act = this.lastActivityByBody.get(id);
    if (!act) return null;
    if (Date.now() - act.at > maxAgeMs) return null;
    return act;
  }

  _loadOrMigrateRegistry(options = {}) {
    const existing = readJsonSafe(this.registryPath, null);
    if (existing && Array.isArray(existing.bodies)) {
      return {
        defaultMode: existing.defaultMode || 'body',
        defaultBodyId: existing.bodies.some((b) => b.id === existing.defaultBodyId)
          ? existing.defaultBodyId
          : existing.bodies[0]?.id || null,
        defaultMergePolicy: existing.defaultMergePolicy || 'auto',
        prefetchTopK: Number(existing.prefetchTopK ?? 5),
        prefetchTokenBudget: Number(existing.prefetchTokenBudget ?? 1500),
        autoDreamStepInterval: Number(existing.autoDreamStepInterval ?? 12),
        bodies: existing.bodies,
      };
    }

    // 兼容迁移旧版 plugin-settings.json
    const legacy = readJsonSafe(path.join(this.stateDir, 'plugin-settings.json'), {});
    const initialDir =
      detectMemfsDir(options.memoryDir || process.env.PALIMPSEST_MEMORY_DIR || legacy.memoryDir || '') ||
      path.join(this.stateDir, 'memory');
    const info = guessPersonaInfo(initialDir, '默认记忆助手');

    const reg = {
      defaultMode: options.defaultMode || 'body',
      defaultBodyId: 'default',
      defaultMergePolicy: options.dreamMode || 'auto',
      prefetchTopK: Number(options.prefetchTopK ?? legacy.prefetchTopK ?? 5),
      prefetchTokenBudget: Number(options.prefetchTokenBudget ?? legacy.prefetchTokenBudget ?? 1500),
      autoDreamStepInterval: Number(options.dreamAutoStepInterval ?? legacy.dreamAutoStepInterval ?? 12),
      bodies: [
        {
          id: 'default',
          name: info.name,
          tagline: info.tagline,
          color: BODY_COLORS[0],
          memoryDir: initialDir,
          mounted: Boolean(options.memoryDir || process.env.PALIMPSEST_MEMORY_DIR || legacy.memoryDir),
          createdAt: new Date().toISOString(),
        },
      ],
    };
    writeJsonAtomic(this.registryPath, reg);
    return reg;
  }

  _saveRegistry() {
    writeJsonAtomic(this.registryPath, this.config);
  }

  _saveSessions() {
    const obj = {};
    // 仅持久化最近 400 个会话，防止无限增长
    const entries = [...this.sessionBindings.entries()].slice(-400);
    for (const [k, v] of entries) obj[k] = v;
    writeJsonAtomic(this.sessionsPath, obj);
  }

  async init() {
    if (this.config.defaultBodyId) {
      await this.getBodyInstance(this.config.defaultBodyId);
    }
    return this.getOverview();
  }

  close() {
    for (const inst of this.instances.values()) {
      inst.index?.close();
    }
    this.instances.clear();
  }

  getBodyMeta(bodyId) {
    if (!this.config.bodies.length) return null;
    const id = bodyId || this.config.defaultBodyId;
    return this.config.bodies.find((b) => b.id === id) || this.config.bodies[0] || null;
  }

  async getBodyInstance(bodyId) {
    const meta = this.getBodyMeta(bodyId);
    if (!meta) throw new Error('未找到可用的记忆体');

    if (this.instances.has(meta.id)) {
      return this.instances.get(meta.id);
    }

    const bodyStateDir =
      meta.id === 'default' && fs.existsSync(path.join(this.stateDir, 'memory-index.sqlite'))
        ? this.stateDir
        : path.join(this.stateDir, 'bodies-state', meta.id);
    fs.mkdirSync(bodyStateDir, { recursive: true });

    const repo = new MemFsRepo({
      memoryDir: meta.memoryDir,
      worktreesDir: path.join(bodyStateDir, 'worktrees'),
      agentName: meta.name,
    });
    repo.ensureInitialized({ agentName: meta.name });

    const index = new HybridMemoryIndex(path.join(bodyStateDir, 'memory-index.sqlite'));
    const facts = new TemporalFactsStore(index.db, {
      backupPath: path.join(bodyStateDir, 'temporal-facts-backup.json'),
    });
    facts.restoreFromBackupIfEmpty();

    await index.syncFromRepo(repo);
    // 仅针对「接入已有本地记忆库（mounted）」执行存量启发式事实扫描；
    // 新建空白记忆 AI 保持 0 条初始事实，避免从空框架里抽出假事实。
    if (meta.mounted && facts.getStats().total === 0) {
      facts.extractHeuristicFactsFromRepo(repo);
    }

    const dream = new DreamEngine({
      repo,
      index,
      temporalFacts: facts,
      statePath: path.join(bodyStateDir, 'dream-runs.json'),
    });

    const inst = {
      meta,
      stateDir: bodyStateDir,
      repo,
      index,
      facts,
      dream,
      turnCount: 0,
      transcripts: [],
    };
    this.instances.set(meta.id, inst);
    return inst;
  }

  _feedbackFile(inst) {
    return path.join(inst.stateDir, 'feedback-queue.json');
  }

  _importedFile(inst) {
    return path.join(inst.stateDir, 'imported-sessions.json');
  }

  _auditReportsFile(inst) {
    return path.join(inst.stateDir, 'audit-reports.json');
  }

  async listFeedback(bodyId, { includeResolved = false } = {}) {
    const inst = await this.getBodyInstance(bodyId);
    const items = readJsonSafe(this._feedbackFile(inst), []);
    return includeResolved ? items : items.filter((f) => f.status !== 'resolved');
  }

  async addFeedback(bodyId, { issue, context = '', source = 'chat' } = {}) {
    const cleanIssue = String(issue || '').trim();
    if (!cleanIssue) throw new Error('反馈内容不能为空');
    const inst = await this.getBodyInstance(bodyId);
    const file = this._feedbackFile(inst);
    const items = readJsonSafe(file, []);
    const item = {
      id: `fb-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      issue: cleanIssue.slice(0, 500),
      context: String(context || '').trim().slice(0, 800),
      source,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    items.unshift(item);
    writeJsonAtomic(file, items.slice(0, 100));
    return item;
  }

  async resolveFeedback(bodyId, ids = []) {
    const inst = await this.getBodyInstance(bodyId);
    const file = this._feedbackFile(inst);
    const idSet = new Set(ids);
    const items = readJsonSafe(file, []).map((f) =>
      idSet.has(f.id) ? { ...f, status: 'resolved', resolvedAt: new Date().toISOString() } : f
    );
    writeJsonAtomic(file, items);
    return items;
  }

  async deleteFeedback(bodyId, id) {
    const inst = await this.getBodyInstance(bodyId);
    const file = this._feedbackFile(inst);
    const items = readJsonSafe(file, []).filter((f) => f.id !== id);
    writeJsonAtomic(file, items);
    return { deleted: id };
  }

  listBodies() {
    return this.config.bodies.map((b) => {
      const inst = this.instances.get(b.id);
      return {
        ...b,
        isDefault: b.id === this.config.defaultBodyId,
        loaded: Boolean(inst),
        filesCount: inst ? inst.repo.listFiles({ includeAssets: false }).length : null,
        activeFacts: inst ? inst.facts.getStats().active : null,
      };
    });
  }

  async createBody({ name, tagline = '', personaPrompt = '', color = '' } = {}) {
    const cleanName = String(name || '').trim();
    if (!cleanName) throw new Error('记忆体名称不能为空');

    let id = slugifyId(cleanName);
    while (this.config.bodies.some((b) => b.id === id)) {
      id = `${slugifyId(cleanName)}-${crypto.randomBytes(2).toString('hex')}`;
    }

    const memoryDir = path.join(this.stateDir, 'bodies', id, 'memory');
    const chosenColor = color || BODY_COLORS[this.config.bodies.length % BODY_COLORS.length];
    const meta = {
      id,
      name: cleanName,
      tagline: String(tagline || '').trim(),
      color: chosenColor,
      memoryDir,
      mounted: false,
      createdAt: new Date().toISOString(),
    };

    this.config.bodies.push(meta);
    if (!this.config.defaultBodyId) this.config.defaultBodyId = id;
    this._saveRegistry();

    const inst = await this.getBodyInstance(id);
    if (personaPrompt && String(personaPrompt).trim()) {
      const content = serializeFrontmatter(
        {
          name: 'persona',
          description: meta.tagline,
          limit: 6000,
        },
        `# ${meta.name}\n\n${String(personaPrompt).trim()}\n`
      );
      await inst.repo.withWriteLock(async () => {
        inst.repo.writeFile('persona.md', content, { commitMessage: `init: 设定记忆体 ${meta.name} 初始人格` });
        await inst.index.syncFromRepo(inst.repo);
      });
    }

    return this.getBodySummary(id);
  }

  async mountBody({ path: rawPath, name = '', tagline = '', setAsDefault = false } = {}) {
    const abs = expandHome(rawPath);
    if (!abs || !fs.existsSync(abs)) {
      throw new Error(`目录不存在：${rawPath}`);
    }
    const detected = detectMemfsDir(abs);
    if (!detected) throw new Error('未能识别有效的记忆目录');

    // 若该目录已被挂载，直接返回它（按需更新默认项）
    const existing = this.config.bodies.find((b) => path.resolve(b.memoryDir) === path.resolve(detected));
    if (existing) {
      if (setAsDefault) {
        this.config.defaultBodyId = existing.id;
        this._saveRegistry();
      }
      await this.getBodyInstance(existing.id);
      return this.getBodySummary(existing.id);
    }

    const guessed = guessPersonaInfo(detected, path.basename(detected) || 'Memory');
    const finalName = String(name || '').trim() || guessed.name;
    let id = slugifyId(finalName);
    while (this.config.bodies.some((b) => b.id === id)) {
      id = `${slugifyId(finalName)}-${crypto.randomBytes(2).toString('hex')}`;
    }

    const meta = {
      id,
      name: finalName,
      tagline: String(tagline || '').trim() || guessed.tagline,
      color: BODY_COLORS[this.config.bodies.length % BODY_COLORS.length],
      memoryDir: detected,
      mounted: true,
      createdAt: new Date().toISOString(),
    };

    this.config.bodies.push(meta);
    if (setAsDefault || !this.config.defaultBodyId) this.config.defaultBodyId = id;
    this._saveRegistry();

    await this.getBodyInstance(id);
    return this.getBodySummary(id);
  }

  async updateBody(bodyId, patch = {}) {
    const meta = this.config.bodies.find((b) => b.id === bodyId);
    if (!meta) throw new Error(`未找到记忆体: ${bodyId}`);

    if (typeof patch.name === 'string' && patch.name.trim()) meta.name = patch.name.trim();
    if (typeof patch.tagline === 'string') meta.tagline = patch.tagline.trim();
    if (typeof patch.color === 'string' && patch.color.trim()) meta.color = patch.color.trim();
    if (patch.setAsDefault === true) this.config.defaultBodyId = meta.id;

    this._saveRegistry();
    const inst = this.instances.get(meta.id);
    if (inst) {
      inst.meta = meta;
      inst.repo.agentName = meta.name;
    }
    return this.getBodySummary(meta.id);
  }

  deleteBody(bodyId, { deleteFiles = false } = {}) {
    const idx = this.config.bodies.findIndex((b) => b.id === bodyId);
    if (idx === -1) throw new Error(`未找到记忆 AI: ${bodyId}`);

    const meta = this.config.bodies[idx];
    const inst = this.instances.get(bodyId);
    const stateDirToClean = inst?.stateDir || path.join(this.stateDir, 'bodies-state', bodyId);
    if (inst) {
      inst.index?.close();
      this.instances.delete(bodyId);
    }

    // 仅当用户明确勾选彻底删除，且目录安全位于插件 stateDir 内部（非外部挂载目录）时才删盘，绝不误删用户外部目录
    let filesDeleted = false;
    if (deleteFiles === true && !meta.mounted) {
      const resolvedMem = path.resolve(meta.memoryDir || '');
      const resolvedState = path.resolve(this.stateDir);
      if (resolvedMem.startsWith(resolvedState + path.sep)) {
        fs.rmSync(resolvedMem, { recursive: true, force: true });
        filesDeleted = true;
      }
      const resolvedBodyState = path.resolve(stateDirToClean);
      if (resolvedBodyState !== resolvedState && resolvedBodyState.startsWith(resolvedState + path.sep)) {
        fs.rmSync(resolvedBodyState, { recursive: true, force: true });
      }
    }

    this.config.bodies.splice(idx, 1);
    if (this.config.defaultBodyId === bodyId) {
      this.config.defaultBodyId = this.config.bodies[0]?.id || null;
    }

    for (const [sid, state] of this.sessionBindings.entries()) {
      if (state.bodyId === bodyId) {
        if (this.config.defaultBodyId) {
          this.sessionBindings.set(sid, { ...state, bodyId: this.config.defaultBodyId });
        } else {
          this.sessionBindings.set(sid, { ...state, mode: 'stateless', bodyId: null });
        }
      }
    }
    this._saveRegistry();
    this._saveSessions();
    return {
      removed: bodyId,
      removedName: meta.name,
      filesDeleted,
      defaultBodyId: this.config.defaultBodyId,
      remainingCount: this.config.bodies.length,
    };
  }

  updateGlobalSettings(patch = {}) {
    if (patch.defaultMode === 'body' || patch.defaultMode === 'stateless') {
      this.config.defaultMode = patch.defaultMode;
    }
    if (patch.defaultBodyId && this.config.bodies.some((b) => b.id === patch.defaultBodyId)) {
      this.config.defaultBodyId = patch.defaultBodyId;
    }
    if (patch.defaultMergePolicy === 'auto' || patch.defaultMergePolicy === 'review') {
      this.config.defaultMergePolicy = patch.defaultMergePolicy;
    }
    if (typeof patch.autoPrefetch === 'boolean') this.config.autoPrefetch = patch.autoPrefetch;
    if (Number.isFinite(Number(patch.prefetchTopK))) this.config.prefetchTopK = Number(patch.prefetchTopK);
    if (Number.isFinite(Number(patch.autoDreamStepInterval))) {
      this.config.autoDreamStepInterval = Math.max(3, Number(patch.autoDreamStepInterval));
    }
    this._saveRegistry();
    return this.getOverview();
  }

  /**
   * 锁定指定会话的记忆身份（首条消息发送后调用，之后不可更换记忆 AI 或切换为无记忆）
   */
  lockSession(sessionId) {
    const sid = String(sessionId || '__default__');
    if (sid === '__default__') return;
    const saved = this.sessionBindings.get(sid);
    if (saved?.locked) return;
    const current = this.getSessionState(sid);
    this.sessionBindings.set(sid, {
      mode: current.mode,
      bodyId: current.bodyId,
      locked: true,
      updatedAt: Date.now(),
    });
    this._saveSessions();
  }

  /**
   * 获取指定会话的记忆身份绑定（默认绑定默认记忆 AI）
   */
  getSessionState(sessionId) {
    const sid = String(sessionId || '__default__');
    const saved = this.sessionBindings.get(sid);
    const hasBodies = this.config.bodies.length > 0;
    const rawMode = saved?.mode || this.config.defaultMode || 'body';
    const mode = hasBodies ? rawMode : 'stateless';
    const bodyId =
      mode === 'stateless'
        ? null
        : this.config.bodies.some((b) => b.id === saved?.bodyId)
          ? saved.bodyId
          : this.config.defaultBodyId;
    const body = bodyId ? this.getBodyMeta(bodyId) : null;
    const lastRecall = this.lastRecallBySession.get(sid) || null;
    return {
      sessionId: sid,
      mode,
      locked: Boolean(saved?.locked),
      bodyId: body?.id || null,
      bodyName: body?.name || null,
      bodyColor: body?.color || null,
      bodyTagline: body?.tagline || null,
      lastRecall:
        lastRecall && lastRecall.bodyId === body?.id
          ? {
              query: lastRecall.query,
              elapsedMs: lastRecall.elapsedMs,
              hitsCount: lastRecall.results.length,
              factsCount: lastRecall.facts.length,
              results: lastRecall.results,
              facts: lastRecall.facts,
              at: lastRecall.at,
            }
          : null,
    };
  }

  async setSessionState(sessionId, patch = {}) {
    const sid = String(sessionId || '__default__');
    const current = this.getSessionState(sid);
    if (current.locked) {
      throw new Error('当前对话已开始，无法切换记忆 AI 或更改为无记忆，请新建对话后再选择。');
    }
    const nextMode = patch.mode === 'stateless' ? 'stateless' : patch.mode === 'body' ? 'body' : current.mode;
    const nextBodyId =
      nextMode === 'stateless'
        ? null
        : patch.bodyId && this.config.bodies.some((b) => b.id === patch.bodyId)
          ? patch.bodyId
          : current.bodyId || this.config.defaultBodyId;

    const record = {
      mode: nextMode,
      bodyId: nextBodyId,
      locked: false,
      updatedAt: Date.now(),
    };
    this.sessionBindings.set(sid, record);
    this._saveSessions();

    if (nextMode === 'body' && nextBodyId) {
      await this.getBodyInstance(nextBodyId);
    }
    if (nextMode === 'stateless' || nextBodyId !== current.bodyId) {
      this.lastRecallBySession.delete(sid);
    }
    return this.getSessionState(sid);
  }

  isMemoryEnabledForSession(sessionId) {
    return this.getSessionState(sessionId).mode === 'body';
  }

  getLoadedBodyForSessionSync(sessionId) {
    const st = this.getSessionState(sessionId);
    if (st.mode !== 'body' || !st.bodyId) return null;
    return this.instances.get(st.bodyId) || null;
  }

  async resolveBodyForSession(sessionId) {
    const st = this.getSessionState(sessionId);
    if (st.mode !== 'body' || !st.bodyId) return null;
    return this.getBodyInstance(st.bodyId);
  }

  /**
   * 为指定会话渲染冻结核心记忆前缀（无记忆模式返回空字符串，0 Token 注入）
   */
  renderFrozenSystemSectionForSession(sessionId) {
    const inst = this.getLoadedBodyForSessionSync(sessionId);
    if (!inst) return '';
    const { stablePrefix } = inst.repo.compileFrozenSystemPrefix({
      systemInstructions: [
        `你当前作为拥有长期记忆的个人 AI「${inst.meta.name}」与用户对话。`,
        '请保持自然、真诚与记忆连续性，优先依据下方核心记忆、目录索引与每轮自动关联的相关记忆作答；遇到新偏好、重要约定或事实变更时，主动调用记忆工具记录和更新。',
        '重要原则：如果用户在对话中表达“这样说话我不舒服 / 太说教 / 语气太硬”等风格或情感反馈，请先自然顺应调整当下回复，并调用 `palimpsest_record_feedback` 记录这条反馈与语境——切勿直接往 `persona.md` 里追加“不要做 XX”的禁令补丁（后续将由客观整理 AI 从根因上为人设松绑）。',
      ].join('\n'),
      agentName: inst.meta.name,
    });
    return stablePrefix;
  }

  /**
   * 会话收到用户消息时：
   * 1) 首条消息立即锁定该会话的记忆身份（不可再中途切换）
   * 2) 若处于记忆 AI 模式，自动执行关联记忆检索与周期整理
   */
  async onUserMessage(sessionId, userText) {
    const q = String(userText || '').trim();
    if (!q) return '';

    // 无论是无记忆还是记忆 AI，发出第一条消息后即锁定当前会话身份
    this.lockSession(sessionId);

    const st = this.getSessionState(sessionId);
    if (st.mode !== 'body' || !st.bodyId) return '';

    const inst = await this.getBodyInstance(st.bodyId);
    inst.transcripts.push({ role: 'user', content: q.slice(0, 800), timestamp: new Date().toISOString() });
    if (inst.transcripts.length > 60) inst.transcripts.shift();
    inst.turnCount += 1;

    // 达到轮次间隔时，后台自动触发一次整理（默认自动合并）
    if (
      this.config.autoDreamStepInterval > 0 &&
      inst.turnCount % this.config.autoDreamStepInterval === 0
    ) {
      inst.repo
        .withWriteLock(() =>
          inst.dream.runDream({
            trigger: 'auto_interval',
            mergePolicy: this.config.defaultMergePolicy || 'auto',
            recentTranscripts: inst.transcripts,
            callDreamModel: null,
          })
        )
        .catch(() => {});
    }

    const [searchRes, activeFacts] = await Promise.all([
      inst.index.search(q, {
        topK: this.config.prefetchTopK || 5,
        tokenBudget: this.config.prefetchTokenBudget || 1500,
      }),
      Promise.resolve(inst.facts.queryRelevantFacts(q, 5)),
    ]);

    const parts = [];
    if (activeFacts.length > 0) {
      parts.push(
        `[${inst.meta.name}] 相关关键事实：\n` +
          activeFacts
            .map(
              (f) =>
                `- [${f.subject} · ${f.predicate}] ${f.object} (自 ${f.valid_from || f.recorded_at.slice(0, 10)}，出处 ${f.source_path})`
            )
            .join('\n')
      );
    }
    if (searchRes.results.length > 0) {
      parts.push(
        `[${inst.meta.name}] 相关历史记忆：\n` +
          searchRes.results
            .map((r, i) => `[${i + 1}] ${r.path}${r.heading ? ` > ${r.heading}` : ''} (L${r.lineStart}-L${r.lineEnd})\n${r.snippet}`)
            .join('\n\n')
      );
    }

    const combined = parts.join('\n\n');
    this.lastRecallBySession.set(st.sessionId, {
      bodyId: inst.meta.id,
      bodyName: inst.meta.name,
      query: q,
      text: combined,
      elapsedMs: searchRes.debug.elapsedMs,
      results: searchRes.results,
      facts: activeFacts,
      at: Date.now(),
    });
    const recalledPaths = [
      ...searchRes.results.map((r) => r.path),
      ...activeFacts.map((f) => f.source_path),
    ].filter(Boolean);
    if (recalledPaths.length > 0) {
      this.recordActivity(inst.meta.id, { paths: recalledPaths, kind: 'recall', query: q });
    }
    return combined;
  }

  getDynamicContextForSession(sessionId) {
    const st = this.getSessionState(sessionId);
    if (st.mode !== 'body' || !st.bodyId) return '';
    const rec = this.lastRecallBySession.get(st.sessionId);
    if (!rec || rec.bodyId !== st.bodyId) return '';
    return rec.text || '';
  }

  async getBodySummary(bodyId) {
    if (!this.config.bodies.length) {
      return {
        empty: true,
        bodyId: null,
        agentName: '',
        tagline: '',
        color: '#2563eb',
        mounted: false,
        isDefault: false,
        memoryDir: '',
        configuredDir: '',
        filesCount: 0,
        coreFilesCount: 0,
        overLimitCount: 0,
        pendingDreamCount: 0,
        indexStats: { files: 0, chunks: 0, edges: 0 },
        factsStats: { total: 0, active: 0, superseded: 0 },
        git: { isGit: false, branch: '', dirtyFiles: [], commitCount: 0 },
        settings: {
          defaultMode: this.config.defaultMode,
          defaultBodyId: null,
          defaultMergePolicy: this.config.defaultMergePolicy,
          prefetchTopK: this.config.prefetchTopK,
          autoDreamStepInterval: this.config.autoDreamStepInterval,
        },
        bodies: [],
      };
    }
    const inst = await this.getBodyInstance(bodyId);
    const files = inst.repo.listFiles({ includeAssets: false });
    const coreFiles = files.filter((f) => f.tier === 'core' && f.isMarkdown);
    return {
      bodyId: inst.meta.id,
      agentName: inst.meta.name,
      tagline: inst.meta.tagline,
      color: inst.meta.color,
      mounted: Boolean(inst.meta.mounted),
      isDefault: inst.meta.id === this.config.defaultBodyId,
      memoryDir: inst.repo.memoryDir,
      configuredDir: inst.repo.memoryDir,
      filesCount: files.length,
      coreFilesCount: coreFiles.length,
      overLimitCount: coreFiles.filter((f) => f.overLimit).length,
      pendingDreamCount: inst.dream.getPendingReviews().length,
      indexStats: inst.index.getStats(),
      factsStats: inst.facts.getStats(),
      git: inst.repo.getStatus(),
      settings: {
        defaultMode: this.config.defaultMode,
        defaultBodyId: this.config.defaultBodyId,
        defaultMergePolicy: this.config.defaultMergePolicy,
        autoPrefetch: this.config.autoPrefetch,
        prefetchTopK: this.config.prefetchTopK,
        autoDreamStepInterval: this.config.autoDreamStepInterval,
      },
      bodies: this.listBodies(),
    };
  }

  getOverview() {
    return {
      defaultMode: this.config.defaultMode,
      defaultBodyId: this.config.defaultBodyId,
      defaultMergePolicy: this.config.defaultMergePolicy,
      autoPrefetch: this.config.autoPrefetch,
      prefetchTopK: this.config.prefetchTopK,
      autoDreamStepInterval: this.config.autoDreamStepInterval,
      bodies: this.listBodies(),
    };
  }
}
