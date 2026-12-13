const MAX_VISIBLE_CHILDREN = 36;
const MAX_VISIBLE_EDGES = 480;
const CORE_NODE_LIMIT = 3;
const INLINE_GROUP_LIMIT = 6;
const TIER_ORDER = ['core', 'skill', 'external'];

function tierOf(node) {
  return TIER_ORDER.includes(node?.tier) ? node.tier : 'external';
}

function compareNodes(a, b) {
  return String(a.id).localeCompare(String(b.id));
}

function compareGroups(a, b) {
  const tierDelta = TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier);
  return tierDelta || String(a.group).localeCompare(String(b.group));
}

function aggregateId(kind, tier, key) {
  return `aggregate:${kind}:${tier}:${encodeURIComponent(String(key))}`;
}

function makeAggregate({ id, label, tier, group, children, members = [], kind = 'aggregate', depth = 0 }) {
  const nodeList = members.length ? members : children.map((child) => child.node).filter(Boolean);
  const count = members.length || children.reduce((sum, child) => sum + (child.aggregateCount || 1), 0);
  const chars = members.reduce((sum, node) => sum + (Number(node.chars) || 0), 0)
    || children.reduce((sum, child) => sum + (Number(child.aggregateChars ?? child.chars) || 0), 0);
  return {
    id,
    path: '',
    label,
    description: `${count.toLocaleString()} 个关联记忆，逐级展开查看`,
    tier,
    group,
    chars,
    aggregateChars: chars,
    aggregateCount: count,
    aggregateKind: kind,
    kind: 'aggregate',
    isMarkdown: false,
    inDegree: 0,
    outDegree: 0,
    depth,
  };
}

function splitIntoChunks(items, size) {
  const ordered = [...items].sort(compareNodes);
  const chunkCount = Math.min(size, Math.ceil(ordered.length / size));
  const chunkSize = Math.ceil(ordered.length / chunkCount);
  const chunks = [];
  for (let index = 0; index < ordered.length; index += chunkSize) {
    chunks.push(ordered.slice(index, index + chunkSize));
  }
  return chunks;
}

/**
 * Build a deterministic, shared hierarchy for both renderers. Actual nodes stay
 * in the source graph; only a bounded branch is projected into the scene.
 */
function buildGraphHierarchy(graph = {}) {
  const nodes = Array.isArray(graph?.nodes) ? graph.nodes : [];
  const edges = Array.isArray(graph?.edges) ? graph.edges : [];
  const itemById = new Map();
  const childrenById = new Map();
  const pathByNodeId = new Map();
  const aggregateIds = new Set();
  const roots = [];
  const groupsByKey = new Map();
  const coreNodes = [];

  for (const node of nodes) {
    itemById.set(node.id, node);
    const tier = tierOf(node);
    if (tier === 'core') {
      coreNodes.push(node);
      continue;
    }
    const group = String(node.group || 'OTHER');
    const key = `${tier}\u0000${group}`;
    if (!groupsByKey.has(key)) groupsByKey.set(key, { tier, group, nodes: [] });
    groupsByKey.get(key).nodes.push(node);
  }

  const sortedCore = coreNodes.sort((a, b) => {
    const aDegree = (Number(a.inDegree) || 0) + (Number(a.outDegree) || 0);
    const bDegree = (Number(b.inDegree) || 0) + (Number(b.outDegree) || 0);
    return bDegree - aDegree || compareNodes(a, b);
  });
  const primaryCore = sortedCore.slice(0, CORE_NODE_LIMIT);
  for (const node of primaryCore) {
    roots.push(node.id);
    pathByNodeId.set(node.id, [node.id]);
  }

  if (sortedCore.length > CORE_NODE_LIMIT) {
    const members = sortedCore.slice(CORE_NODE_LIMIT).sort(compareNodes);
    const id = aggregateId('core', 'core', 'satellites');
    const aggregate = makeAggregate({
      id,
      label: '核心卫星',
      tier: 'core',
      group: 'CORE',
      children: [],
      members,
      kind: 'core',
    });
    itemById.set(id, aggregate);
    aggregateIds.add(id);
    roots.push(id);

    const buildMemberChildren = (parentId, chunkMembers, depth, keyPrefix, parentPath = [id]) => {
      if (chunkMembers.length <= MAX_VISIBLE_CHILDREN) {
        childrenById.set(parentId, chunkMembers.map((node) => node.id));
        for (const node of chunkMembers) pathByNodeId.set(node.id, [...parentPath, node.id]);
        return;
      }
      const chunks = splitIntoChunks(chunkMembers, MAX_VISIBLE_CHILDREN);
      const childIds = [];
      chunks.forEach((chunk, index) => {
        const childId = aggregateId('cluster', 'core', `${keyPrefix}:${depth}:${index + 1}`);
        const child = makeAggregate({
          id: childId,
          label: `核心簇 ${String(index + 1).padStart(2, '0')}`,
          tier: 'core',
          group: 'CORE',
          children: [],
          members: chunk,
          kind: 'cluster',
          depth,
        });
        itemById.set(childId, child);
        aggregateIds.add(childId);
        childIds.push(childId);
        for (const node of chunk) pathByNodeId.set(node.id, [...parentPath, childId, node.id]);
        buildMemberChildren(childId, chunk, depth + 1, `${keyPrefix}:${index + 1}`, [...parentPath, childId]);
      });
      childrenById.set(parentId, childIds);
    };
    buildMemberChildren(id, members, 1, 'core');
  }

  const groups = [...groupsByKey.values()]
    .map((entry) => ({ ...entry, nodes: entry.nodes.sort(compareNodes) }))
    .sort(compareGroups);
  const inlineGroupLimit = nodes.length <= MAX_VISIBLE_CHILDREN
    ? MAX_VISIBLE_CHILDREN
    : INLINE_GROUP_LIMIT;

  for (const entry of groups) {
    if (entry.nodes.length <= inlineGroupLimit) {
      for (const node of entry.nodes) {
        roots.push(node.id);
        pathByNodeId.set(node.id, [node.id]);
      }
      continue;
    }

    const groupId = aggregateId('group', entry.tier, entry.group);
    const groupAggregate = makeAggregate({
      id: groupId,
      label: entry.group,
      tier: entry.tier,
      group: entry.group,
      children: [],
      members: entry.nodes,
      kind: 'group',
    });
    itemById.set(groupId, groupAggregate);
    aggregateIds.add(groupId);
    roots.push(groupId);

    const buildChildren = (parentId, members, depth, prefix, parentPath = [groupId]) => {
      if (members.length <= MAX_VISIBLE_CHILDREN) {
        childrenById.set(parentId, members.map((node) => node.id));
        for (const node of members) pathByNodeId.set(node.id, [...parentPath, node.id]);
        return;
      }

      const chunks = splitIntoChunks(members, MAX_VISIBLE_CHILDREN);
      const childIds = [];
      chunks.forEach((chunk, index) => {
        const ordinal = index + 1;
        const childId = aggregateId('cluster', entry.tier, `${entry.group}:${prefix}:${ordinal}`);
        const childAggregate = makeAggregate({
          id: childId,
          label: `${['星域', '星群', '星簇'][Math.min(depth - 1, 2)]} ${String(ordinal).padStart(2, '0')}`,
          tier: entry.tier,
          group: entry.group,
          children: [],
          members: chunk,
          kind: 'cluster',
          depth,
        });
        itemById.set(childId, childAggregate);
        aggregateIds.add(childId);
        childIds.push(childId);
        for (const node of chunk) pathByNodeId.set(node.id, [...parentPath, childId, node.id]);
        buildChildren(childId, chunk, depth + 1, `${prefix}:${ordinal}`, [...parentPath, childId]);
      });
      childrenById.set(parentId, childIds);
    };

    // Establish the category root before deeper paths are recorded.
    for (const node of entry.nodes) pathByNodeId.set(node.id, [groupId, node.id]);
    buildChildren(groupId, entry.nodes, 1, 'cluster');
  }

  return {
    roots,
    itemById,
    childrenById,
    pathByNodeId,
    aggregateIds,
    sourceNodes: nodes,
    sourceEdges: edges,
  };
}

