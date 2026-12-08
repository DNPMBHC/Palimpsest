/**
 * Palimpsest 无记忆客观工作 AI 引擎（Stateless Curator & Root-Cause Auditor）
 *
 * 两大核心流水线（均通过 DeepSeek Harness 宿主 ctx.llm 执行，零人设包袱）：
 * 1. 超长对话 Map-Reduce 双核记忆提取：
 *    - Map：逐段分离提取「信息核心（时间/事件/画像/双时态事实）」与「情感核心（共鸣/默契/共同瞬间/摩擦线索）」
 *    - Reduce：按真实时间线全局归并，分层落盘（human.md / relationship/* / timeline/* / L3 事实），绝不污染 persona.md
 * 2. 根因反查与人设松绑（Root-Cause Persona De-fossilization）：
 *    - 不往人设里叠“不要做 XX”的禁令补丁
 *    - 反向定位具体哪条旧设定/冲突规则导致记忆 AI 说话令人不适，做减法、软化与语境化重写
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { buildOrderedSegments } from './chat-importer.mjs';
import { serializeFrontmatter } from './fs-repo.mjs';

/**
 * 列出 DeepSeek Harness 宿主当前所有已配置可用的模型（方案 A）
 */
export function listAvailableWorkModels(hostServices = {}) {
  const { llm, agentDefaultModel } = hostServices;
  let defaultSelection = null;
  try {
    if (agentDefaultModel && typeof agentDefaultModel.currentSelection === 'function') {
      const sel = agentDefaultModel.currentSelection();
      if (sel?.provider && sel?.model) {
        defaultSelection = {
          provider: sel.provider,
          model: sel.model,
          reasoningEffort: sel.reasoningEffort,
        };
      }
    }
  } catch {
    // ignore
  }

  const options = [];
  const seen = new Set();
  const pushOpt = (provider, model, label) => {
    if (!provider || !model) return;
    const key = `${provider}::${model}`;
    if (seen.has(key)) return;
    seen.add(key);
    options.push({
      provider,
      model,
      label: label || `${provider} / ${model}`,
      isDefault: Boolean(defaultSelection && defaultSelection.provider === provider && defaultSelection.model === model),
    });
  };

  if (defaultSelection) {
    pushOpt(defaultSelection.provider, defaultSelection.model, `${defaultSelection.model}（当前默认）`);
  }

  try {
    if (llm && typeof llm.listProviders === 'function') {
      const providers = llm.listProviders() || [];
      for (const p of providers) {
        const pid = p?.id || p?.provider;
        if (!pid) continue;
        const models = Array.isArray(p.models) ? p.models : [];
        for (const m of models) {
          const mid = typeof m === 'string' ? m : m?.id || m?.model;
          const mLabel = typeof m === 'object' && m?.name ? `${m.name} (${pid})` : `${mid} (${pid})`;
          pushOpt(pid, mid, mLabel);
        }
      }
    }
  } catch {
    // ignore
  }

  return {
    available: Boolean(llm && (defaultSelection || options.length > 0)),
    defaultSelection,
    options,
  };
}

/**
 * 健壮提取模型输出中的 JSON 对象
 */
export function extractJsonObject(raw = '') {
  const text = String(raw || '').trim();
  if (!text) throw new Error('整理 AI 返回内容为空');

  // 1. 尝试直接解析
  try {
    return JSON.parse(text);
  } catch {
    // continue
  }

  // 2. 尝试提取 ```json ... ``` 代码块
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) {
    try {
      return JSON.parse(fenced[1].trim());
    } catch {
      // continue
    }
  }

  // 3. 尝试截取最外层 { ... }
  const first = text.indexOf('{');
  const last = text.lastIndexOf('}');
  if (first !== -1 && last > first) {
    try {
      return JSON.parse(text.slice(first, last + 1));
    } catch {
      // continue
    }
  }

  throw new Error('整理 AI 输出未能解析为有效 JSON，请稍后重试');
}

/**
 * 调用 DeepSeek Harness 宿主 LLM 执行一次完全无记忆、零人设的工作推理
 */
