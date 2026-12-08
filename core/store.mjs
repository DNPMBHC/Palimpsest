import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PROJECT_ROOT = path.resolve(__dirname, '..');

function readJsonSafe(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(filePath, data, { mode } = {}) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
  if (mode) {
    try {
      fs.chmodSync(tmp, mode);
    } catch {
      // ignore on platforms without chmod
    }
  }
  fs.renameSync(tmp, filePath);
}

export function defaultConfig() {
  const examplePath = path.join(PROJECT_ROOT, 'config', 'app.example.json');
  const base = readJsonSafe(examplePath, null);
  if (base) return structuredClone(base);
  return {
    version: 2,
    dataDir: './data',
    language: 'zh-CN',
    theme: 'system',
    onboarded: false,
    workspaceDir: '',
    agent: {
      id: 'agent-palimpsest-default',
      name: 'Palimpsest',
      systemInstructions: '',
    },
    api: {
      protocol: 'openai',
      baseUrl: '',
      apiKey: '',
      model: '',
    },
    advanced: {
      dreamOverride: {
        enabled: false,
        protocol: 'openai',
        baseUrl: '',
        apiKey: '',
        model: '',
      },
      embedding: {
        enabled: false,
        protocol: 'openai',
        baseUrl: '',
        apiKey: '',
        model: '',
      },
    },
    memory: {
      autoPrefetch: true,
      prefetchTopK: 5,
      prefetchTokenBudget: 1500,
      dreamMode: 'review',
      dreamAutoStepInterval: 12,
      compactionThreshold: 0.8,
      contextWindowTokens: 128000,
    },
    approval: {
      policy: 'ask',
    },
  };
}

function maskEndpoint(ep = {}) {
  return {
    ...ep,
    hasApiKey: Boolean(ep.apiKey && String(ep.apiKey).trim()),
    apiKeyMasked: ep.apiKey ? maskSecret(ep.apiKey) : '',
    apiKey: '',
  };
}

function mergeEndpoint(prev = {}, patch = {}) {
  if (!patch || typeof patch !== 'object') return prev;
  const { clearApiKey, hasApiKey, apiKeyMasked, ...clean } = patch;
  const apiKey = clearApiKey
    ? ''
    : typeof clean.apiKey === 'string' && clean.apiKey.trim()
      ? clean.apiKey.trim()
      : prev.apiKey || '';
  return { ...prev, ...clean, apiKey };
}

/**
 * 兼容从 v1 (providers[] + routing) 自动无痛迁移到 v2 (极简 api + advanced)
 */
function migrateV1ToV2(saved, def) {
  if (saved.api && typeof saved.api === 'object') return saved;
  const out = { ...def, ...saved, version: 2 };
  if (Array.isArray(saved.providers) && saved.routing?.chat?.providerId) {
    const p = saved.providers.find((x) => x.id === saved.routing.chat.providerId);
    if (p && p.apiKey) {
      out.api = {
        protocol: p.protocol || 'openai',
        baseUrl: p.baseUrl || '',
        apiKey: p.apiKey || '',
        model: saved.routing.chat.model || p.defaultModel || '',
      };
    }
  }
  return out;
}

/**
 * 本地持久化存储层（配置 / Vault 凭据 / 会话 JSONL / 兼容归档 / MCP 配置）
 */
export class LocalStore {
  constructor({ dataDir } = {}) {
    const envDir = process.env.PALIMPSEST_DATA_DIR;
    this.rootDataDir = path.resolve(dataDir || envDir || path.join(PROJECT_ROOT, 'data'));
    fs.mkdirSync(this.rootDataDir, { recursive: true });

    this.configPath = path.join(this.rootDataDir, 'config.json');
    this.vaultPath = path.join(this.rootDataDir, 'vault.json');
    this.mcpConfigPath = path.join(this.rootDataDir, 'mcp-servers.json');
    this.conversationsDir = path.join(this.rootDataDir, 'conversations');
    this.conversationsIndexPath = path.join(this.conversationsDir, 'index.json');
    this.schedulesPath = path.join(this.rootDataDir, 'schedules.json');
    this.skillPrefsPath = path.join(this.rootDataDir, 'skill-prefs.json');

    this.config = this._loadOrInitConfig();
  }

