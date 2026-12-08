import React, { useEffect, useState } from 'react';
import { FolderCode, FolderOpen, ArrowUp } from 'lucide-react';
import { rpc, pickDirectory } from '../api/transport.js';

export default function ComputerView({ bootstrap, onRefreshBootstrap }) {
  const [curPath, setCurPath] = useState('');
  const [listing, setListing] = useState({ root: '', relPath: '.', entries: [] });
  const [preview, setPreview] = useState(null);

  const load = async (p = '') => {
    const res = await rpc('workspace:list', { path: p });
    setListing(res);
    setCurPath(p);
  };

  useEffect(() => {
    load('');
  }, [bootstrap?.workspaceDir]);

  const chooseDir = async () => {
    const picked = await pickDirectory('选择智能体本地工作区目录');
    if (picked) {
      await rpc('app:updateConfig', { workspaceDir: picked });
      await onRefreshBootstrap?.();
      load('');
    }
  };

  return (
    <div className="memory-page">
      <div className="memory-subbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FolderCode size={16} />
          <span style={{ fontWeight: 620 }}>本地工作区</span>
          <span className="tag" style={{ fontFamily: 'var(--font-mono)' }}>{listing.root}</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {curPath && (
            <button
              className="btn btn-sm"
              onClick={() => {
                const parent = curPath.split('/').slice(0, -1).join('/');
                load(parent);
              }}
            >
              <ArrowUp size={13} /> 上一级
            </button>
          )}
          <button className="btn btn-sm" onClick={chooseDir}>
            <FolderOpen size={13} /> 切换工作区目录
          </button>
        </div>
      </div>

      <div className="memory-split">
        <div className="card" style={{ width: 320, flexShrink: 0, overflowY: 'auto', padding: 10, display: 'flex', flexDirection: 'column', gap: 3 }}>
          {listing.entries.length === 0 && <div style={{ color: 'var(--text-muted)', padding: 16 }}>此目录为空。</div>}
          {listing.entries.map((e) => (
            <button
              key={e.path}
              className="nav-item"
              onClick={async () => {
                if (e.type === 'dir') {
                  load(e.path);
                } else {
                  const data = await rpc('workspace:read', { path: e.path });
                  setPreview(data);
                }
              }}
            >
              <span>{e.type === 'dir' ? '📁' : '📄'}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {e.name}
              </span>
            </button>
          ))}
        </div>

        <div className="card" style={{ flex: 1, minWidth: 0, overflowY: 'auto', padding: 16 }}>
          {!preview ? (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 36 }}>点击左侧文件以预览内容。</div>
          ) : (
            <>
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, marginBottom: 10 }}>{preview.path}</div>
              <pre style={{ margin: 0, fontFamily: 'var(--font-mono)', fontSize: 12, whiteSpace: 'pre-wrap' }}>{preview.content}</pre>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
