# Palimpsest 技术架构（DeepSeek Harness 原生插件版）

## 1. 架构定位

Palimpsest 采用 **Host + Client 双面插件架构**（符合 DeepSeek Harness `0.2.2+` 的 `dsh.bundle` 与 `dsh.client` 规范），不重复造壳，直接将四层混合记忆引擎注入 DeepSeek Harness 的 Cordis 宿主与浏览器客户端。

```text
DeepSeek Harness Host (Node 24 / Cordis)
├── lib/index.js  <-- plugin/host/index.mjs + core/memory/* (零外部运行时依赖)
│   ├── ctx.systemPrompt.section('palimpsest:core-memory')   # 冻结核心记忆 + 外部索引树（锁定 Prefix Cache）
│   ├── ctx.on('session/event') -> ctx.systemPrompt.context  # 每轮用户消息自动三路混合预取 + 双时态事实
│   ├── ctx.tools.register(...)                              # 7 个原生记忆工具（支持 Native / PTC / 并行只读）
│   ├── ctx.connection.rpc.intercept('/api', 'palimpsest/invoke')  # Desktop IPC & Web 通用传输无关 RPC
│   └── ctx.connection.fetch.register('/api/palimpsest/rpc')       # 受鉴权保护的 HTTP Fetch 通道
│
DeepSeek Harness Client (Browser / Electron Renderer)
└── lib/client.js <-- plugin/client/* (window.__ModuleLoader__.load, 仅共享 react)
    ├── ctx.locale.register('palimpsest', { zh, en })
    ├── ctx.slots.register({ name: 'sidebar.panellist', id: 'palimpsest-memory' })
    └── ctx.slots.register({ name: 'main', key: 'palimpsest-memory' }, MemoryCenter)
```

## 2. 四层混合记忆内核（`core/memory/`）

1. **L1 · `fs-repo.mjs`（MemFS v2 Git 仓）**：
   - 管理本地 Markdown 记忆文件、YAML frontmatter 解析与序列化、文档间引用图谱、26 周演化热力图、带行号红绿 Diff、规范体检与自动修复。
   - `compileFrozenSystemPrefix()` 严格分离静态核心记忆与动态上下文，确保同一会话内 System Prefix 字节级不变，最大化 Prompt Cache 命中率。
2. **L2 · `hybrid-index.mjs`（三路混合检索）**：
   - 使用 Node 22+/24 内置 `node:sqlite`，零外部原生编译依赖。
   - 融合 **FTS5 `trigram`（含 2 字中文降级匹配）** + **CJK Bigram TF-IDF / 可选稠密向量** + **HippoRAG 2 Personalized PageRank（15 次迭代，阻尼系数 0.85）**，通过 Reciprocal Rank Fusion (RRF) 排序并按 Token 预算截断。
3. **L3 · `temporal-facts.mjs`（双时态事实层）**：
   - 维护 `(subject, predicate, object, valid_from, valid_to, recorded_at, status, superseded_by, source_path, source_quote)`。
   - 同主题冲突事实时自动将旧记录置为 `superseded`，支持完整演化链追溯与 JSON 备份恢复。
4. **L4 · `dream-engine.mjs`（本地 Worktree 梦境引擎）**：
   - 利用 `git worktree` 在隔离工作树执行离线整理与规范修复，生成待审核 Diff（Pending Dream PR），用户批准后安全合并回主仓并自动刷新索引，驳回则彻底清理沙箱分支。

## 3. 依赖纯净度与打包策略

- `package.json` **不声明任何 runtime `dependencies`**，确保通过 `dsh plugin add` 安装时耗时 <300ms、无需 `pnpm allowBuilds` 审批。
- `lib/index.js` 仅导入 Node 标准库（`node:fs`, `node:path`, `node:os`, `node:crypto`, `node:child_process`, `node:sqlite`）。
- `lib/client.js` 仅 `require` DeepSeek Harness 平台内置的 `react` / `react/jsx-runtime`。
- 构建脚本 `scripts/build-plugin.mjs` 使用相对路径与 `absWorkingDir`，确保产物与 sourcemap 不包含开发者本机路径。