  _loadOrInitConfig() {
    const def = defaultConfig();
    const rawSaved = readJsonSafe(this.configPath, null);
    if (!rawSaved) {
      const cfg = { ...def, onboarded: false };
      const detected = this._detectExistingMemfs(this.rootDataDir);
      if (detected) {
        cfg.agent.id = detected.agentId;
        if (detected.agentName) cfg.agent.name = detected.agentName;
        cfg.onboarded = true;
      }
      writeJsonAtomic(this.configPath, cfg);
      return cfg;
    }
    const saved = migrateV1ToV2(rawSaved, def);
    return {
      ...def,
      ...saved,
      version: 2,
      agent: { ...def.agent, ...(saved.agent || {}) },
      api: { ...def.api, ...(saved.api || {}) },
      advanced: {
        dreamOverride: { ...def.advanced.dreamOverride, ...(saved.advanced?.dreamOverride || {}) },
        embedding: { ...def.advanced.embedding, ...(saved.advanced?.embedding || {}) },
      },
      memory: { ...def.memory, ...(saved.memory || {}) },
      approval: { ...def.approval, ...(saved.approval || {}) },
    };
  }

  _detectExistingMemfs(baseDir) {
    const memfsRoot = path.join(baseDir, 'memfs');
    if (fs.existsSync(memfsRoot)) {
      const entries = fs.readdirSync(memfsRoot, { withFileTypes: true }).filter((d) => d.isDirectory());
      for (const d of entries) {
        const memPath = path.join(memfsRoot, d.name, 'memory');
        if (fs.existsSync(memPath)) {
          return { agentId: d.name, memoryDir: memPath, agentName: this._guessAgentName(memPath) };
        }
      }
    }
    if (fs.existsSync(path.join(baseDir, 'MEMORY.md'))) {
      return { agentId: 'mounted-agent', memoryDir: baseDir, agentName: this._guessAgentName(baseDir) };
    }
    if (fs.existsSync(path.join(baseDir, 'memory', 'MEMORY.md'))) {
      return {
        agentId: path.basename(baseDir),
        memoryDir: path.join(baseDir, 'memory'),
        agentName: this._guessAgentName(path.join(baseDir, 'memory')),
      };
    }
    return null;
  }

