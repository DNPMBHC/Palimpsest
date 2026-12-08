#!/usr/bin/env node
/**
 * 构建 Palimpsest DeepSeek Harness 插件产物：
 * - lib/index.js  : DSH Cordis 宿主侧 ESM 插件（内置 core/memory/*，零外部运行时依赖）
 * - lib/client.js : DSH 浏览器侧 lazy-CJS factory 插件（window.__ModuleLoader__.load）
 * 支持 --watch 实现修改源码自动增量重建！
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'lib');
const WATCH = process.argv.includes('--watch');

fs.mkdirSync(OUT_DIR, { recursive: true });

// 支持 `import cssText from './styles.css?raw'`（使用相对路径避免 sourcemap/注释泄露开发者本机绝对路径）
const rawCssPlugin = {
  name: 'raw-css-loader',
  setup(build) {
    build.onResolve({ filter: /\.css\?raw$/ }, (args) => {
      const abs = path.resolve(args.resolveDir, args.path.replace(/\?raw$/, ''));
      return {
        path: path.relative(ROOT, abs).replace(/\\/g, '/'),
        namespace: 'raw-css',
      };
    });
    build.onLoad({ filter: /.*/, namespace: 'raw-css' }, (args) => ({
      contents: `export default ${JSON.stringify(fs.readFileSync(path.join(ROOT, args.path), 'utf8'))};`,
      loader: 'js',
    }));
  },
};

const hostOptions = {
  absWorkingDir: ROOT,
  entryPoints: ['plugin/host/index.mjs'],
  outfile: 'lib/index.js',
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node22',
  packages: 'external',
  sourcemap: true,
};

const clientOptions = {
  absWorkingDir: ROOT,
  entryPoints: ['plugin/client/index.jsx'],
  outfile: 'lib/client.js',
  bundle: true,
  minify: true,
  treeShaking: true,
  format: 'cjs',
  platform: 'browser',
  target: 'es2022',
  jsx: 'automatic',
  external: [
    'react',
    'react/jsx-runtime',
    'react-dom',
    'react-dom/client',
    '@deepseek-ai/cordis',
    '@deepseek-ai/dsh-*',
  ],
  plugins: [rawCssPlugin],
  banner: {
    js: 'window.__ModuleLoader__.load({ id: "palimpsest", factory: (require) => {\nvar module = { exports: {} }; var exports = module.exports;',
  },
  footer: {
    js: '\nreturn module.exports; } });',
  },
  sourcemap: true,
};

async function buildOnce() {
  const t0 = Date.now();
  await Promise.all([esbuild.build(hostOptions), esbuild.build(clientOptions)]);
  console.log(`✅ Palimpsest DSH 插件构建完成（lib/index.js + lib/client.js，${Date.now() - t0}ms）`);
}

if (WATCH) {
  const [hCtx, cCtx] = await Promise.all([esbuild.context(hostOptions), esbuild.context(clientOptions)]);
  await Promise.all([hCtx.watch(), cCtx.watch()]);
  console.log('👀 正在监听 plugin/ 与 core/memory/ 变更，修改后自动重建 lib/index.js & lib/client.js…');
} else {
  await buildOnce();
}
