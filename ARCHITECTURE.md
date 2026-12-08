# Palimpsest 四层混合记忆内核架构（ARCHITECTURE）

## 设计第一性原理

传统 AI 记忆系统长期受困于两难：
- **纯向量库（RAG）**：把知识切碎塞进黑盒向量数据库，无法审计、无法手动修订、丢弃文档层次与跨文件关系、无法处理时间线上的事实冲突。
- **纯文件系统（MemFS + 手动 grep）**：人类可读、Git 可版本化，但每次对话都只能靠模型多轮盲目调用 `grep`/`read` 翻找，延迟高、Token 贵，且无法跨文件做多跳联想。

**Palimpsest** 通过 **单一事实真相（Markdown + Git）+ 可随时重建的派生索引（SQLite FTS5 / 向量 / 图谱 / 双时态事实）+ 本地隔离沙箱梦境引擎（Git Worktree）**，同时取得两者的全部优势。

---

## 四层引擎协作关系

```mermaid
flowchart TD
    MD["L1: MemFS v2 Markdown + Git\n(唯一事实来源 Source of Truth)"]
    IDX["L2: node:sqlite 派生加速索引\nFTS5 trigram + Vector + HippoRAG 2 PPR"]
    FACTS["L3: 双时态事实层\nvalid_from / valid_to / superseded_by / provenance"]
    DREAM["L4: 本地梦境引擎\nGit Worktree 沙箱 + A-MEM 双向链接 + PR Diff 审核"]
    LOOP["AgentLoop 状态机\n流式推理 / 指数退避重试 / 审批门控 / 自动压缩"]

    MD -->|增量同步| IDX
    MD -->|启发式抽取 / 梦境提炼| FACTS
    IDX -->|每轮 <30ms RRF 主动预取| LOOP
    FACTS -->|当前有效事实注入| LOOP
    MD -->|Prompt Cache 友好稳定前缀| LOOP
    LOOP -->|每 N 轮 / 压缩 / 定时 / 手动| DREAM
    DREAM -->|隔离分支修改 & 生成 PR Diff| MD
    DREAM -->|批准合并后演化事实| FACTS
```

---

## 核心技术细节

### L1 · MemFS v2 与 Prompt Cache 友好编译（`core/memory/fs-repo.mjs`）
- **核心层（Core）**：根目录 `.md` 与 `system/*.md` 直接编译进 System Prompt。
- **外部层（External）**：子目录按需召回，并在 System Prompt 中注入带 `description` 摘要的目录树。
- **前缀稳定策略**：`<system_instructions>` + `<core_memory>` + `<memory_index_tree>` + `<available_skills>` 放在前部保持字节稳定以最大化命中 LLM Prefix Cache；每轮变化的 `<active_recall>`、`<active_temporal_facts>`、`<runtime_context>` 放在尾部。

### L2 · 三路混合召回与 HippoRAG 2 PPR（`core/memory/hybrid-index.mjs`）
1. **通路 ① 精确词汇（FTS5 `trigram` + BM25）**：原生内置于 `node:sqlite`，支持任意长度 ≥ 3 的中文子串与英文词，并对 2 字中文短词提供自动精确子串回退。
2. **通路 ② 语义向量（Cosine）**：支持可选外部 Embedding（Ollama / OpenAI）；未配置时自动降级为内置中文字符 Bigram + 英文单词 TF-IDF 稀疏向量，零外部依赖即可获得稳定语义召回。
3. **通路 ③ HippoRAG 2 个性化 PageRank（PPR）**：
   - 将所有 Markdown 内部相对链接与目录索引边建图（正向权 1.0，反向权 0.65）；
   - 以通路 ①② 命中的种子文件归一化分数作为 Teleport 向量，执行 15 轮阻尼迭代（`alpha = 0.85`）；
   - 将高联想得分的一跳/两跳关联文件一并引入候选池，并记录最强传播路径供 Recall Inspector 可视化验证。
4. **RRF 融合公式**：
   $$\text{Score}(c) = \frac{w_{\text{fts}}}{60 + r_{\text{fts}}(c)} + \frac{w_{\text{vec}}}{60 + r_{\text{vec}}(c)} + \frac{w_{\text{ppr}}}{60 + r_{\text{ppr}}(c)} + 0.002 \cdot e^{-\Delta t / 30}$$

### L3 · 双时态事实层（`core/memory/temporal-facts.mjs`）
每条事实同时记录事件时间（`valid_from` / `valid_to`）与系统时间（`recorded_at`），以及 `source_path` + `source_quote` 出处佐证。同一 `(subject, predicate)` 写入新值时自动将旧值置为 `superseded` 并串联 `superseded_by` 演化链。

### L4 · 本地异步梦境引擎（`core/memory/dream-engine.mjs`）
每次梦境反思都在独立 `git worktree` 分支 `dream/<id>` 中执行：
- 主记忆仓库在反思期间**零污染**；
- `review` 模式（默认）生成带行号红绿 Diff 与待演化事实清单的 Pending Dream PR，经用户在界面点击「批准合并」后以 `--no-ff` 合并回主分支并自动刷新 SQLite 索引；驳回则彻底销毁 worktree 与临时分支。
