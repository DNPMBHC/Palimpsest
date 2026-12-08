#!/usr/bin/env node
/**
 * Web 开发模式：后端 node --watch 自动重启 + 前端 Vite HMR 热更新
 */
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const env = { ...process.env, PATH: `/opt/homebrew/bin:/usr/local/bin:${process.env.PATH || ''}` };

const backend = spawn(
  process.execPath,
  ['--watch', '--watch-path=core', '--watch-path=server', '--watch-path=scripts', 'scripts/serve.mjs', '--port', '4318'],
  { cwd: root, stdio: 'inherit', env }
);

const vite = spawn(
  path.join(root, 'node_modules', '.bin', 'vite'),
  ['--config', 'app/vite.config.mjs'],
  { cwd: root, stdio: 'inherit', env }
);

const cleanup = () => {
  backend.kill('SIGTERM');
  vite.kill('SIGTERM');
  process.exit(0);
};
process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