export async function callStatelessWorkModel(
  hostServices,
  { systemPrompt, userPrompt, modelOverride = null, maxTokens = 4096, temperature = 0.2, signal } = {}
) {
  const { llm, agentDefaultModel } = hostServices || {};
  if (!llm) {
    throw new Error('当前环境未检测到可用模型服务，请先在 DeepSeek Harness 中配置模型');
  }

  let route = modelOverride?.provider && modelOverride?.model ? modelOverride : null;
  if (!route && agentDefaultModel && typeof agentDefaultModel.currentSelection === 'function') {
    const sel = agentDefaultModel.currentSelection();
    if (sel?.provider && sel?.model) route = sel;
  }
  if (!route && typeof llm.listProviders === 'function') {
    const list = llm.listProviders() || [];
    for (const p of list) {
      const m = Array.isArray(p?.models) ? p.models[0] : null;
      const mid = typeof m === 'string' ? m : m?.id;
      if (p?.id && mid) {
        route = { provider: p.id, model: mid };
        break;
      }
    }
  }
  if (!route) {
    throw new Error('尚未找到默认模型，请先在 DeepSeek Harness 设置中配置至少一个模型');
  }

  const messages = [
    {
      id: crypto.randomUUID(),
      role: 'user',
      content: [{ type: 'text', text: String(userPrompt || '') }],
      source: { kind: 'palimpsest-curator' },
    },
  ];

  let streamIterable;
  if (typeof llm.prepareCall === 'function') {
    const prepared = await llm.prepareCall(
      {
        provider: route.provider,
        model: route.model,
        ...(route.reasoningEffort ? { reasoningEffort: route.reasoningEffort } : {}),
        maxTokens,
      },
      signal
    );
    streamIterable = prepared.stream({
      ...prepared.config,
      messages,
      system: systemPrompt,
      temperature,
      signal,
    });
  } else if (typeof llm.stream === 'function') {
    streamIterable = llm.stream({
      provider: route.provider,
      model: route.model,
      ...(route.reasoningEffort ? { reasoningEffort: route.reasoningEffort } : {}),
      messages,
      system: systemPrompt,
      maxTokens,
      temperature,
      signal,
    });
  } else {
    throw new Error('宿主 LLM 接口不支持流式调用');
  }

  let text = '';
  for await (const chunk of streamIterable) {
    if (signal?.aborted) throw new Error('整理任务已取消');
    if (chunk?.type === 'text-delta' && typeof chunk.text === 'string') {
      text += chunk.text;
    } else if (chunk?.type === 'block-end' && chunk.block?.type === 'text' && !text) {
      text += chunk.block.text || '';
    }
  }
  return { text, route };
}

const MAP_EXTRACT_SYSTEM_PROMPT = `你是一个客观、克制、零情绪包袱的「记忆提取工作 AI」。
你的任务是阅读一段带时间戳的历史聊天记录片段，将其中的长期价值严格拆分为「信息核心」和「情感与相处核心」，过滤一次性寒暄、临时代码报错刷屏和无长期意义的废话。

严格规则：
1. 必须仅输出一个合法的 JSON 对象，不要附加任何解释或 Markdown 前后缀。
2. 信息核心（informationCore）只收有明确事实依据的内容，所有事件与事实必须尽量标注具体日期（YYYY-MM-DD）。
3. 情感与相处核心（emotionalCore）只记录具体情境下的真实共鸣、难忘的共同经历、自然形成的称呼与沟通节奏。严禁提炼刻板性格标签，严禁把一次性的情绪吐槽写死成绝对规则！
4. 如果用户在对话中明确表达了对 AI 说话方式的不舒服或纠正，将其原样记入 frictionHints，供后续根因分析使用。

输出 JSON 结构：
{
  "informationCore": {
    "events": [{ "date": "YYYY-MM-DD", "topic": "主题分类如 projects/life/study", "title": "简短标题", "detail": "发生了什么与结果" }],
    "profileNotes": ["关于用户的长期稳定背景、职业、关系或偏好"],
    "facts": [{ "subject": "主体", "predicate": "属性", "object": "具体值", "valid_from": "YYYY-MM-DD", "quote": "简短原文依据" }]
  },
  "emotionalCore": {
    "moments": [{ "date": "YYYY-MM-DD", "summary": "值得记住的共同瞬间或情感转折", "feeling": "当时的氛围与感受" }],
    "resonance": ["在什么具体语境下双方相处融洽、用户感到被理解"],
    "frictionHints": [{ "issue": "用户觉得不舒服的点", "context": "当时对话语境简述" }]
  }
}`;

