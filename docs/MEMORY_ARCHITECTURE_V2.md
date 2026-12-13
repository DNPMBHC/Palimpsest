# Palimpsest 记忆架构 v2 完整设计与优化方案

> **版本**：v2.2（统合 DSH 宿主真实契约 + 录入双层强关联模型 + 人类记忆与情感机制 + 读端精准去噪 + 潜意识双层记忆官）
> **适用仓库**：`Palimpsest`（DeepSeek Harness 原生 Cordis 记忆插件，零外部运行时依赖）
> **核心原则**：第一性原理（从记忆录入数据结构解决根本问题，而非在消费端打补丁）+ KISS 原则（结构极简、模块解耦、可追溯可回滚）

---

## 1. 设计总纲与第一性原理

### 1.1 我们真正要解决的 6 个核心问题

| 编号 | 问题现象 | 根源诊断 | 解决方案 |
|---|---|---|---|
| **P1** | 对话中无记忆模式泄露、多记忆体串台、每轮自动召回慢一拍或被系统消息覆盖 | DSH 真实属性为 `agent.session.id`、`session/event` 晚于 `systemPrompt.assemble`、`time-context` 冒充 `user/message` | **已修复（Baseline）**：`resolveSessionId` + `agent/pre-step` 当轮同步注入 + `source.kind === 'user'` 严格过滤 + 多记忆体冷启动预加载 |
| **P2** | 回忆残缺丢主语；同动作不同关系（请朋友喝咖啡 vs 请恋人喝咖啡）易混淆；反复故事被误判为冗余 | 扁平笔记把“客观事件”和“AI 主观理解”混写，且缺少锚点强关联 | **录入双层强关联模型（CLS 互补学习系统）**：客观事实层（海马体，模式分离）↔ AI 总结层（新皮层，显式锚点强绑定） |
| **P3** | 让主对话模型写记忆拖慢聊天且易写乱；改为“用户要求时才写”又退化成“懒记忆” | 缺少脱离主对话链路的异步隐式记忆捕获机制；`DreamEngine` 一直传 `callDreamModel: null` 且缺少 `assistant` 轨迹 | **潜意识双层记忆官（Slow Path）**：双边轨迹 + 增量水印 + 15s 去抖 Flash 微沉淀（隐式细节捕手）+ 激活 `DreamEngine` 真实 LLM 深层巩固 |
| **P4** | 读端上下文污染：核心记忆重复注入、TF-IDF `0.02` 伪高分经 RRF/PPR 放大成噪声、同会话连贴 5 遍相同记忆 | 缺少核心区隔离、绝对相关性底线、停用词净化与会话冷却机制 | **读端极简 4 道防线 + 强关联成对展开**：寒暄门控、核心隔离、底线+情绪加权+悬崖截断、会话 4 轮冷却 + 锚点成对拉取 |
| **P5** | 记忆缺乏“人情味”：重要情绪随时间衰减、不挂念未完成的事、不会随成长改观、或在错误场合突兀揭伤疤 | 纯时间衰减排序 + 静态档案馆思维 + 无情感分寸边界 | **4 项人类记忆与情感机制**：杏仁核情绪标记（`salience/tone`）、蔡格尼克 `Open Loops`、记忆再巩固、社交分寸感与敏感语境克制 |
| **P6** | 会话中改写记忆破坏 KV Cache；前端顶栏「想起 N 条记忆」和「已锁定」不会实时更新 | 每次渲染实时读盘；前端仅挂载时拉取一次 `session:getState` | **会话级 Prefix 冻结 + `<memory_delta>` 增量通道** + **前端引用计数式轻量状态同步** |

---

## 2. 总体架构全景