  _guessAgentName(memoryDir) {
    const personaPath = path.join(memoryDir, 'persona.md');
    if (fs.existsSync(personaPath)) {
      const text = fs.readFileSync(personaPath, 'utf8');
      const h1 = text.match(/^#\s+([^\n]+)/m)?.[1]?.trim();
      if (h1 && h1.length <= 24) return h1.replace(/[^\u4e00-\u9fffA-Za-z0-9 _-]/g, '').trim();
    }
    return '';
  }

  resolveMemoryDir() {
    if (this.config.mountedMemoryDir && fs.existsSync(this.config.mountedMemoryDir)) {
      return path.resolve(this.config.mountedMemoryDir);
    }
    const detected = this._detectExistingMemfs(this.rootDataDir);
    if (detected?.memoryDir) return detected.memoryDir;
    return path.join(this.rootDataDir, 'memfs', this.config.agent.id, 'memory');
  }

  resolveIndexDbPath() {
    return path.join(this.rootDataDir, 'memory-index.sqlite');
  }

  resolveDreamStatePath() {
    return path.join(this.rootDataDir, 'dream-runs.json');
  }

  resolveFactsBackupPath() {
    return path.join(this.rootDataDir, 'temporal-facts-backup.json');
  }

  resolveWorkspaceDir() {
    if (this.config.workspaceDir && fs.existsSync(this.config.workspaceDir)) {
      return path.resolve(this.config.workspaceDir);
    }
    const fallback = path.join(this.rootDataDir, 'workspace');
    fs.mkdirSync(fallback, { recursive: true });
    return fallback;
  }

  getConfig({ maskSecrets = false } = {}) {
    const copy = structuredClone(this.config);
    if (maskSecrets) {
      copy.api = maskEndpoint(copy.api);
      if (copy.advanced?.dreamOverride) {
        copy.advanced.dreamOverride = maskEndpoint(copy.advanced.dreamOverride);
      }
      if (copy.advanced?.embedding) {
        copy.advanced.embedding = maskEndpoint(copy.advanced.embedding);
      }
    }
    return copy;
  }

  updateConfig(patch = {}) {
    const prev = this.config;
    const next = {
      ...prev,
      ...patch,
      version: 2,
      agent: patch.agent ? { ...prev.agent, ...patch.agent } : prev.agent,
      api: patch.api ? mergeEndpoint(prev.api, patch.api) : prev.api,
      advanced: patch.advanced
        ? {
            dreamOverride: patch.advanced.dreamOverride
              ? mergeEndpoint(prev.advanced?.dreamOverride, patch.advanced.dreamOverride)
              : prev.advanced?.dreamOverride,
            embedding: patch.advanced.embedding
              ? mergeEndpoint(prev.advanced?.embedding, patch.advanced.embedding)
              : prev.advanced?.embedding,
          }
        : prev.advanced,
      memory: patch.memory ? { ...prev.memory, ...patch.memory } : prev.memory,
      approval: patch.approval ? { ...prev.approval, ...patch.approval } : prev.approval,
    };

    this.config = next;
    writeJsonAtomic(this.configPath, this.config, { mode: 0o600 });
    return this.getConfig({ maskSecrets: true });
  }

  // ===== Vault 本地凭据库（600 权限 + ${secret:KEY} 替换） =====

  _loadVaultRaw() {
    return readJsonSafe(this.vaultPath, { secrets: [] });
  }

  listSecrets() {
    const raw = this._loadVaultRaw();
    return (raw.secrets || []).map((s) => ({
      key: s.key,
      note: s.note || '',
      masked: maskSecret(s.value),
      updatedAt: s.updatedAt,
    }));
  }

  getSecretValue(key) {
    const raw = this._loadVaultRaw();
    const found = (raw.secrets || []).find((s) => s.key === key);
    return found ? found.value : undefined;
  }

  setSecret({ key, value, note = '' }) {
    const cleanKey = String(key || '').trim();
    if (!/^[A-Za-z0-9_.-]{1,80}$/.test(cleanKey)) {
      throw new Error('凭据 Key 只能包含字母、数字、下划线、点或连字符');
    }
    const raw = this._loadVaultRaw();
    const list = Array.isArray(raw.secrets) ? raw.secrets : [];
    const idx = list.findIndex((s) => s.key === cleanKey);
    const record = { key: cleanKey, value: String(value ?? ''), note: String(note || ''), updatedAt: new Date().toISOString() };
    if (idx >= 0) list[idx] = record;
    else list.push(record);
    writeJsonAtomic(this.vaultPath, { secrets: list }, { mode: 0o600 });
    return this.listSecrets();
  }

  deleteSecret(key) {
    const raw = this._loadVaultRaw();
    const list = (raw.secrets || []).filter((s) => s.key !== key);
    writeJsonAtomic(this.vaultPath, { secrets: list }, { mode: 0o600 });
    return this.listSecrets();
  }

  interpolateSecrets(input) {
    if (typeof input === 'string') {
      return input.replace(/\$\{secret:([A-Za-z0-9_.-]+)\}/g, (_, k) => {
        const val = this.getSecretValue(k);
        return val !== undefined ? val : '';
      });
    }
    if (Array.isArray(input)) return input.map((v) => this.interpolateSecrets(v));
    if (input && typeof input === 'object') {
      const out = {};
      for (const [k, v] of Object.entries(input)) out[k] = this.interpolateSecrets(v);
      return out;
    }
    return input;
  }

  // ===== 会话 JSONL 持久化 =====

  _loadConvIndex() {
    return readJsonSafe(this.conversationsIndexPath, []);
  }

  _saveConvIndex(list) {
    writeJsonAtomic(this.conversationsIndexPath, list);
  }

  listConversations() {
    const list = this._loadConvIndex();
    list.sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      return Date.parse(b.updatedAt || 0) - Date.parse(a.updatedAt || 0);
    });
    return list;
  }

  createConversation({ title = '新对话' } = {}) {
    fs.mkdirSync(this.conversationsDir, { recursive: true });
    const id = `conv_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
    const now = new Date().toISOString();
    const meta = {
      id,
      title,
      pinned: false,
      messageCount: 0,
      lastMessagePreview: '',
      createdAt: now,
      updatedAt: now,
    };
    const list = this._loadConvIndex();
    list.unshift(meta);
    this._saveConvIndex(list);
    fs.writeFileSync(path.join(this.conversationsDir, `${id}.jsonl`), '', 'utf8');
    return meta;
  }

  updateConversationMeta(id, patch) {
    const list = this._loadConvIndex();
    const idx = list.findIndex((c) => c.id === id);
    if (idx < 0) return null;
    list[idx] = { ...list[idx], ...patch, updatedAt: patch.updatedAt || new Date().toISOString() };
    this._saveConvIndex(list);
    return list[idx];
  }

  deleteConversation(id) {
    const list = this._loadConvIndex().filter((c) => c.id !== id);
    this._saveConvIndex(list);
    const jsonl = path.join(this.conversationsDir, `${id}.jsonl`);
    if (fs.existsSync(jsonl)) fs.unlinkSync(jsonl);
    return { deleted: true, id };
  }

  appendEvent(convId, event) {
    fs.mkdirSync(this.conversationsDir, { recursive: true });
    const filePath = path.join(this.conversationsDir, `${convId}.jsonl`);
    const record = {
      id: event.id || `ev_${crypto.randomBytes(5).toString('hex')}`,
      timestamp: event.timestamp || new Date().toISOString(),
      ...event,
    };
    fs.appendFileSync(filePath, JSON.stringify(record) + '\n', 'utf8');

    const list = this._loadConvIndex();
    const idx = list.findIndex((c) => c.id === convId);
    if (idx >= 0) {
      if (record.type === 'user' || record.type === 'assistant') {
        list[idx].messageCount = (list[idx].messageCount || 0) + 1;
        list[idx].lastMessagePreview = String(record.content || '').replace(/\s+/g, ' ').slice(0, 80);
        if (record.type === 'user' && (list[idx].title === '新对话' || !list[idx].title)) {
          list[idx].title = String(record.content || '').replace(/\s+/g, ' ').slice(0, 28) || '新对话';
        }
      }
      list[idx].updatedAt = record.timestamp;
      this._saveConvIndex(list);
    }
    return record;
  }

  readConversationEvents(convId) {
    const filePath = path.join(this.conversationsDir, `${convId}.jsonl`);
    if (!fs.existsSync(filePath)) return [];
    const lines = fs.readFileSync(filePath, 'utf8').split('\n').filter((l) => l.trim());
    const events = [];
    for (const line of lines) {
      try {
        events.push(JSON.parse(line));
      } catch {
        // skip corrupted line
      }
    }
    return events;
  }

  getRecentTranscripts(limit = 40) {
    const convs = this.listConversations().slice(0, 5);
    const messages = [];
    for (const c of convs) {
      const evs = this.readConversationEvents(c.id);
      for (const e of evs) {
        if (e.type === 'user' || e.type === 'assistant') {
          messages.push({ convId: c.id, convTitle: c.title, role: e.type, content: e.content, timestamp: e.timestamp });
        }
      }
    }
    messages.sort((a, b) => Date.parse(a.timestamp || 0) - Date.parse(b.timestamp || 0));
    return messages.slice(-limit);
  }

  // ===== 历史归档只读浏览（无缝兼容 archives/*.json 与 imported/*.jsonl） =====

  _resolveArchivesDirs() {
    const dirs = [
      path.join(this.rootDataDir, 'archives'),
      path.join(this.rootDataDir, 'imported'),
    ];
    if (this.config.mountedDataDir) {
      dirs.push(path.join(this.config.mountedDataDir, 'archives'));
      dirs.push(path.join(this.config.mountedDataDir, 'imported'));
    }
    return [...new Set(dirs)].filter((d) => fs.existsSync(d));
  }

  _parseArchiveFile(full) {
    if (full.endsWith('.jsonl')) {
      const lines = fs.readFileSync(full, 'utf8').split('\n').filter((l) => l.trim());
      const messages = [];
      let title = '';
      for (const line of lines) {
        try {
          const obj = JSON.parse(line);
          if (!title && (obj.title || obj.summary)) title = obj.title || obj.summary;
          if (obj.message && typeof obj.message === 'object') {
            const m = obj.message;
            const text = Array.isArray(m.content)
              ? m.content.map((p) => (typeof p === 'string' ? p : p.text || '')).filter(Boolean).join('\n')
              : m.content || m.text || '';
            if (text) messages.push({ role: m.role || obj.type || 'message', content: text, timestamp: obj.timestamp });
          } else if (obj.content || obj.text) {
            messages.push({ role: obj.role || obj.message_type || 'message', content: obj.content || obj.text, timestamp: obj.timestamp });
          }
        } catch {
          // ignore malformed line
        }
      }
      return { title, messages };
    }
    const data = readJsonSafe(full, null);
    if (!data) return null;
    const messages = Array.isArray(data.messages) ? data.messages : Array.isArray(data) ? data : [];
    return { title: data.title || data.name || '', messages, exportedAt: data.exportedAt || data.createdAt };
  }

  listArchives() {
    const items = [];
    for (const dir of this._resolveArchivesDirs()) {
      for (const name of fs.readdirSync(dir)) {
        if (!name.endsWith('.json') && !name.endsWith('.jsonl')) continue;
        const full = path.join(dir, name);
        const parsed = this._parseArchiveFile(full);
        if (!parsed) continue;
        const id = name.replace(/\.jsonl?$/, '');
        items.push({
          id,
          filename: name,
          fullPath: full,
          title: parsed.title || id,
          messageCount: parsed.messages.length,
          exportedAt: parsed.exportedAt || fs.statSync(full).mtime.toISOString(),
        });
      }
    }
    items.sort((a, b) => Date.parse(b.exportedAt || 0) - Date.parse(a.exportedAt || 0));
    return items;
  }

  readArchive(id) {
    const list = this.listArchives();
    const hit = list.find((a) => a.id === id || a.filename === id);
    if (!hit) throw new Error(`未找到归档: ${id}`);
    const parsed = this._parseArchiveFile(hit.fullPath) || { messages: [] };
    return { ...hit, messages: parsed.messages };
  }

  loadMcpServers() {
    return readJsonSafe(this.mcpConfigPath, {});
  }

  saveMcpServers(map) {
    writeJsonAtomic(this.mcpConfigPath, map || {}, { mode: 0o600 });
  }

  loadSchedules() {
    return readJsonSafe(this.schedulesPath, []);
  }

  saveSchedules(list) {
    writeJsonAtomic(this.schedulesPath, list || []);
  }

  loadSkillPrefs() {
    return readJsonSafe(this.skillPrefsPath, { disabled: [], extraDirs: [] });
  }

  saveSkillPrefs(prefs) {
    writeJsonAtomic(this.skillPrefsPath, prefs);
  }
}

function maskSecret(str) {
  const s = String(str || '');
  if (!s) return '';
  if (s.length <= 6) return '••••••';
  return `${s.slice(0, 3)}••••${s.slice(-3)}`;
}
