/**
 * Palimpsest 潜意识微沉淀引擎（Subconscious Micro-Scribe）+ DreamEngine 宿主 LLM 适配器
 *
 * 第一性原理：
 * 1. 彻底解耦主对话与记忆录入：日常聊天 0 阻塞、0 写记忆负担，同时根治“懒记忆”。
 * 2. 录入双层强关联（CLS 互补学习系统）：
 *    - 图层 A · 客观事实层（海马体）：reference/episodes/YYYY-MM.md（带唯一 #evt-... 锚点、完整主语与情绪元数据）
 *      + TemporalFactsStore（双时态属性演进）+ Open Loops（蔡格尼克未完挂念）
 *    - 图层 B · AI 总结层（新皮层）：reference/people/*.md / projects/*.md / reference/topics/*.md
 *      每条总结显式挂接事实锚点链接，支持旧事重提时的“记忆再巩固”演化。
 * 3. 硬红线：严禁直接修改 persona.md（发现风格摩擦仅写入 feedback-queue）。
 */
import crypto from 'node:crypto';
import path from 'node:path';
import { serializeFrontmatter } from './fs-repo.mjs';
import {
  callStatelessWorkModel,
  extractJsonObject,
  listAvailableWorkModels,
} from './curator-engine.mjs';

const TRIVIAL_UTTERANCE_RE =
  /^(嗯+|哦+|好(的|吧|呀|哒|滴)?|行|可以|明白|收到|知道(了)?|谢谢|感谢|多谢|辛苦(了)?|继续|接着说|加油|没问题|ok|okay|yes|no|yep|nope|thanks|thx|got it|cool|nice|👍|👌|🙏)+[!！。.,，?？~～\s]*$/i;

export function isTrivialChatter(text = '') {
  const s = String(text || '').trim();
  if (!s) return true;
  if (TRIVIAL_UTTERANCE_RE.test(s)) return true;
  const meaningful = s.replace(/[\s\p{P}\p{S}]+/gu, '');
  if (meaningful.length < 3 && !/[A-Za-z0-9]{2,}/.test(meaningful)) return true;
  return false;
}

/**
 * 优先选择便宜快速的轻量非推理模型（Flash / Mini / Haiku / Lite / deepseek-chat 等），
 * 尽量避开高成本慢速推理模型（reasoner / r1 / o1 / o3 / thinking），找不到则回退宿主默认模型
 */
const FAST_MODEL_RE = /flash|mini|haiku|lite|deepseek-chat|turbo|small/i;
const SLOW_REASONING_RE = /reasoner|\br1\b|\bo1\b|\bo3\b|thinking/i;

export async function pickFastModelRoute(hostServices = {}, modelOverride = null) {
  if (modelOverride?.provider && modelOverride?.model) return modelOverride;
  const { defaultSelection, options } = await listAvailableWorkModels(hostServices);

  // DSH 0.4.0-alpha.1+ 渐进增强：优先参考宿主全局辅助模型候选顺序（如已登录账号 Flash > API Key Flash）
  const aux = hostServices?.auxiliaryModel;
  if (aux && typeof aux.previewAutomatic === 'function' && Array.isArray(options) && options.length > 0) {
    try {
      const catalog = new Map();
      for (const opt of options) {
        if (!opt?.provider || !opt?.model) continue;
        if (!catalog.has(opt.provider)) catalog.set(opt.provider, []);
        catalog.get(opt.provider).push({ id: opt.model });
      }
      const picked = aux.previewAutomatic(catalog);
      if (picked && typeof picked === 'object' && picked.provider && picked.model && !SLOW_REASONING_RE.test(picked.model)) {
        return { provider: picked.provider, model: picked.model };
      }
    } catch {
      // 宿主辅助模型查询失败时安全回退原有选路逻辑
    }
  }

  if (defaultSelection && FAST_MODEL_RE.test(defaultSelection.model) && !SLOW_REASONING_RE.test(defaultSelection.model)) {
    return defaultSelection;
  }
  const fast = (options || []).find((o) => FAST_MODEL_RE.test(o.model) && !SLOW_REASONING_RE.test(o.model));
  if (fast) return { provider: fast.provider, model: fast.model };
  const nonReasoning = (options || []).find((o) => !SLOW_REASONING_RE.test(o.model));
  if (defaultSelection && !SLOW_REASONING_RE.test(defaultSelection.model)) return defaultSelection;
  if (nonReasoning) return { provider: nonReasoning.provider, model: nonReasoning.model };
  return defaultSelection || (options?.[0] ? { provider: options[0].provider, model: options[0].model } : null);
}