```text
┌──────────────────────────────────────────────────────────────────────────────────┐
│                         DeepSeek Harness Host (Cordis)                           │
└─────────────────────────────────────────┬────────────────────────────────────────┘
                                          │
          ┌───────────────────────────────┴───────────────────────────────┐
          ▼                                                               ▼
┌───────────────────────────────────────────┐ ┌────────────────────────────────────┐
│    Fast Path · 主对话链路（实时零阻塞）      │ │    Slow Path · 潜意识双层记忆官     │
│                                           │ │   （完全异步，复用 hostServices.llm）│
│ 1. System Prompt（会话级字节冻结）          │ │                                    │
│    · <system_instructions>（含分寸感准则）  │ │ [层 1] 潜意识微沉淀 (Micro-Scribe)  │
│    · <core_memory>（persona/human/MEMORY） │ │  · 触发：15s 空闲去抖 / 满 2 轮增量 │
│    · <memory_index_tree>（精确工具名）      │ │  · 门控：纯寒暄直接推进水印 NOOP    │
│    · <open_loops>（新会话最多 3 条挂念）    │ │  · 仲裁：单次 Flash 严格 JSON：     │
│                                           │ │    1) 客观事实层（模式分离锚点）     │
│ 2. agent/pre-step（当轮同步精准召回）       │ │    2) AI 总结层（显式绑定锚点/再巩固）│
│    · 极简 4 道防线（门控/隔离/底线/冷却）    │ │    3) 双时态属性（ADD/SUPERSEDE）   │
│    · 情绪显著性加权 + 敏感记忆语境克制       │ │    4) Open Loops（OPEN / CLOSE）   │
│    · 强关联成对展开（Summary ↔ Fact#anchor）│ │    5) 风格摩擦（仅入 feedback 队列） │
│    · 注入 <memory_delta> + <active_recall> │ │  · 落盘即刷索引 + 广播 memory_delta │
│                                           │ │                                    │
│ 3. 工具层（8 工具按 session.id 严格隔离）   │ │ [层 2] 深层梦境巩固 (DreamEngine)   │
│    · 主模型松绑：仅显式要求或深读时按需调用   │ │  · 触发：满 5 次有效微沉淀 / 手动   │
│                                           │ │  · 沙箱：Git Worktree + 真实 LLM    │
│ 4. 双边轨迹采集（user + assistant + 水印）  │─▶  · 动作：多锚点收束进 human.md、   │
└───────────────────────────────────────────┘ │    A-MEM 双向织网、过期归档、自动合并 │
                                              └────────────────────────────────────┘
                                          │
                                          ▼
┌──────────────────────────────────────────────────────────────────────────────────┐
│                     四层混合记忆内核（core/memory/ · 零外部依赖）                   │
│  L1 MemFsRepo (Git + withWriteLock + 段落锚点)                                    │
│  L2 HybridMemoryIndex (SQLite FTS5 + Bigram/Dense + HippoRAG 2 锚点图谱)           │
│  L3 TemporalFactsStore (双时态属性演进 + Open Loops 活跃挂念表)                     │
│  L4 DreamEngine (Worktree 沙箱 + 自动合并 + 红绿 Diff + 单文件一键回滚)             │
└──────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. 核心数据模型：录入双层强关联（海马体 × 新皮层 × 杏仁核）

从第一性原理出发，**记忆的质量由录入结构决定**。所有非核心记忆严格划分为两个强关联图层外加一个极简挂念表：

### 3.1 图层 A：处理过的客观事实层（海马体 · Pattern Separation）

1. **情景事实账本（`reference/episodes/YYYY-MM.md`）**
   - **定位**：去噪后的客观事件原貌。**只追加、不篡改历史**，采用模式分离（每个事件拥有唯一稳定锚点 `#evt-YYYYMMDD-xxx`），彻底杜绝“请朋友喝咖啡”与“请恋人喝咖啡”互相覆盖。
   - **标准条目格式**（强制自包含五要素 + 情绪显著性元数据）：
     ```markdown
     ### [evt-20261209-01] 2026-12-09 · 与阿凯（大学同学）喝咖啡
     <!-- meta: salience=low; tone=轻松互助; sensitive=false; entities=阿凯 -->
     - **客观经过**：阿凯帮忙搬家后，用户请他喝了一杯冰美式表示感谢。
     - **原文依据**：“今天搬家全靠阿凯搭把手，完事请他喝了杯冰美式。”

     ### [evt-20261209-02] 2026-12-09 · 与小A（恋人）喝咖啡
     <!-- meta: salience=high; tone=温暖偏爱; sensitive=false; entities=小A -->
     - **客观经过**：下雨天用户特意绕路去买热燕麦拿铁给小A暖手。
     - **原文依据**：“下雨有点冷，绕路给她买了杯热燕麦拿铁带过去。”
     ```
