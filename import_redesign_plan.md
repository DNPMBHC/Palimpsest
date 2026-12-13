# 导入分析：审查结论与改造方案

## 思考与分析

### 现状（基线：当前未提交工作区，`npm test` 144 项通过、1 项跳过）
- **删除能力已部分存在**：后端 `import:deleteAnalysis` → `ImportHistoryStore.tombstone()`（[index.mjs](file://my-project/plugin/host/index.mjs#L277-L304)），前端 Step1 历史行有「删除」按钮（[ImportWizardModal.jsx](file://my-project/plugin/client/ImportWizardModal.jsx#L112-L132)）。
- **模型调用层已经比较稳健**：`callStatelessWorkModel` 有空闲超时（180s）和总超时，`createWorkModelCaller` 有指数退避、Retry-After、共享恢复探针和路由熔断，相关测试覆盖充分。

### 主要问题（按严重程度）

| # | 问题 | 后果 |
|---|---|---|
| 1 | **取消不保证结束**：`cancelJob` 只调用 `abort()`，`status` 要等管线的 `finally` 执行后才变。如果某个 await 不响应 signal（写锁、git、sqlite、宿主 `prepareCall`），任务会一直停在 running | 界面卡死；运行中的记录无法删除 |
| 2 | **没有任务级看门狗**：只有单次模型请求有超时，阶段之间（对账、发布、实体摘要）长时间无进度时没有检测 | 「动不动卡死」的主要来源 |
| 3 | **删除被运行/暂停状态卡住**：前端直接禁用删除，用户必须先另找地方取消；历史列表里没有取消入口 | 删除入口实际不可用 |
| 4 | **删除只打墓碑**：ledger、checkpoint、存档 segment 都不清理；`_deleteAnalysis` 每次先全量 `_listAnalyses()`（会扫描所有存档目录），速度慢 | 磁盘残留；删除操作慢 |
| 5 | `window.confirm` 在宿主 webview 中可能被拦截或不美观；不支持批量删除；任务完成或删除后回到 Step1，列表不会刷新 | 交互不可靠 |
| 6 | 前端异步操作没有卸载守卫；parsing/paused 期间可以关闭弹窗，上传请求成为孤儿；Esc 被 `stopPropagation` 吞掉；错误横幅不可关闭、跨步骤残留；`setJob(null)` 后续传 ID 丢失；error 和 cancelled 都显示为「可继续」 | 状态和后端不同步，反复出问题 |
| 7 | `ImportAnalysisPreview` 在跟随模式下每次切换文档都闪烁「正在读取」；`.plm-import-preview` 类名在两处复用，样式互相污染 | 视觉噪音 |
| 8 | 样式：内联 style 有几百处，字号散落 15 种以上，4 种彩色，圆角、阴影、blur、圆形步骤徽标、色面卡片都有；Swiss 覆盖层与旧规则叠加 | 版面杂乱 |

## 实施计划

### A. 后端稳健化（`plugin/host/index.mjs`、`import-progress.mjs`）
1. **强制取消**：`cancelJob` 先 abort。如果 15s 内 `completion` 仍未结束，就强制把任务设为 `cancelled`、移除 controller、写入历史。后台残留的 promise 结束后不再覆盖状态（用 generation 校验）。
2. **任务看门狗**：每个运行中的任务记录 `lastProgressAt`，进度或模型 activity 更新时刷新。
   - 非暂停状态下超过 4 分钟没有任何进展：标记 `stalled: true`，前端显示「疑似卡住」，并提供「重试当前步骤 / 取消」。
   - 超过 10 分钟：自动 abort，转为可继续的 error（已完成成果保留）。
3. **删除流程**：
   - `deleteAnalysis` 支持 `{ analysisIds: [] , force }`。`force` 时先取消再删除，取消复用第 1 步。
   - 删除前不再全量扫描，直接查 history 和内存中的 jobs。
   - 可选 `purge: true`：同时删除插件自管的 `import-checkpoints/<run>`，以及 ledger 中该 run 的 `import_tasks/import_windows` 缓存。**已发布的记忆和用户自选的存档目录不动。**
4. `getJob` 返回 `stalled`、`lastProgressAt` 字段；状态区分 `error` 与 `cancelled`。

### B. 前端交互重构（`ImportWizardModal.jsx` 拆分）
- 拆分出 `ImportHistoryPanel.jsx`（列表、多选、批量删除、行内确认）、`ImportSourceStep`、`ImportSelectStep`、`ImportRunStep`。主文件只负责状态机。
- 用一个 `useAsyncSafe` 守卫统一处理卸载、abort 和重复点击。
- **行内二次确认**替代 `window.confirm`：第一次点击后按钮变成「确认删除？」，3 秒后自动复原；同时提供「同时清除缓存」勾选项。
- 运行中的记录显示「取消并删除」。
- 回到 Step1、任务结束、删除之后自动刷新列表。
- 修复 Esc、关闭守卫（运行或解析中关闭弹窗时提示「任务会在后台继续」，不再禁用关闭）、错误横幅可关闭并在切换步骤时清空、续传 ID 保留、stalled 提示。
- Preview 只在首次加载时显示 loading，之后保留旧内容、静默刷新；类名拆分为 `plm-imp-src-preview` / `plm-imp-run-preview`。

### C. 瑞士国际主义视觉规范（只作用于导入弹窗，命名空间 `.plm-imp`）
- **网格**：12 列，列间距 16px；8px 基线；内容一律左对齐，不居中。
- **字体**：沿用系统无衬线（SF Pro / PingFang）；数字使用 `tabular-nums`。
- **字号阶梯**：只保留 4 级——24/600 标题、15/600 区块标题、13/400 正文、11/500 大写标签（字间距 0.06em）。
- **颜色**：黑、灰阶、白，外加单一强调色（沿用 `--plm-primary`）；只有 danger 例外，且仅用于删除确认。
- **元素**：去掉阴影、blur、圆角（统一 2px）和色面卡片；层级只靠 1px 细线分隔和字重。
- **步骤条**：「01 选择来源 / 02 挑选对话 / 03 分析与导入」三栏编号，当前步骤顶部加 2px 强调色线。
- **历史表格**：列依次为「名称 | 时间 | 窗口 n/m | 状态 | 操作」；状态用文字和小方块表示，不用 pill。
- **进度**：大号百分比数字（tabular），下方一条细线进度条和阶段清单（完成 / 当前 / 待办）。
- **dropzone**：左对齐，细线框，大号说明文字。
- 内联 style 全部收进 CSS 类；删除旧的 Swiss 覆盖层和重复规则；暗色模式继续复用现有 token 映射。

### D. 验证
- 新增测试：强制取消超时、看门狗 stalled 与自动中止、批量删除、force 删除运行中任务、purge 只清理插件目录。
- 全量 `npm test`，再 `npm run build`。
- 开发时使用 `npm run watch` 自动重新构建；宿主需要重新加载插件才能生效（构建完成后会提示）。

## 任务清单
1. 后端：强制取消 + 看门狗 + stalled 字段（含测试）
2. 后端：批量 / force / purge 删除，去掉全量扫描（含测试）
3. 前端：拆分组件 + 异步守卫 + 交互缺陷修复
4. 前端：历史面板（多选、行内确认、取消并删除）
5. 前端：瑞士风格 CSS 重写（导入命名空间）并清除内联样式
6. 构建、全量测试、手动走查

> [!IMPORTANT]
> 需要你确认的点：
> 1. `purge`（物理清除分析缓存）是否需要？还是只保留墓碑删除（下次相同内容会重新分析）？
> 2. 看门狗阈值（4 分钟提示 / 10 分钟自动中止）是否合适？推理模型单次思考很长时可能需要放宽。
> 3. 视觉改造范围仅限导入弹窗，还是同时统一 MemoryCenter 中的相关入口？
