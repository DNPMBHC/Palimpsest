import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { dispatchRpc } from './rpc-dispatch.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../app/dist');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readBodyJson(req, limitBytes = 8 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > limitBytes) {
        reject(new Error('请求体过大'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('请求体不是合法 JSON'));
      }
    });
    req.on('error', reject);
  });
}

export function createWebServer(service, { host = '127.0.0.1', port = 4318 } = {}) {
  const sseClients = new Set();

  const unsubscribe = service.subscribe((event) => {
    const line = `data: ${JSON.stringify(event)}\n\n`;
    for (const res of sseClients) {
      try {
        res.write(line);
      } catch {
        sseClients.delete(res);
      }
    }
  });

  const heartbeat = setInterval(() => {
    for (const res of sseClients) {
      try {
        res.write(': ping\n\n');
      } catch {
        sseClients.delete(res);
      }
    }
  }, 20000);
  heartbeat.unref?.();

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);

    // CORS（便于 Vite 开发代理或局域网调试）
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    if (url.pathname === '/api/health') {
      return sendJson(res, 200, { ok: true, app: 'Palimpsest', version: '1.0.0', activeWork: service.hasActiveWork() });
    }

    // SSE 实时事件流
    if (url.pathname === '/api/events' && req.method === 'GET') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      });
      res.write(`data: ${JSON.stringify({ type: 'connected', app: 'Palimpsest' })}\n\n`);
      sseClients.add(res);
      req.on('close', () => sseClients.delete(res));
      return;
    }

    // 统一 RPC 接口
    if (url.pathname === '/api/rpc' && req.method === 'POST') {
      try {
        const body = await readBodyJson(req);
        const result = await dispatchRpc(service, body.method, body.params || {});
        return sendJson(res, 200, { ok: true, result });
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: err.message });
      }
    }

    // 安全读取记忆仓库内的图片/附件资源
    if (url.pathname === '/api/memory-asset' && req.method === 'GET') {
      try {
        const rel = url.searchParams.get('path') || '';
        const { fullPath } = service.repo.resolveSafePath(rel);
        if (!fs.existsSync(fullPath)) {
          res.writeHead(404);
          res.end('Not Found');
          return;
        }
        const ext = path.extname(fullPath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        fs.createReadStream(fullPath).pipe(res);
        return;
      } catch {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
    }

    // 静态托管构建后的前端 app/dist
    if (fs.existsSync(DIST_DIR)) {
      const reqPath = url.pathname === '/' ? '/index.html' : url.pathname;
      const candidate = path.resolve(DIST_DIR, reqPath.replace(/^\/+/, ''));
      const safeFile =
        candidate.startsWith(DIST_DIR) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()
          ? candidate
          : path.join(DIST_DIR, 'index.html');
      if (fs.existsSync(safeFile)) {
        const ext = path.extname(safeFile).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        fs.createReadStream(safeFile).pipe(res);
        return;
      }
    }

    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Palimpsest API Server Running. Run `npm run build:ui` or `npm run dev:web` to view UI.');
  });

  const start = () =>
    new Promise((resolve) => {
      server.listen(port, host, () => {
        const addr = server.address();
        resolve({ host, port: typeof addr === 'object' && addr ? addr.port : port, url: `http://${host}:${typeof addr === 'object' && addr ? addr.port : port}` });
      });
    });

  const stop = () =>
    new Promise((resolve) => {
      clearInterval(heartbeat);
      unsubscribe();
      for (const res of sseClients) {
        try {
          res.end();
        } catch {
          // ignore
        }
      }
      sseClients.clear();
      server.close(() => resolve());
    });

  return { server, start, stop };
}