2. **双时态结构化事实（`TemporalFactsStore` · SQLite `memory_facts` 表）**
   - **定位**：具有唯一当前值的状态/属性（住址、职业、忌口、关系身份、技术栈等）。
   - **演进机制**：同名 `(subject, predicate)` 变更时自动将旧记录标为 `superseded`，保留完整演化链与 `source_path`（支持 `reference/episodes/2026-12.md#evt-20261209-02` 锚点）。

### 3.2 图层 B：AI 总结与关系认知层（新皮层 · Schema & Reconsolidation）

- **存放位置**：
  - 人物与关系认知：`reference/people/<slug>.md`
  - 项目与长期目标：`projects/<slug>.md`
  - 生活偏好与兴趣主题：`reference/topics/<slug>.md`
  - 核心用户画像：`human.md`（由深层梦境巩固将高频核心特征精炼沉淀，严格受 `limit` 约束）
- **硬性规范 —— 显式强关联锚点**：
  - AI 写的每一段总结、关系判断、重复仪式感观察，都**必须显式挂接对应的事实层锚点链接**，从而在文件系统层面直接形成有向图边，驱动 L2 HippoRAG 2 PPR 与成对召回：
    ```markdown
    ---
    name: people-xiao-a
    description: 恋人小A的关系脉络、饮品偏好与相处仪式
    ---
    # 小A（恋人）

    ## 相处模式与情感细节
    - 用户对小A非常细致体贴，常借记住饮品偏好与雨天买热饮表达偏爱；喝燕麦拿铁已逐渐成为两人固定的温暖小仪式（参见：[2026-12-09 雨天热拿铁](../episodes/2026-12.md#evt-20261209-02)、[2026-11-22 周末老地方](../episodes/2026-11.md#evt-20261122-05)）。
    ```
- **记忆再巩固（Reconsolidation）**：
  - 当旧事在后续对话中被重提且用户的态度或关系阶段发生变化（如从“焦虑纠结”变为“释怀”，从“暧昧”变为“确认关系”）：
    - **事实层（海马体）保持原貌不动**（忠于历史）；
    - **AI 总结层（新皮层）更新认知描述**，并在引用列表追加本次新事实锚点（让 AI 对关系的认知与用户同步成长）。
- **人设硬保护（`persona.md` 不可越界）**：
  - `persona.md` 属于 AI 自身人格与风格定义。**潜意识微沉淀与深层梦境巩固均在代码层硬拦截对 `persona.md` 的任何写操作**；若对话中侦测到用户对语气/风格不适，只写入 `feedback-queue.json`，由用户主动或定期运行「无记忆整理 AI 根因反查（`curator:runAudit`）」进行松绑。

### 3.3 蔡格尼克未完挂念表（Open Loops · 极简独立存储）

- **定位**：记录用户提及的“正在发生、带有时间预期或未解悬念的近况”（如“下周二复查胃镜”“在等重要 Offer 结果”“和某人冷战还没和好”）。
- **存储设计**：在现有 SQLite（`memory-index.sqlite`）中新增一张极简表 `memory_open_loops`（零额外依赖）：
  ```sql
  CREATE TABLE IF NOT EXISTS memory_open_loops (
    id TEXT PRIMARY KEY,
    topic TEXT NOT NULL,          -- 简短主题，如“医院胃镜复查”
    context TEXT NOT NULL,        -- 带主语和情绪底色的简述
    tone TEXT DEFAULT '',         -- 情感底色，如“担忧/期待”
    check_after TEXT DEFAULT '',  -- 建议自然关心的时间点（YYYY-MM-DD，可空）
    status TEXT DEFAULT 'open',   -- open | closed | dismissed
    source_anchor TEXT DEFAULT '',-- 关联事实层锚点
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    closed_at TEXT
  );
  ```
- **数量与生命周期红线**：
  - 活跃（`open`）条数上限 **5 条**（超出时按优先级/创建时间淘汰最旧低优项）；
  - 超过 `check_after` 30 天仍未提及的事项自动降级为 `dismissed`（避免翻陈年旧账）；
  - 一旦后续对话中用户提到结果，潜意识微沉淀将其置为 `closed` 并落入客观事实层，从此不再反复追问。

---

## 4. 写端设计：潜意识双层记忆官（Slow Path）