function normalizeSafeRelPath(rawPath = '') {
  const norm = path.posix.normalize(String(rawPath || '').replace(/\\/g, '/').replace(/^\/+/, ''));
  if (!norm || norm === '.' || norm.startsWith('..') || norm.includes('/..')) return '';
  if (!/\.md$/i.test(norm)) return '';
  // 硬保护：绝不允许后台直接修改 persona.md 或根目录 MEMORY.md
  if (norm.toLowerCase() === 'persona.md' || norm.toLowerCase() === 'memory.md') return '';
  return norm;
}

function makeRelativeLink(fromPath, toPath, anchor, label) {
  const fromDir = path.posix.dirname(fromPath);
  let rel = path.posix.relative(fromDir === '.' ? '' : fromDir, toPath);
  if (!rel.startsWith('.')) rel = `./${rel}`;
  const suffix = anchor ? `#${anchor}` : '';
  return `[${label}](${rel}${suffix})`;
}

const MICRO_SCRIBE_SYSTEM_PROMPT = `你是 Palimpsest 的「潜意识记忆捕手（Subconscious Micro-Scribe）」。
你在用户与 AI 完成对话后静默运行，任务是从新增对话中敏锐捕捉值得长期记住的日常细节、人际关系、情绪时刻、习惯偏好、项目决策与未完挂念——哪怕用户从未说过“记住”。

你必须严格遵守以下第一性原理：
1. 【双层强关联录入】：
   - episodes（客观事实层 / 海马体）：忠实记录去噪后的客观事件原貌，必须自带完整主语、人物关系与原文依据；为每条分配临时 ID（"$e1", "$e2"...）及情绪元数据 salience(low|medium|high)、tone(如 温暖偏爱/轻松互助/疲惫焦虑/成就感/敏感雷区)、sensitive(true 仅用于私密脆弱/创伤往事，否则 false)。
   - summary_updates（AI 总结层 / 新皮层）：写入 reference/people/<slug>.md、projects/<slug>.md 或 reference/topics/<slug>.md，提炼这段互动的关系意义、固定仪式感或再巩固后的最新态度，并在 content 中用 {{$e1}} 占位符显式引用对应事实锚点！
   - 同动作不同关系（如请朋友喝咖啡 vs 请恋人喝咖啡）必须分为独立 episodes 并归入各自人物页，绝不混为一谈。
   - 同主体反复出现的故事不是噪声，应在 facts/episodes 留痕，并在 summary_updates 中演化出“常去的老地方 / 固定仪式”。
2. 【双时态事实 facts】：仅记录明确的状态/偏好/属性（subject + predicate + object），新值会自动取代旧值。
3. 【未完挂念 open_loops】：
   - 用户提及带时间预期或未解悬念的近况（如复查、等结果、计划出行、待决纠结），输出 action: "open"（带 check_after: YYYY-MM-DD 若能推断）；
   - 若对话中已揭晓某条活跃挂念的结果，输出 action: "close" 并填对应 id 或 topic。
4. 【严格去噪与绝不编造】：纯寒暄、一次性查资料/排错问答、无新信息增量直接返回 {"has_signal": false}；绝不编造对话中未出现的细节。
5. 【人设硬红线】：严禁输出写入 persona.md 的任何操作；如用户流露对 AI 说话风格/语气不满，只输出到 feedbacks 数组。

请仅输出合法 JSON（不要 Markdown 代码块外的多余解释）：
{
  "has_signal": true,
  "episodes": [
    {
      "temp_id": "$e1",
      "title": "与小A（恋人）雨天喝咖啡",
      "summary": "下雨天用户特意绕路给小A买热燕麦拿铁暖手。",
      "quote": "对话原文简短摘录",
      "salience": "high",
      "tone": "温暖偏爱",
      "sensitive": false,
      "entities": ["小A"]
    }
  ],
  "summary_updates": [
    {
      "path": "reference/people/xiao-a.md",
      "mode": "append",
      "title": "小A（恋人）",
      "description": "恋人小A的关系脉络与相处细节",
      "old_snippet": "",
      "content": "用户习惯借记住饮品偏好与雨天买热饮表达偏爱（参见：{{$e1}}）。"
    }
  ],
  "facts": [
    {
      "subject": "小A",
      "predicate": "饮品偏好",
      "object": "热燕麦拿铁",
      "valid_from": "2026-12-09",
      "source_temp_id": "$e1"
    }
  ],
  "open_loops": [
    {
      "action": "open",
      "id": "",
      "topic": "下周二胃镜复查",
      "context": "用户提到下周二要去医院复查胃镜，有些紧张。",
      "tone": "担忧",
      "check_after": "2026-12-16",
      "source_temp_id": "$e1"
    }
  ],
  "feedbacks": []
}`;

