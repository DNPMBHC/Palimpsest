import React, { useState } from 'react';
import { FolderOpen, Zap, CheckCircle2, AlertCircle } from 'lucide-react';
import ModalDialog from './ModalDialog.jsx';
import { rpc, pickDirectory } from '../api/transport.js';

export default function OnboardingModal({ open, onClose, bootstrap, onCompleted }) {
  const [agentName, setAgentName] = useState(bootstrap?.config?.agent?.name || 'Palimpsest');
  const [protocol, setProtocol] = useState('openai');
  const [baseUrl, setBaseUrl] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('');
  const [testState, setTestState] = useState(null);

  const [showMount, setShowMount] = useState(false);
  const [mountPath, setMountPath] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const handleTest = async () => {
    setTestState({ testing: true });
    try {
      const res = await rpc('providers:test', { protocol, baseUrl, apiKey, model });
      setTestState(res);
      if (res.ok && !model && res.models?.[0]) setModel(res.models[0]);
    } catch (err) {
      setTestState({ ok: false, error: err.message });
    }
  };

  const handleStart = async () => {
    setBusy(true);
    try {
      await rpc('app:updateConfig', {
        onboarded: true,
        agent: { name: agentName.trim() || 'Palimpsest' },
        ...(baseUrl.trim() && model.trim() ? { api: { protocol, baseUrl: baseUrl.trim(), apiKey: apiKey.trim(), model: model.trim() } } : {}),
      });
      await onCompleted?.();
      onClose?.();
    } finally {
      setBusy(false);
    }
  };

  const handleMount = async () => {
    if (!mountPath.trim()) return;
    setBusy(true);
    setMsg('');
    try {
      const res = await rpc('app:mountExternalDataDir', { path: mountPath.trim() });
      setMsg(`已无损挂载 ${res.agentName}（${res.filesCount} 个记忆文件）`);
      await onCompleted?.();
      onClose?.();
    } catch (err) {
      setMsg(`挂载失败：${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={handleStart}
      title="欢迎使用 Palimpsest（重卷）"
      subtitle="选择通用协议并填入模型接口即可开始，所有记忆均保存在本地硬盘"
      width={540}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="grid-2">
          <div>
            <label className="field-label">智能体名称</label>
            <input className="input" value={agentName} onChange={(e) => setAgentName(e.target.value)} />
          </div>
          <div>
            <label className="field-label">协议</label>
            <select className="select" value={protocol} onChange={(e) => setProtocol(e.target.value)}>
              <option value="openai">OpenAI 兼容</option>
              <option value="anthropic">Anthropic Messages</option>
              <option value="gemini">Google Gemini</option>
            </select>
          </div>
        </div>

        <div>
          <label className="field-label">API 地址（Base URL）</label>
          <input
            className="input"
            placeholder="例如 https://api.openai.com/v1 或本地 http://127.0.0.1:11434/v1"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
          />
        </div>

        <div className="grid-2">
          <div>
            <label className="field-label">API Key（本地无鉴权可留空）</label>
            <input className="input" type="password" placeholder="sk-..." value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
          </div>
          <div>
            <label className="field-label">模型名称</label>
            <input className="input" placeholder="如 deepseek-chat / claude-sonnet-4-5" value={model} onChange={(e) => setModel(e.target.value)} />
          </div>
        </div>

        {testState && !testState.testing && (
          <div style={{ fontSize: 12.5, display: 'flex', alignItems: 'center', gap: 6, color: testState.ok ? 'var(--success)' : 'var(--danger)' }}>
            {testState.ok ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
            {testState.ok ? `连接成功（${testState.latencyMs}ms）` : testState.error}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 4 }}>
          <button className="btn btn-sm" disabled={!baseUrl.trim() || testState?.testing} onClick={handleTest}>
            <Zap size={13} /> {testState?.testing ? '测试中…' : '测试连接'}
          </button>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost btn-sm" disabled={busy} onClick={handleStart}>
              稍后配置
            </button>
            <button className="btn btn-primary" disabled={busy} onClick={handleStart}>
              进入工作台
            </button>
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
          {!showMount ? (
            <button className="btn btn-ghost btn-sm" style={{ padding: 0 }} onClick={() => setShowMount(true)}>
              <FolderOpen size={13} /> 已有本地 MemFS v2 记忆目录？点此无损挂载
            </button>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label className="field-label">挂载已有 MemFS 目录</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="input" placeholder="输入绝对路径或点击浏览" value={mountPath} onChange={(e) => setMountPath(e.target.value)} />
                <button
                  className="btn"
                  onClick={async () => {
                    const picked = await pickDirectory('选择已有 MemFS 数据目录');
                    if (picked) setMountPath(picked);
                  }}
                >
                  浏览
                </button>
                <button className="btn btn-primary" disabled={!mountPath.trim() || busy} onClick={handleMount}>
                  挂载
                </button>
              </div>
              {msg && <div style={{ fontSize: 12.5, color: 'var(--accent)' }}>{msg}</div>}
            </div>
          )}
        </div>
      </div>
    </ModalDialog>
  );
}