### 4.1 宿主双边轨迹与增量水印

在 `MemoryBodyManager` 的每个 `bodyInstance` 上维护按会话隔离的轨迹状态：

```js
// inst.sessionTranscripts: Map<sessionId, {
//   nextSeq: number,
//   turns: Array<{
//     seq: number,
//     role: 'user' | 'assistant',
//     text: string,          // 纯文本，剥离 tool-call 与 thinking，单条上限 1200 字
//     msgId: string,
//     at: string
//   }>,
//   lastScribedSeq: number,  // 微沉淀水印（单调递增）
//   debounceTimer: Timeout | null
// }>
```

- `plugin/host/index.mjs` 在 `session/event` 中新增 `event.type === 'assistant/message'` 监听，提取纯文本回复写入 `inst.sessionTranscripts`，并通知 `MicroScribe` 调度器。
- 单会话最多保留最近 80 条内存轨迹；持久化由微沉淀落盘到 Git 仓完成，不额外写冗余日志。

### 4.2 第 1 层：潜意识微沉淀引擎（`core/memory/micro-scribe.mjs`）

#### 触发与并发策略
1. **空闲去抖触发**：每次 `assistant/message` 到达后，重置该会话 **15 秒**定时器；到期且存在未处理增量（`latestSeq > lastScribedSeq`）时触发。
2. **连续对话批量触发**：若用户连续快节奏对话，未处理增量达到 **4 条消息（2 轮 user + assistant）** 时立即异步触发。
3. **防重入与写锁**：每个 `bodyId` 维护 `inFlight` 互斥标记，且所有写盘操作必须包裹在 `inst.repo.withWriteLock()` 中，杜绝与前台工具或梦境引擎产生 `.git/index.lock` 冲突。

#### 四步执行流水线（单次 Flash 调用，无多轮 Loop）
1. **本地零成本门控**：取出 `(lastScribedSeq, latestSeq]` 增量；若全部用户发言均为纯寒暄或总有效字符 `< 12`，直接推进 `lastScribedSeq` 返回 `NOOP`（0 LLM 调用）。
2. **冲突与关联上下文召回**：用增量文本在当前记忆体中检索：
   - Top-5 相关已有记忆块（优先 `reference/people/`、`projects/`、`reference/topics/`、`reference/episodes/`）；
   - Top-8 相关 `active` 双时态事实；
   - 当前所有 `open` 状态的 `Open Loops`（最多 5 条）。
3. **单次 Flash 模型严格 JSON 仲裁**（复用 `curator-engine.mjs` 的宿主 LLM 调用能力，默认优先自动挑选便宜快速的 Flash 模型，并允许全局配置覆盖）：
   - **Prompt 核心原则**：
     - 扮演“潜意识隐式记忆捕手”，主动捕捉**未要求记住的日常细节、人际关系、情绪时刻、反复习惯、项目决策与未完挂念**；
     - 严格区分 **事实层（客观原貌）** 与 **AI 总结层（意义理解 + 必须引用本轮产出的临时锚点 ID 如 `$e1`）**；
     - 同动作不同关系（朋友喝咖啡 vs 恋人喝咖啡）必须分为独立事实锚点并挂入各自人物总结页；
     - 同主体重复事件（第 N 次去老地方）新增轻量事实锚点，并在总结层演化出“固定习惯/仪式感”；
     - 旧事重提且情绪/看法改变时，在总结层做**再巩固更新**；
     - 一次性纯工具问答/代码报错/无增量寒暄返回 `has_signal: false`；
     - 绝不输出针对 `persona.md` 的写入，风格不满一律输出到 `feedbacks`。
   - **严格 JSON 输出协议**：
     ```json
     {
       "has_signal": true,
       "episodes": [
         {
           "temp_id": "$e1",
           "title": "与小A（恋人）雨天喝咖啡",
           "summary": "下雨天用户特意绕路买热燕麦拿铁给小A暖手。",
           "quote": "下雨有点冷，绕路给她买了杯热燕麦拿铁带过去。",
           "salience": "high",
           "tone": "温暖偏爱",
           "sensitive": false,
           "entities": ["小A"]
         }
       ],
       "summary_updates": [
         {
           "path": "reference/people/xiao-a.md",
           "mode": "append | update",
           "title": "小A（恋人）",
           "description": "恋人小A的关系脉络与相处细节",
           "old_snippet": "",
           "content": "用户习惯通过记住饮品偏好与雨天绕路买热饮表达偏爱（参见：{{$e1}}）。",
           "link_temp_ids": ["$e1"]
         }
       ],
       "facts": [
         {
           "action": "upsert",
           "subject": "小A",
           "predicate": "饮品偏好",
           "object": "热燕麦拿铁",
           "valid_from": "2026-12-09",
           "source_temp_id": "$e1"
         }
       ],
       "open_loops": [
         {
           "action": "open | close",
           "id": "",
           "topic": "下周二胃镜复查",
           "context": "用户提到下周二要去医院做胃镜复查，有些紧张。",
           "tone": "担忧",
           "check_after": "2026-12-16",
           "source_temp_id": "$e1"
         }
       ],
       "feedbacks": [
         {
           "issue": "",
           "context": ""
         }
       ]
     }
     ```
