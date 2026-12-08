import React, { useEffect, useState } from 'react';
import { Plug, Plus, Play, RefreshCw, Trash2, Power, Terminal } from 'lucide-react';
import { rpc } from '../api/transport.js';

export default function ConnectionsView() {
  const [servers, setServers] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', transport: 'stdio', command: '', args: '', url: '', envText: '' });
  const [busy, setBusy] = useState('');
  const [selectedServer, setSelectedServer] = useState('');
  const [selectedTool, setSelectedTool] = useState(null);
  const [toolArgsJson, setToolArgsJson] = useState('{}');
  const [toolRunOutput, setToolRunOutput] = useState(null);
  const [error, setError] = useState('');

  const load = async () => {
    const list = await rpc('mcp:list');
    setServers(list);
    if (!selectedServer && list.length > 0) setSelectedServer(list[0].name);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const env = {};
      for (const line of form.envText.split('\n')) {
        const idx = line.indexOf('=');
        if (idx > 0) env[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
      }
      const spec =
        form.transport === 'stdio'
          ? {
              enabled: true,
              transport: 'stdio',
              command: form.command.trim(),
              args: form.args
                .trim()
                .split(/\s+/)
                .filter(Boolean),
              env: Object.keys(env).length ? env : undefined,
            }
          : {
              enabled: true,
              transport: form.transport,
              url: form.url.trim(),
            };
      await rpc('mcp:save', { name: form.name.trim(), spec });
      setShowAdd(false);
      setForm({ name: '', transport: 'stdio', command: '', args: '', url: '', envText: '' });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleProbe = async (name) => {
    setBusy(name);
    setError('');
    try {
      const res = await rpc('mcp:probe', { name });
      if (!res.ok) setError(`探测 ${name} 失败：${res.error}`);
      await load();
    } finally {
      setBusy('');
    }
  };

  const handleRunTool = async () => {
    if (!selectedServer || !selectedTool) return;
    setBusy('run_tool');
    setToolRunOutput(null);
    try {
      const parsed = toolArgsJson.trim() ? JSON.parse(toolArgsJson) : {};
      const res = await rpc('mcp:callTool', { serverName: selectedServer, toolName: selectedTool.name, args: parsed });
      setToolRunOutput(res);
    } catch (err) {
      setToolRunOutput({ isError: true, text: err.message });
    } finally {
      setBusy('');
    }
  };

  const activeSrv = servers.find((s) => s.name === selectedServer) || null;

  return (
    <div className="page-scroll">
      <div className="page-container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div style={{ fontSize: 17, fontWeight: 650 }}>MCP 连接与工具调试台</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
              基于官方 @modelcontextprotocol/sdk 原生直连 stdio / Streamable HTTP / SSE，支持 {'${secret:KEY}'} 从 Vault 注入密钥
            </div>
          </div>
          <button className="btn btn-primary" onClick={() => setShowAdd((v) => !v)}>
            <Plus size={14} /> 添加 MCP 服务器
          </button>
        </div>

        {error && (
          <div className="card" style={{ padding: '10px 12px', borderColor: 'var(--danger)', color: 'var(--danger)', fontSize: 12.5 }}>
            {error}
          </div>
        )}

        {showAdd && (
          <form className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }} onSubmit={handleSave}>
            <div className="grid-2">
              <div>
                <label className="field-label">服务器名称</label>
                <input className="input" placeholder="如：filesystem / github / stories-in-wx" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label className="field-label">传输类型</label>
                <select className="select" value={form.transport} onChange={(e) => setForm({ ...form, transport: e.target.value })}>
                  <option value="stdio">stdio（本机命令行进程）</option>
                  <option value="http">Streamable HTTP</option>
                  <option value="sse">SSE</option>
                </select>
              </div>
            </div>

            {form.transport === 'stdio' ? (
              <div className="grid-2">
                <div>
                  <label className="field-label">启动命令 (command)</label>
                  <input className="input" placeholder="如：npx / uvx / node" value={form.command} onChange={(e) => setForm({ ...form, command: e.target.value })} required />
                </div>
                <div>
                  <label className="field-label">参数（空格分隔）</label>
                  <input className="input" placeholder="如：-y @modelcontextprotocol/server-filesystem ." value={form.args} onChange={(e) => setForm({ ...form, args: e.target.value })} />
                </div>
              </div>
            ) : (
              <div>
                <label className="field-label">远程端点 URL</label>
                <input className="input" placeholder="https://example.com/mcp" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} required />
              </div>
            )}

            <details className="advanced-disclosure">
              <summary style={{ padding: '9px 12px', fontSize: 12.5 }}>
                <span>高级：环境变量（支持 {'${secret:KEY}'}）</span>
              </summary>
              <div className="advanced-body" style={{ padding: 12 }}>
                <textarea className="textarea" rows={3} placeholder="GITHUB_TOKEN=${secret:GITHUB_TOKEN}" value={form.envText} onChange={(e) => setForm({ ...form, envText: e.target.value })} />
              </div>
            </details>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setShowAdd(false)}>
                取消
              </button>
              <button type="submit" className="btn btn-primary">
                保存并连接
              </button>
            </div>
          </form>
        )}

        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          {/* 左侧服务器列表 */}
          <div style={{ width: 320, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {servers.length === 0 && (
              <div className="card" style={{ padding: 20, color: 'var(--text-muted)', textAlign: 'center', fontSize: 12.8 }}>
                尚未配置任何 MCP 服务器。
              </div>
            )}
            {servers.map((s) => (
              <div
                key={s.name}
                className="card"
                onClick={() => {
                  setSelectedServer(s.name);
                  setSelectedTool(null);
                  setToolRunOutput(null);
                }}
                style={{
                  padding: 13,
                  cursor: 'pointer',
                  borderColor: selectedServer === s.name ? 'var(--accent)' : 'var(--border)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600 }}>
                    <Plug size={14} style={{ color: s.status === 'connected' ? 'var(--success)' : 'var(--text-muted)' }} />
                    <span>{s.name}</span>
                  </div>
                  <span className={`tag ${s.status === 'connected' ? 'tag-success' : s.status === 'error' ? 'tag-danger' : ''}`}>
                    {s.status === 'connected' ? `已连接 · ${s.toolCount} 工具` : s.status === 'disabled' ? '已停用' : s.status}
                  </span>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 6, wordBreak: 'break-all' }}>
                  {s.transport === 'stdio' ? `${s.command} ${(s.args || []).join(' ')}` : s.url}
                </div>
                {s.error && <div style={{ fontSize: 11.5, color: 'var(--danger)', marginTop: 5 }}>{s.error}</div>}
                <div style={{ display: 'flex', gap: 6, marginTop: 10 }} onClick={(e) => e.stopPropagation()}>
                  <button
                    className="btn btn-sm"
                    disabled={busy === s.name}
                    onClick={() => handleProbe(s.name)}
                  >
                    <RefreshCw size={12} /> {busy === s.name ? '探测中…' : '重连 / 探测'}
                  </button>
                  <button
                    className="btn btn-sm"
                    onClick={async () => {
                      await rpc('mcp:toggle', { name: s.name, enabled: !s.enabled });
                      load();
                    }}
                  >
                    <Power size={12} /> {s.enabled ? '停用' : '启用'}
                  </button>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={async () => {
                      await rpc('mcp:remove', { name: s.name });
                      load();
                    }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* 右侧：工具列表 + JSON Schema + 在线单工具调试台 */}
          <div className="card" style={{ flex: 1, minWidth: 340, padding: 16 }}>
            {!activeSrv ? (
              <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 28 }}>
                选择一台 MCP 服务器查看已发现工具与在线调试。
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ fontWeight: 620, fontSize: 14.5 }}>
                  {activeSrv.name} · 可用工具（{activeSrv.tools.length}）
                </div>
                {activeSrv.tools.length === 0 ? (
                  <div style={{ color: 'var(--text-muted)', fontSize: 12.8 }}>
                    暂未获取到工具列表，请点击左侧「重连 / 探测」。
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                    {activeSrv.tools.map((t) => (
                      <button
                        key={t.name}
                        className={`btn btn-sm ${selectedTool?.name === t.name ? 'btn-primary' : ''}`}
                        onClick={() => {
                          setSelectedTool(t);
                          setToolArgsJson('{}');
                          setToolRunOutput(null);
                        }}
                      >
                        <Terminal size={12} /> {t.name}
                      </button>
                    ))}
                  </div>
                )}

                {selectedTool && (
                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{selectedTool.name}</div>
                    {selectedTool.description && (
                      <div style={{ fontSize: 12.8, color: 'var(--text-secondary)' }}>{selectedTool.description}</div>
                    )}
                    <details>
                      <summary style={{ cursor: 'pointer', fontSize: 12, color: 'var(--text-muted)' }}>查看 Input JSON Schema</summary>
                      <pre
                        style={{
                          marginTop: 6,
                          padding: 10,
                          borderRadius: 8,
                          background: 'var(--bg-canvas)',
                          fontSize: 11.5,
                          overflowX: 'auto',
                        }}
                      >
                        {JSON.stringify(selectedTool.inputSchema, null, 2)}
                      </pre>
                    </details>
                    <div>
                      <label className="field-label">在线调试入参 (JSON)</label>
                      <textarea className="textarea" rows={4} value={toolArgsJson} onChange={(e) => setToolArgsJson(e.target.value)} />
                    </div>
                    <div>
                      <button className="btn btn-primary btn-sm" disabled={busy === 'run_tool'} onClick={handleRunTool}>
                        <Play size={12} /> {busy === 'run_tool' ? '执行中…' : '立即运行工具'}
                      </button>
                    </div>
                    {toolRunOutput && (
                      <pre
                        style={{
                          margin: 0,
                          padding: 12,
                          borderRadius: 9,
                          background: 'var(--bg-canvas)',
                          border: `1px solid ${toolRunOutput.isError ? 'var(--danger)' : 'var(--border)'}`,
                          fontFamily: 'var(--font-mono)',
                          fontSize: 12,
                          whiteSpace: 'pre-wrap',
                          maxHeight: 280,
                          overflow: 'auto',
                        }}
                      >
                        {toolRunOutput.text}
                      </pre>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
