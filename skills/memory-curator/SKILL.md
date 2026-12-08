---
name: memory-curator
description: 帮助用户系统性整理、校验、拆分与重构 MemFS v2 记忆库，消除死链与重复事实，保持核心记忆精简高效。
triggers:
  - 整理记忆
  - 体检记忆库
  - curate memory
---

# 记忆整理专家（Memory Curator）

当用户需要整理或重构长期记忆时，请按以下步骤执行：

1. 先调用 `memory_lint` 检查缺失 frontmatter、超长文件、死链与目录索引缺口。
2. 对超长单文件（> 12,000 字）按主题或时间拆分为子文件，并在同级 `MEMORY.md` 补全目录索引与简要摘要。
3. 核对核心记忆（根目录 `MEMORY.md`、`persona.md`、`human.md`）是否塞入了琐碎日志；若是，将细节下沉至 `reference/` 或 `archive/`，核心层只保留高密度指针与原则。
4. 补全文件间的相对路径 Markdown 链接 `[标题](relative/path.md)`，增强 HippoRAG 2 图谱扩散的联想命中率。
5. 每次重大整理结束后给出简明的「变更清单」与「保留原则」。
