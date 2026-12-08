# Palimpsest（重卷 / 叠书）

> **DeepSeek Harness 原生四层混合长程记忆插件**（对齐 DeepSeek Harness `0.2.2+` / `dsh.bundle` 规范）
>
> **零外部运行时依赖 · 零 Prompt Cache 破坏 · 纯本地优先 · GNU GPL v3.0 强开源协议**

[English README](./README.md) · [技术架构说明](./ARCHITECTURE.md)

---

## 为什么做插件，而不是重写整个壳？

DeepSeek Harness 已经提供了完整的桌面端 / Web 端交互体验、多模型协议适配、工具调度（Native & PTC）、设置中心与插件热重载机制。**Palimpsest 专注做好最核心的护城河——四层混合长程记忆引擎与可视化记忆中心**，以标准外部插件包（`dsh.bundle` + `dsh.client`）无缝融入 DeepSeek Harness：

- **L1 — MemFS v2 Git 记忆仓库**：所有记忆都是人类可读、可版本回溯的本地 Markdown 文件（YAML frontmatter + 目录索引 `MEMORY.md`），核心层编译为**字节级冻结的系统前缀**注册到 `ctx.systemPrompt.section()`，绝不破坏 LLM Prompt Cache 命中率；并支持直接挂载您已有的本地 MemFS 目录。
- **L2 — 毫秒级三路混合召回引擎**：基于 Node 22+/24 原生 `node:sqlite`（零 C++ 编译依赖），融合 **SQLite FTS5 `trigram` 中英文精确全文检索 + 语义向量检索 + HippoRAG 2 个性化 PageRank (PPR) 图谱多跳联想**，经 RRF 融合后在每轮用户消息到达时通过 `ctx.systemPrompt.context()` 自动预取关联记忆。
- **L3 — 双时态结构化事实层**：每条事实同时记录有效时间（`valid_from` / `valid_to`）与记录时间（`recorded_at`）、源文件出处与原文摘录；旧事实不会粗暴覆盖，而是自动标记 `superseded` 并保留完整演化链。
- **L4 — 本地 Git Worktree 梦境整理引擎（Sleep-time Compute）**：在独立隔离的 Git Worktree 沙箱中进行体检、修复与记忆反思整理，输出可视化 **Pending Dream PR 红绿 Diff**，经用户审阅批准后原子合并回主仓。
- **原生「记忆中心」UI**：注册到 DeepSeek Harness 侧边栏一级入口，100% 消费宿主 `--dsw-*` 中性设计令牌（自适应浅色 / 深色主题），提供**点阵关系图谱、近 6 个月演化热力图 + 行号红绿 Diff、Markdown 阅读/编辑器、双时态事实轴、三路召回追踪调试器、梦境审核弹窗、健康体检与记忆目录挂载**。

---

## 安装到 DeepSeek Harness（0.2.2+）

### 方式一：通过 `dsh` CLI 一键安装（推荐）

从 GitHub 直接安装到桌面端（`desktop`）或 Web 端（`web`）profile：

```bash
# macOS 桌面版内置 CLI 路径（若已将 dsh 加入 PATH，可直接运行 dsh）
DSH="/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh"

# 安装到桌面端（重启 DeepSeek Harness 后左侧边栏即出现「记忆中心」）
"$DSH" plugin --profile desktop add github:DNPMBHC/Palimpsest

# 或从本地克隆目录安装
"$DSH" plugin --profile desktop add file:/path/to/Palimpsest
```

### 方式二：在 DeepSeek Harness「插件」页面安装

打开 DeepSeek Harness → 左侧栏 **插件 (Plugins)** → 安装外部插件包，填入：

```text
github:DNPMBHC/Palimpsest
```

---

## 原生暴露的 7 个模型工具

启用插件后，DeepSeek Harness 中的 Agent（支持 Native 与 PTC 模式，只读工具自动支持并行调度）可直接调用：

| 工具名 | 能力 | 并行只读 |
| --- | --- | --- |
| `palimpsest_memory_search` | 三路混合检索（FTS5 trigram + 语义向量 + HippoRAG 2 PPR） | 是 |
| `palimpsest_memory_read` | 按相对路径与行号区间精确读取记忆文件 | 是 |
| `palimpsest_memory_write` | 写入或新建记忆文件（自动 Git 提交并刷新混合索引） | 否 |
| `palimpsest_memory_edit` | 精确片段替换并自动 Git 提交 | 否 |
| `palimpsest_memory_lint` | 体检 MemFS v2 健康度（frontmatter、超长、死链、索引） | 是 |
| `palimpsest_record_fact` | 记录或演化双时态结构化事实（自动取代旧值保留演化链） | 否 |
| `palimpsest_trigger_dream` | 在隔离 Git Worktree 中触发一次梦境整理并生成待审 Diff | 否 |

---

## 本地开发与自动重载工作流

```bash
git clone https://github.com/DNPMBHC/Palimpsest.git
cd Palimpsest
npm install

# 1. 构建宿主与客户端产物（lib/index.js + lib/client.js）
npm run build

# 2. 监听源码自动增量重建（修改 plugin/ 或 core/memory/ 自动重打包，配合 DSH HMR 即时生效）
npm run watch

# 3. 独立开发预览模式（自动监听重建 + 本地预览服务器 http://127.0.0.1:4320）
npm run dev

# 4. 运行单元测试、DSH 插件契约测试与安全零残留审计
npm test
npm run audit:security
```

> **提示**：若您通过 `file:` 协议将本地目录安装到了 DeepSeek Harness，在开发期间保持 `npm run watch` 运行，每次保存源码后 `lib/index.js` 和 `lib/client.js` 会在 ~30ms 内自动重建；重启 DeepSeek Harness 或触发 DSH 插件重载即可看到最新改动。

---

## 开源协议

本项目采用 **GNU General Public License v3.0 (`GPL-3.0-only`)** 强传染性开源协议。任何分发或衍生作品必须同样以 GPL-3.0 协议开放源代码。详见 [LICENSE](./LICENSE) 与 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。