4. **原子落盘与即时生效**：
   - 程序为每个 `episodes` 项分配全局唯一真实锚点 ID（如 `evt-20261209-a3f1`），自动替换 `summary_updates` 中的 `{{$e1}}` 为真实相对链接 `[2026-12-09 与小A（恋人）雨天喝咖啡](../episodes/2026-12.md#evt-20261209-a3f1)`；
   - 路径安全校验：硬拦截 `persona.md`、路径穿越 `..` 及非法后缀；
   - 在 `withWriteLock` 内一次性写入事实层、总结层文件并合并提交 1 个清晰 Git Commit（`scribe: 沉淀 N 条事实与 M 处总结关联`）；
   - 同步写入 `TemporalFactsStore`、`memory_open_loops` 与 `feedback-queue.json`；
   - 立即执行 `await inst.index.syncFromRepo(inst.repo)` 刷新 SQLite 与锚点边图；
   - 推进 `lastScribedSeq`，向绑定该 `bodyId` 的活跃会话广播 `<memory_delta>`；
   - 递增 `microScribeCountSinceDream`（达到阈值如 5 次后，标记待空闲执行深层梦境巩固）。

### 4.3 第 2 层：深层梦境巩固（激活 `DreamEngine` 真实 LLM）

- **核心改动**：
  - 在 `core/memory/curator-engine.mjs` 或新工具模块中导出通用适配器 `createHostDreamModelCaller(hostServices, { modelOverride })`，完整支持 `DreamEngine._runLlmDreamLoop` 所需的 `callDreamModel({ messages, tools })`（OpenAI / DSH `hostServices.llm` 工具调用桥接）；
  - 彻底替换 `plugin/host/index.mjs` 和 `core/memory/body-manager.mjs` 中所有的 `callDreamModel: null`；
  - 若 `hostServices.llm` 不可用，自动优雅降级为 `lint_only` 确定性规范修复，永不报错崩溃。
- **梦境职责升级**（运行在 Git Worktree 隔离沙箱内）：
  1. **新皮层精炼**：把 `reference/people/`、`projects/` 中多次印证的核心特征提炼写入 `human.md`（监控 `limit` 占比不超限）；
  2. **A-MEM 织网与断链巡检**：补全跨文件双向链接，校验总结层引用的 `#evt-...` 锚点均真实存在，更新目录 `MEMORY.md`；
  3. **过期归档**：将已完结的长期项目或过期短期事件从活跃目录移入 `archive/`；
  4. **硬保护 `persona.md`**：在 `dream_memory_write` / `dream_memory_edit` 执行层硬拒绝修改 `persona.md`；
  5. **默认自动合并（`auto`）+ 完整可追溯**：合并后自动刷新索引，用户可在记忆中心红绿 Diff 审查并单文件一键回滚。

---

## 5. 读端设计：极简 4 道防线 + 强关联成对展开 + 情感分寸感

因为录入层已经保证了主语完整与“总结 ↔ 事实”强关联，读端得以回归极简、高信噪比、亚毫秒级（`< 2ms`）的优雅架构：

