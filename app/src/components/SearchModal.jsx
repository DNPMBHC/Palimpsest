import React, { useEffect, useState } from 'react';
import { Search, Brain, Clock, MessageSquare, Archive } from 'lucide-react';
import ModalDialog from './ModalDialog.jsx';
import { rpc } from '../api/transport.js';

export default function SearchModal({ open, onClose, onOpenMemoryFile, onOpenConv }) {
  const [query, setQuery] = useState('');
  const [res, setRes] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (!query.trim()) {
      setRes(null);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        setRes(await rpc('app:globalSearch', { query }));
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query, open]);

  return (
    <ModalDialog open={open} onClose={onClose} title="全局搜索（记忆 + 时序事实 + 对话 + 归档）" width={720}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Search size={16} style={{ color: 'var(--text-muted)' }} />
          <input
            className="input"
            autoFocus
            placeholder="输入关键词，实时联动 FTS5 + 向量 + HippoRAG PPR 混合检索…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {loading && <div style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>搜索中…</div>}

        {res && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {res.memory?.length > 0 && (
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Brain size={13} /> 记忆片段（{res.memory.length}）
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {res.memory.map((m) => (
                    <button
                      key={`${m.id}-${m.path}`}
                      className="card"
                      style={{ padding: '9px 11px', textAlign: 'left', cursor: 'pointer', color: 'var(--text-primary)' }}
                      onClick={() => {
                        onOpenMemoryFile?.(m.path);
                        onClose?.();
                      }}
                    >
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600 }}>
                        {m.path} <span style={{ color: 'var(--text-muted)' }}>L{m.lineStart}-L{m.lineEnd}</span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3 }}>
                        {String(m.snippet || '').slice(0, 130)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {res.facts?.length > 0 && (
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Clock size={13} /> 时序事实（{res.facts.length}）
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {res.facts.map((f) => (
                    <div key={f.id} style={{ padding: '7px 10px', borderRadius: 8, background: 'var(--bg-surface-2)', fontSize: 12.5 }}>
                      <strong>{f.subject}</strong> · {f.predicate}：{f.object}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {res.conversations?.length > 0 && (
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <MessageSquare size={13} /> 历史对话（{res.conversations.length}）
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {res.conversations.map((c, i) => (
                    <button
                      key={i}
                      className="card"
                      style={{ padding: '8px 10px', textAlign: 'left', cursor: 'pointer', color: 'var(--text-primary)' }}
                      onClick={() => {
                        onOpenConv?.(c.convId);
                        onClose?.();
                      }}
                    >
                      <div style={{ fontWeight: 560, fontSize: 12.5 }}>{c.title}</div>
                      <div style={{ fontSize: 11.8, color: 'var(--text-secondary)' }}>{c.snippet}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {res.archives?.length > 0 && (
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Archive size={13} /> 归档（{res.archives.length}）
                </div>
                {res.archives.map((a) => (
                  <div key={a.id} style={{ fontSize: 12.5, padding: '6px 8px' }}>
                    {a.title} — {a.snippet}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </ModalDialog>
  );
}
