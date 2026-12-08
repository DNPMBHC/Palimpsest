<div align="center">

<img src="./app/public/icon.svg" width="96" height="96" alt="Palimpsest Logo" />

# Palimpsest（重卷 / 叠书）

**100% 本地优先、记忆优先的开源 AI 伴侣与长程学习智能体框架**

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](./LICENSE)
[![Node.js >= 22.13](https://img.shields.io/badge/Node.js-%3E%3D22.13-339933.svg)](https://nodejs.org)
[![macOS Desktop + Web](https://img.shields.io/badge/Platform-macOS%20Electron%20%7C%20Web-7c66f5.svg)](#快速上手)

[English](./README.md) · [简体中文](./README.zh.md) · [架构深度文档](./ARCHITECTURE.md)

</div>

---

> *Palimpsest（重写羊皮纸 / 重卷）*——新知不断覆写演化的同时，每一层历史底稿依然可追溯、可审阅、可回滚。

**Palimpsest** 是一套零黑盒、100% 原创自研微内核的桌面与 Web 智能体框架。所有记忆以人类可读的 Markdown + Git 仓库形式存放在你自己的硬盘上，通过原生 `node:sqlite` FTS5 `trigram` + **HippoRAG 2 个性化 PageRank 图谱联想** + **双时态事实演化层** + **本地 Git Worktree 异步梦境引擎（PR Diff 审核合并）**，让本地智能体真正拥有可审计、会成长、不健忘的长期记忆。

## 核心亮点

### 1. 四层混合记忆内核（`core/memory/`）
- **L1 · MemFS v2 Git 仓库（`fs-repo.mjs`）**：Markdown + Git 为唯一事实真相，区分核心常驻记忆与外部按需目录树；Prompt Cache 友好前缀编译，内置 MemFS 健康度 Linter 与一键修复。
- **L2 · 三路混合主动检索（`hybrid-index.mjs`）**：零 C++ 原生编译依赖（基于 Node 内置 `node:sqlite`）：
  1. **SQLite FTS5 `trigram` + BM25**（中英文精确子串命中 + 短词自动回退）；
  2. **语义向量余弦检索**（支持 Ollama / OpenAI `/embeddings`，未配置时零配置优雅降级为内置中文字符 Bigram TF-IDF）；
  3. **HippoRAG 2 个性化 PageRank（PPR）**：沿记忆内部 Markdown 引用链接 `[标题](relative.md)` 进行 15 轮阻尼传播，对话前毫秒级自动把一跳/两跳关联文件一并预取进上下文。
- **L3 · 双时态事实与出处层（`temporal-facts.mjs`）**：记录 `valid_from` / `valid_to` / `superseded_by` / `source_quote`，当事实更新或冲突时自动将旧事实标为 `superseded`，完整保留“曾认为 → 当前有效”的演化链。
- **L4 · 本地异步梦境引擎（`dream-engine.mjs`）**：彻底打破云端限制，100% 本机在隔离的 `git worktree` 分支中运行独立低成本梦境模型，完成反思提炼、A-MEM 双向链接补全与规范整理，支持 **生成类 GitHub PR 的行号 Diff 卡片人工审核后一键合并** 或自动合并。

### 2. 可视化记忆中心
- **记忆关系图谱**：点阵网格画布 + 大写目录分组框（`HUMAN`/`MEMORY`/`PERSONA`/`REFERENCE`/`PROJECTS`/`ARCHIVE`/`SKILLS`）+ 核心/外部/技能三色节点 + 按字数缩放 + 悬停引用高亮与缩放拖拽。
- **6 个月记忆演化热力图与行号 Diff**：26 周紫色提交热力图 + 垂直变更时间线 + 带旧/新行号的红绿 Diff 卡片。
- **时序事实面板 & 召回调试台（Recall Inspector）**：输入任意自然语言问题，实时透视 FTS5、向量、HippoRAG 2 PPR 打分与图谱扩散路径。

### 3. 生产级 Agent 运行时与 macOS 原生体验
- **稳健 `AgentLoop`**：全量 JSONL 事件持久化、流式思考与正文解析、429/5xx/断流有界指数退避重试、三级工具审批门控（`ask / auto / readonly`）、回合队列与上下文自动压缩。
- **多模型端点路由**：DeepSeek 官方、OpenAI 兼容网关、自动探测本机 Ollama（`11434`）与 LM Studio（`1234`），对话 / 梦境 / Embedding 三路独立路由与一键延迟测速。
- **原生 MCP 与 Skills 生态**：基于官方 `@modelcontextprotocol/sdk` 直连 `stdio` 与 Streamable HTTP / SSE，支持单服启停、`${secret:KEY}` 本地 Vault 凭据注入与在线单工具调试台；多目录 `SKILL.md` 扫描、可视化编辑与 `/skill` 斜杠调用。
- **macOS 原生桌面**：侧栏原生毛玻璃（`vibrancy: "sidebar"`）、全屏平滑切换、失焦一次点击即响应（`acceptFirstMouse`）、原生菜单与快捷键、关窗隐藏保活后台任务、运行中退出二次确认保护。

---

## 快速上手

### 环境要求
- **Node.js >= 22.13**（推荐 Node 24+，内置 `node:sqlite` + FTS5 `trigram`）
- **Git**

### 安装依赖

```bash
git clone https://github.com/DNPMBHC/Palimpsest.git
cd Palimpsest
npm install
```

### 运行方式

1. **Web 开发模式（后端修改自动重启 + Vite HMR 热更新）**：
```bash
npm run dev:web
```
2. **Web 生产模式（默认监听 `http://127.0.0.1:4318`）**：
```bash
npm run build:ui
npm run serve
```
3. **macOS 桌面开发模式（修改内核/主进程自动重启 Electron + Vite HMR）**：
```bash
npm run dev
```
4. **打包 macOS `.app` 与 `.dmg` 安装包**：
```bash
npm run build:mac
```
5. **运行全套自动化测试与安全隐私审计**：
```bash
npm test
npm run audit:security
```

---

## 无损挂载已有本地 MemFS v2 记忆库

在首次启动引导弹窗（或「设置 → 无损挂载已有 MemFS v2 记忆库」）中选择你本机已有的记忆目录（包含 `MEMORY.md` 或 `memfs/<agentId>/memory/`），Palimpsest 将自动原地只读式挂载并在自身目录构建派生 SQLite 索引，零破坏、不上传任何个人记忆。

## 开源协议

基于 [GNU GPL v3.0](./LICENSE) 强传染性开源协议发布。第三方开源库与研究参考声明见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。
