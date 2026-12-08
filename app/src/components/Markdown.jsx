import React, { useMemo } from 'react';
import { marked } from 'marked';
import hljs from 'highlight.js';

const renderer = new marked.Renderer();
renderer.code = function ({ text, lang }) {
  const language = lang && hljs.getLanguage(lang) ? lang : null;
  const highlighted = language ? hljs.highlight(text, { language }).value : hljs.highlightAuto(text).value;
  return `<pre><code class="hljs language-${language || 'plaintext'}">${highlighted}</code></pre>`;
};

marked.setOptions({ gfm: true, breaks: true, renderer });

function stripFrontmatter(raw = '') {
  const text = String(raw || '').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { metaLines: [], body: text };
  const metaLines = m[1]
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  return { metaLines, body: m[2] };
}

export default function Markdown({ content = '', currentPath = '', onOpenMemoryLink }) {
  const { metaLines, html } = useMemo(() => {
    const { metaLines: ml, body } = stripFrontmatter(content);
    return { metaLines: ml, html: marked.parse(body || '') };
  }, [content]);

  const handleClick = (e) => {
    const anchor = e.target.closest('a');
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    if (!href) return;
    if (/^(https?:|mailto:)/i.test(href)) {
      e.preventDefault();
      window.open(href, '_blank', 'noopener,noreferrer');
      return;
    }
    if (onOpenMemoryLink && /\.md(#.*)?$/i.test(href)) {
      e.preventDefault();
      const targetRaw = href.split('#')[0];
      const baseParts = currentPath ? currentPath.split('/').slice(0, -1) : [];
      const relParts = targetRaw.startsWith('/') ? targetRaw.slice(1).split('/') : [...baseParts, ...targetRaw.split('/')];
      const norm = [];
      for (const p of relParts) {
        if (!p || p === '.') continue;
        if (p === '..') norm.pop();
        else norm.push(p);
      }
      onOpenMemoryLink(norm.join('/'));
    }
  };

  return (
    <div className="md-body" onClick={handleClick}>
      {metaLines.length > 0 && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 6,
            padding: '7px 10px',
            marginBottom: 12,
            borderRadius: 8,
            background: 'var(--bg-surface-2)',
            border: '1px solid var(--border)',
            fontSize: 11.5,
            color: 'var(--text-secondary)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          {metaLines.map((line, i) => (
            <span key={i} className="tag">
              {line}
            </span>
          ))}
        </div>
      )}
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
