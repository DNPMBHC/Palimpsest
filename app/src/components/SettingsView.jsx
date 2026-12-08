import React, { useEffect, useState } from 'react';
import { Save, Zap, Radar, Plus, Trash2, FolderOpen, CheckCircle2, AlertCircle } from 'lucide-react';
import { rpc, pickDirectory, setNativeTheme } from '../api/transport.js';

export default function SettingsView({ bootstrap, onRefreshBootstrap, themePref, onChangeTheme }) {
  const [cfg, setCfg] = useState(bootstrap?.config || null);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');
  const [testResults, setTestResults] = useState({});
  const [discoverMsg, setDiscoverMsg] = useState('');
  const [mountPath, setMountPath] = useState('');
  const [mountMsg, setMountMsg] = useState('');

  useEffect(() => {
    if (bootstrap?.config) setCfg(structuredClone(bootstrap.config));
  }, [bootstrap]);

  if (!cfg) return null;

  const updateProvider = (idx, patch) => {
    const next = structuredClone(cfg);
    next.providers[idx] = { ...next.providers[idx], ...patch };
    setCfg(next);
  };

  const addProvider = () => {
    const next = structuredClone(cfg);
    const id = `custom-${Date.now().toString(36)}`;
    next.providers.push({
      id,
      name: '自定义 OpenAI 兼容网关',
      kind: 'openai-compatible',
      baseUrl: 'https://api.openai.com/v1',
      apiKey: '',
      models: ['gpt-4o-mini'],
      defaultModel: 'gpt-4o-mini',
    });
    setCfg(next);
  };

  const removeProvider = (idx) => {
    const next = structuredClone(cfg);
    next.providers.splice(idx, 1);
    setCfg(next);
  };

  const handleTest = async (p) => {
    setTestResults((prev) => ({ ...prev, [p.id]: { testing: true } }));
    try {
      const res = await rpc('providers:test', {
        id: p.id,
        baseUrl: p.baseUrl,
        apiKey: p.apiKey || undefined,
        model: p.defaultModel || p.models?.[0],
      });
      setTestResults((prev) => ({ ...prev, [p.id]: res }));
      if (res.ok && res.models?.length > 0) {
        const idx = cfg.providers.findIndex((x) => x.id === p.id);
        if (idx >= 0) updateProvider(idx, { models: res.models });
      }
    } catch (err) {
      setTestResults((prev) => ({ ...prev, [p.id]: { ok: false, error: err.message } }));
    }
  };

  const handleDiscoverLocal = async () => {
    setDiscoverMsg('正在扫描本机 Ollama (11434) 与 LM Studio (1234)...');
    const found = await rpc('providers:discoverLocal');
    if (found.length === 0) {
      setDiscoverMsg('未检测到运行中的本地模型服务。请确认 Ollama 或 LM Studio 已启动。');
      return;
    }
    const next = structuredClone(cfg);
    for (const item of found) {
      const existing = next.providers.find((p) => p.baseUrl === item.baseUrl);
      if (existing) {
        existing.models = item.models.length ? item.models : existing.models;
        if (item.models[0]) existing.defaultModel = item.models[0];
      } else {
        next.providers.push({
          id: `${item.kind}-${Date.now().toString(36)}`,
          name: item.name,
          kind: item.kind,
          baseUrl: item.baseUrl,
          apiKey: item.kind,
          models: item.models,
          defaultModel: item.models[0] || '',
        });
      }
    }
    setCfg(next);
    setDiscoverMsg(`已发现 ${found.map((f) => `${f.name} (${f.models.length} 个模型)`).join('、')}，请点击底部「保存全部配置」。`);
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveNotice('');
    try {
      await rpc('app:updateConfig', cfg);
      await onRefreshBootstrap?.();
      setSaveNotice('配置已保存并立即生效');
      setTimeout(() => setSaveNotice(''), 2500);
    } finally {
      setSaving(false);
    }
  };

  const handleMount = async () => {
    if (!mountPath.trim()) return;
    setMountMsg('正在挂载并同步 SQLite 派生索引...');
    try {
      const res = await rpc('app:mountExternalDataDir', { path: mountPath.trim() });
      setMountMsg(`✅ 已无损挂载 ${res.agentName}：${res.filesCount} 个记忆文件，${res.archivesCount} 份归档${res.mcpImported?.imported ? `，自动导入 ${res.mcpImported.imported} 个 MCP 服务` : ''}`);
      await onRefreshBootstrap?.();
    } catch (err) {
      setMountMsg(`❌ 挂载失败：${err.message}`);
    }
  };

  return (
    <div className="page-scroll">
      <div className="page-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div style={{ fontSize: 17, fontWeight: 650 }}>系统设置 · 模型路由、记忆参数与数据目录</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
              支持多模型端点档案、独立梦境模型路由、零依赖或外部 Embedding 向量配置、以及无损挂载本地 MemFS 仓库
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {saveNotice && <span style={{ color: 'var(--success)', fontSize: 12.5 }}>{saveNotice}</span>}
            <button className="btn btn-primary" disabled={saving} onClick={handleSave}>
              <Save size={14} /> {saving ? '保存中…' : '保存全部配置'}
            </button>
          </div>
        </div>

        {/* 1. 多模型端点档案 */}
        <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <span style={{ fontWeight: 620, fontSize: 14.5 }}>1. 模型端点档案（Providers）</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-sm" onClick={handleDiscoverLocal}>
                <Radar size={13} /> 自动扫描 Ollama / LM Studio
              </button>
              <button className="btn btn-sm" onClick={addProvider}>
                <Plus size={13} /> 新增端点
              </button>
            </div>
          </div>
          {discoverMsg && <div style={{ fontSize: 12.2, color: 'var(--accent)' }}>{discoverMsg}</div>}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {cfg.providers.map((p, idx) => {
              const tr = testResults[p.id];
              return (
                <div key={p.id} style={{ padding: 13, borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg-surface-2)', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr 1.2fr auto', gap: 8, alignItems: 'end' }}>
                    <div>
                      <label className="field-label">端点名称</label>
                      <input className="input" value={p.name} onChange={(e) => updateProvider(idx, { name: e.target.value })} />
                    </div>
                    <div>
                      <label className="field-label">Base URL (OpenAI 兼容，含 /v1)</label>
                      <input className="input" value={p.baseUrl} onChange={(e) => updateProvider(idx, { baseUrl: e.target.value })} />
                    </div>
                    <div>
                      <label className="field-label">API Key {p.hasApiKey ? `（已保存 ${p.apiKeyMasked}）` : '（支持 ${secret:KEY}）'}</label>
                      <input
                        className="input"
                        type="password"
                        placeholder={p.hasApiKey ? '留空保持已保存密钥不变' : 'sk-...'}
                        value={p.apiKey || ''}
                        onChange={(e) => updateProvider(idx, { apiKey: e.target.value })}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-sm" disabled={tr?.testing} onClick={() => handleTest(p)}>
                        <Zap size={12} /> {tr?.testing ? '测速中' : '测速'}
                      </button>
                      {cfg.providers.length > 1 && (
                        <button className="btn btn-sm btn-danger" onClick={() => removeProvider(idx)}>
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="grid-2">
                    <div>
                      <label className="field-label">默认模型名</label>
                      <input className="input" value={p.defaultModel || ''} onChange={(e) => updateProvider(idx, { defaultModel: e.target.value })} />
                    </div>
                    <div>
                      <label className="field-label">可用模型列表（逗号分隔，测速时自动探测填充）</label>
                      <input
                        className="input"
                        value={(p.models || []).join(', ')}
                        onChange={(e) =>
                          updateProvider(idx, {
                            models: e.target.value
                              .split(',')
                              .map((x) => x.trim())
                              .filter(Boolean),
                          })
                        }
                      />
                    </div>
                  </div>
                  {tr && !tr.testing && (
                    <div style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 6, color: tr.ok ? 'var(--success)' : 'var(--danger)' }}>
                      {tr.ok ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                      {tr.ok
                        ? `连通成功（延迟 ${tr.latencyMs}ms，测试模型 ${tr.testedModel}${tr.models?.length ? `，探测到 ${tr.models.length} 个模型` : ''}）`
                        : tr.error}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. 三路模型路由（主对话 / 梦境反思 / Embedding） */}
        <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontWeight: 620, fontSize: 14.5 }}>2. 三路独立模型路由</div>
          <div className="grid-2">
            <div>
              <label className="field-label">主对话 Provider</label>
              <select
                className="select"
                value={cfg.routing?.chat?.providerId || ''}
                onChange={(e) => setCfg({ ...cfg, routing: { ...cfg.routing, chat: { ...cfg.routing.chat, providerId: e.target.value } } })}
              >
                {cfg.providers.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">主对话模型名</label>
              <input
                className="input"
                value={cfg.routing?.chat?.model || ''}
                onChange={(e) => setCfg({ ...cfg, routing: { ...cfg.routing, chat: { ...cfg.routing.chat, model: e.target.value } } })}
              />
            </div>

            <div>
              <label className="field-label">后台梦境（Dreaming）Provider（可配低成本/本地 Ollama）</label>
              <select
                className="select"
                value={cfg.routing?.dream?.providerId || ''}
                onChange={(e) => setCfg({ ...cfg, routing: { ...cfg.routing, dream: { ...cfg.routing.dream, providerId: e.target.value } } })}
              >
                {cfg.providers.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">梦境反思模型名</label>
              <input
                className="input"
                value={cfg.routing?.dream?.model || ''}
                onChange={(e) => setCfg({ ...cfg, routing: { ...cfg.routing, dream: { ...cfg.routing.dream, model: e.target.value } } })}
              />
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13 }}>
              <input
                type="checkbox"
                checked={Boolean(cfg.routing?.embedding?.enabled)}
                onChange={(e) =>
                  setCfg({
                    ...cfg,
                    routing: { ...cfg.routing, embedding: { ...cfg.routing.embedding, enabled: e.target.checked } },
                  })
                }
              />
              启用外部稠密 Embedding 向量模型（关闭时自动零配置使用内置中文 Bigram TF-IDF + FTS5 + HippoRAG PPR）
            </label>
            {cfg.routing?.embedding?.enabled && (
              <div className="grid-2" style={{ marginTop: 10 }}>
                <div>
                  <label className="field-label">Embedding Provider</label>
                  <select
                    className="select"
                    value={cfg.routing?.embedding?.providerId || ''}
                    onChange={(e) =>
                      setCfg({ ...cfg, routing: { ...cfg.routing, embedding: { ...cfg.routing.embedding, providerId: e.target.value } } })
                    }
                  >
                    <option value="">请选择</option>
                    {cfg.providers.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="field-label">Embedding 模型名（如 nomic-embed-text / bge-m3 / text-embedding-3-small）</label>
                  <input
                    className="input"
                    value={cfg.routing?.embedding?.model || ''}
                    onChange={(e) =>
                      setCfg({ ...cfg, routing: { ...cfg.routing, embedding: { ...cfg.routing.embedding, model: e.target.value } } })
                    }
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 3. 智能体、记忆引擎与审批策略 */}
        <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontWeight: 620, fontSize: 14.5 }}>3. 记忆引擎、工具安全策略与外观</div>
          <div className="grid-2">
            <div>
              <label className="field-label">智能体名称</label>
              <input className="input" value={cfg.agent?.name || ''} onChange={(e) => setCfg({ ...cfg, agent: { ...cfg.agent, name: e.target.value } })} />
            </div>
            <div>
              <label className="field-label">梦境合并策略（Dream Mode）</label>
              <select
                className="select"
                value={cfg.memory?.dreamMode || 'review'}
                onChange={(e) => setCfg({ ...cfg, memory: { ...cfg.memory, dreamMode: e.target.value } })}
              >
                <option value="review">生成待审核 PR Diff，人工确认后合并（推荐）</option>
                <option value="auto">反思完成后自动合并到主分支</option>
              </select>
            </div>
            <div>
              <label className="field-label">工具执行权限策略（Approval Policy）</label>
              <select
                className="select"
                value={cfg.approval?.policy || 'ask'}
                onChange={(e) => setCfg({ ...cfg, approval: { ...cfg.approval, policy: e.target.value } })}
              >
                <option value="ask">高危操作（写工作区 / 执行 Shell / 写 MCP）弹窗审批</option>
                <option value="auto">完全信任本机，全部工具自动放行</option>
                <option value="readonly">只读安全模式（禁止一切写入与命令执行）</option>
              </select>
            </div>
            <div>
              <label className="field-label">界面外观主题</label>
              <select
                className="select"
                value={themePref}
                onChange={(e) => {
                  const val = e.target.value;
                  setNativeTheme(val);
                  onChangeTheme?.(val);
                  setCfg({ ...cfg, theme: val });
                }}
              >
                <option value="system">跟随 macOS / 系统外观</option>
                <option value="dark">深色（Dark）</option>
                <option value="light">浅色（Light）</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={cfg.memory?.autoPrefetch !== false}
                onChange={(e) => setCfg({ ...cfg, memory: { ...cfg.memory, autoPrefetch: e.target.checked } })}
              />
              每轮对话自动三路混合预取记忆（FTS5 + 向量 + HippoRAG PPR）
            </label>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>每 N 轮对话自动后台 Dreaming：</span>
              <input
                className="input"
                type="number"
                min={0}
                max={100}
                style={{ width: 80 }}
                value={cfg.memory?.dreamAutoStepInterval ?? 12}
                onChange={(e) => setCfg({ ...cfg, memory: { ...cfg.memory, dreamAutoStepInterval: Number(e.target.value) } })}
              />
              <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>（0 表示仅手动/定时）</span>
            </div>
          </div>
        </div>

        {/* 4. 挂载外部已有 MemFS 记忆目录 */}
        <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontWeight: 620, fontSize: 14.5 }}>4. 数据目录与无损挂载已有 MemFS v2 记忆库</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            当前记忆仓库：{bootstrap?.memoryDir}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="input"
              placeholder="输入已有数据目录绝对路径（例如包含 memfs/<agentId>/memory/ 或 MEMORY.md 的目录）"
              value={mountPath}
              onChange={(e) => setMountPath(e.target.value)}
            />
            <button
              className="btn"
              onClick={async () => {
                const picked = await pickDirectory('选择已有 MemFS 数据目录');
                if (picked) setMountPath(picked);
              }}
            >
              <FolderOpen size={14} /> 浏览
            </button>
            <button className="btn btn-primary" disabled={!mountPath.trim()} onClick={handleMount}>
              无损挂载
            </button>
          </div>
          {mountMsg && <div style={{ fontSize: 12.5, color: 'var(--accent)' }}>{mountMsg}</div>}
        </div>
      </div>
    </div>
  );
}