### 5.1 会话内 Prefix 冻结与 `<memory_delta>` + `<open_loops>`
- **冻结核心前缀**：`frozenPrefixBySession.get(sid)` 在会话第 1 轮锁定 `<system_instructions>` + `<core_memory>` + `<memory_index_tree>`，整场对话字节级不变，最大化 KV Cache 命中率。
- **主模型松绑与分寸感指令**（写入 `<system_instructions>`）：
  - 明确告知主模型：日常细节、关系演变与未完挂念由后台潜意识自动沉淀，正常聊天无需频繁调工具写文件；
  - 确立 **Silent Grounding（情感分寸感）**：记忆是你自然理解用户的底色，而不是炫耀或审讯档案——请自然融入关心与接话，不要生硬报日期/文件名，更不要在无关场合突兀提起用户未主动提及的脆弱伤心往事。
- **增量同步 `<memory_delta>`**：若本会话中途后台或工具写入了新记忆，下一轮在 `agent/pre-step` 自动附带简短 `<memory_delta>`，既保 Cache 又实时生效。
- **新会话轻量挂念 `<open_loops>`**：仅在会话第 1 轮（或到达 `check_after` 窗口的挂念项）将最多 **3 条**活跃 Open Loops 附在当轮上下文中，提醒 AI 若话题合适可自然关心一句，不强制每轮塞入。

### 5.2 极简 4 道精准过滤防线

1. **防线 1 · 寒暄门控 + 轻量指代补全**
   - 跳过纯寒暄/确认短句（`嗯/好的/谢谢/收到/ok/继续` 或有效字符 `< 3`），0 召回、0 污染；
   - 短追问（≤ 24 字）且含强指代词（`它/他/她/那个/上次/后来/继续讲`）时，从同会话上一轮提取 Top-5 非停用词拼入检索 query。
2. **防线 2 · 核心区隔离 + 克制停用词表**
   - `HybridMemoryIndex.search()` 新增 `excludePaths` 参数，自动预取排除 `tier === 'core'` 文件（模型主动调用 `palimpsest_memory_search` 工具时全库可见）；
   - 停用词表**严格仅过滤纯语法虚词**（`的/了/吗/呢/啊/一下/就是/可以/觉得/什么/这个/那个` 等），**严禁把人物、关系、情绪词列入停用词**。
3. **防线 3 · 绝对底线 + 情绪显著性加权 + 自适应悬崖截断**
   - **绝对底线**：
     - 稀疏 Bigram TF-IDF 门槛从 `0.02` 提升至 **`0.12`**（稠密向量 `≥ 0.32`）；
     - FTS 短词匹配要求至少命中 1 个非停用词多字实义词（`ftsScore ≥ 0.4`）；
     - 纯 PPR 图谱扩散候选要求种子达标且 `pprScore ≥ 0.08`；
     - `TemporalFactsStore.queryRelevantFacts`：空查询返回 `[]`，非空查询过滤停用词后要求 `score ≥ 2`。
   - **情绪显著性加权（杏仁核机制）**：
     - `chunkMarkdown()` 解析每个小节内的 `<!-- meta: salience=...; tone=...; sensitive=... -->` 存入 `memory_chunks` 表；
     - RRF 融合分引入温和的显著性加权：`salienceBoost`（`high: +0.004`, `medium: +0.0015`, `low: 0`），避免高情绪长期记忆被纯时间衰减冲淡。
   - **相对悬崖截断**：丢弃 `rrfScore < topScore * 0.55` 的长尾弱相关块；无达标候选直接返回 `[]`（宁缺毋滥）。
4. **防线 4 · 会话冷却去重 + 敏感记忆语境克制**
   - **4 轮冷却去重**：同一会话维护 `recallCooldownBySession`（记录 `contentHash → turnIndex` 与 `factId → turnIndex`）；最近 4 轮内已完整注入且内容未更新的片段自动跳过，避免同会话反复刷屏。
   - **敏感记忆语境克制**：对 `sensitive === true` 的脆弱/创伤记忆，要求**直接强命中**（用户本轮明确提及相关主题词，不通过弱图谱扩散意外翻出），防止在轻松愉快的对话中突兀揭开旧伤疤。

### 5.3 强关联成对展开（Linked Pair Expansion）