/**
 * 执行一次潜意识微沉淀（增量双边对话 → 双层强关联落盘）
 */
export async function runMicroScribe({
  hostServices,
  bodyInstance,
  turns = [],
  modelOverride = null,
  addFeedback = null,
  onDelta = null,
} = {}) {
  if (!bodyInstance || !Array.isArray(turns) || turns.length === 0) {
    return { skipped: true, reason: 'empty' };
  }

  const userTurns = turns.filter((t) => t.role === 'user');
  const combinedUserText = userTurns.map((t) => t.text).join('\n').trim();
  const meaningfulChars = combinedUserText.replace(/[\s\p{P}\p{S}]+/gu, '').length;
  if (meaningfulChars < 12 && userTurns.every((t) => isTrivialChatter(t.text))) {
    return { skipped: true, reason: 'trivial' };
  }

  const route = await pickFastModelRoute(hostServices, modelOverride);
  if (!hostServices?.llm || !route) {
    return { skipped: true, reason: 'no_llm' };
  }

  const queryText = turns.map((t) => t.text).join('\n').slice(0, 800);
  const [relatedSearch, relatedFacts, openLoops] = await Promise.all([
    bodyInstance.index.search(queryText, { topK: 5, tokenBudget: 1200, strictMode: false }),
    Promise.resolve(bodyInstance.facts.queryRelevantFacts(queryText, 8)),
    Promise.resolve(bodyInstance.facts.listOpenLoops({ status: 'open', limit: 5 })),
  ]);

  const today = new Date().toISOString().slice(0, 10);
  const transcriptBlock = turns
    .map((t) => `[${t.role === 'user' ? '用户' : bodyInstance.meta.name}] ${String(t.text || '').slice(0, 900)}`)
    .join('\n');

  const existingMemoryBlock =
    relatedSearch.results.length > 0
      ? relatedSearch.results
          .map((r, i) => `[${i + 1}] ${r.path}${r.heading ? ` > ${r.heading}` : ''}\n${String(r.snippet || '').slice(0, 320)}`)
          .join('\n\n')
      : '(暂无直接相关既有记忆)';

  const existingFactsBlock =
    relatedFacts.length > 0
      ? relatedFacts.map((f) => `- (${f.subject} · ${f.predicate}) = ${f.object} [${f.source_path}]`).join('\n')
      : '(暂无)';

  const openLoopsBlock =
    openLoops.length > 0
      ? openLoops.map((l) => `- [${l.id}] ${l.topic}: ${l.context} (check_after: ${l.check_after || '未定'})`).join('\n')
      : '(暂无活跃挂念)';

  const userPrompt = [
    `当前日期：${today}`,
    '',
    '### 本轮新增对话增量',
    transcriptBlock,
    '',
    '### 已有相关记忆（用于比对去重、判断再巩固与建立关联）',
    existingMemoryBlock,
    '',
    '### 已有相关结构化事实',
    existingFactsBlock,
    '',
    '### 当前活跃的未完挂念（Open Loops）',
    openLoopsBlock,
  ].join('\n');

  const { text } = await callStatelessWorkModel(hostServices, {
    systemPrompt: MICRO_SCRIBE_SYSTEM_PROMPT,
    userPrompt,
    modelOverride: route,
    maxTokens: 2048,
    temperature: 0.15,
    reasoningEffort: 'low',
  });

  const parsed = extractJsonObject(text);
  if (!parsed || parsed.has_signal === false) {
    return { skipped: true, reason: 'noop', modelUsed: route.model };
  }

  const episodes = Array.isArray(parsed.episodes) ? parsed.episodes.slice(0, 6) : [];
  const summaryUpdates = Array.isArray(parsed.summary_updates) ? parsed.summary_updates.slice(0, 6) : [];
  const facts = Array.isArray(parsed.facts) ? parsed.facts.slice(0, 8) : [];
  const loopOps = Array.isArray(parsed.open_loops) ? parsed.open_loops.slice(0, 4) : [];
  const feedbacks = Array.isArray(parsed.feedbacks) ? parsed.feedbacks.slice(0, 3) : [];

  if (
    episodes.length === 0 &&
    summaryUpdates.length === 0 &&
    facts.length === 0 &&
    loopOps.length === 0 &&
    feedbacks.length === 0
  ) {
    return { skipped: true, reason: 'noop', modelUsed: route.model };
  }

  const monthStr = today.slice(0, 7);
  const episodeFile = `reference/episodes/${monthStr}.md`;
  const tempToAnchor = new Map(); // $e1 -> { anchor, path, title, label }

  const writtenPaths = new Set();
  const deltaSummaries = [];

  const result = await bodyInstance.repo.withWriteLock(async () => {
    // 1. 写入图层 A：客观事实层（只追加，绝不篡改旧记录）
    if (episodes.length > 0) {
      let existingRaw = '';
      try {
        existingRaw = bodyInstance.repo.readFile(episodeFile).raw;
      } catch {
        existingRaw = serializeFrontmatter(
          {
            name: `episodes-${monthStr}`,
            description: `${monthStr} 客观情景事实账本（只追加，带锚点与情绪元数据）`,
          },
          `# ${monthStr} 情景事实账本\n`
        );
      }

      const blocks = [];
      for (const ep of episodes) {
        const title = String(ep.title || '').trim().slice(0, 80);
        const summary = String(ep.summary || '').trim().slice(0, 500);
        if (!title || !summary) continue;
        const anchor = `evt-${today.replace(/-/g, '')}-${crypto.randomBytes(2).toString('hex')}`;
        const salience = /^(low|medium|high)$/i.test(String(ep.salience || '')) ? String(ep.salience).toLowerCase() : 'medium';
        const tone = String(ep.tone || '').trim().slice(0, 30);
        const sensitive = Boolean(ep.sensitive);
        const entities = Array.isArray(ep.entities) ? ep.entities.map((x) => String(x).trim()).filter(Boolean).slice(0, 6) : [];
        const quote = String(ep.quote || '').trim().slice(0, 200);

        if (ep.temp_id) {
          tempToAnchor.set(String(ep.temp_id), {
            anchor,
            path: episodeFile,
            title,
            label: `${today} ${title}`,
          });
        }

        const lines = [
          `### [${anchor}] ${today} · ${title}`,
          `<!-- meta: salience=${salience}; tone=${tone}; sensitive=${sensitive}; entities=${entities.join(',')} -->`,
          `- **客观经过**：${summary}`,
        ];
        if (quote) lines.push(`- **原文依据**：“${quote}”`);
        blocks.push(lines.join('\n'));
        deltaSummaries.push(`记录事实：${title}`);
      }

      if (blocks.length > 0) {
        const nextContent = `${existingRaw.trimEnd()}\n\n${blocks.join('\n\n')}\n`;
        bodyInstance.repo.writeFile(episodeFile, nextContent, { autoCommit: false });
        writtenPaths.add(episodeFile);
      }
    }

    // 2. 写入图层 B：AI 总结与关系认知层（自动替换 {{$e1}} 为真实锚点相对链接）
    for (const upd of summaryUpdates) {
      const targetPath = normalizeSafeRelPath(upd.path);
      if (!targetPath) continue;
      let content = String(upd.content || '').trim();
      if (!content) continue;

      // 把 {{$e1}} 占位符替换为精确的相对链接 [YYYY-MM-DD 标题](../episodes/YYYY-MM.md#evt-...)
      content = content.replace(/\{\{(\$[a-zA-Z0-9_-]+)\}\}/g, (_all, tid) => {
        const info = tempToAnchor.get(tid);
        if (!info) return '';
        return makeRelativeLink(targetPath, info.path, info.anchor, info.label);
      });

      let exists = false;
      let existingRaw = '';
      try {
        existingRaw = bodyInstance.repo.readFile(targetPath).raw;
        exists = true;
      } catch {
        exists = false;
      }

      if (!exists) {
        const title = String(upd.title || path.posix.basename(targetPath, '.md')).trim();
        const desc = String(upd.description || `${title} 关系与主题认知总结`).trim();
        const doc = serializeFrontmatter(
          {
            name: path.posix.basename(targetPath, '.md'),
            description: desc,
          },
          `# ${title}\n\n- ${content.replace(/^[-*]\s*/, '')}\n`
        );
        bodyInstance.repo.writeFile(targetPath, doc, { autoCommit: false });
        writtenPaths.add(targetPath);
        deltaSummaries.push(`新建总结：${targetPath}`);
        // 自动维护所属子目录 MEMORY.md 索引，防止新沉淀文件沦为孤岛或触发 MISSING_DIR_INDEX
        const dir = path.posix.dirname(targetPath);
        if (dir && dir !== '.') {
          const dirIndexPath = `${dir}/MEMORY.md`;
          const baseName = path.posix.basename(targetPath);
          const entryLine = `- [${title.replace(/[\[\]]/g, '')}](${baseName}) — ${desc}`;
          let idxRaw = '';
          try {
            idxRaw = bodyInstance.repo.readFile(dirIndexPath).raw;
          } catch {
            idxRaw = `# ${dir}\n\n自动维护的目录索引：\n`;
          }
          if (!idxRaw.includes(`(${baseName})`)) {
            bodyInstance.repo.writeFile(dirIndexPath, `${idxRaw.trimEnd()}\n${entryLine}\n`, { autoCommit: false });
            writtenPaths.add(dirIndexPath);
          }
        }
      } else if (upd.mode === 'update' && upd.old_snippet && existingRaw.includes(String(upd.old_snippet))) {
        const replaced = existingRaw.replace(String(upd.old_snippet), () => content);
        bodyInstance.repo.writeFile(targetPath, replaced, { autoCommit: false });
        writtenPaths.add(targetPath);
        deltaSummaries.push(`再巩固总结：${targetPath}`);
      } else {
        const line = `- ${content.replace(/^[-*]\s*/, '')}`;
        if (!existingRaw.includes(line)) {
          bodyInstance.repo.writeFile(targetPath, `${existingRaw.trimEnd()}\n${line}\n`, { autoCommit: false });
          writtenPaths.add(targetPath);
          deltaSummaries.push(`补充总结：${targetPath}`);
        }
      }
    }

    // 3. 写入双时态结构化事实
    let factsWritten = 0;
    for (const f of facts) {
      const subject = String(f.subject || '').trim();
      const predicate = String(f.predicate || '').trim();
      const object = String(f.object || '').trim();
      if (!subject || !predicate || !object) continue;
      const anchorInfo = f.source_temp_id ? tempToAnchor.get(String(f.source_temp_id)) : null;
      const sourcePath = anchorInfo ? `${anchorInfo.path}#${anchorInfo.anchor}` : episodeFile;
      bodyInstance.facts.upsertFact({
        subject,
        predicate,
        object,
        validFrom: String(f.valid_from || today).slice(0, 10),
        sourcePath,
        sourceQuote: anchorInfo?.title || '',
      });
      factsWritten += 1;
      deltaSummaries.push(`事实：${subject}·${predicate}=${object}`);
    }

    // 4. 更新未完挂念（Open Loops）
    let loopsChanged = 0;
    for (const op of loopOps) {
      if (op.action === 'close') {
        const closed = bodyInstance.facts.closeOpenLoop(op.id || op.topic, 'closed');
        if (closed) {
          loopsChanged += 1;
          deltaSummaries.push(`闭环挂念：${closed.topic}`);
        }
      } else if (op.action === 'open' && op.topic && op.context) {
        const anchorInfo = op.source_temp_id ? tempToAnchor.get(String(op.source_temp_id)) : null;
        bodyInstance.facts.upsertOpenLoop({
          topic: op.topic,
          context: op.context,
          tone: op.tone || '',
          checkAfter: op.check_after || '',
          sourceAnchor: anchorInfo ? `${anchorInfo.path}#${anchorInfo.anchor}` : '',
        });
        loopsChanged += 1;
        deltaSummaries.push(`新增挂念：${op.topic}`);
      }
    }

    // 5. 统一提交 Git 并立即刷新混合检索索引
    let commitHash = null;
    if (writtenPaths.size > 0) {
      const commitRes = bodyInstance.repo.commitAll(
        `scribe: 潜意识沉淀 ${tempToAnchor.size} 条事实与 ${summaryUpdates.length} 处关联`
      );
      commitHash = commitRes?.shortHash || null;
      await bodyInstance.index.syncFromRepo(bodyInstance.repo);
    }

    return {
      skipped: false,
      modelUsed: route.model,
      episodesCount: tempToAnchor.size,
      writtenPaths: [...writtenPaths],
      factsWritten,
      loopsChanged,
      commitHash,
      deltaSummary: deltaSummaries.slice(0, 5).join('；'),
    };
  });

  // 6. 风格摩擦反馈入队（人设隔离）
  if (typeof addFeedback === 'function') {
    for (const fb of feedbacks) {
      if (fb?.issue) {
        await addFeedback({
          issue: String(fb.issue).trim(),
          context: String(fb.context || '').trim(),
          source: 'micro-scribe',
        }).catch(() => {});
      }
    }
  }

  if (typeof onDelta === 'function' && result.deltaSummary) {
    onDelta({
      at: Date.now(),
      summary: result.deltaSummary,
      paths: result.writtenPaths,
      commitHash: result.commitHash,
    });
  }

  return result;
}

