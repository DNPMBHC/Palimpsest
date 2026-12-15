import { hashValue, locateEvidence } from './import-store.mjs';

const key = (value) => String(value || '').normalize('NFKC').trim().toLocaleLowerCase();
const compactKey = (value) => key(value).replace(/[\s\-_·•./\\()（）【】[\]「」《》'"`]+/g, '');
const unique = (values) => [...new Set(values.filter(Boolean))];
export const identityPairKey = (a, b) => [a, b].sort().join('|');
const generic = /^(他|她|它|他们|她们|对方|某人|一个人|朋友|同事|同学|人物|用户|未具名(?:人物|对象)?|unknown|unnamed|person|user|friend|colleague|he|she|they|someone|it)$/i;
export const identityNames = (object) => unique([object.name, object.mention, ...(object.aliases || [])]
  .map((name) => key(typeof name === 'string' ? name : name?.name))).filter((name) => !generic.test(name));
export const identitySpace = (object) => ['fictional', 'hypothetical', 'suggestion', 'denied', 'unknown'].includes(object.contextKind)
  ? `${object.contextKind}:${object.contextSpace || object.conversationId}` : object.contextSpace || 'real';
export const identityTypesCompatible = (a, b, strong = false) => !a.type || !b.type || a.type === b.type
  || (strong && [a.type, b.type].every((type) => ['person', 'topic', 'unknown', 'entity'].includes(type)));
const structuredTerms = (object) => unique([key(object.organization), ...String(object.role || '').toLocaleLowerCase()
  .match(/[a-z0-9][a-z0-9_-]{2,}|[\u4e00-\u9fff]{2,}/g) || []]).filter((term) => !generic.test(term));
const sourceRefs = (object) => (object.observations || [object]).flatMap((o) => o.evidence || []);

export const hasIdentitySource = (object) => sourceRefs(object).some((ref) => ref.role === 'user');

/** Recover an omitted quote only when its literal mention has one primary occurrence. */
export function repairIdentitySourceAnchors(objects, store) {
  let repaired = 0;
  const entities = objects.map((object) => {
    const observations = (object.observations || [object]).map((observation) => {
      if ((observation.evidence || []).some((ref) => ref.role === 'user')) return observation;
      const window = store.getWindow(observation.windowId);
      if (!window) return observation;
      for (const label of unique([observation.name, observation.mention, object.name, object.mention])) {
        if (generic.test(key(label))) continue;
        const refs = locateEvidence({ quote: label }, window).filter((ref) => ref.role === 'user');
        if (refs.length === 1) { repaired += 1; return { ...observation, evidence: refs, provenanceStatus: 'source-anchor' }; }
      }
      return observation;
    });
    return { ...object, observations, identityEvidenceStatus: observations.some((o) => (o.evidence || []).some((ref) => ref.role === 'user')) ? 'anchored' : 'pending-source' };
  });
  return { entities, repaired };
}

/** The same literal source occurrence is one mention, not an inferred identity link. */
export function deduplicateIdentityMentions(objects) {
  const anchors = new Map(), groups = new Map(), owner = new Map();
  for (const object of [...objects].sort((a, b) => Number(Boolean(b.targetPath)) - Number(Boolean(a.targetPath)) || a.entityId.localeCompare(b.entityId))) {
    const label = key(object.name || object.mention);
    const keys = label && !generic.test(label) ? sourceRefs(object).filter((ref) => ref.role === 'user').flatMap((ref) => {
      const quote = String(ref.quote || ''), literal = String(object.name || object.mention || '').trim(), start = quote.indexOf(literal);
      // Never collapse two occurrences, inferred offsets, or several people with one label.
      if (start < 0 || quote.indexOf(literal, start + 1) >= 0 || !Number.isFinite(ref.start)) return [];
      return [hashValue([object.namespace, identitySpace(object), object.type, ref.messageId, ref.start + start, label])];
    }) : [];
    const matches = unique(keys.map((anchor) => anchors.get(anchor)));
    const id = matches.length === 1 ? matches[0] : object.entityId;
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(object); owner.set(object.entityId, id);
    // Multiple conflicting anchors remain separate; do not introduce a transitive merge.
    for (const anchor of keys) if (!anchors.has(anchor)) anchors.set(anchor, id);
  }
  const entities = [...groups].map(([entityId, members]) => {
    const preferred = members.find((object) => object.name) || members[0];
    return { ...members[0], entityId, name: preferred.name || '', mention: preferred.mention,
      aliases: unique(members.flatMap(identityNames)),
      observations: [...new Map(members.flatMap((o) => o.observations || [o]).map((o) => [o.observationId || hashValue(o), o])).values()],
      memberIds: unique(members.flatMap((o) => o.memberIds || [o.entityId])),
      role: unique(members.map((o) => o.role)).join('；'), notes: unique(members.map((o) => o.notes)).join('\n') };
  });
  const redirects = objects.filter((o) => owner.get(o.entityId) !== o.entityId).map((o) => ({ ...o, redirectTo: owner.get(o.entityId) }));
  return { entities, owner, redirects };
}

/** Several selective indexes, with dense blocks routed to the directory instead of expanded. */
export function planIdentityCandidates(objects, newIds) {
  const blocks = new Map(), pairs = new Map(), directoryIds = new Set();
  const add = (token, object, reason, strong) => {
    const scoped = `${identitySpace(object)}|${token}`;
    if (!blocks.has(scoped)) blocks.set(scoped, { members: new Map(), reason, strong });
    blocks.get(scoped).members.set(object.entityId, object);
  };
  const terms = new Map();
  for (const object of objects) {
    for (const name of identityNames(object)) {
      const compact = compactKey(name);
      const bucketKey = compact && compact.length >= 3 && !generic.test(compact) ? compact : name;
      add(`name:${bucketKey}`, object, compact !== name ? 'normalized-name' : 'name-or-alias', true);
    }
    for (const term of structuredTerms(object)) {
      const token = `${identitySpace(object)}|${object.type}|${term}`;
      if (!terms.has(token)) terms.set(token, []);
      terms.get(token).push(object);
    }
    // Source adjacency is a recall route, never a licence to join the whole conversation.
    for (const ref of sourceRefs(object)) add(`message:${ref.messageId}`, object, 'local-source', false);
  }
  const rareLimit = Math.max(4, Math.ceil(Math.log2(objects.length + 1)));
  for (const [token, members] of terms) if (members.length > 1 && members.length <= rareLimit) {
    for (const object of members) add(`feature:${token}`, object, 'rare-structured-feature', false);
  }
  // Explicit names in quoted back references can recover aliases the extractor missed.
  const nameIndex = new Map();
  for (const object of objects) for (const name of identityNames(object)) {
    if (!nameIndex.has(name)) nameIndex.set(name, []);
    nameIndex.get(name).push(object);
  }
  // Token lookup avoids scanning every name against every observation.
  const wordIndex = new Map();
  const words = (text) => unique(key(text).match(/[a-z0-9][a-z0-9_-]*|[\u4e00-\u9fff]/g) || []);
  for (const [name] of nameIndex) for (const word of words(name)) {
    if (!wordIndex.has(word)) wordIndex.set(word, new Set());
    wordIndex.get(word).add(name);
  }
  for (const object of objects.filter((o) => newIds.has(o.entityId))) {
    const quote = key(sourceRefs(object).map((ref) => ref.quote).join('\n'));
    const possibleNames = new Set(words(quote).flatMap((word) => [...(wordIndex.get(word) || [])]));
    for (const name of possibleNames) if (quote.includes(name)) add(`name:${name}`, object, 'source-name-reference', true);
  }
  let denseBlocks = 0;
  for (const block of blocks.values()) {
    const members = [...block.members.values()];
    const fresh = members.filter((object) => newIds.has(object.entityId));
    if (!fresh.length || members.length < 2) continue;
    if (members.length > 32) {
      denseBlocks += 1; for (const object of fresh) directoryIds.add(object.entityId);
      continue;
    }
    for (const left of fresh) for (const right of members) {
      if (left.entityId === right.entityId || !identityTypesCompatible(left, right, block.strong)) continue;
      const id = identityPairKey(left.entityId, right.entityId);
      if (!pairs.has(id)) pairs.set(id, { left, right, reasons: [] });
      pairs.get(id).reasons.push(block.reason);
    }
  }
  const candidates = [...pairs.values()].sort((a, b) => identityPairKey(a.left.entityId, a.right.entityId).localeCompare(identityPairKey(b.left.entityId, b.right.entityId)));
  return { candidates, directoryIds, stats: { observations: objects.length, candidatePairs: candidates.length, denseBlocks, indexBlocks: blocks.size } };
}