在 `hybrid-index.mjs` 中升级链接解析与召回输出：
1. **段落级锚点索引**：
   - `memory_chunks` 新增 `anchor TEXT`、`salience TEXT`、`tone TEXT`、`sensitive INTEGER`、`doc_description TEXT` 字段；
   - 解析 `### [evt-YYYYMMDD-xx]` 提取 `anchor`；
   - 解析 Markdown 链接 `[...](path.md#evt-xxx)` 建立带锚点的精确边 `memory_edges(source_path, target_path, target_anchor, kind, weight)`。
2. **成对展开逻辑**（在选出 Top-K 后，按剩余 Token 预算补充）：
   - **命中 AI 总结层（`summary`）**：若该块显式引用了 `#evt-xxx` 锚点，自动沿边带出最相关的 1 条客观事实原貌（未在冷却期内）作为佐证；
   - **命中客观事实层（`episode`）**：若存在指向该事实锚点的反向边（来自 `reference/people/*.md` 等总结层），自动带出对应的 AI 关系总结段；
   - **统一身份头**：每条返回片段附带 `[path · doc_description > heading]`，确保主语与关系语境 100% 完整。

---

## 6. 前端交互与可观测性优化

**涉及文件**：`plugin/client/store.js`、`plugin/client/SessionMemoryControls.jsx`、`plugin/client/MemoryCenter.jsx`

1. **对话状态实时同步（`store.js` + `SessionMemoryControls.jsx`）**
   - 实现引用计数式轻量同步器 `retainSessionSync(sessionId)`：仅当页面可见（`document.visibilityState === 'visible'`）且组件挂载时，每 4 秒请求一次 `session:getState`（同会话多插槽共享单次请求）；
   - 仅当 `locked`、`mode`、`bodyId` 或 `lastRecall?.at` 发生变化时触发 `notify()`，避免无谓重渲染；
   - 效果：发完首条消息后，Hero 选择器即时变为只读锁定态，顶栏「想起 N 条记忆」实时浮现并更新。
2. **记忆中心可观测性增强（轻量补充）**
   - 召回气泡支持区分展示「AI 关系总结」「客观事实证据」与「双时态事实」；
   - 在记忆中心新增「挂念事项（Open Loops）」轻量视图，支持用户查看当前活跃挂念并一键标记「已结束/移除」；
   - 展示潜意识微沉淀最近一次落盘记录，点击直接跳转到对应的 Git 提交 Diff，随时支持单文件回滚。

---

## 7. 分阶段实施路线与文件变更清单

### 阶段一：基础设施与读端精准化（零 LLM 依赖，立竿见影）
- [ ] `core/memory/hybrid-index.mjs`：
  - 升级 `memory_chunks` 与 `memory_edges` Schema（支持 `anchor / salience / tone / sensitive / doc_description / target_anchor`）；
  - 实现克制停用词表、`excludePaths` 核心隔离、绝对底线（`0.12` / `0.32` / PPR `0.08`）、情绪显著性加权、悬崖截断（`0.55 * top1`）、敏感记忆强命中门控、以及强关联成对展开（Linked Pair Expansion）。
- [ ] `core/memory/temporal-facts.mjs`：
  - 为 `queryRelevantFacts` 加入克制停用词过滤与 `score >= 2` 底线，空查询返回 `[]`；
  - 新增 `memory_open_loops` 表及 `listOpenLoops / upsertOpenLoop / closeOpenLoop / pruneExpiredLoops` 方法。
- [ ] `core/memory/body-manager.mjs` & `plugin/host/index.mjs`：
  - 实现寒暄门控 + 轻量指代补全 + 会话级 4 轮冷却去重；
  - 实现会话内 System Prefix 冻结 + `<memory_delta>` 增量同步 + 新会话 `<open_loops>` 注入；
  - 监听 `assistant/message` 补齐按会话隔离的双边轨迹与 `lastScribedSeq` 水印；
  - 更新主模型 `<system_instructions>`（融入松绑原则与 Silent Grounding 社交分寸感）。
- [ ] `plugin/client/store.js` & `plugin/client/SessionMemoryControls.jsx`：
  - 接入引用计数式 4s 轻量会话状态同步，使顶栏召回徽章与锁定状态实时刷新。
- [ ] `tests/memory-kernel.test.mjs` & `tests/dsh-plugin.test.mjs`：
  - 补全阶段一全部自动化单元测试，执行 `npm run build && npm test && npm run audit:security`。

