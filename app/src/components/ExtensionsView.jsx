import React, { useState } from 'react';
import { Plug, Sparkles, KeyRound } from 'lucide-react';
import ConnectionsView from './ConnectionsView.jsx';
import SkillsView from './SkillsView.jsx';
import VaultView from './VaultView.jsx';

/**
 * 统一「扩展工具」页：将 MCP 连接 / 本地技能 Skills / 凭据库 Vault 收纳至清晰 3 Tab，
 * 让一级侧栏保持极简清爽。
 */
export default function ExtensionsView({ onSkillsChanged }) {
  const [tab, setTab] = useState('mcp'); // mcp | skills | vault

  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div
        style={{
          padding: '12px 28px 0',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div className="seg-control" style={{ marginBottom: 10 }}>
          <button className={`seg-btn ${tab === 'mcp' ? 'active' : ''}`} onClick={() => setTab('mcp')}>
            <Plug size={13} /> MCP 连接
          </button>
          <button className={`seg-btn ${tab === 'skills' ? 'active' : ''}`} onClick={() => setTab('skills')}>
            <Sparkles size={13} /> 技能 Skills
          </button>
          <button className={`seg-btn ${tab === 'vault' ? 'active' : ''}`} onClick={() => setTab('vault')}>
            <KeyRound size={13} /> 凭据库 Vault
          </button>
        </div>
      </div>

      {tab === 'mcp' && <ConnectionsView />}
      {tab === 'skills' && <SkillsView onSkillsChanged={onSkillsChanged} />}
      {tab === 'vault' && <VaultView />}
    </div>
  );
}
