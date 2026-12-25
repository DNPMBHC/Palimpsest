#!/usr/bin/env node
/**
 * Palimpsest 插件独立开发预览器（模拟 DeepSeek Harness 客户端 __ModuleLoader__ + 亮/暗主题切换）
 * 用法：
 *   npm run preview                     # 启动预览 (默认 http://127.0.0.1:4320)
 *   npm run dev                         # 启用源码监听：修改 plugin/ 或 core/memory/ 自动增量重建 lib/
 *   PALIMPSEST_MEMORY_DIR=... npm run preview
 */
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';
import { PalimpsestRuntime } from '../plugin/host/index.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT || 4320);
const WATCH = process.argv.includes('--watch');

// 1. 先确保 lib/index.js 与 lib/client.js 存在（并在 --watch 模式下后台持续自动重建）
let buildWatcher = null;
if (WATCH) {
  buildWatcher = spawn(process.execPath, [path.join(ROOT, 'scripts/build-plugin.mjs'), '--watch'], {
    cwd: ROOT,
    stdio: 'inherit',
  });
  process.on('exit', () => buildWatcher?.kill());
} else if (!fs.existsSync(path.join(ROOT, 'lib/client.js'))) {
  const res = await new Promise((resolve) => {
    const p = spawn(process.execPath, [path.join(ROOT, 'scripts/build-plugin.mjs')], { cwd: ROOT, stdio: 'inherit' });
    p.on('exit', resolve);
  });
  if (res !== 0) process.exit(res || 1);
}

// 2. 一次性打包 React + ReactDOM 到内存，供预览页的 window.__ModuleLoader__ 提供共享宿主模块
const reactBundle = await esbuild.build({
  stdin: {
    contents: `
      import * as React from 'react';
      import * as JsxRuntime from 'react/jsx-runtime';
      import * as ReactDOM from 'react-dom';
      import * as ReactDOMClient from 'react-dom/client';
      window.__PREVIEW_VENDOR__ = {
        'react': React,
        'react/jsx-runtime': JsxRuntime,
        'react-dom': ReactDOM,
        'react-dom/client': ReactDOMClient,
      };
    `,
    resolveDir: ROOT,
  },
  bundle: true,
  write: false,
  format: 'iife',
  platform: 'browser',
  define: { 'process.env.NODE_ENV': '"development"' },
});
const vendorJs = reactBundle.outputFiles[0].text;

// 3. 初始化真实 PalimpsestRuntime
const runtime = new PalimpsestRuntime({
  stateDir: process.env.PALIMPSEST_STATE_DIR || path.join(ROOT, '.preview-state'),
  memoryDir: process.env.PALIMPSEST_MEMORY_DIR || '',
});
await runtime.init();