### 阶段二：写端潜意识双层记忆官（激活自动隐式记忆）
- [ ] **新建 `core/memory/micro-scribe.mjs`**：
  - 实现 15s 空闲去抖 / 2 轮批量触发器、本地寒暄门控、Top-5 关联上下文召回、单次 Flash JSON 仲裁（同时产出 `episodes` 锚点、`summary_updates` 显式引用、`facts`、`open_loops`、`feedbacks`）、`persona.md` 硬保护、`withWriteLock` 原子落盘、索引刷新与 `<memory_delta>` 广播。
- [ ] `core/memory/curator-engine.mjs` & `core/memory/dream-engine.mjs` & `plugin/host/index.mjs`：
  - 封装并接入 `createHostDreamModelCaller(hostServices)` 到 `DreamEngine`（告别 `callDreamModel: null`）；
  - 在 `DreamEngine` 写工具层硬拦截 `persona.md` 修改，并支持累计 5 次有效微沉淀后自动在 Worktree 沙箱执行深层巩固；
  - 新增 RPC：`openLoops:list / openLoops:close` 与微沉淀状态查询/配置开关。
- [ ] `plugin/client/MemoryCenter.jsx`：
  - 轻量展示活跃 Open Loops（支持手动闭环）与潜意识微沉淀最近记录/开关。
- [ ] 补全阶段二全链路模拟 LLM 单测，构建并同步到 DSH Desktop Profile。

---

## 8. 验收标准矩阵

| 验收维度 | 测试场景 | 预期结果 |
|---|---|---|
| **隔离与冷启动** | 无记忆模式 / 切换非默认记忆体 / 重启 DSH | 无记忆模式 0 提示词 0 工具；非默认记忆体严格隔离且重启不丢核心记忆 |
| **去噪与防刷屏** | 发送“嗯/好的/谢谢”；发送完全无关问题；连续 4 轮聊同一话题 | 寒暄 0 召回；无关问题 0 硬凑噪声；连续同话题第 2–4 轮不重复贴同一段原文；核心文件绝不重复出现在预取中 |
| **同动作不同意义** | 对话 A 提“搬家后请朋友阿凯喝冰美式”；对话 B 提“雨天绕路给恋人小A买热燕麦拿铁” | 事实层生成两条独立锚点（`#evt-...`），分别挂入 `people/akai.md` 与 `people/xiao-a.md`；问“喝咖啡”时成对带出各自关系意义，绝不混淆 |
| **反复故事与再巩固** | 后续再提“又和小A去那家店喝燕麦拿铁”或对某旧事态度释怀 | 事实层新增锚点、保留历史原貌；总结层演化出“固定仪式”或最新态度，链接链完整 |
| **根治懒记忆** | 日常闲聊中不出现“记住”二字，仅随口提宠物/习惯/下周复查 | 回复后 15s 后台自动完成微沉淀，生成清晰 Git Commit 与 Open Loop，主对话 0 延迟；新对话自然接住 |
| **情感分寸与人设安全** | 含敏感创伤记忆时聊日常轻松话题；用户表示语气太说教 | 轻松话题不突兀翻出敏感创伤；后台绝不改 `persona.md`，仅入 `feedback-queue.json` |
| **KV Cache 与前端同步** | 同会话中途写入记忆；发完第一条消息 | System Prompt 字节冻结不变，新记忆经 `<memory_delta>` 生效；前端 4 秒内自动锁定并弹出「想起 N 条记忆」 |

---

## 9. 开发构建、同步与重启生效流程

每次代码修改完成后执行：

```bash
# 1. 构建宿主与客户端产物
npm run build

# 2. 全套单测与安全审计
npm test && npm run audit:security

# 3. 同步至 DeepSeek Harness Desktop Profile
node "/Applications/DeepSeek Harness.app/Contents/Resources/runtime/primary-runtime/dependencies/pnpm/bin/pnpm.mjs" \
  --dir ~/.dsh/profiles/desktop install --offline
```

> **开发环境自动构建与重启提示**：开发期间可运行 `npm run watch` 开启产物增量自动编译；宿主插件 `lib/index.js` 运行在 DSH 后台进程，每次同步更新后需**完全退出（`⌘Q`）并重新打开 DeepSeek Harness** 加载最新代码。
