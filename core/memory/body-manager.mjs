import { identityInstructions } from './identity.mjs';
import { TurnHistory, recent, hasEvidence } from './turn-history.mjs';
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
import { HybridMemoryIndex, MEMORY_STOPWORDS } from './hybrid-index.mjs';
import { TemporalFactsStore } from './temporal-facts.mjs';
import { recoverImportPublications } from './import-publisher.mjs';
import { DreamEngine } from './dream-engine.mjs';
import { createHostDreamModelCaller, isTrivialChatter, runMicroScribe } from './micro-scribe.mjs';
import { listAuditReports, runRootCausePersonaAudit } from './curator-engine.mjs';

const REFERENTIAL_RE = /(它|他|她|那个|这个|刚才|上次|那件事|后来|然后呢|展开说说|继续讲|怎么样了|结果呢)/;

function expandReferentialQuery(q, sessionTurns = []) {
  if (!q || q.length > 24 || !REFERENTIAL_RE.test(q)) return q;
  const recentText = sessionTurns
    .slice(-3, -1)
    .map((t) => t.text)
    .join(' ');
  if (!recentText) return q;
  const terms = [];
  const seen = new Set();
  for (const m of recentText.matchAll(/[\u4e00-\u9fff]{2,6}|[A-Za-z0-9_]{3,}/g)) {
    const w = m[0];
    if (MEMORY_STOPWORDS.has(w.toLowerCase()) || seen.has(w)) continue;
    seen.add(w);
    terms.push(w);
    if (terms.length >= 5) break;
  }
  return terms.length > 0 ? `${q} ${terms.join(' ')}` : q;
}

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

// Session-local LRU. A changed index or import invalidates every cached page.
export async function searchSessionMemory(session, inst, query, options) {
  const index = inst.index;
  const version = [index.revision, index._importGeneration, !!index._importSyncPending].join(':');
  if (session.searchIndex !== index || session.searchVersion !== version) {
    if (session.searchIndex && session.searchIndex !== index) session.toolPaths = new Set();
    session.searchIndex = index;
    session.searchVersion = version;
    session.pages = new Map();
    session.toolPaths ??= new Set();
  }
  const pages = session.pages;
  const key = JSON.stringify([query.trim(), options]);
  if (pages.has(key)) {
    const value = pages.get(key);
    pages.delete(key);
    pages.set(key, value);
    return { ...value, debug: { ...value.debug, elapsedMs: 0, cached: true } };
  }
  const result = await index.search(query, options);
  if (!index._importSyncPending) {
    pages.set(key, result);
    while (pages.size > 48) pages.delete(pages.keys().next().value);
    let tokens = 0;
    for (const [k, page] of [...pages].reverse()) {
      tokens += page.results.reduce((n,r) => n + (r.tokens || r.snippet.length), 0);
      if (tokens > 196608) pages.delete(k);
    }
  }
  return result;
}

