import React, { useState } from 'react';
import { FolderOpen, Sparkles, Radar } from 'lucide-react';
import ModalDialog from './ModalDialog.jsx';
import { rpc, pickDirectory } from '../api/transport.js';

export default function OnboardingModal({ open, onClose, bootstrap, onCompleted }) {
  const [agentName, setAgentName] = useState(bootstrap?.config?.agent?.name || 'Palimpsest');
  const [mountPath, setMountPath] = useState('');
  const [localFound, setLocalFound] = useState([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const handleMount = async () => {
    if (!mountPath.trim()) return;
    setBusy(true);
    setMsg('');
    try {
      const res = await rpc('app:mountExternalDataDir', { path: mountPath.trim() });
      setMsg(`已无损挂载 ${res.agentName}（${res.filesCount} 个记忆文件，${res.archivesCount} 份归档）`);
      await onCompleted?.();
      onClose?.();
    } catch (err) {
      setMsg(`挂载失败：${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDiscoverLocal = async () => {
    setBusy(true);
    try {
      const list = await rpc('providers:discoverLocal');
      setLocalFound(list);
      if (list.length === 0) setMsg('本机未检测到运行中的 Ollama (11434) 或 LM Studio (1234)，你可稍后在设置页填写 API Key。');
    } finally {
      setBusy(false);
    }
  };

  const handleFinishFresh = async () => {
    setBusy(true);
    try {
      await rpc('app:updateConfig', {
        onboarded: true,
        agent: { name: agentName.trim() || 'Palimpsest' },
      });
      await onCompleted?.();
      onClose?.();
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={handleFinishFresh}
      title="欢迎使用 Palimpsest（重卷 / 叠书）"
      subtitle="100% 本地优先、Git 可审计的四层混合记忆智能体"
      width={620}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="card" style={{ padding: 14 }}>
          <div style={{ fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={15} style={{ color: 'var(--accent)' }} /> 方式一：全新创建你的本地记忆伙伴
          </div>
          <label className="field-label">智能体名称</label>
          <input className="input" value={agentName} onChange={(e) => setAgentName(e.target.value)} />
          <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-sm" onClick={handleDiscoverLocal} disabled={busy}>
              <Radar size={13} /> 探测本机 Ollama / LM Studio
            </button>
            <button className="btn btn-sm btn-primary" onClick={handleFinishFresh} disabled={busy}>
              立即进入工作台
            </button>
          </div>
          {localFound.length > 0 && (
            <div style={{ marginTop: 8, fontSize: 12, color: 'var(--success)' }}>
              已发现本机模型服务：{localFound.map((f) => `${f.name} (${f.models.length} 个模型)`).join('、')}，可在设置页一键选用。
            </div>
          )}
        </div>

        <div className="card" style={{ padding: 14 }}>
          <div style={{ fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <FolderOpen size={15} style={{ color: 'var(--accent)' }} /> 方式二：无损挂载已有的本地 MemFS 记忆目录
          </div>
          <div style={{ fontSize: 12.2, color: 'var(--text-secondary)', marginBottom: 8 }}>
            如果你已有 MemFS v2 格式的本地记忆仓库（包含 <code>MEMORY.md</code> 或 <code>memfs/&lt;agentId&gt;/memory/</code>），可直接挂载接管，原地零破坏。
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="input"
              placeholder="输入绝对路径或点击右侧浏览目录"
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
              浏览
            </button>
            <button className="btn btn-primary" disabled={!mountPath.trim() || busy} onClick={handleMount}>
              挂载
            </button>
          </div>
        </div>

        {msg && <div style={{ fontSize: 12.5, color: 'var(--accent)' }}>{msg}</div>}
      </div>
    </ModalDialog>
  );
}
