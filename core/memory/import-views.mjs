import { hashValue } from './import-store.mjs';
import { isWorkModelServiceError } from './work-model-errors.mjs';
import { serializeFrontmatter, parseFrontmatter } from './fs-repo.mjs';
import { getWorkBudget, estimateTextTokens } from './context-budget.mjs';

const unique = (values) => [...new Set(values.filter(Boolean))];
function splitText(text, limit) {
  const pages = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(text.length, start + limit);
    if (end < text.length) {
      const boundary = text.lastIndexOf('\n', end);
      if (boundary > start + limit / 2) end = boundary + 1;
    }
    pages.push(text.slice(start, end)); start = end;
  }
  return pages.length ? pages : [''];
}

function readEntitySummary(raw, entityId, signature, trustedLegacy) {
  if (!raw) return null;
  const { meta, body } = parseFrontmatter(raw);
  if (meta.entity_id !== entityId || (meta.summary_input !== signature && !(trustedLegacy && !meta.summary_input))) return null;
  const start = body.indexOf(`<!-- evidence:${entityId}:start -->`);
  const end = body.indexOf(`<!-- evidence:${entityId}:end -->`, start);
  if (start < 0 || end < start) return null;
  const section = body.slice(start, end);
  const identity = /^身份状态[：:][^\n]*\n/m.exec(section);
  if (!identity) return null;
  const afterIdentity = section.slice(identity.index + identity[0].length);
  const boundary = /^### (?:关联人物与事物|完整证据账本)\s*$/m.exec(afterIdentity);
  if (!boundary) return null;
  return { summary: afterIdentity.slice(0, boundary.index).trim() };
}

