#!/usr/bin/env node
/**
 * Palimpsest 桌面端开发启动器：
 * - 前端使用 Vite HMR 实时热更新
 * - 监听 core/、server/、app/electron/ 代码修改并自动优雅重启 Electron 主进程
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const env = { ...process.env, PATH: `/opt/homebrew/bin:/usr/local/bin:${process.env.PATH || ''}` };
const VITE_PORT = 5175;
const DEV_URL = `http://127.0.0.1:${VITE_PORT}`;

const vite = spawn(
  path.join(ROOT, 'node_modules', '.bin', 'vite'),
  ['--config', 'app/vite.config.mjs', '--port', String(VITE_PORT), '--strictPort'],
  { cwd: ROOT, stdio: 'inherit', env }
);

async function waitForVite() {
  for (let i = 0; i < 60; i += 1) {
    try {
      const res = await fetch(DEV_URL);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('Vite dev server 启动超时');
}

let electronProc = null;
let restartTimer = null;

function launchElectron() {
  if (electronProc) {
    electronProc.removeAllListeners('exit');
    electronProc.kill('SIGTERM');
    electronProc = null;
  }
  const bin = path.join(ROOT, 'node_modules', '.bin', 'electron');
  electronProc = spawn(bin, [path.join(ROOT, 'app/electron/main.cjs')], {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...env, PALIMPSEST_DEV_URL: DEV_URL },
  });
}

await waitForVite();
launchElectron();

// 监听内核与主进程文件变动自动重启 Electron
const watchDirs = [path.join(ROOT, 'core'), path.join(ROOT, 'server'), path.join(ROOT, 'app/electron')];
for (const dir of watchDirs) {
  if (!fs.existsSync(dir)) continue;
  fs.watch(dir, { recursive: true }, (_event, filename) => {
    if (!filename || !/\.(mjs|cjs|js)$/.test(filename)) return;
    clearTimeout(restartTimer);
    restartTimer = setTimeout(() => {
      console.log(`\n[Palimpsest Dev] 检测到 ${filename} 变更，正在自动重启 Electron 主进程…`);
      launchElectron();
    }, 350);
  });
}

const cleanup = () => {
  electronProc?.kill('SIGTERM');
  vite?.kill('SIGTERM');
  process.exit(0);
};
process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