function normalizeExpandedPath(hierarchy, requestedPath = []) {
  const visible = [...hierarchy.roots];
  const accepted = [];
  for (const id of requestedPath) {
    if (!hierarchy.aggregateIds.has(id) || !visible.includes(id)) break;
    accepted.push(id);
    const children = hierarchy.childrenById.get(id) || [];
    const index = visible.indexOf(id);
    visible.splice(index, 1, ...children);
  }
  return accepted;
}

function createGraphSceneView(graph, hierarchy, requestedPath = []) {
  const expandedPath = normalizeExpandedPath(hierarchy, requestedPath);
  let visibleIds = [...hierarchy.roots];
  for (const id of expandedPath) {
    const index = visibleIds.indexOf(id);
    if (index < 0) break;
    visibleIds.splice(index, 1, ...(hierarchy.childrenById.get(id) || []));
  }

  const visibleIdSet = new Set(visibleIds);
  const visibleNodeBySourceId = new Map();
  for (const node of hierarchy.sourceNodes) {
    const nodePath = hierarchy.pathByNodeId.get(node.id) || [node.id];
    let visibleId = nodePath[0];
    for (const expandedId of expandedPath) {
      const pathIndex = nodePath.indexOf(expandedId);
      if (pathIndex < 0) break;
      visibleId = nodePath[pathIndex + 1] || expandedId;
    }
    if (visibleIdSet.has(visibleId)) visibleNodeBySourceId.set(node.id, visibleId);
  }

  const edgeMap = new Map();
  for (const edge of hierarchy.sourceEdges) {
    const source = visibleNodeBySourceId.get(edge.source);
    const target = visibleNodeBySourceId.get(edge.target);
    if (!source || !target || source === target) continue;
    const kind = edge.kind || 'link';
    const key = `${source}\u0000${target}\u0000${kind}`;
    const aggregate = edgeMap.get(key) || { source, target, kind, label: edge.label || '', count: 0 };
    aggregate.count += Number(edge.weight) > 0 ? Number(edge.weight) : 1;
    edgeMap.set(key, aggregate);
  }

  const edges = [...edgeMap.values()]
    .sort((a, b) => b.count - a.count || a.source.localeCompare(b.source) || a.target.localeCompare(b.target))
    .slice(0, MAX_VISIBLE_EDGES)
    .map((edge) => ({ ...edge, weight: edge.count }));
  const nodes = visibleIds.map((id) => hierarchy.itemById.get(id)).filter(Boolean);
  const breadcrumbs = [
    { id: '', label: '星图总览' },
    ...expandedPath.map((id) => ({ id, label: hierarchy.itemById.get(id)?.label || '未命名区域' })),
  ];

  return {
    nodes,
    edges,
    expandedPath,
    breadcrumbs,
    visibleNodeCount: nodes.length,
    visibleEdgeCount: edges.length,
  };
}

export {
  MAX_VISIBLE_CHILDREN,
  MAX_VISIBLE_EDGES,
  buildGraphHierarchy,
  createGraphSceneView,
};
