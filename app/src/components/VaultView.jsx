import React, { useEffect, useState } from 'react';
import { KeyRound, Plus, Trash2 } from 'lucide-react';
import { rpc } from '../api/transport.js';

export default function VaultView() {
  const [secrets, setSecrets] = useState([]);
  const [form, setForm] = useState({ key: '', value: '', note: '' });
  const [error, setError] = useState('');

  const load = async () => setSecrets(await rpc('vault:list'));
  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await rpc('vault:set', form);
      setForm({ key: '', value: '', note: '' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-scroll">
      <div className="page-container">
        <div>
          <div style={{ fontSize: 17, fontWeight: 650 }}>本地凭据库（Vault）</div>
          <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
            以 <code>600</code> 权限仅存储于本机，绝不提交到 Git。可在 MCP 环境变量或模型 Key 中用 <code>{'${secret:KEY_NAME}'}</code> 安全引用
          </div>
        </div>

        <form className="card" style={{ padding: 16, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 10, alignItems: 'end' }} onSubmit={handleSave}>
          <div>
            <label className="field-label">凭据 Key</label>
            <input className="input" placeholder="如：GITHUB_TOKEN" value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value })} required />
          </div>
          <div>
            <label className="field-label">密钥值（保存后自动脱敏）</label>
            <input className="input" type="password" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} required />
          </div>
          <div>
            <label className="field-label">备注</label>
            <input className="input" placeholder="用途说明" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary">
            <Plus size={14} /> 保存
          </button>
        </form>

        {error && <div className="card" style={{ padding: 10, borderColor: 'var(--danger)', color: 'var(--danger)' }}>{error}</div>}

        <div className="card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {secrets.length === 0 && <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 20 }}>暂无保存的本地凭据。</div>}
          {secrets.map((s) => (
            <div key={s.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', borderRadius: 9, background: 'var(--bg-surface-2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <KeyRound size={15} style={{ color: 'var(--accent)' }} />
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{s.key}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    {s.masked} {s.note ? `· ${s.note}` : ''} · 引用语法：<code>{`\${secret:${s.key}}`}</code>
                  </div>
                </div>
              </div>
              <button
                className="btn btn-sm btn-danger"
                onClick={async () => {
                  await rpc('vault:delete', { key: s.key });
                  load();
                }}
              >
                <Trash2 size={12} /> 删除
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
