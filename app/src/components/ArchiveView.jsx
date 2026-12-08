import React, { useEffect, useState } from 'react';
import { Archive } from 'lucide-react';
import { rpc } from '../api/transport.js';
import Markdown from './Markdown.jsx';

export default function ArchiveView() {
  const [list, setList] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    rpc('archives:list').then((items) => {
      setList(items);
      if (items.length > 0) {
        rpc('archives:read', { id: items[0].id }).then(setSelected).catch(() => {});
      }
    });
  }, []);

  return (
    <div className="memory-page">
      <div className="memory-subbar">
        <div style={{ fontWeight: 620, fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Archive size={16} /> 历史对话归档（只读兼容浏览）
        </div>
        <span className="tag">{list.length} 份归档</span>
      </div>

      <div className="memory-split">
        <div className="card" style={{ width: 290, flexShrink: 0, overflowY: 'auto', padding: 10, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {list.length === 0 && <div style={{ color: 'var(--text-muted)', padding: 14, fontSize: 12.5 }}>当前数据目录暂无历史归档 JSON。</div>}
          {list.map((a) => (
            <button
              key={a.id}
              className={`nav-item ${selected?.id === a.id ? 'active' : ''}`}
              style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}
              onClick={() => rpc('archives:read', { id: a.id }).then(setSelected)}
            >
              <span style={{ fontWeight: 550 }}>{a.title}</span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{a.messageCount} 条消息</span>
            </button>
          ))}
        </div>

        <div className="card" style={{ flex: 1, minWidth: 0, overflowY: 'auto', padding: 18 }}>
          {!selected ? (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 36 }}>选择左侧历史归档以查看对话内容。</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontWeight: 650, fontSize: 16, paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>{selected.title}</div>
              {(selected.messages || []).slice(0, 200).map((m, idx) => {
                const role = m.role || m.message_type || 'message';
                const text = typeof m.content === 'string' ? m.content : m.text || JSON.stringify(m.content || '');
                return (
                  <div
                    key={idx}
                    style={{
                      padding: '10px 13px',
                      borderRadius: 10,
                      background: role.includes('user') ? 'var(--bg-surface-2)' : 'transparent',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{role}</div>
                    <Markdown content={text} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
