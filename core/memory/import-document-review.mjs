import path from 'node:path';

const key = (value) => String(value || '').normalize('NFC').trim().toLocaleLowerCase();
const rawEvidenceDocument = (rel) => /^reference\/(sources|imports)\//i.test(rel);
const escapeLink = (rel) => rel.split('/').map(encodeURIComponent).join('/');
function proseOnly(raw) {
  return raw.replace(/^([ \t]*)(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1\2[^\n]*(?:\n|$)/gm, (match) => match.replace(/[^\n]/g, ' '))
    .replace(/`[^`\n]*`/g, (match) => ' '.repeat(match.length));
}
function anchors(raw) {
  const ids = new Set(), counts = new Map(), text = proseOnly(raw);
  for (const match of text.matchAll(/<(?:a|span|h[1-6])\b[^>]*\bid\s*=\s*["']([^"']+)["'][^>]*>/gi)) ids.add(match[1]);
  for (const match of text.matchAll(/^ {0,3}#{1,6}\s+(.+?)\s*#*\s*$/gm)) {
    const heading = match[1];
    // Historical event ledgers use explicit bracket identifiers in their headings.
    const event = heading.match(/^\[(evt-[^\]]+)\]/); if (event) ids.add(event[1]);
    const slug = key(heading.replace(/<[^>]*>/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')).replace(/[^\p{L}\p{N}_\s-]/gu, '').replace(/\s/g, '-');
    const occurrence = counts.get(slug) || 0; counts.set(slug, occurrence + 1); ids.add(occurrence ? `${slug}-${occurrence}` : slug);
  }
  return ids;
}
function links(raw) {
  const text = proseOnly(raw), result = [];
  const patterns = [ /!?\[[^\]\n]*\]\((<[^>\n]+>|[^)\s]+)(?:\s+["'][^\n]*?["'])?\)/g,
    /\[\[([^\]\n|]+)(?:\|[^\]\n]+)?\]\]/g, /^ {0,3}\[[^\]\n]+\]:\s*(<[^>\n]+>|\S+)/gm ];
  for (const pattern of patterns) for (const match of text.matchAll(pattern)) {
    const value = match[1], target = value.replace(/^<|>$/g, '');
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) continue;
    const inline = pattern === patterns[0], wiki = pattern === patterns[1];
    const targetStart = inline ? match[0].indexOf('](') + 2 : wiki ? 2 : match[0].indexOf(']:') + 2;
    const offset = match.index + match[0].indexOf(value, targetStart);
    const wikiParts = wiki ? match[0].slice(2, -2).split('|') : [];
    result.push({ target, offset, length: value.length, angle: value.startsWith('<'), syntax: wiki ? 'wiki' : inline ? 'inline' : 'definition',
      fullStart: match.index, fullLength: match[0].length,
      label: wiki ? (wikiParts[1] || wikiParts[0] || value) : inline ? raw.slice(match.index + (match[0].startsWith('!') ? 2 : 1), match.index + targetStart - 2) : value });
  }
  return result;
}
function entitySections(raw, id) {
  if (!id) return null;
  const start = raw.indexOf(`<!-- evidence:${id}:start -->`), end = raw.indexOf(`<!-- evidence:${id}:end -->`, start);
  if (start < 0 || end < 0) return null;
  const ledger = raw.lastIndexOf('\n### 完整证据账本\n', end);
  if (ledger < start) return null;
  const relations = raw.lastIndexOf('\n### 关联人物与事物\n', ledger);
  return { start, evidence: relations > start ? relations : ledger, end };
}
function parseTarget(from, target) {
  const at = target.indexOf('#'), encoded = at < 0 ? target : target.slice(0, at);
  let rel, anchor;
  try { rel = decodeURIComponent(encoded); anchor = at < 0 ? '' : decodeURIComponent(target.slice(at + 1)); } catch { return null; }
  if (!rel) return { rel: from, anchor };
  const root = path.posix.normalize(rel.replace(/^\/+/, ''));
  const resolved = path.posix.normalize(rel.startsWith('/') ? root : path.posix.join(path.posix.dirname(from), rel));
  return { rel: resolved, root, anchor };
}
function validTarget(target, files) {
  return target && !target.rel.startsWith('../') && files.has(target.rel)
    && (!target.anchor || files.get(target.rel).anchors?.has(target.anchor));
}
function linkIssues(from, raw, files) {
  return links(raw).map((link) => ({ link, target: parseTarget(from, link.target) })).filter(({ target }) => !validTarget(target, files))
    .map(({ link, target }) => ({ code: files.has(target?.rel) ? 'BROKEN_ANCHOR' : 'BROKEN_LINK', path: from, target: link.target }));
}

/** Final review uses complete drafts and structured evidence, without new model classification. */
export async function reviewImportDocuments({ repo, base = new Map(), objects = [], facts = [], store, checkpoint = async () => {}, onProgress = () => {} }) {
  const files = new Map(repo.listFiles({ includeAssets: true }).map((file) => {
    const document = file.isMarkdown ? repo.readFile(file.path) : null;
    const raw = document?.raw || '';
    return [file.path, { ...file, raw, entityId: document?.meta?.entity_id, anchors: file.isMarkdown && !rawEvidenceDocument(file.path) ? anchors(raw) : null }];
  }));
  const byId = new Map(objects.filter((object) => !object.redirectTo).map((object) => [object.entityId, object]));
  const redirects = new Map();
  for (const object of objects.filter((object) => object.redirectTo && object.targetPath)) {
    const target = byId.get(object.redirectTo)?.targetPath;
    if (target) redirects.set(object.targetPath, target);
  }
  const issues = [], stats = { checkedDocuments: 0, checkedLinks: 0, repairedLinks: 0, checkedEntities: 0, checkedSources: 0, checkedRelations: 0, pendingRelations: 0, existingIssues: 0 };
  const baseFiles = new Map([...base].map(([rel, raw]) => [rel, { raw, anchors: rawEvidenceDocument(rel) ? null : anchors(raw) }]));
  for (const [rel, file] of files) {
    if (!file.isMarkdown || rawEvidenceDocument(rel)) continue;
    await checkpoint();
    if (stats.checkedDocuments % 20 === 0) await new Promise((resolve) => setImmediate(resolve));
    const oldIssues = new Set(linkIssues(rel, base.get(rel) || '', baseFiles).map((issue) => `${issue.code}:${issue.target}`));
    const changes = [];
    const section = entitySections(file.raw, file.entityId);
    for (const link of links(file.raw)) {
      stats.checkedLinks += 1;
      let target = parseTarget(rel, link.target);
      const inSummary = section && link.offset > section.start && link.offset < section.evidence;
      const inLedger = section && link.offset > section.evidence && link.offset < section.end;
      const redirected = target && (redirects.get(target.rel) || redirects.get(target.root));
      if (redirected) target = { ...target, rel: redirected };
      // Repair only exact paths already present in the frozen draft, never by person labels.
      if (!validTarget(target, files) && target?.root && files.has(target.root)) target = { ...target, rel: target.root };
      if (inSummary && target?.root && !files.has(target.rel)) {
        const episode = target.root.replace(/^(?:\.\.\/)+(?=reference\/episodes\/)/, '');
        if (files.has(episode)) target = { ...target, rel: episode };
      }
      // A bad fragment should still lead to its valid evidence document.
      if (!inLedger && !validTarget(target, files) && target?.anchor && files.has(target.rel)) target = { ...target, anchor: '' };
      if (validTarget(target, files)) {
        const original = parseTarget(rel, link.target);
        if (target.rel !== original?.rel || target.anchor !== original?.anchor) {
          const relative = path.posix.relative(path.posix.dirname(rel), target.rel) || path.posix.basename(target.rel);
          const value = `${escapeLink(relative)}${target.anchor ? '#' + encodeURIComponent(target.anchor) : ''}`;
          changes.push({ ...link, value: link.angle ? `<${value}>` : value }); stats.repairedLinks += 1;
        }
      } else {
        const code = files.has(target?.rel) ? 'BROKEN_ANCHOR' : 'BROKEN_LINK';
        if (!inLedger && oldIssues.has(`${code}:${link.target}`) && !redirected) stats.existingIssues += 1;
        else if ((!inLedger && link.syntax === 'wiki') || (inSummary && link.syntax === 'inline')) {
          changes.push({ ...link, replaceWhole: true, value: link.label }); stats.repairedLinks += 1;
        }
        else issues.push({ code, path: rel, target: link.target });
      }
    }
    if (changes.length) {
      let raw = file.raw;
      for (const change of changes.sort((a, b) => b.offset - a.offset)) {
        const start = change.replaceWhole ? change.fullStart : change.offset;
        const length = change.replaceWhole ? change.fullLength : change.length;
        raw = raw.slice(0, start) + change.value + raw.slice(start + length);
      }
      repo.writeFile(rel, raw, { autoCommit: false }); file.raw = raw;
    }
    stats.checkedDocuments += 1;
    onProgress({ stage: 'reviewing', phase: 'documents', documentReview: { ...stats }, message: `文档终审：已检查 ${stats.checkedDocuments} 份文档，修复 ${stats.repairedLinks} 处链接` });
  }
  for (const object of byId.values()) {
    await checkpoint();
    if (object.type === 'event') {
      if (!validTarget({ rel: object.episodeFile, anchor: object.anchor || '' }, files)) issues.push({ code: 'MISSING_EVENT_DOCUMENT' });
      continue;
    }
    stats.checkedEntities += 1;
    const file = files.get(object.targetPath);
    if (!file || repo.readFile(object.targetPath).meta.entity_id !== object.entityId) issues.push({ code: 'ENTITY_DOCUMENT_MISMATCH' });
    for (const observation of object.observations || []) {
      if (file && !file.raw.includes(observation.observationId)) issues.push({ code: 'MISSING_OBSERVATION' });
      if (observation.sourceQuality === 'legacy') continue;
      if (!files.has(`reference/sources/${observation.windowId}.md`)) issues.push({ code: 'MISSING_SOURCE_DOCUMENT' });
      for (const ref of observation.evidence || []) {
        stats.checkedSources += 1;
        const window = store?.getWindow(ref.windowId);
        if (store && !window?.messages?.some((message) => message.ownership !== 'context' && message.messageId === ref.messageId
          && message.rangeStart <= ref.start && message.rangeEnd >= ref.end && message.text.slice(ref.start - message.rangeStart, ref.end - message.rangeStart) === ref.quote)) issues.push({ code: 'SOURCE_RANGE_MISMATCH' });
      }
    }
  }
  for (const fact of facts) {
    if ((!fact.subjectId && !fact.resolution) || ['unresolved', 'ambiguous', 'unverified'].includes(fact.resolution) || fact.sourceQuality === 'legacy' || ['fictional', 'hypothetical', 'suggestion', 'denied', 'unknown'].includes(fact.contextKind)) { stats.pendingRelations += 1; continue; }
    stats.checkedRelations += 1;
    for (const side of ['subject', 'object']) {
      const id = fact[`${side}Id`];
      if (!id && side === 'object') continue;
      if (id === 'entity-user') continue;
      const object = byId.get(id);
      if (!object || (fact[side] && fact[side] !== (object.name || object.mention))) issues.push({ code: 'RELATION_ENDPOINT_MISMATCH' });
    }
  }
  if (issues.length) {
    const error = new Error(`文档终审发现 ${issues.length} 项完整性或链接问题；草稿已保留，修复后可继续`);
    error.code = 'IMPORT_DOCUMENT_REVIEW_FAILED'; error.issues = issues; throw error;
  }
  onProgress({ stage: 'reviewing', phase: 'documents', documentReview: { ...stats }, message: `文档终审完成：${stats.checkedDocuments} 份文档，${stats.checkedLinks} 条链接` });
  return stats;
}