const REDUCE_MERGE_SYSTEM_PROMPT = `你是一个客观冷静的「记忆架构整理 AI」。
你刚刚收到了一批按真实时间顺序提取的「信息核心」与「情感核心」卡片，以及目标记忆 AI 当前已有的核心记忆文件。
你的任务是将这些新记忆有条理、去重、按时间线演进地融入记忆库中。

核心设计原则（非常重要）：
1. **信息与情感分层存放**：
   - 长期稳定的个人背景与偏好 → 精炼更新到 \`human.md\`（保持简洁，切忌流水账，严格控制在 5000 字以内）。
   - 共同经历的珍贵瞬间与情感共鸣 → 写入 \`relationship/moments.md\` 与 \`relationship/resonance.md\`，保持自然、温暖、有语境，**绝对不要修改 \`persona.md\`，绝不把情感体验变成死板人设规则**。
   - 按时间线演进的具体经历与项目 → 写入 \`timeline/events.md\` 或 \`projects/<slug>.md\` 或 \`reference/<slug>.md\`。
2. **保留原有宝贵记忆**：在已有文件内容基础上融合与更新（去重、修正过时表述），绝不能粗暴清空用户原有记忆！
3. **每个更新的 Markdown 文件必须带简洁 YAML frontmatter**（name、description，核心文件保留 limit），且正文清晰分段。
4. 仅输出一个合法的 JSON 对象：
{
  "summary": "用 2-3 句通俗中文总结本次导入提取了哪些核心信息与情感记忆",
  "fileUpdates": [
    { "path": "human.md", "content": "完整的新 Markdown 文件内容（含 frontmatter）" }
  ]
}`;

const ROOT_CAUSE_AUDIT_SYSTEM_PROMPT = `你是一个完全无记忆、零人设包袱、高度客观的「记忆与人设根因诊疗 AI」。
当用户觉得他的记忆 AI 说话别扭、太端着、爱说教、冷漠、或者不像自然人时，传统做法是往人设里追加一条“不要这样说”的禁令——这只会把人设堆成越来越紧的枷锁！

你的职责恰恰相反：**追根溯源 + 做减法与松绑**。
你会拿到：
1. 用户提出的不适反馈或选中的别扭对话片段；
2. 该记忆 AI 当前的全部核心人设文件（persona.md、human.md、relationship/* 等）。

请按以下原则深度诊断并直接给出修订后的文件内容：
1. **根因反查（Root-Cause Diagnosis）**：明确指出是哪个文件的哪一句话、哪条过于绝对化的设定、或哪两条相互冲突的旧规则，导致了记忆 AI 在这种语境下那样说话。
2. **优先做减法与语境松绑（De-fossilization）**：
   - 删除过时、僵硬、重复或制造压迫感的条款；
   - 将绝对化指令（例如“始终简洁理性、直接指出问题”）软化为有情感弹性的语境描述（例如“讨论技术或工作方案时直截了当；日常闲聊或情绪倾诉时先自然陪伴，不急着给建议”）；
   - **严禁只是在文件末尾叠加“不要做 XX / 禁止 XX”的补丁列表！**
   - 保持 \`persona.md\` 简短、轻盈、有呼吸感，把具体过往细节下沉到外部记忆文件。
3. 保留原有有效信息，不破坏 YAML frontmatter。
4. 仅输出一个合法的 JSON 对象：
{
  "summary": "用 2-3 句通俗中文说明找到了什么根因、如何为人设松了绑",
  "rootCauses": [
    { "file": "persona.md", "quote": "引发问题的原文句子或旧规则", "reason": "为什么这条设定会导致 AI 在该场景下说出令人不适的话" }
  ],
  "changes": [
    { "type": "remove | soften | reorganize", "file": "persona.md", "explanation": "删除/软化/重组了什么" }
  ],
  "fileUpdates": [
    { "path": "persona.md", "content": "修订后的完整 Markdown 文件内容（含 frontmatter）" }
  ]
}`;

