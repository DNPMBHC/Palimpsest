import React, { useEffect, useState } from 'react';
import { Clock, Plus, RefreshCw, History, Trash2, ArrowRight } from 'lucide-react';
import { rpc } from '../api/transport.js';

export default function TemporalFactsPane({ onOpenFile }) {
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');
  const [facts, setFacts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lineage, setLineage] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ subject: '', predicate: '', object: '', validFrom: '', sourcePath: 'MEMORY.md', sourceQuote: '' });

  const load = async () => {
    setLoading(true);
    try {
      const list = await rpc('facts:list', { status, query, limit: 150 });
      setFacts(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status, query]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.predicate.trim() || !form.object.trim()) return;
    await rpc('facts:upsert', form);
    setForm({ subject: '', predicate: '', object: '', validFrom: '', sourcePath: 'MEMORY.md', sourceQuote: '' });
    setShowAdd(false);
    load();
  };

  const handleExtract = async () => {
    await rpc('facts:extractHeuristic');
    load();
  };

  const openLineage = async (id) => {
    const chain = await rpc('facts:lineage', { id });
    setLineage(chain);
  };

  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card" style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div className="seg-control">
          {[
            ['all', '全部'],
            ['active', '当前有效'],
            ['superseded', '已被取代'],
            ['archived', '已归档'],
          ].map(([k, label]) => (
            <button key={k} className={`seg-btn ${status === k ? 'active' : ''}`} onClick={() => setStatus(k)}>
              {label}
            </button>
          ))}
        </div>
        <input
          className="input"
          style={{ maxWidth: 260 }}
          placeholder="筛选主体、属性、内容或出处..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button className="btn btn-sm" onClick={handleExtract} title="从 Markdown 记忆文件中启发式抽取结构化事实">
            <RefreshCw size={13} />
            从 Markdown 扫描补充
          </button>
          <button className="btn btn-sm btn-primary" onClick={() => setShowAdd((v) => !v)}>
            <Plus size={13} />
            记录 / 演化事实
          </button>
        </div>
      </div>

      {showAdd && (
        <form className="card" style={{ padding: 14, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }} onSubmit={handleAdd}>
          <div>
            <label className="field-label">实体主语 (Subject)</label>
            <input className="input" placeholder="如：用户 / 书衍项目" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
          </div>
          <div>
            <label className="field-label">关系 / 属性 (Predicate)</label>
            <input className="input" placeholder="如：当前阶段 / 偏好" value={form.predicate} onChange={(e) => setForm({ ...form, predicate: e.target.value })} required />
          </div>
          <div>
            <label className="field-label">事实内容 (Object)</label>
            <input className="input" placeholder="若同名主语+属性已存在，旧事实将自动标为 superseded" value={form.object} onChange={(e) => setForm({ ...form, object: e.target.value })} required />
          </div>
          <div>
            <label className="field-label">生效日期 (valid_from)</label>
            <input className="input" placeholder="YYYY-MM-DD（可留空）" value={form.validFrom} onChange={(e) => setForm({ ...form, validFrom: e.target.value })} />
          </div>
          <div>
            <label className="field-label">出处记忆文件</label>
            <input className="input" value={form.sourcePath} onChange={(e) => setForm({ ...form, sourcePath: e.target.value })} />
          </div>
          <div>
            <label className="field-label">原话佐证 (Provenance)</label>
            <input className="input" placeholder="可选引用原句" value={form.sourceQuote} onChange={(e) => setForm({ ...form, sourceQuote: e.target.value })} />
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="btn btn-sm" onClick={() => setShowAdd(false)}>
              取消
            </button>
            <button type="submit" className="btn btn-sm btn-primary">
              保存双时态事实
            </button>
          </div>
        </form>
      )}

      <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 14, overflow: 'hidden' }}>
        <div className="card" style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {loading && <div style={{ color: 'var(--text-muted)', padding: 12 }}>加载中...</div>}
          {!loading && facts.length === 0 && (
            <div style={{ color: 'var(--text-muted)', padding: 24, textAlign: 'center' }}>
              暂无匹配的双时态事实。对话沉淀、运行梦境或点击右上角「从 Markdown 扫描补充」均可自动填充。
            </div>
          )}
          {facts.map((f) => (
            <div
              key={f.id}
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                border: '1px solid var(--border)',
                background: f.status === 'superseded' ? 'transparent' : 'var(--bg-surface-2)',
                opacity: f.status === 'superseded' ? 0.68 : 1,
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className={`tag ${f.status === 'active' ? 'tag-success' : f.status === 'superseded' ? 'tag-warning' : ''}`}>
                    {f.status === 'active' ? '有效' : f.status === 'superseded' ? '已被取代' : '归档'}
                  </span>
                  <strong>{f.subject}</strong>
                  <span style={{ color: 'var(--text-muted)' }}>·</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{f.predicate}</span>
                </div>
                <div style={{ marginTop: 6, fontSize: 13.5, textDecoration: f.status === 'superseded' ? 'line-through' : 'none' }}>
                  {f.object}
                </div>
                <div style={{ marginTop: 5, fontSize: 11.5, color: 'var(--text-muted)', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={11} />
                    {f.valid_from || f.recorded_at?.slice(0, 10)}
                    {f.valid_to ? ` → ${f.valid_to}` : ' → 至今'}
                  </span>
                  <button
                    className="btn-ghost"
                    style={{ padding: 0, border: 'none', color: 'var(--accent)', fontSize: 11.5, cursor: 'pointer', fontFamily: 'var(--font-mono)' }}
                    onClick={() => onOpenFile?.(f.source_path)}
                  >
                    出处: {f.source_path}
                  </button>
                </div>
                {f.source_quote && (
                  <div style={{ marginTop: 4, fontSize: 11.5, color: 'var(--text-muted)', fontStyle: 'italic' }}>
                    “{f.source_quote}”
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                <button className="icon-btn" title="查看演化链" onClick={() => openLineage(f.id)}>
                  <History size={14} />
                </button>
                <button
                  className="icon-btn"
                  title="删除"
                  onClick={async () => {
                    await rpc('facts:delete', { id: f.id });
                    load();
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {lineage && (
          <div className="card" style={{ width: 320, flexShrink: 0, padding: 14, overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontWeight: 600, fontSize: 13 }}>事实演化链（Lineage）</span>
              <button className="btn btn-sm btn-ghost" onClick={() => setLineage(null)}>
                关闭
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {lineage.map((item, idx) => (
                <div key={item.id} style={{ padding: 10, borderRadius: 9, background: 'var(--bg-surface-2)', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                    <span>v{idx + 1} · {item.valid_from || item.recorded_at?.slice(0, 10)}</span>
                    <span>{item.status === 'active' ? '当前' : '历史'}</span>
                  </div>
                  <div style={{ marginTop: 4, fontSize: 12.8 }}>{item.object}</div>
                  {idx < lineage.length - 1 && (
                    <div style={{ marginTop: 6, color: 'var(--accent)', fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <ArrowRight size={11} /> 被新事实取代
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