export class MemoryBodyManager {
  constructor(options = {}) {
    this.stateDir = expandHome(options.stateDir || process.env.PALIMPSEST_STATE_DIR || '~/.palimpsest');
    fs.mkdirSync(this.stateDir, { recursive: true });

    this.registryPath = path.join(this.stateDir, 'bodies.json');
    this.sessionsPath = path.join(this.stateDir, 'sessions.json');

    this.config = this._loadOrMigrateRegistry(options);
    this.sessionBindings = new Map(Object.entries(readJsonSafe(this.sessionsPath, {})));

    // 懒加载的记忆体运行时实例: bodyId -> { meta, repo, index, facts, dream, turnCount, transcripts, sessionTranscripts, microScribeCountSinceDream }
    this.instances = new Map();
    // 每个会话最近一次三路混合预取详情: sessionId -> { bodyId, bodyName, query, text, elapsedMs, results, facts, at }
    this.lastRecallBySession = new Map();
    // 每个记忆 AI 最近一次活跃调用事件（供 3D 记忆星辰空间呈现克制调用光粒动效）
    this.lastActivityByBody = new Map();
    // 会话级冻结 System Prefix（整场对话字节级不变，最大化 KV Cache 命中率）
    this.frozenPrefixBySession = new Map();
    // 会话级待投递 <memory_delta> 队列
    this.pendingDeltasBySession = new Map();
    // 会话级 4 轮冷却去重表: sessionId -> { turnIndex, chunks: Map<hash, turn>, facts: Map<id, turn>, openLoopsInjected }
    this.recallCooldownBySession = new Map();
    // 潜意识微沉淀并发互斥锁 & 最近记录
    this.microScribeInFlight = new Set();
    this.autoPersonaAuditInFlight = new Set();
    this.lastScribeByBody = new Map();
    this.scribeDebounceMs = Number(options.scribeDebounceMs ?? 15000);
    // 若显式传入 autoDreamScribeThreshold（如单测）则优先使用；否则与用户配置的 autoDreamStepInterval 联动
    this.autoDreamScribeThreshold =
      options.autoDreamScribeThreshold !== undefined ? Number(options.autoDreamScribeThreshold) : null;
    // 宿主服务提供者与日志（由 PalimpsestRuntime 绑定，供后台微沉淀与深层梦境调用真实 LLM）
    this.hostServicesProvider = typeof options.hostServicesProvider === 'function' ? options.hostServicesProvider : null;
    this.logger = options.logger || null;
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
      let migrated = false;
      const seenUids = new Set();
      const bodies = existing.bodies.map((b) => {
        const rawUid = typeof b?.agentUid === 'string' ? b.agentUid.trim() : '';
        if (rawUid && !seenUids.has(rawUid)) {
          seenUids.add(rawUid);
          return b;
        }
        migrated = true;
        const nextUid = crypto.randomUUID();
        seenUids.add(nextUid);
        return { ...b, agentUid: nextUid };
      });
      const reg = {
        defaultMode: existing.defaultMode || 'body',
        defaultBodyId: bodies.some((b) => b.id === existing.defaultBodyId)
          ? existing.defaultBodyId
          : bodies[0]?.id || null,
        defaultMergePolicy: existing.defaultMergePolicy || 'auto',
        autoPrefetch: existing.autoPrefetch !== false,
        prefetchTopK: Number(existing.prefetchTopK ?? 48),
        prefetchTokenBudget: Number(existing.prefetchTokenBudget ?? 24000),
        autoDreamStepInterval: Number(existing.autoDreamStepInterval ?? 12),
        personaAuditThreshold: Number(existing.personaAuditThreshold ?? 3),
        bodies,
      };
      if (migrated) writeJsonAtomic(this.registryPath, reg);
      return reg;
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
      autoPrefetch: options.autoPrefetch !== undefined ? Boolean(options.autoPrefetch) : legacy.autoPrefetch !== false,
      prefetchTopK: Number(options.prefetchTopK ?? legacy.prefetchTopK ?? 48),
      prefetchTokenBudget: Number(options.prefetchTokenBudget ?? legacy.prefetchTokenBudget ?? 24000),
      autoDreamStepInterval: Number(options.dreamAutoStepInterval ?? legacy.dreamAutoStepInterval ?? 12),
      personaAuditThreshold: Number(options.personaAuditThreshold ?? legacy.personaAuditThreshold ?? 3),
      bodies: [
        {
          id: 'default',
          agentUid: crypto.randomUUID(),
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

  getBodyStateDir(bodyId) {
    return bodyId === 'default' && fs.existsSync(path.join(this.stateDir, 'memory-index.sqlite'))
      ? this.stateDir
      : path.join(this.stateDir, 'bodies-state', bodyId);
  }

  closeBodyInstance(bodyId) {
    const inst = this.instances.get(bodyId);
    if (!inst) return;
    if (inst.sessionTranscripts) {
      for (const st of inst.sessionTranscripts.values()) {
        if (st.debounceTimer) {
          clearTimeout(st.debounceTimer);
          st.debounceTimer = null;
        }
      }
    }
    inst.history?.close();
    inst.index?.close();
    this.instances.delete(bodyId);
  }

  async reloadBodyInstance(bodyId) {
    this.closeBodyInstance(bodyId);
    this.lastActivityByBody.delete(bodyId);
    this.lastScribeByBody.delete(bodyId);
    for (const [sid, prefix] of this.frozenPrefixBySession.entries()) {
      if (prefix.bodyId === bodyId) this.frozenPrefixBySession.delete(sid);
    }
    for (const [sid, rec] of this.lastRecallBySession.entries()) {
      if (rec.bodyId === bodyId) {
        this.lastRecallBySession.delete(sid);
        this.recallCooldownBySession.delete(sid);
      }
    }
    return this.getBodyInstance(bodyId);
  }

  reloadSessionsFromDisk() {
    this.sessionBindings = new Map(Object.entries(readJsonSafe(this.sessionsPath, {})));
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
    for (const body of this.config.bodies) {
      try {
        await this.getBodyInstance(body.id);
      } catch {
        // 单个记忆体初始化异常不阻塞其他记忆体启动
      }
    }
    return this.getOverview();
  }

  close() {
    for (const inst of this.instances.values()) {
      if (inst.sessionTranscripts) {
        for (const st of inst.sessionTranscripts.values()) {
          if (st.debounceTimer) clearTimeout(st.debounceTimer);
        }
      }
      inst.history?.close();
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

    const bodyStateDir = this.getBodyStateDir(meta.id);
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

    await repo.withWriteLock(() => recoverImportPublications({ repo, index, facts, stateDir: bodyStateDir }));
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
      history: new TurnHistory(bodyStateDir),
      repo,
      index,
      facts,
      dream,
      turnCount: 0,
      transcripts: [],
      sessionTranscripts: new Map(),
      microScribeCountSinceDream: 0,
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
    const items = readJsonSafe(this._feedbackFile(inst), []).map(item => {
      if (item.turnId) item.evidenceSnapshot = inst.history.read({id:item.turnId});
      if (!recent(item.evidenceSnapshot)) delete item.evidenceSnapshot;
      return item;
    });
    return includeResolved ? items : items.filter((f) => f.status !== 'resolved');
  }

  /**
   * 抓拍对话中触发不适反馈时的“案发现场证据”（近期真实双边对话 + 当轮动态召回文件 + 冻结前缀哈希）
   */
  captureFeedbackSnapshot(inst, sessionId = '', completing = false) {
    const sid = String(sessionId || '').trim();
    if (!inst || !sid) return null;
    const sessLog = inst.sessionTranscripts?.get(sid);
    if (!completing) {
      if (recent(sessLog?.completedRecall)) return sessLog.completedRecall;
      return inst.history.read({sessionId:sid});
    }
    const turns = (sessLog?.turns || []).slice(-4).filter(t => recent({capturedAt:t.at})).map(t => ({ role: t.role, text: t.text, at: t.at }));
    const session = this.recallCooldownBySession.get(sid);
    const recalled = session?.evidenceBody === inst.meta.id ? [...session.evidence] : [];
    const recalledPaths = [...new Set(recalled.map(r => r.path))];
    const frozen = this.frozenPrefixBySession.get(sid);
    return {
      sessionId: sid,
      capturedAt: new Date().toISOString(),
      prefixHash: frozen?.bodyId === inst.meta.id ? frozen.hash : '',
      core: frozen?.bodyId === inst.meta.id ? frozen.identityCore : [],
      recalledPaths, recalled,
      turns,
    };
  }

  async addFeedback(bodyId, { issue, context = '', source = 'chat', sessionId = '', evidenceSnapshot = null } = {}) {
    const cleanIssue = String(issue || '').trim();
    if (!cleanIssue) throw new Error('反馈内容不能为空');
    const inst = await this.getBodyInstance(bodyId);
    const file = this._feedbackFile(inst);
    const items = readJsonSafe(file, []);
    const snapshot = evidenceSnapshot || (sessionId ? this.captureFeedbackSnapshot(inst, sessionId) : null);
    const item = {
      id: `fb-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      issue: cleanIssue.slice(0, 500),
      context: String(context || '').trim().slice(0, 800),
      source,
      status: 'pending',
      ...(snapshot ? { evidenceSnapshot: snapshot } : {}),
      createdAt: new Date().toISOString(),
    };
    items.unshift(item);
    writeJsonAtomic(file, items.slice(0, 100).map(f => {
      if (!f.evidenceSnapshot?.id) return f;
      const {evidenceSnapshot, ...rest} = f;
      return {...rest,turnId:evidenceSnapshot.id};
    }));

    // 每个记忆体同时只运行一个后台修复任务。
    const threshold = Number(this.config.personaAuditThreshold ?? 3);
    const pendingItems = (await this.listFeedback(inst.meta.id)).filter(f =>
      hasEvidence(f.evidenceSnapshot) && f.evidenceSnapshot.sessionId === snapshot?.sessionId);
    if (hasEvidence(snapshot) && threshold > 0 && pendingItems.length >= threshold && !this.autoPersonaAuditInFlight.has(inst.meta.id)) {
      const hostServices = this.hostServicesProvider ? this.hostServicesProvider() : null;
      const existingReports = listAuditReports(this._auditReportsFile(inst));
      const hasPendingProposal = existingReports.some(r => r.status === 'pending_review' && pendingItems.every(f => r.feedbackIds?.includes(f.id)));
      if (hostServices?.llm && !hasPendingProposal) {
        this.autoPersonaAuditInFlight.add(inst.meta.id);
        Promise.resolve()
          .then(() =>
            runRootCausePersonaAudit({
              hostServices,
              bodyInstance: inst,
              feedbackItems: pendingItems,
              reportsFile: this._auditReportsFile(inst),
              applyMode: 'repair',
              trigger: 'auto_threshold',
            })
          )
          .then(async report => {
            if (!report.writtenFiles.length) return;
            this.refreshAfterRepair(inst.meta.id, { summary: '已修复人设记忆', paths: report.writtenFiles });
            if (report.resolvedFeedbackCount) await this.resolveFeedback(inst.meta.id, report.feedbackIds);
          })
          .catch((err) => {
            this.logger?.warn?.('[palimpsest] 攒满反馈自动根因诊疗失败:', err?.message || err);
          })
          .finally(() => {
            this.autoPersonaAuditInFlight.delete(inst.meta.id);
          });
      }
    }

    return item;
  }

  async reopenFeedback(bodyId, ids) {
    const inst = await this.getBodyInstance(bodyId);
    const file = this._feedbackFile(inst);
    writeJsonAtomic(file, readJsonSafe(file, []).map(f => ids.includes(f.id)
      ? { ...f, status: 'pending', resolvedAt: null } : f));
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

  async createBody({ name, tagline = '', personaPrompt = '', color = '', agentUid = '', preferredId = '', createdAt = '' } = {}) {
    const cleanName = String(name || '').trim();
    if (!cleanName) throw new Error('记忆体名称不能为空');

    const baseId = slugifyId(preferredId || cleanName);
    let id = baseId;
    while (this.config.bodies.some((b) => b.id === id)) {
      id = `${baseId}-${crypto.randomBytes(2).toString('hex')}`;
    }

    const memoryDir = path.join(this.stateDir, 'bodies', id, 'memory');
    const chosenColor = color || BODY_COLORS[this.config.bodies.length % BODY_COLORS.length];
    const meta = {
      id,
      agentUid: String(agentUid || '').trim() || crypto.randomUUID(),
      name: cleanName,
      tagline: String(tagline || '').trim(),
      color: chosenColor,
      memoryDir,
      mounted: false,
      createdAt: String(createdAt || '').trim() || new Date().toISOString(),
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
      agentUid: crypto.randomUUID(),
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
      if (inst.sessionTranscripts) {
        for (const st of inst.sessionTranscripts.values()) {
          if (st.debounceTimer) {
            clearTimeout(st.debounceTimer);
            st.debounceTimer = null;
          }
        }
      }
      inst.history?.close();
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
    if (Number(patch.prefetchTokenBudget) > 0 && Number.isFinite(Number(patch.prefetchTokenBudget))) this.config.prefetchTokenBudget = Number(patch.prefetchTokenBudget);
    if (Number.isFinite(Number(patch.prefetchTopK))) this.config.prefetchTopK = Number(patch.prefetchTopK);
    if (Number.isFinite(Number(patch.autoDreamStepInterval))) {
      this.config.autoDreamStepInterval = Math.max(3, Number(patch.autoDreamStepInterval));
    }
    if (Number.isFinite(Number(patch.personaAuditThreshold))) {
      this.config.personaAuditThreshold = Math.max(0, Math.floor(Number(patch.personaAuditThreshold)));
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
      this.frozenPrefixBySession.delete(sid);
      this.pendingDeltasBySession.delete(sid);
      this.recallCooldownBySession.delete(sid);
    }
    return this.getSessionState(sid);
  }

  _getOrCreateSessionTranscript(inst, sessionId) {
    const sid = String(sessionId || '__default__');
    if (!inst.sessionTranscripts.has(sid)) {
      inst.sessionTranscripts.set(sid, {
        nextSeq: 0,
        turns: [],
        lastScribedSeq: 0,
        debounceTimer: null,
      });
    }
    return inst.sessionTranscripts.get(sid);
  }

  _getOrCreateCooldown(sessionId) {
    const sid = String(sessionId || '__default__');
    if (!this.recallCooldownBySession.has(sid)) {
      this.recallCooldownBySession.set(sid, {
        turnIndex: 0,
        chunks: new Map(),
        facts: new Map(),
        openLoopsInjected: false,
      });
    }
    return this.recallCooldownBySession.get(sid);
  }

  /**
   * 向绑定指定记忆体的活跃会话广播增量变更 <memory_delta>（不破坏已冻结的 System Prefix）
   */
  refreshAfterRepair(bodyId, delta) {
    this.broadcastDelta(bodyId, delta);
    for (const [sid, prefix] of this.frozenPrefixBySession) {
      if (prefix.bodyId === bodyId) this.frozenPrefixBySession.delete(sid);
    }
    for (const [sid, rec] of this.lastRecallBySession) {
      if (rec.bodyId === bodyId) {
        this.lastRecallBySession.delete(sid);
        this.recallCooldownBySession.delete(sid);
      }
    }
  }

  broadcastDelta(bodyId, { summary = '', paths = [], commitHash = null } = {}) {
    const cleanSummary = String(summary || '').trim();
    if (!bodyId || !cleanSummary) return;
    const entry = { at: Date.now(), summary: cleanSummary, paths: [...(paths || [])], commitHash };
    for (const [sid, frozen] of this.frozenPrefixBySession.entries()) {
      if (frozen.bodyId !== bodyId) continue;
      if (!this.pendingDeltasBySession.has(sid)) this.pendingDeltasBySession.set(sid, []);
      const list = this.pendingDeltasBySession.get(sid);
      list.push(entry);
      if (list.length > 6) list.shift();
    }
  }

  _consumePendingDeltas(sessionId) {
    const sid = String(sessionId || '__default__');
    const list = this.pendingDeltasBySession.get(sid);
    if (!list || list.length === 0) return '';
    this.pendingDeltasBySession.delete(sid);
    return `<memory_delta>\n本会话进行期间记忆库刚刚更新（系统前缀已冻结以保持缓存命中，请直接以以下最新记忆为准）：\n${list.map((d) => `- ${d.summary}`).join('\n')}\n</memory_delta>`;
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

  buildSystemFrameworkInstructions(agentName = '记忆助手') {
    return [
      identityInstructions(agentName),
      '请保持自然、真诚与记忆连续性，优先依据下方核心记忆、目录索引与每轮自动关联的相关记忆作答。',
      '涉及人物、偏好、过往经历、承诺或时间线时，先复用当前对话中已读的原文和搜索结果。自动预取只是线索。证据缺失、矛盾或不完整时，在回复前主动调用 palimpsest_memory_search，按人物别名、事件和时间分别查，使用 offset 翻页，用 palimpsest_memory_read 阅读命中附近的上下文和关联文档。直到足以回答或没有新证据。不要重复查询已有且未变化的证据。上下文压缩或记忆更新后可重新取回。查不到就说明缺口。',
      '【写记忆松绑】：日常对话中流露的生活细节、人际关系、情绪时刻与未完挂念会由后台潜意识引擎自动沉淀，你无需在正常聊天中频繁调用写文件工具，请专注自然对话本身；用户明确要求时再主动写入。',
      '【情感分寸感（Silent Grounding）】：记忆是你自然了解用户的底色，而不是炫耀或审讯档案——请将记住的细节自然融入关心与接话，不要生硬地报日期、文件路径或背诵档案，更不要在无关的轻松场合突兀揭开用户未主动提及的脆弱往事。',
      '【风格反馈原则】：如果用户在对话中表达“这样说话我不舒服 / 太说教 / 语气太硬”等风格或情感反馈，请先自然顺应调整当下回复，并调用 `palimpsest_record_feedback` 记录这条反馈与语境——切勿直接往 `persona.md` 里追加“不要做 XX”的禁令补丁（后续将由客观整理 AI 从根因上为人设松绑）。',
    ].join('\n');
  }

  /**
   * 为指定会话渲染冻结核心记忆前缀（无记忆模式返回空字符串，0 Token 注入）
   * 同一会话内字节级冻结，确保 KV Prefix Cache 命中率最大化；中途写入通过 <memory_delta> 增量同步。
   */
  renderFrozenSystemSectionForSession(sessionId) {
    const sid = String(sessionId || '__default__');
    const inst = this.getLoadedBodyForSessionSync(sid);
    if (!inst) return '';

    const cached = this.frozenPrefixBySession.get(sid);
    if (cached && cached.bodyId === inst.meta.id) {
      return cached.prefix;
    }

    const { stablePrefix, prefixHash, identityCore } = inst.repo.compileFrozenSystemPrefix({
      systemInstructions: this.buildSystemFrameworkInstructions(inst.meta.name),
      agentName: inst.meta.name,
    });
    this.frozenPrefixBySession.set(sid, {
      bodyId: inst.meta.id,
      prefix: stablePrefix,
      hash: prefixHash, identityCore,
      frozenAt: Date.now(),
    });
    return stablePrefix;
  }

  /**
   * 会话收到用户消息时：
   * 1) 首条消息立即锁定该会话的记忆身份（不可再中途切换）
   * 2) 记录双边轨迹 user 侧，通过「极简 4 道防线 + 强关联成对展开 + <memory_delta> + <open_loops>」精准召回
   */
  async onUserMessage(sessionId, userText, { msgId = '' } = {}) {
    const q = String(userText || '').trim();
    if (!q) return '';

    // 无论是无记忆还是记忆 AI，发出第一条消息后即锁定当前会话身份
    this.lockSession(sessionId);

    const st = this.getSessionState(sessionId);
    if (st.mode !== 'body' || !st.bodyId) return '';

    const inst = await this.getBodyInstance(st.bodyId);
    const ts = new Date().toISOString();
    inst.transcripts.push({ role: 'user', content: q.slice(0, 800), timestamp: ts });
    if (inst.transcripts.length > 60) inst.transcripts.shift();
    inst.turnCount += 1;

    const sessLog = this._getOrCreateSessionTranscript(inst, st.sessionId);
    if (sessLog.debounceTimer) {
      clearTimeout(sessLog.debounceTimer);
      sessLog.debounceTimer = null;
    }
    sessLog.nextSeq += 1;
    sessLog.turns.push({ seq: sessLog.nextSeq, role: 'user', text: q.slice(0, 1200), msgId, at: ts });
    if (sessLog.turns.length > 80) sessLog.turns.shift();

    const cooldown = this._getOrCreateCooldown(st.sessionId);
    const fresh = recent({capturedAt:cooldown.evidenceAt});
    const previousEvidence = fresh && cooldown.evidenceBody === inst.meta.id ? cooldown.evidence : [];
    if (!fresh) cooldown.toolPaths = new Set();
    cooldown.evidenceAt = ts;
    cooldown.evidenceBody = inst.meta.id;
    cooldown.evidence = [];
    cooldown.turnIndex += 1;
    const previousReads = [...(cooldown.toolPaths || [])];
    cooldown.toolPaths = new Set();

    const parts = [];
    const deltaBlock = this._consumePendingDeltas(st.sessionId);
    if (deltaBlock) parts.push(deltaBlock);

    // 新会话第 1 轮：轻量附带最多 3 条活跃的蔡格尼克未完挂念（Open Loops）
    if (!cooldown.openLoopsInjected) {
      cooldown.openLoopsInjected = true;
      const openLoops = inst.facts.listOpenLoops({ status: 'open', limit: 3 });
      if (openLoops.length > 0) {
        parts.push(
          `<open_loops>\n以下是用户近期提及、尚未完全闭环的挂念事项（若当下话题契合可自然关心一句，切勿生硬突兀）：\n` +
            openLoops
              .map(
                (l) =>
                  `- ${l.topic}${l.tone ? `（${l.tone}）` : ''}：${l.context}${l.check_after ? ` [参考时间: ${l.check_after}]` : ''}`
              )
              .join('\n') +
            `\n</open_loops>`
        );
      }
    }

    // 防线 0：尊重用户全局关闭自动预取（autoPrefetch === false 时仅交付增量变更与首轮未完挂念）
    if (this.config.autoPrefetch === false) {
      return parts.join('\n\n');
    }

    // 防线 1：纯寒暄/极短确认直接跳过检索，绝不硬凑噪声
    const effectiveQuery = expandReferentialQuery(q, sessLog.turns);
    const explicitRecall = /记得|记忆|以前|之前|上次|曾经|回忆|提过|说过|后来|还记|remember|last time/i.test(q) || effectiveQuery !== q;
    if (!explicitRecall && !(previousReads.length && /^继续[？?。！!]*$/.test(q)) && isTrivialChatter(q)) {
      const combinedOnly = parts.join('\n\n');
      return combinedOnly;
    }

    // Short continuations can use the preceding tool output already in the conversation.
    if (previousReads.length && /^(然后呢|后来呢|继续讲|展开说说|再详细点|继续)[？?。！!]*$/.test(q)
      && cooldown.readRevision === inst.index.revision && cooldown.readGeneration === inst.index._importGeneration
      && !deltaBlock && !inst.index._importSyncPending) {
      parts.push('请先沿用上轮已读原文：' + previousReads.slice(0, 12).join('、') + '。上下文缺失或需要新的证据时再搜索或续读。');
      cooldown.toolPaths = new Set(previousReads);
      cooldown.evidence = previousEvidence.filter(r => previousReads.slice(0, 12).includes(r.path));
      return parts.join('\n\n');
    }
    const topK = Math.max(1, this.config.prefetchTopK || 48);
    const budget = Math.max(1, this.config.prefetchTokenBudget || 24000);
    const retrieve = async () => {
      const options = { topK, tokenBudget: budget, excludePaths: inst.index.getCorePaths(), strictMode: true, expandLinkedPairs: true };
      const primary = await searchSessionMemory(cooldown, inst, effectiveQuery, options);
      const facts = inst.facts.queryRelevantFacts(effectiveQuery, explicitRecall ? 10 : 5, { minScore: 2 });
      if (!explicitRecall && primary.results.length >= 3) return [primary, facts];
      const terms = effectiveQuery.replace(/还记得吗|还记得|你记得|记得|之前|以前|上次|说过|提过|关于|请问|remember|last time/gi, ' ')
        .split(/[，。！？、,!?；;\s]+/).filter(t => t.length >= 2 && t !== effectiveQuery);
      const queries = [...new Set(terms)].sort((a,b) => b.length - a.length).slice(0, 3);
      const batches = [primary];
      for (const query of queries) batches.push(await searchSessionMemory(cooldown, inst, query, options));
      const results = [];
      const seen = new Set();
      let remaining = budget;
      for (let i = 0; i < Math.max(...batches.map(b => b.results.length)); i++) {
        for (const batch of batches) {
          const r = batch.results[i];
          if (!r || results.length >= topK) continue;
          const key = r.contentHash || r.path + ':' + r.lineStart;
          const cost = r.tokens || r.snippet.length;
          if (seen.has(key) || cost > remaining) continue;
          remaining -= cost;
          seen.add(key);
          results.push(r);
        }
      }
      return [{ ...primary, results }, facts];
    };
    const generation = inst.index._importGeneration;
    let [searchRes, rawFacts] = await retrieve();
    if (generation !== inst.index._importGeneration) [searchRes, rawFacts] = await retrieve();

    // 防线 4：会话级 4 轮冷却去重（最近 4 轮内已完整注入且未修改的内容不重复刷屏）
    const COOLDOWN_TURNS = 4;
    const freshResults = [];
    for (const r of searchRes.results) {
      const hashKey = r.contentHash || `${r.path}:${r.lineStart}:${r.lineEnd}`;
      const lastTurn = cooldown.chunks.get(hashKey);
      if (lastTurn !== undefined && cooldown.turnIndex - lastTurn < COOLDOWN_TURNS) continue;
      cooldown.chunks.set(hashKey, cooldown.turnIndex);
      freshResults.push(r);
    }

    const freshFacts = [];
    for (const f of rawFacts) {
      const lastTurn = cooldown.facts.get(f.id);
      if (lastTurn !== undefined && cooldown.turnIndex - lastTurn < COOLDOWN_TURNS) continue;
      cooldown.facts.set(f.id, cooldown.turnIndex);
      freshFacts.push(f);
    }

    if (freshFacts.length > 0) {
      parts.push(
        `[${inst.meta.name}] 相关关键事实：\n` +
          freshFacts
            .map(
              (f) =>
                `- [${f.subject} · ${f.predicate}] ${f.object} (自 ${f.valid_from || f.recorded_at.slice(0, 10)}，出处 ${f.source_path})`
            )
            .join('\n')
      );
    }
    if (freshResults.length > 0) {
      parts.push(
        `[${inst.meta.name}] 相关历史记忆：\n` +
          freshResults
            .map((r, i) => {
              const roleTag =
                r.linkedVia === 'summary->fact'
                  ? ' · 关联事实原貌'
                  : r.linkedVia === 'fact->summary'
                    ? ' · 关联关系总结'
                    : '';
              const descPart = r.docDescription ? ` (${r.docDescription})` : '';
              const tonePart = r.tone ? ` [情绪:${r.tone}]` : '';
              return `[${i + 1}] ${r.path}${descPart}${r.heading ? ` > ${r.heading}` : ''} (L${r.lineStart}-L${r.lineEnd}${roleTag})${tonePart}\n${r.snippet}`;
            })
            .join('\n\n')
      );
    }

    if (explicitRecall) {
      parts.push(searchRes.results.length || rawFacts.length
        ? '请复用本轮或上文已读的相关片段。回答历史问题前核对时间和出处，证据不足时继续搜索并读取原文，仍不确定请明确说明。'
        : '本轮预取没有找到相关证据。回答历史问题前请用记忆搜索工具换关键词核查，仍无证据时说明不确定，不要编造。');
    }
    const combined = parts.join('\n\n');
    this.lastRecallBySession.set(st.sessionId, {
      bodyId: inst.meta.id,
      bodyName: inst.meta.name,
      query: q,
      text: combined,
      elapsedMs: searchRes.debug.elapsedMs,
      results: freshResults,
      facts: freshFacts,
      at: Date.now(),
    });
    cooldown.evidence.push(...freshResults.filter(r => !r.sensitive).map(({path, snippet}) => ({path, snippet})),
      ...freshFacts.filter(f => f.source_path && !f.sensitive).map(f => ({path: f.source_path.split('#')[0], snippet: String(f.object)})));
    const recalledPaths = [
      ...freshResults.map((r) => r.path),
      ...freshFacts.map((f) => f.source_path?.split('#')[0]),
    ].filter(Boolean);
    if (recalledPaths.length > 0) {
      this.recordActivity(inst.meta.id, { paths: recalledPaths, kind: 'recall', query: q });
    }
    return combined;
  }

  /**
   * 采集助手纯文本回复并调度潜意识微沉淀（15s 空闲去抖 / 满 2 轮立即异步触发）
   */
  async onAssistantMessage(sessionId, assistantText, { msgId = '' } = {}) {
    const clean = String(assistantText || '').trim();
    if (!clean) return;

    const st = this.getSessionState(sessionId);
    if (st.mode !== 'body' || !st.bodyId) return;

    const inst = await this.getBodyInstance(st.bodyId);
    if (msgId && inst.sessionTranscripts.get(st.sessionId)?.turns.some(t =>
      t.role === 'assistant' && t.msgId === msgId)) return;
    const ts = new Date().toISOString();
    inst.transcripts.push({ role: 'assistant', content: clean.slice(0, 800), timestamp: ts });
    if (inst.transcripts.length > 60) inst.transcripts.shift();

    const sessLog = this._getOrCreateSessionTranscript(inst, st.sessionId);
    sessLog.nextSeq += 1;
    sessLog.turns.push({ seq: sessLog.nextSeq, role: 'assistant', text: clean.slice(0, 1200), msgId, at: ts });
    if (sessLog.turns.length > 80) sessLog.turns.shift();

    sessLog.completedRecall = this.captureFeedbackSnapshot(inst, st.sessionId, true);
    try {
      sessLog.completedRecall.id = inst.history.save(sessLog.completedRecall);
    } catch (err) {
      this.logger?.warn?.('无法保存本轮诊断快照', err?.code);
    }
    const pendingCount = sessLog.turns.filter((t) => t.seq > sessLog.lastScribedSeq).length;
    if (sessLog.debounceTimer) clearTimeout(sessLog.debounceTimer);
    // 连续快聊满 2 轮（4 条增量）时让步 1.5s 再异步微沉淀，避免与紧随其后的首帧渲染撞车；否则走 15s 空闲去抖
    const delay = pendingCount >= 4 ? Math.min(1500, Math.max(50, this.scribeDebounceMs)) : Math.max(50, this.scribeDebounceMs);
    sessLog.debounceTimer = setTimeout(() => {
      sessLog.debounceTimer = null;
      this.triggerMicroScribe(st.sessionId).catch((err) => {
        this.logger?.warn?.('[palimpsest] 潜意识微沉淀失败:', err?.message || err);
      });
    }, delay);
    sessLog.debounceTimer.unref?.();
  }

  /**
   * 执行一次潜意识微沉淀（单会话增量水印 + 互斥防重入 + 满阈值自动触发深层梦境巩固）
   */
  async triggerMicroScribe(sessionId, { modelOverride = null } = {}) {
    const st = this.getSessionState(sessionId);
    if (st.mode !== 'body' || !st.bodyId) return { skipped: true, reason: 'stateless' };

    const inst = await this.getBodyInstance(st.bodyId);
    if (this.microScribeInFlight.has(inst.meta.id)) {
      return { skipped: true, reason: 'in_flight' };
    }

    const sessLog = this._getOrCreateSessionTranscript(inst, st.sessionId);
    const deltaTurns = sessLog.turns.filter((t) => t.seq > sessLog.lastScribedSeq);
    if (deltaTurns.length === 0) return { skipped: true, reason: 'no_delta' };

    const hostServices = this.hostServicesProvider ? this.hostServicesProvider() : null;
    if (!hostServices?.llm) {
      return { skipped: true, reason: 'no_llm' };
    }

    const targetWatermark = deltaTurns[deltaTurns.length - 1].seq;
    this.microScribeInFlight.add(inst.meta.id);
    try {
      const res = await runMicroScribe({
        hostServices,
        bodyInstance: inst,
        turns: deltaTurns,
        modelOverride,
        addFeedback: (fb) => this.addFeedback(inst.meta.id, { ...fb, sessionId: st.sessionId }),
        onDelta: (delta) => this.broadcastDelta(inst.meta.id, delta),
      });

      // 只要非 no_llm 异常就推进水印，避免同一批寒暄反复重跑
      if (res.reason !== 'no_llm') {
        sessLog.lastScribedSeq = Math.max(sessLog.lastScribedSeq, targetWatermark);
      }

      if (!res.skipped) {
        this.lastScribeByBody.set(inst.meta.id, { ...res, at: Date.now() });
        if (res.writtenPaths?.length > 0) {
          this.recordActivity(inst.meta.id, { paths: res.writtenPaths, kind: 'write', query: '潜意识微沉淀' });
        }
        inst.microScribeCountSinceDream += 1;
        const effectiveDreamThreshold =
          this.autoDreamScribeThreshold !== null
            ? this.autoDreamScribeThreshold
            : Number(this.config.autoDreamStepInterval ?? 12);
        if (
          effectiveDreamThreshold > 0 &&
          inst.microScribeCountSinceDream >= effectiveDreamThreshold &&
          !inst.dream.isRunning()
        ) {
          inst.microScribeCountSinceDream = 0;
          const callDreamModel = await createHostDreamModelCaller(hostServices, { modelOverride });
          inst.repo
            .withWriteLock(() =>
              inst.dream.runDream({
                trigger: 'auto_scribe_threshold',
                mergePolicy: this.config.defaultMergePolicy || 'auto',
                recentTranscripts: inst.transcripts,
                callDreamModel,
              })
            )
            .catch((err) => {
              this.logger?.warn?.('[palimpsest] 自动深层梦境巩固失败:', err?.message || err);
            });
        }
      }
      return res;
    } finally {
      this.microScribeInFlight.delete(inst.meta.id);
    }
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
        agentUid: '',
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
      agentUid: inst.meta.agentUid || '',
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
      pendingFeedbackCount: readJsonSafe(this._feedbackFile(inst), []).filter((f) => f.status !== 'resolved').length,
      pendingAuditProposalCount: listAuditReports(this._auditReportsFile(inst)).filter((r) => r.status === 'pending_review').length,
      openLoopsCount: inst.facts.listOpenLoops({ status: 'open', limit: 10 }).length,
      lastScribe: this.lastScribeByBody.get(inst.meta.id) || null,
      indexStats: inst.index.getStats(),
      factsStats: inst.facts.getStats(),
      git: inst.repo.getStatus(),
      settings: {
        defaultMode: this.config.defaultMode,
        defaultBodyId: this.config.defaultBodyId,
        defaultMergePolicy: this.config.defaultMergePolicy,
        autoPrefetch: this.config.autoPrefetch,
        prefetchTopK: this.config.prefetchTopK,
        prefetchTokenBudget: this.config.prefetchTokenBudget,
        autoDreamStepInterval: this.config.autoDreamStepInterval,
        personaAuditThreshold: this.config.personaAuditThreshold,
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
      prefetchTokenBudget: this.config.prefetchTokenBudget,
      autoDreamStepInterval: this.config.autoDreamStepInterval,
      personaAuditThreshold: this.config.personaAuditThreshold,
      bodies: this.listBodies(),
    };
  }
}