/**
 * 为 DreamEngine 提供真实的 DeepSeek Harness 宿主 LLM 适配器（替代 callDreamModel: null）
 * 通过纯文本 JSON 协议桥接，兼容所有代理模型，无 tool_calls 流式兼容风险。
 */
export async function createHostDreamModelCaller(hostServices, { modelOverride = null } = {}) {
  const route = await pickFastModelRoute(hostServices, modelOverride);
  if (!hostServices?.llm || !route) return null;

  return async ({ messages = [], tools = [] }) => {
    const sysMsg = messages.find((m) => m.role === 'system')?.content || '';
    const nonSys = messages.filter((m) => m.role !== 'system');
    // 对早于最近 2 条的 tool 返回体做摘要截断，避免多轮循环将大文件全文反复重传（O(N^2) Token 膨胀）
    const recentCutoff = Math.max(1, nonSys.length - 2);
    const historyText = nonSys
      .map((m, idx) => {
        if (m.role === 'tool') {
          const raw = String(m.content || '');
          const body = idx < recentCutoff && raw.length > 420 ? `${raw.slice(0, 360)}\n...（前轮工具返回共 ${raw.length} 字符，已折叠以节省 Token）` : raw;
          return `[tool_result:${m.tool_call_id || ''}]\n${body}`;
        }
        if (m.role === 'assistant' && m.tool_calls?.length) {
          return `[assistant_tool_calls]\n${JSON.stringify(m.tool_calls)}`;
        }
        return `[${m.role}]\n${m.content}`;
      })
      .join('\n\n');

    const toolDesc = tools
      .map((t) => {
        const props = t.function.parameters?.properties || {};
        const reqSet = new Set(t.function.parameters?.required || []);
        const paramList = Object.entries(props)
          .map(([k, v]) => `${k}${reqSet.has(k) ? '*' : '?'}(${v?.type || 'string'}${v?.description ? `: ${v.description}` : ''})`)
          .join(', ');
        return `- ${t.function.name}: ${t.function.description} 参数: { ${paramList} }`;
      })
      .join('\n');

    const systemPrompt = `${sysMsg}

额外执行协议（严格遵守）：
1. 严禁修改 persona.md（人设由独立反馈反查流程维护）。
2. 你当前可用的沙箱工具如下（带 * 为必填，带 ? 为可选）：
${toolDesc}
3. 请仅输出合法 JSON：
   - 如需调用工具，输出：{"done": false, "summary": "", "tool_calls": [{"name": "工具名", "arguments": {...}}]}
   - 如整理完毕或无需修改，输出：{"done": true, "summary": "本次整理简短总结", "tool_calls": []}`;

    const { text } = await callStatelessWorkModel(hostServices, {
      systemPrompt,
      userPrompt: historyText,
      modelOverride: route,
      maxTokens: 3000,
      temperature: 0.2,
      reasoningEffort: 'low',
    });

    const parsed = extractJsonObject(text);
    const calls = Array.isArray(parsed?.tool_calls) ? parsed.tool_calls : [];
    if (parsed?.done || calls.length === 0) {
      return { content: String(parsed?.summary || '完成离线深层记忆巩固'), toolCalls: [] };
    }

    return {
      content: String(parsed?.summary || ''),
      toolCalls: calls.slice(0, 4).map((tc, idx) => ({
        id: `dream_call_${Date.now()}_${idx}`,
        type: 'function',
        function: {
          name: String(tc.name || ''),
          arguments: JSON.stringify(tc.arguments || {}),
        },
      })),
    };
  };
}
