#!/usr/bin/env node
import { WorkspaceService } from '../core/workspace-service.mjs';
import { createWebServer } from '../server/web-server.mjs';

function parseArgs(argv) {
  const out = { host: '127.0.0.1', port: 4318, dataDir: undefined };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--port' && argv[i + 1]) out.port = Number(argv[++i]);
    else if (a === '--host' && argv[i + 1]) out.host = argv[++i];
    else if (a === '--data-dir' && argv[i + 1]) out.dataDir = argv[++i];
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
const service = new WorkspaceService({ dataDir: args.dataDir });
const bootstrap = await service.init();
const web = createWebServer(service, { host: args.host, port: args.port });
const info = await web.start();

console.log('');
console.log(`Palimpsest（重卷）本地服务已启动`);
console.log(`  访问地址   ${info.url}`);
console.log(`  记忆仓库   ${bootstrap.memoryDir} (${bootstrap.stats.memoryFiles} 文件)`);
console.log(`  索引状态   ${bootstrap.stats.index.chunks} Chunks / ${bootstrap.stats.facts.active} 条有效时序事实`);
if (!bootstrap.hasChatModel) {
  console.log('  提示：尚未配置模型端点，可在页面「设置 → 模型端点」中配置或自动连接 Ollama。');
}
console.log('');

const shutdown = async () => {
  await web.stop();
  await service.shutdown();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
