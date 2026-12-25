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

const STYLES_REL = 'plugin/client/styles.css';
const STYLES_ABS = path.join(ROOT, STYLES_REL);

// 支持 `import cssText from './styles.css?raw'`（复用到文件末尾提升的 __getPalimpsestCss__，既支持 DSH meta.stylesheets 又避免 CSS 重复打包）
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
    build.onLoad({ filter: /.*/, namespace: 'raw-css' }, (args) => {
      const abs = path.join(ROOT, args.path);
      if (args.path === STYLES_REL) {
        return {
          contents: 'export default __getPalimpsestCss__();',
          loader: 'js',
          watchFiles: [abs],
        };
      }
      return {
        contents: `export default ${JSON.stringify(fs.readFileSync(abs, 'utf8'))};`,
        loader: 'js',
        watchFiles: [abs],
      };
    });
  },
};

// 将 lib/client.js 末尾注入提升的 __getPalimpsestCss__ 函数（保证 sourcemap 零偏移且 --watch 自动更新）
const emitClientWithMetaPlugin = {
  name: 'emit-client-with-meta',
  setup(build) {
    build.onEnd((result) => {
      if (result.errors?.length || !Array.isArray(result.outputFiles)) return;
      const cssText = fs.readFileSync(STYLES_ABS, 'utf8');
      const cssFn = `\nfunction __getPalimpsestCss__() { return ${JSON.stringify(cssText)}; }\n})();`;
      for (const file of result.outputFiles) {
        if (file.path.endsWith('.js')) {
          const srcMapMarker = '\n//# sourceMappingURL=';
          const idx = file.text.lastIndexOf(srcMapMarker);
          const wrapped =
            idx !== -1
              ? `${file.text.slice(0, idx)}${cssFn}${file.text.slice(idx)}`
              : `${file.text}${cssFn}`;
          fs.writeFileSync(file.path, wrapped, 'utf8');
        } else {
          fs.writeFileSync(file.path, file.contents);
        }
      }
    });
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
  write: false,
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
  plugins: [rawCssPlugin, emitClientWithMetaPlugin],
  banner: {
    js: `(() => {\nwindow.__ModuleLoader__.load({ id: "palimpsest", meta: () => ({ stylesheets: { ${JSON.stringify(STYLES_REL)}: { text: () => __getPalimpsestCss__() } } }), factory: (require) => {\nvar module = { exports: {} }; var exports = module.exports;`,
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
