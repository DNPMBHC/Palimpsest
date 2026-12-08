import React, { useEffect, useState } from 'react';
import { Save, Zap, FolderOpen, CheckCircle2, AlertCircle, ChevronDown } from 'lucide-react';
import { rpc, pickDirectory, setNativeTheme } from '../api/transport.js';

const PROTOCOL_HINTS = {
  openai: {
    label: 'OpenAI 兼容（Chat Completions）',
    urlPlaceholder: '例如 https://api.openai.com/v1 或本地 http://127.0.0.1:11434/v1',
    modelPlaceholder: '例如 deepseek-chat / gpt-4o / qwen2.5:14b',
    keyNote: '本地无鉴权服务可留空；支持 ${secret:KEY}',
  },
  anthropic: {
    label: 'Anthropic Messages（Claude）',
    urlPlaceholder: '例如 https://api.anthropic.com',
    modelPlaceholder: '例如 claude-sonnet-4-5',
    keyNote: '自动启用 Ephemeral Prompt Cache 断点',
  },
  gemini: {
    label: 'Google Gemini 原生协议',
    urlPlaceholder: '例如 https://generativelanguage.googleapis.com/v1beta',
    modelPlaceholder: '例如 gemini-2.5-flash',
    keyNote: '支持原生函数调用与思维链',
  },
};

