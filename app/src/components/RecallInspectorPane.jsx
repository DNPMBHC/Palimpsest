import React, { useState } from 'react';
import { Search, Sparkles, GitFork, RefreshCw, ExternalLink } from 'lucide-react';
import { rpc } from '../api/transport.js';

export default function RecallInspectorPane({ onOpenFile }) {
  const [query, setQuery] = useState('');
  const [topK, setTopK] = useState(8);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [rebuilding, setRebuilding] = useState(false);

  const runSearch = async (e) => {
    e?.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await rpc('memory:search', { query, topK: Number(topK) || 8 });
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  const rebuildIndex = async () => {
    setRebuilding(true);
    try {
      await rpc('memory:rebuildIndex');
      if (query.trim()) await runSearch();
    } finally {
      setRebuilding(false);
    }
  };

  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <form className="card" style={{ padding: 14, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }} onSubmit={runSearch}>
        <Search size={16} style={{ color: 'var(--text-muted)' }} />
        <input
          className="input"
          style={{ flex: 1, minWidth: 240 }}
          placeholder="输入任意中文/英文问题，透视 FTS5 trigram + 向量 + HippoRAG 2 PPR 三路混合打分..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select className="select" style={{ width: 105 }} value={topK} onChange={(e) => setTopK(Number(e.target.value))}>
          <option value={5}>Top 5</option>
          <option value={8}>Top 8</option>
          <option value={12}>Top 12</option>
        </select>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? '检索中...' : '执行混合召回'}
        </button>
        <button type="button" className="btn" onClick={rebuildIndex} disabled={rebuilding} title="从 Markdown 重建全部 SQLite 索引">
          <RefreshCw size={13} />
          {rebuilding ? '重建中...' : '重建索引'}
        </button>
      </form>

      {result && (
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <span className="tag tag-accent">耗时 {result.debug?.elapsedMs ?? 0} ms</span>
          <span className="tag">
            向量通道：{result.debug?.vectorMode === 'dense-embedding' ? '外部稠密 Embedding' : '内置中文 Bigram TF-IDF（零依赖）'}
          </span>
          <span className="tag">
            命中 {result.results?.length || 0} / 候选 {result.totalCandidates || 0}（约 {result.usedTokens || 0} tokens）
          </span>
        </div>
      )}

      <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 14, overflow: 'hidden' }}>
        <div className="card" style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {!result && (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 36 }}>
              在这里输入问题，直观检验 Palimpsest 四层记忆引擎是如何通过精确词、语义向量与图谱多跳联想协同召回记忆片段的。
            </div>
          )}
          {result && result.results.length === 0 && (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 24 }}>未命中任何记忆片段。</div>
          )}
          {(result?.results || []).map((r, idx) => (
            <div
              key={`${r.id}-${idx}`}
              style={{
                padding: 12,
                borderRadius: 10,
                border: `1px solid ${r.viaGraphAssociation ? 'var(--accent-border)' : 'var(--border)'}`,
                background: 'var(--bg-surface-2)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontFamily: 'var(--font-mono)', fontSize: 12.2 }}>
                  <span className="tag tag-accent">#{idx + 1}</span>
                  <strong>{r.path}</strong>
                  <span style={{ color: 'var(--text-muted)' }}>L{r.lineStart}-L{r.lineEnd}</span>
                  {r.viaGraphAssociation && (
                    <span className="tag tag-accent">
                      <GitFork size={11} /> 图谱联想召回
                    </span>
                  )}
                </div>
                <button className="btn btn-sm btn-ghost" onClick={() => onOpenFile?.(r.path)}>
                  打开原文件 <ExternalLink size={12} />
                </button>
              </div>
              {r.heading && <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>章节：{r.heading}</div>}
              <div style={{ display: 'flex', gap: 8, marginTop: 7, flexWrap: 'wrap', fontSize: 11.2 }}>
                <span className="tag">RRF 综合分: {r.rrfScore.toFixed(5)}</span>
                <span className="tag">FTS5: {r.ftsRank ? `#${r.ftsRank} (${r.ftsScore})` : '—'}</span>
                <span className="tag">向量: {r.vecRank ? `#${r.vecRank} (${r.vecScore})` : '—'}</span>
                <span className="tag">PPR 图谱: {r.pprRank ? `#${r.pprRank} (${r.pprScore})` : '—'}</span>
              </div>
              {r.pprPath && (
                <div style={{ marginTop: 6, fontSize: 11.5, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Sparkles size={12} /> HippoRAG 2 传播路径：{r.pprPath}
                </div>
              )}
              <pre
                style={{
                  margin: '8px 0 0',
                  padding: 10,
                  borderRadius: 8,
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11.8,
                  whiteSpace: 'pre-wrap',
                  maxHeight: 160,
                  overflow: 'auto',
                }}
              >
                {r.snippet}
              </pre>
            </div>
          ))}
        </div>

        {/* 右侧：HippoRAG 2 种子激活与 PPR 扩散排名 */}
        {result?.debug && (
          <div className="card" style={{ width: 300, flexShrink: 0, padding: 14, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 12.8, marginBottom: 8 }}>种子文件（FTS5 + 向量激活）</div>
              {(result.debug.seeds || []).length === 0 ? (
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>无直接命中种子</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {result.debug.seeds.map((s) => (
                    <div key={s.path} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontFamily: 'var(--font-mono)' }}>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.path}</span>
                      <span style={{ color: 'var(--text-muted)' }}>{s.score}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div style={{ fontWeight: 600, fontSize: 12.8, marginBottom: 8 }}>HippoRAG 2 · PPR 图谱稳态排名</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {(result.debug.pprTop || []).map((p) => (
                  <div key={p.path} style={{ padding: '7px 9px', borderRadius: 8, background: 'var(--bg-surface-2)', fontSize: 11.8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)' }}>
                      <span>{p.path}</span>
                      <span style={{ color: 'var(--accent)' }}>{p.score}</span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      {p.isSeed ? '种子源节点' : p.via ? `扩散自 ${p.via}` : '图谱间接扩散'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