export async function buildCompleteEntityViews({ entities, events, facts, repo, reuseRepo = null, trustedLegacy = false, cacheConfig = null, targetPath, callJson, systemPrompt, modelInfo, onFallback = () => {}, onProgress = () => {}, checkpoint = async () => {} }) {
  const out = [], assigned = new Map(), requests = [], renderers = [];
  const byEntity = new Map(entities.map((entity) => [entity.entityId, entity]));
  const limit = Math.max(1000, Math.min(50000, Math.floor((getWorkBudget(modelInfo, 8192).inputBudget - estimateTextTokens(systemPrompt) - 2000) / 1.5)));
  for (const entity of entities.sort((a, b) => a.entityId.localeCompare(b.entityId))) {
    let rel = entity.targetPath || targetPath({ ...entity, name: entity.name || entity.mention || entity.role, slug: entity.slug || (!entity.name ? entity.entityId : '') });
    let existingRaw = '';
    try { existingRaw = repo.readFile(rel).raw; } catch { /* first version */ }
    // A name is a display label. It cannot make two separate identities overwrite one file.
    if ((assigned.has(rel) && assigned.get(rel) !== entity.entityId) || (existingRaw && !entity.targetPath && !existingRaw.includes(`entity_id: ${entity.entityId}`))) {
      rel = rel.replace(/\.md$/, `-${entity.entityId.slice(-8)}.md`);
      try { existingRaw = repo.readFile(rel).raw; } catch { existingRaw = ''; }
    }
    assigned.set(rel, entity.entityId); entity.targetPath = rel;
    const relatedEvents = events.filter((ev) => ev.entityIds?.includes(entity.entityId));
    const relatedFacts = facts.filter((fact) => fact.subjectId === entity.entityId || fact.objectId === entity.entityId);
    const start = `<!-- evidence:${entity.entityId}:start -->`, end = `<!-- evidence:${entity.entityId}:end -->`;
    let oldBody = parseFrontmatter(existingRaw).body || '';
    const a = oldBody.indexOf(start), b = oldBody.indexOf(end, a + start.length);
    if (a >= 0 && b >= a) oldBody = oldBody.slice(0, a) + oldBody.slice(b + end.length);
    const signature = hashValue([1, systemPrompt, modelInfo, cacheConfig, oldBody.trim(), entity, relatedEvents, relatedFacts]);
    let cached = readEntitySummary(existingRaw, entity.entityId, signature, false);
    if (!cached && reuseRepo) {
      let draft;
      try { draft = reuseRepo.readFile(rel).raw; } catch { /* missing or incomplete earlier draft */ }
      cached = readEntitySummary(draft, entity.entityId, signature, trustedLegacy);
    }
    const evidence = [
      ...unique((entity.observations || []).map((o) => o.notes || o.role)).map((text) => ({ kind: 'mention', text })),
      ...relatedEvents.map((event) => ({ kind: 'event', ...event })),
      ...relatedFacts.map((fact) => ({ kind: 'fact', ...fact })),
    ];
    const recordPages = [];
    let page = [], used = 0;
    for (const record of evidence) {
      const text = JSON.stringify(record);
      for (const part of splitText(text, Math.max(500, Math.floor(limit / 2)))) {
        if (page.length && used + part.length > limit / 2) { recordPages.push(page); page = []; used = 0; }
        page.push(part); used += part.length;
      }
    }
    if (page.length || !recordPages.length) recordPages.push(page);
    const oldPages = splitText(existingRaw, Math.max(500, Math.floor(limit / 2)));
    const summaries = cached ? [{ index: 0, text: cached.summary }] : [];
    if (!cached) {
      const count = Math.max(recordPages.length, oldPages.length);
      for (let i = 0; i < count; i += 1) {
        const payload = [{ targetPath: rel, entityId: entity.entityId, type: entity.type,
          name: entity.name || entity.mention, roles: [entity.role], notes: entity.notes,
          page: i + 1, totalPages: count, existingContent: oldPages[i] || '',
          evidencePage: recordPages[i] || [], relatedEvents: count === 1 ? relatedEvents : [], relatedFacts: count === 1 ? relatedFacts : [] }];
        requests.push({ payload, rel, index: i, summaries });
      }
    }
    const details = [];
    for (const observation of entity.observations || []) {
      details.push(`- 提及：${observation.name || observation.mention || observation.role || '未具名对象'}；${observation.notes || ''}`);
      details.push(observation.sourceQuality === 'legacy' ? `  - 来源：旧分析存档，原文完整性待核对；观察 ${observation.observationId}` : `  - 来源：[原文](${relativeLink(rel, `reference/sources/${observation.windowId}.md`)})；观察 ${observation.observationId}`);
    }
    for (const event of relatedEvents) details.push(`- **${event.date || '未知时间'}** [${event.title}](${relativeLink(rel, event.anchorRef)})：${event.detail}`);
    for (const fact of relatedFacts) details.push(`- ${fact.subject || '未解析主体'} — ${fact.predicate} — ${fact.object}；有效时间：${fact.valid_from || '未知'}；证据：${fact.observationId}`);
    const oldMeta = parseFrontmatter(existingRaw).meta || {};
    renderers.push(() => {
      const linkedEntity = (id, label) => {
        const other = byEntity.get(id);
        return other?.targetPath ? `[${String(label || other.name || other.mention).replace(/[\[\]]/g, '')}](${relativeLink(rel, other.targetPath)})` : label || '未解析主体';
      };
      const factConnections = relatedFacts.map((fact) => {
        const pending = ['unresolved', 'ambiguous', 'unverified'].includes(fact.resolution) || ['fictional', 'hypothetical', 'suggestion', 'denied', 'unknown'].includes(fact.contextKind);
        return `- ${linkedEntity(fact.subjectId, fact.subject)} — ${fact.predicate} — ${linkedEntity(fact.objectId, fact.object)}${pending ? '（待确认或非现实语境）' : ''}`;
      });
      // 聚合同一事件中共现的其他人物/项目/主题，在导入落盘前期即建立真正的语义互链网络
      const cooccurMap = new Map();
      for (const ev of relatedEvents) {
        for (const otherId of ev.entityIds || []) {
          if (!otherId || otherId === entity.entityId) continue;
          const other = byEntity.get(otherId);
          if (!other?.targetPath || other.targetPath === rel) continue;
          const prev = cooccurMap.get(otherId) || { other, count: 0, sampleEvents: [] };
          prev.count += 1;
          if (ev.title && prev.sampleEvents.length < 2 && !prev.sampleEvents.includes(ev.title)) {
            prev.sampleEvents.push(ev.title);
          }
          cooccurMap.set(otherId, prev);
        }
      }
      const cooccurConnections = [...cooccurMap.values()]
        .sort((a, b) => b.count - a.count || a.other.targetPath.localeCompare(b.other.targetPath))
        .slice(0, 12)
        .map(({ other, count, sampleEvents }) => {
          const link = linkedEntity(other.entityId, other.name || other.mention || other.role);
          const hint = sampleEvents.length > 0 ? `（共同经历：${sampleEvents.join('、')}${count > sampleEvents.length ? ` 等 ${count} 次` : ''}）` : `（共同出现 ${count} 次）`;
          return `- 共同经历关联：${link}${hint}`;
        });
      const connections = unique([...factConnections, ...cooccurConnections]);
      const body = [oldBody.trim(), start, `## ${entity.name || entity.mention || '未具名对象'} · 本次整合`,
        `身份状态：${entity.resolution || 'unresolved'}`, summaries.sort((a, b) => a.index - b.index).map((s) => s.text).join('\n\n'), ...(connections.length ? ['### 关联人物与事物', ...connections] : []), '### 完整证据账本', ...unique(details), end].filter(Boolean).join('\n\n');
      return { path: rel, content: serializeFrontmatter({ ...oldMeta, name: entity.name || entity.mention || '未具名对象', description: entity.role || '人物与事物的完整证据档案', entity_id: entity.entityId, summary_input: signature, aliases: entity.aliases || [], resolution: entity.resolution || 'unresolved' }, body + '\n') };
    });
  }
  const batches = []; let batch = [], used = 0;
  for (const request of requests) {
    const cost = JSON.stringify(request.payload).length;
    if (batch.length && (batch.length >= 5 || used + cost > limit || batch.some((r) => r.rel === request.rel))) { batches.push(batch); batch = []; used = 0; }
    batch.push(request); used += cost;
  }
  if (batch.length) batches.push(batch);
  let cursor = 0, completedPages = 0;
  if (!batches.length && renderers.length) onProgress({ stage: 'merging', phase: 'entity-views', phaseCurrent: 0, phaseTotal: 0,
    message: `已复用 ${renderers.length} 份已完成的人物与事物档案摘要` });
  await Promise.all(Array.from({ length: Math.min(2, batches.length) }, async () => {
    while (cursor < batches.length) {
      await checkpoint();
      if (cursor >= batches.length) break;
      const current = batches[cursor++];
      onProgress({ stage: 'merging', phase: 'entity-views', phaseCurrent: completedPages, phaseTotal: batches.length,
        message: `正在整理人物与事物档案：${completedPages}/${batches.length} 批（${current.length} 份证据页）` });
      try {
        const result = await callJson({ systemPrompt, userPrompt: `请为各实体的当前证据页生成摘要。程序保留全部旧文和证据，禁止猜测未具名人物身份。\n${JSON.stringify(current.flatMap((r) => r.payload))}`, maxTokens: 8192 });
        const updates = result.fileUpdates || result.file_updates || result.files || [];
        for (const request of current) {
          const update = updates.find((u) => u.path === request.rel && typeof u.content === 'string');
          if (update) request.summaries.push({ index: request.index, text: parseFrontmatter(update.content).body });
          else onFallback('分类页未返回指定实体，已保留完整证据');
        }
      } catch (err) { if (isWorkModelServiceError(err)) throw err; for (const request of current) onFallback(err.message); }
      completedPages += 1;
      onProgress({ stage: 'merging', phase: 'entity-views', phaseCurrent: completedPages, phaseTotal: batches.length, message: `人物与事物档案已整理 ${completedPages}/${batches.length} 批` });
    }
  }));
  await checkpoint();
  out.push(...renderers.map((render) => render()));
  return out;
}

function relativeLink(from, ref) {
  if (!ref) return '#';
  const [file, anchor] = ref.split('#');
  const source = from.split('/'); source.pop(); const target = file.split('/');
  while (source.length && target.length && source[0] === target[0]) { source.shift(); target.shift(); }
  return `${'../'.repeat(source.length)}${target.join('/')}${anchor ? '#' + anchor : ''}`;
}