export default function SettingsView({ bootstrap, onRefreshBootstrap, themePref, onChangeTheme }) {
  const [cfg, setCfg] = useState(bootstrap?.config || null);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');
  const [testState, setTestState] = useState(null);
  const [detectedModels, setDetectedModels] = useState([]);
  const [mountPath, setMountPath] = useState('');
  const [mountMsg, setMountMsg] = useState('');

  useEffect(() => {
    if (bootstrap?.config) setCfg(structuredClone(bootstrap.config));
  }, [bootstrap]);

  if (!cfg) return null;

  const api = cfg.api || { protocol: 'openai', baseUrl: '', apiKey: '', model: '' };
  const hint = PROTOCOL_HINTS[api.protocol] || PROTOCOL_HINTS.openai;

  const setApi = (patch) => setCfg({ ...cfg, api: { ...api, ...patch } });
  const setAdv = (section, patch) =>
    setCfg({
      ...cfg,
      advanced: {
        ...cfg.advanced,
        [section]: { ...(cfg.advanced?.[section] || {}), ...patch },
      },
    });

  const handleTest = async () => {
    setTestState({ testing: true });
    try {
      const res = await rpc('providers:test', {
        protocol: api.protocol,
        baseUrl: api.baseUrl,
        apiKey: api.apiKey || undefined,
        model: api.model,
      });
      setTestState(res);
      if (res.models?.length) {
        setDetectedModels(res.models);
        if (!api.model && res.models[0]) setApi({ model: res.models[0] });
      }
    } catch (err) {
      setTestState({ ok: false, error: err.message });
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveNotice('');
    try {
      await rpc('app:updateConfig', cfg);
      await onRefreshBootstrap?.();
      setSaveNotice('已保存');
      setTimeout(() => setSaveNotice(''), 2200);
    } finally {
      setSaving(false);
    }
  };

  const handleMount = async () => {
    if (!mountPath.trim()) return;
    setMountMsg('正在挂载并同步索引…');
    try {
      const res = await rpc('app:mountExternalDataDir', { path: mountPath.trim() });
      setMountMsg(`已无损挂载 ${res.agentName}（${res.filesCount} 个记忆文件，${res.archivesCount} 份归档）`);
      await onRefreshBootstrap?.();
    } catch (err) {
      setMountMsg(`挂载失败：${err.message}`);
    }
  };

  return (
    <div className="page-scroll">
      <div className="page-container narrow">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div>
            <div className="page-heading">设置</div>
            <div className="page-sub">选择协议并填写关键参数即可开始对话，其余进阶配置已收纳在高级选项中</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {saveNotice && <span style={{ color: 'var(--success)', fontSize: 12.5 }}>{saveNotice}</span>}
            <button className="btn btn-primary" disabled={saving} onClick={handleSave}>
              <Save size={14} /> {saving ? '保存中…' : '保存'}
            </button>
          </div>
        </div>

        {/* 1. 极简模型接入（零预设，4 字段开箱即用） */}
        <section className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="section-title">模型接口</div>
            <button className="btn btn-sm" disabled={testState?.testing} onClick={handleTest}>
              <Zap size={13} /> {testState?.testing ? '测试中…' : '测试连接'}
            </button>
          </div>

          <div className="grid-2">
            <div>
              <label className="field-label">协议</label>
              <select className="select" value={api.protocol || 'openai'} onChange={(e) => setApi({ protocol: e.target.value })}>
                <option value="openai">{PROTOCOL_HINTS.openai.label}</option>
                <option value="anthropic">{PROTOCOL_HINTS.anthropic.label}</option>
                <option value="gemini">{PROTOCOL_HINTS.gemini.label}</option>
              </select>
            </div>
            <div>
              <label className="field-label">模型名称</label>
              <input
                className="input"
                list="palimpsest-detected-models"
                placeholder={hint.modelPlaceholder}
                value={api.model || ''}
                onChange={(e) => setApi({ model: e.target.value })}
              />
              {detectedModels.length > 0 && (
                <datalist id="palimpsest-detected-models">
                  {detectedModels.map((m) => (
                    <option key={m} value={m} />
                  ))}
                </datalist>
              )}
            </div>
          </div>

          <div>
            <label className="field-label">API 地址（Base URL）</label>
            <input
              className="input"
              placeholder={hint.urlPlaceholder}
              value={api.baseUrl || ''}
              onChange={(e) => setApi({ baseUrl: e.target.value })}
            />
          </div>

          <div>
            <label className="field-label">
              API Key
              <span style={{ fontWeight: 400, color: 'var(--text-muted)', marginLeft: 6 }}>
                {api.hasApiKey ? `已保存 ${api.apiKeyMasked}（留空保持不变）` : hint.keyNote}
              </span>
            </label>
            <input
              className="input"
              type="password"
              placeholder={api.hasApiKey ? '留空保持已保存密钥不变' : 'sk-...（本地免鉴权服务可留空）'}
              value={api.apiKey || ''}
              onChange={(e) => setApi({ apiKey: e.target.value })}
            />
          </div>

          {testState && !testState.testing && (
            <div style={{ fontSize: 12.5, display: 'flex', alignItems: 'center', gap: 6, color: testState.ok ? 'var(--success)' : 'var(--danger)' }}>
              {testState.ok ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
              {testState.ok
                ? `连接正常（延迟 ${testState.latencyMs}ms${testState.models?.length ? `，探测到 ${testState.models.length} 个模型，已在模型框下拉可用` : ''}）`
                : testState.error}
            </div>
          )}
        </section>

        {/* 2. 基础偏好 */}
        <section className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="section-title">常规</div>
          <div className="grid-2">
            <div>
              <label className="field-label">智能体名称</label>
              <input className="input" value={cfg.agent?.name || ''} onChange={(e) => setCfg({ ...cfg, agent: { ...cfg.agent, name: e.target.value } })} />
            </div>
            <div>
              <label className="field-label">外观主题</label>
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
                <option value="system">跟随系统</option>
                <option value="dark">深色</option>
                <option value="light">浅色</option>
              </select>
            </div>
          </div>
        </section>

        {/* 3. 默认折叠的高级选项（收纳所有进阶与低频配置） */}
        <details className="advanced-disclosure">
          <summary>
            <span>高级选项（记忆调优 · 独立梦境/向量模型 · 安全策略 · 挂载已有记忆库）</span>
            <ChevronDown size={15} />
          </summary>
          <div className="advanced-body">
            {/* 记忆与安全策略 */}
            <div className="grid-2">
              <div>
                <label className="field-label">梦境合并方式</label>
                <select
                  className="select"
                  value={cfg.memory?.dreamMode || 'review'}
                  onChange={(e) => setCfg({ ...cfg, memory: { ...cfg.memory, dreamMode: e.target.value } })}
                >
                  <option value="review">生成待审核 PR Diff，确认后合并（推荐）</option>
                  <option value="auto">反思完成后自动合并</option>
                </select>
              </div>
              <div>
                <label className="field-label">工具执行安全策略</label>
                <select
                  className="select"
                  value={cfg.approval?.policy || 'ask'}
                  onChange={(e) => setCfg({ ...cfg, approval: { ...cfg.approval, policy: e.target.value } })}
                >
                  <option value="ask">写入工作区或执行命令时弹窗确认</option>
                  <option value="auto">完全信任本机，全部自动执行</option>
                  <option value="readonly">只读模式（禁止写文件与执行命令）</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, cursor: 'pointer', fontSize: 13 }}>
                <input
                  type="checkbox"
                  checked={cfg.memory?.autoPrefetch !== false}
                  onChange={(e) => setCfg({ ...cfg, memory: { ...cfg.memory, autoPrefetch: e.target.checked } })}
                />
                对话前自动执行三路混合记忆预取
              </label>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                <span style={{ color: 'var(--text-secondary)' }}>每 N 轮自动触发后台梦境：</span>
                <input
                  className="input"
                  type="number"
                  min={0}
                  max={100}
                  style={{ width: 76 }}
                  value={cfg.memory?.dreamAutoStepInterval ?? 12}
                  onChange={(e) => setCfg({ ...cfg, memory: { ...cfg.memory, dreamAutoStepInterval: Number(e.target.value) } })}
                />
              </div>
            </div>

            {/* 独立梦境模型覆盖 */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
                <input
                  type="checkbox"
                  checked={Boolean(cfg.advanced?.dreamOverride?.enabled)}
                  onChange={(e) => setAdv('dreamOverride', { enabled: e.target.checked })}
                />
                为后台梦境反思指定独立模型（未勾选时默认复用主对话模型）
              </label>
              {cfg.advanced?.dreamOverride?.enabled && (
                <div className="grid-2">
                  <div>
                    <label className="field-label">协议</label>
                    <select
                      className="select"
                      value={cfg.advanced.dreamOverride.protocol || 'openai'}
                      onChange={(e) => setAdv('dreamOverride', { protocol: e.target.value })}
                    >
                      <option value="openai">OpenAI 兼容</option>
                      <option value="anthropic">Anthropic Messages</option>
                      <option value="gemini">Google Gemini</option>
                    </select>
                  </div>
                  <div>
                    <label className="field-label">模型名</label>
                    <input
                      className="input"
                      value={cfg.advanced.dreamOverride.model || ''}
                      onChange={(e) => setAdv('dreamOverride', { model: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="field-label">API 地址</label>
                    <input
                      className="input"
                      value={cfg.advanced.dreamOverride.baseUrl || ''}
                      onChange={(e) => setAdv('dreamOverride', { baseUrl: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="field-label">API Key</label>
                    <input
                      className="input"
                      type="password"
                      placeholder={cfg.advanced.dreamOverride.hasApiKey ? '留空保持不变' : '可选'}
                      value={cfg.advanced.dreamOverride.apiKey || ''}
                      onChange={(e) => setAdv('dreamOverride', { apiKey: e.target.value })}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 外部 Embedding 覆盖 */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
                <input
                  type="checkbox"
                  checked={Boolean(cfg.advanced?.embedding?.enabled)}
                  onChange={(e) => setAdv('embedding', { enabled: e.target.checked })}
                />
                启用外部 Embedding 向量模型（未勾选时使用零依赖内置中文 Bigram TF-IDF + FTS5 + HippoRAG PPR）
              </label>
              {cfg.advanced?.embedding?.enabled && (
                <div className="grid-2">
                  <div>
                    <label className="field-label">Embedding API 地址（OpenAI 兼容 /v1）</label>
                    <input
                      className="input"
                      placeholder="如 http://127.0.0.1:11434/v1"
                      value={cfg.advanced.embedding.baseUrl || ''}
                      onChange={(e) => setAdv('embedding', { baseUrl: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="field-label">Embedding 模型名</label>
                    <input
                      className="input"
                      placeholder="如 bge-m3 / nomic-embed-text"
                      value={cfg.advanced.embedding.model || ''}
                      onChange={(e) => setAdv('embedding', { model: e.target.value })}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 无损挂载本地已有 MemFS 目录 */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontWeight: 500, fontSize: 13 }}>无损挂载已有本地 MemFS v2 记忆库</div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                当前记忆路径：{bootstrap?.memoryDir}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className="input"
                  placeholder="输入包含 MEMORY.md 或 memfs/<id>/memory/ 的目录路径"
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
                  挂载
                </button>
              </div>
              {mountMsg && <div style={{ fontSize: 12.5, color: 'var(--accent)' }}>{mountMsg}</div>}
            </div>
          </div>
        </details>
      </div>
    </div>
  );
}