const HTML = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Palimpsest · DeepSeek Harness 插件预览</title>
  <style>
    html, body, #root { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; }
    body { font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif; background: #f7f8fa; }
    body[data-ds-dark-theme] { background: #141518; }
    .preview-shell { display: flex; width: 100%; height: 100%; }
    .preview-rail {
      width: 224px; flex-shrink: 0; border-right: 1px solid rgba(15,23,42,0.08);
      background: #f5f6f8; padding: 14px 12px; display: flex; flex-direction: column; gap: 6px;
    }
    body[data-ds-dark-theme] .preview-rail { background: #18191d; border-color: rgba(255,255,255,0.08); color: #eceef2; }
    .preview-brand { font-weight: 600; font-size: 13.5px; padding: 6px 10px 12px; display: flex; align-items: center; justify-content: space-between; }
    .preview-nav-item {
      display: flex; align-items: center; gap: 9px; padding: 8px 10px; border-radius: 8px;
      font-size: 13px; background: rgba(0,0,0,0.06); color: inherit; border: none; cursor: pointer; text-align: left;
    }
    body[data-ds-dark-theme] .preview-nav-item { background: rgba(255,255,255,0.08); }
    .preview-theme-btn {
      margin-top: auto; padding: 7px 10px; border-radius: 8px; border: 1px solid rgba(128,134,150,0.22);
      background: transparent; color: inherit; cursor: pointer; font-size: 12px;
    }
    .preview-main { flex: 1; min-width: 0; height: 100%; }
  </style>
</head>
<body>
  <div id="root"></div>
  <script src="/vendor.js"></script>
  <script>
    const registry = new Map();
    window.__ModuleLoader__ = {
      load(mod) {
        const exports = mod.factory((id) => {
          if (window.__PREVIEW_VENDOR__[id]) return window.__PREVIEW_VENDOR__[id];
          throw new Error('Preview host missing module: ' + id);
        });
        registry.set(mod.id, exports);
      },
      get(id) { return registry.get(id); }
    };
  </script>
  <script src="/plugin-client.js"></script>
  <script>
    (function boot() {
      const React = window.__PREVIEW_VENDOR__['react'];
      const { createRoot } = window.__PREVIEW_VENDOR__['react-dom/client'];
      const mod = window.__ModuleLoader__.get('palimpsest');
      const registered = { main: null, nav: null, navLabel: '记忆中心' };
      const mockCtx = {
        effect(fn) { fn(); return () => {}; },
        locale: {
          register() { return () => {}; },
          bind() { return (k) => (k === 'panel' ? '记忆中心' : k); }
        },
        slots: {
          inject(_name, fn) { return fn(); },
          register(meta, Comp) {
            if (meta.name === 'main') registered.main = Comp;
            if (meta.name === 'sidebar.panellist') {
              registered.nav = Comp;
              if (typeof meta.label === 'function') registered.navLabel = meta.label();
            }
            return () => {};
          }
        }
      };
      mod.apply(mockCtx);

      function PreviewApp() {
        const [dark, setDark] = React.useState(false);
        React.useEffect(() => {
          if (dark) document.body.setAttribute('data-ds-dark-theme', 'true');
          else document.body.removeAttribute('data-ds-dark-theme');
        }, [dark]);
        const MainComp = registered.main;
        const NavIcon = registered.nav;
        return React.createElement('div', { className: 'preview-shell' },
          React.createElement('aside', { className: 'preview-rail' },
            React.createElement('div', { className: 'preview-brand' },
              React.createElement('span', null, 'DeepSeek Harness'),
              React.createElement('span', { style: { fontSize: 11, opacity: 0.55 } }, '插件预览')
            ),
            React.createElement('button', { className: 'preview-nav-item' },
              NavIcon ? React.createElement(NavIcon) : null,
              React.createElement('span', null, registered.navLabel)
            ),
            React.createElement('button', {
              className: 'preview-theme-btn',
              onClick: () => setDark((v) => !v)
            }, dark ? '切换为浅色主题' : '切换为深色主题')
          ),
          React.createElement('main', { className: 'preview-main' },
            MainComp ? React.createElement(MainComp) : null
          )
        );
      }

      createRoot(document.getElementById('root')).render(React.createElement(PreviewApp));
    })();
  </script>
</body>
</html>`;

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  if (req.method === 'GET' && url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(HTML);
    return;
  }
  if (req.method === 'GET' && url.pathname === '/vendor.js') {
    res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
    res.end(vendorJs);
    return;
  }
  if (req.method === 'GET' && url.pathname === '/plugin-client.js') {
    res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(fs.readFileSync(path.join(ROOT, 'lib/client.js'), 'utf8'));
    return;
  }
  if (req.method === 'POST' && url.pathname === '/api/palimpsest/backup/upload') {
    let tmpFile = '';
    try {
      const rawName = req.headers['x-palimpsest-filename'] || url.searchParams.get('filename') || 'backup.palimpsest.zip';
      let filename = 'backup.palimpsest.zip';
      try { filename = decodeURIComponent(String(rawName)); } catch { filename = String(rawName); }
      if (!/\.zip$/i.test(filename)) throw new Error('仅支持 .palimpsest.zip / .zip 格式的智能体备份包');
      tmpFile = path.join(os.tmpdir(), `palimpsest-backup-${crypto.randomUUID()}.zip`);
      await pipeline(req, fs.createWriteStream(tmpFile));
      const result = await runtime.registerBackupFile(tmpFile, { filename, isTempFile: true });
      tmpFile = '';
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, result }));
    } catch (err) {
      if (tmpFile) { try { fs.rmSync(tmpFile, { force: true }); } catch { /* ignore */ } }
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, error: err?.message || String(err) }));
    }
    return;
  }
  if (req.method === 'POST' && url.pathname === '/api/palimpsest/rpc') {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    try {
      const body = JSON.parse(raw || '{}');
      const result = await runtime.handleRpc(body.method, body.params || {});
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, result }));
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, error: err?.message || String(err) }));
    }
    return;
  }
  res.writeHead(404);
  res.end('Not Found');
});

server.listen(PORT, '127.0.0.1', () => {
  const def = runtime.manager.getBodyMeta(runtime.manager.config.defaultBodyId);
  console.log(`🚀 Palimpsest 插件预览已就绪: http://127.0.0.1:${PORT}`);
  console.log(`   默认记忆体: ${def?.name} (${def?.memoryDir})`);
});