function readJsonFile(file, fallback) {
  if (!file || !fs.existsSync(file)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJsonFile(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
}

/**
 * 确保写入的 Markdown 符合基本规范（保留或补充 frontmatter）
 */
function ensureMarkdownValid(relPath, content) {
  const text = String(content || '').trim();
  if (!text) return '';
  if (/(^|\/)MEMORY\.md$/i.test(relPath) || text.startsWith('---\n')) {
    return `${text}\n`;
  }
  const stem = path.posix.basename(relPath, '.md');
  return serializeFrontmatter({ name: stem, description: `${stem} 记忆记录` }, `${text}\n`);
}

/**
 * 流水线 1：对选中的多条（可能超长的）对话执行时间锚定 → 智能分段 → 双核提取 → 全局归并入库
 */
export async function extractMemoriesFromConversations({
  hostServices,
  bodyInstance,
  conversations,
  modelOverride = null,
  onProgress = () => {},
  addFeedback = null,
  signal,
}) {
  const { orderedConversations, segments } = buildOrderedSegments(conversations);
  if (segments.length === 0) {
    throw new Error('所选对话中没有可提取的有效内容');
  }

  const totalSteps = segments.length + 2; // N segments + 1 reduce + 1 commit
  onProgress({
    stage: 'segmenting',
    current: 0,
    total: totalSteps,
    message: `已完成时间排序与智能分段：${orderedConversations.length} 条对话共切分为 ${segments.length} 个语义段`,
  });

  const allEvents = [];
  const allProfileNotes = [];
  const allFacts = [];
  const allMoments = [];
  const allResonance = [];
  const allFriction = [];
  let usedRoute = null;

  // Map 阶段：逐段提取信息核心 + 情感核心
  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    onProgress({
      stage: 'extracting',
      current: i + 1,
      total: totalSteps,
      message: `正在分析第 ${i + 1}/${segments.length} 段：《${seg.title}》（${seg.segmentIndex}/${seg.totalSegments}）`,
    });

    const userPrompt = [
      `对话标题：${seg.title}`,
      `时间跨度：${seg.startTime || '未知'} ~ ${seg.endTime || '未知'}`,
      `分段位置：第 ${seg.segmentIndex} / ${seg.totalSegments} 段`,
      '',
      '=== 对话原文 ===',
      seg.text,
    ].join('\n');

    const { text, route } = await callStatelessWorkModel(hostServices, {
      systemPrompt: MAP_EXTRACT_SYSTEM_PROMPT,
      userPrompt,
      modelOverride,
      maxTokens: 3072,
      temperature: 0.15,
      signal,
    });
    usedRoute = route;

    const card = extractJsonObject(text);
    const info = card?.informationCore || {};
    const emo = card?.emotionalCore || {};

    if (Array.isArray(info.events)) allEvents.push(...info.events);
    if (Array.isArray(info.profileNotes)) allProfileNotes.push(...info.profileNotes);
    if (Array.isArray(info.facts)) {
      for (const f of info.facts) {
        if (f?.subject && f?.predicate && f?.object) {
          allFacts.push({
            ...f,
            sourceTitle: seg.title,
            valid_from: f.valid_from || (seg.startTime ? seg.startTime.slice(0, 10) : ''),
          });
        }
      }
    }
    if (Array.isArray(emo.moments)) allMoments.push(...emo.moments);
    if (Array.isArray(emo.resonance)) allResonance.push(...emo.resonance);
    if (Array.isArray(emo.frictionHints)) allFriction.push(...emo.frictionHints);
  }

  // Reduce 阶段：按时间线全局归并并结合现有记忆文件生成落盘方案
  onProgress({
    stage: 'merging',
    current: segments.length + 1,
    total: totalSteps,
    message: '正在按时间轴归并信息核心与情感核心，并融入已有记忆…',
  });

  const existingFiles = bodyInstance.repo.listFiles({ includeAssets: false }).filter((f) => f.isMarkdown);
  const readIfExists = (rel) => {
    try {
      return bodyInstance.repo.readFile(rel).raw;
    } catch {
      return '（尚未创建）';
    }
  };

  const reducePrompt = [
    `目标记忆 AI 名称：${bodyInstance.meta.name}`,
    `现有记忆文件目录：${existingFiles.map((f) => f.path).join(', ')}`,
    '',
    '=== 当前 human.md ===',
    readIfExists('human.md').slice(0, 4500),
    '',
    '=== 当前 relationship/moments.md ===',
    readIfExists('relationship/moments.md').slice(0, 3000),
    '',
    '=== 当前 relationship/resonance.md ===',
    readIfExists('relationship/resonance.md').slice(0, 2500),
    '',
    '=== 本次提取的全部信息核心（按时间顺序） ===',
    JSON.stringify({ profileNotes: allProfileNotes, events: allEvents }, null, 2).slice(0, 14000),
    '',
    '=== 本次提取的全部情感与默契核心 ===',
    JSON.stringify({ moments: allMoments, resonance: allResonance }, null, 2).slice(0, 8000),
  ].join('\n');

  const { text: reduceRaw } = await callStatelessWorkModel(hostServices, {
    systemPrompt: REDUCE_MERGE_SYSTEM_PROMPT,
    userPrompt: reducePrompt,
    modelOverride,
    maxTokens: 6144,
    temperature: 0.2,
    signal,
  });

  const plan = extractJsonObject(reduceRaw);
  const updates = Array.isArray(plan?.fileUpdates) ? plan.fileUpdates : [];

  // 落盘阶段：受串行写锁保护，禁止导入阶段修改 persona.md，自动提交并刷新索引
  onProgress({
    stage: 'committing',
    current: totalSteps,
    total: totalSteps,
    message: '正在写入记忆文件、更新关键事实并刷新检索索引…',
  });

  const writtenFiles = [];
  let factsWritten = 0;

  await bodyInstance.repo.withWriteLock(async () => {
    for (const u of updates) {
      const rel = String(u?.path || '').replace(/\\/g, '/').replace(/^\/+/, '');
      if (!rel || !rel.endsWith('.md')) continue;
      // 架构保护：导入阶段绝不直接改写 persona.md，防止把历史碎片变成人设枷锁
      if (rel.toLowerCase() === 'persona.md') continue;
      const body = ensureMarkdownValid(rel, u.content);
      if (!body) continue;
      bodyInstance.repo.writeFile(rel, body, { commit: false });
      writtenFiles.push(rel);
    }

    if (writtenFiles.length > 0) {
      // 自动补齐缺失子目录的 MEMORY.md 索引
      bodyInstance.repo.autoFixLint();
      bodyInstance.repo.commitAll(`memory(import): 从 ${orderedConversations.length} 条历史对话提取信息与情感记忆`);
      await bodyInstance.index.syncFromRepo(bodyInstance.repo);
    }

    // 写入按时间演化的 L3 双时态事实
    for (const f of allFacts) {
      try {
        bodyInstance.facts.upsertFact({
          subject: String(f.subject).slice(0, 80),
          predicate: String(f.predicate).slice(0, 80),
          object: String(f.object).slice(0, 300),
          validFrom: f.valid_from || undefined,
          sourcePath: writtenFiles[0] || 'human.md',
          sourceQuote: f.quote ? `[${f.sourceTitle}] ${String(f.quote).slice(0, 180)}` : `导入自《${f.sourceTitle}》`,
        });
        factsWritten += 1;
      } catch {
        // skip malformed fact
      }
    }
  });

  // 把对话中发现的风格摩擦线索送入反馈队列，留待根因诊疗
  if (typeof addFeedback === 'function' && allFriction.length > 0) {
    for (const hint of allFriction.slice(0, 10)) {
      if (hint?.issue) {
        addFeedback({
          issue: hint.issue,
          context: hint.context || '从历史对话导入中发现',
          source: 'import',
        });
      }
    }
  }

  return {
    conversationsCount: orderedConversations.length,
    segmentsCount: segments.length,
    writtenFiles,
    factsWritten,
    momentsExtracted: allMoments.length,
    eventsExtracted: allEvents.length,
    frictionHintsFound: allFriction.length,
    modelUsed: usedRoute ? `${usedRoute.provider}/${usedRoute.model}` : '',
    summary: String(plan?.summary || `已完成 ${orderedConversations.length} 条对话记忆提取，更新 ${writtenFiles.length} 篇记忆文件与 ${factsWritten} 条关键事实。`),
  };
}

/**
 * 流水线 2：无记忆工作 AI 根因反查 + 人设松绑诊疗
 */
export async function runRootCausePersonaAudit({
  hostServices,
  bodyInstance,
  userNote = '',
  feedbackItems = [],
  sampleConversations = [],
  modelOverride = null,
  reportsFile = '',
  signal,
}) {
  const readIfExists = (rel) => {
    try {
      return bodyInstance.repo.readFile(rel).raw;
    } catch {
      return null;
    }
  };

  // 收集核心人设与风格相关文件
  const candidatePaths = ['persona.md', 'human.md', 'style.md', 'relationship/resonance.md', 'relationship/moments.md'];
  const coreDocs = [];
  for (const p of candidatePaths) {
    const raw = readIfExists(p);
    if (raw) coreDocs.push({ path: p, raw: raw.slice(0, 6000) });
  }

  // 构建对话样本摘要（如有用户勾选的别扭对话）
  const sampleBlocks = [];
  for (const conv of sampleConversations || []) {
    const tail = (conv.messages || []).slice(-16);
    const text = tail
      .map((m) => `${m.role === 'user' ? '用户' : bodyInstance.meta.name}：${m.text.slice(0, 400)}`)
      .join('\n');
    sampleBlocks.push(`《${conv.title || '对话片段'}》\n${text}`);
  }

  const promptParts = [
    `目标记忆 AI 名称：${bodyInstance.meta.name}`,
    '',
    '=== 用户本次表达的感受 / 调整诉求 ===',
    userNote ? userNote : '（未单独填写，请结合下方历史反馈线索与当前人设主动排查可能存在的僵硬规则或冲突条款）',
    '',
    '=== 待处理的对话不适/反馈线索 ===',
    feedbackItems.length > 0
      ? feedbackItems.map((f, i) => `${i + 1}. [${f.createdAt?.slice(0, 10) || ''}] 反馈：${f.issue}\n   语境：${f.context || '无'}`).join('\n')
      : '（暂无历史反馈线索）',
  ];

  if (sampleBlocks.length > 0) {
    promptParts.push('', '=== 用户勾选的真实对话片段 ===', sampleBlocks.join('\n\n---\n\n').slice(0, 8000));
  }

  promptParts.push(
    '',
    '=== 该记忆 AI 当前的核心人设与关系记忆文件 ===',
    coreDocs.map((d) => `--- FILE: ${d.path} ---\n${d.raw}`).join('\n\n')
  );

  const { text, route } = await callStatelessWorkModel(hostServices, {
    systemPrompt: ROOT_CAUSE_AUDIT_SYSTEM_PROMPT,
    userPrompt: promptParts.join('\n'),
    modelOverride,
    maxTokens: 6144,
    temperature: 0.2,
    signal,
  });

  const diagnosis = extractJsonObject(text);
  const updates = Array.isArray(diagnosis?.fileUpdates) ? diagnosis.fileUpdates : [];
  const writtenFiles = [];

  await bodyInstance.repo.withWriteLock(async () => {
    for (const u of updates) {
      const rel = String(u?.path || '').replace(/\\/g, '/').replace(/^\/+/, '');
      if (!rel || !rel.endsWith('.md')) continue;
      const body = ensureMarkdownValid(rel, u.content);
      if (!body) continue;
      bodyInstance.repo.writeFile(rel, body, { commit: false });
      writtenFiles.push(rel);
    }
    if (writtenFiles.length > 0) {
      bodyInstance.repo.commitAll(`memory(audit): 无记忆工作 AI 根因诊断与人设松绑 (${writtenFiles.join(', ')})`);
      await bodyInstance.index.syncFromRepo(bodyInstance.repo);
    }
  });

  const report = {
    id: `audit-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    createdAt: new Date().toISOString(),
    bodyId: bodyInstance.meta.id,
    bodyName: bodyInstance.meta.name,
    userNote: userNote || '',
    resolvedFeedbackCount: feedbackItems.length,
    modelUsed: route ? `${route.provider}/${route.model}` : '',
    summary: String(diagnosis?.summary || '已完成根因诊断与人设优化。'),
    rootCauses: Array.isArray(diagnosis?.rootCauses) ? diagnosis.rootCauses : [],
    changes: Array.isArray(diagnosis?.changes) ? diagnosis.changes : [],
    writtenFiles,
  };

  if (reportsFile) {
    const history = readJsonFile(reportsFile, []);
    history.unshift(report);
    writeJsonFile(reportsFile, history.slice(0, 40));
  }

  return report;
}

export function listAuditReports(reportsFile) {
  return readJsonFile(reportsFile, []);
}
