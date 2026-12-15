const MAX_VISIBLE_CHILDREN = 36;
const MAX_VISIBLE_EDGES = 480;
const CORE_NODE_LIMIT = 6;
const DIRECT_OVERVIEW_LIMIT = 120;
const MID_SCALE_LIMIT = 400;
const DEEP_DIR_FOLD_THRESHOLD = 12;
const INLINE_GROUP_LIMIT = 16;
const TIER_ORDER = ['core', 'skill', 'external'];

function pathSegments(node = {}) {
  return String(node?.path || node?.id || '')
    .replace(/\\/g, '/')
    .replace(/^\/+/, '')
    .split('/')
    .filter(Boolean);
}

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

  // 1. 常规规模（<= 120 篇）：直接展示全部真实记忆文件，让用户清楚看到所有聊天沉淀与记忆节点
  if (nodes.length <= DIRECT_OVERVIEW_LIMIT) {
    for (const entry of groups) {
      for (const node of entry.nodes) {
        roots.push(node.id);
        pathByNodeId.set(node.id, [node.id]);
      }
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

  // 2. 中大规模（121 ~ 400 篇）：根目录永远直出；2 级目录 <= 24 篇直出，3 级及更深子目录 <= 12 篇直出，超出部分按真实目录名温和收纳
  if (nodes.length <= MID_SCALE_LIMIT) {
    const buildDirChildren = (parentId, members, depth, keyPrefix, parentPath) => {
      if (members.length <= MAX_VISIBLE_CHILDREN) {
        childrenById.set(parentId, members.map((n) => n.id));
        for (const n of members) pathByNodeId.set(n.id, [...parentPath, n.id]);
        return;
      }
      const chunks = splitIntoChunks(members, MAX_VISIBLE_CHILDREN);
      const childIds = [];
      chunks.forEach((chunk, index) => {
        const ordinal = index + 1;
        const childId = aggregateId('cluster', members[0]?.tier || 'external', `${keyPrefix}:${ordinal}`);
        const childAgg = makeAggregate({
          id: childId,
          label: `${keyPrefix.split('/').pop() || '分组'} #${String(ordinal).padStart(2, '0')}`,
          tier: members[0]?.tier || 'external',
          group: members[0]?.group || 'OTHER',
          children: [],
          members: chunk,
          kind: 'cluster',
          depth,
        });
        itemById.set(childId, childAgg);
        aggregateIds.add(childId);
        childIds.push(childId);
        for (const n of chunk) pathByNodeId.set(n.id, [...parentPath, childId, n.id]);
        buildDirChildren(childId, chunk, depth + 1, `${keyPrefix}:${ordinal}`, [...parentPath, childId]);
      });
      childrenById.set(parentId, childIds);
    };

    for (const entry of groups) {
      const rootLevel = [];
      const dirBuckets = new Map();
      for (const node of entry.nodes) {
        const segs = pathSegments(node);
        if (segs.length <= 1) {
          rootLevel.push(node);
        } else if (segs.length === 2) {
          const dirKey = segs[0];
          if (!dirBuckets.has(dirKey)) dirBuckets.set(dirKey, { depth: 2, nodes: [] });
          dirBuckets.get(dirKey).nodes.push(node);
        } else {
          const dirKey = segs.slice(0, 2).join('/');
          if (!dirBuckets.has(dirKey)) dirBuckets.set(dirKey, { depth: 3, nodes: [] });
          dirBuckets.get(dirKey).nodes.push(node);
        }
      }

      for (const node of rootLevel) {
        roots.push(node.id);
        pathByNodeId.set(node.id, [node.id]);
      }

      for (const [dirKey, bucket] of [...dirBuckets.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
        const limit = bucket.depth === 2 ? 24 : DEEP_DIR_FOLD_THRESHOLD;
        if (bucket.nodes.length <= limit) {
          for (const node of bucket.nodes) {
            roots.push(node.id);
            pathByNodeId.set(node.id, [node.id]);
          }
          continue;
        }
        const dirName = dirKey.split('/').pop() || dirKey;
        const dirId = aggregateId('dir', entry.tier, `${entry.group}:${dirKey}`);
        const dirAgg = makeAggregate({
          id: dirId,
          label: `${dirName}/`,
          tier: entry.tier,
          group: entry.group,
          children: [],
          members: bucket.nodes,
          kind: 'group',
          depth: bucket.depth - 1,
        });
        itemById.set(dirId, dirAgg);
        aggregateIds.add(dirId);
        roots.push(dirId);
        for (const node of bucket.nodes) pathByNodeId.set(node.id, [dirId, node.id]);
        buildDirChildren(dirId, bucket.nodes, 1, dirKey, [dirId]);
      }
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

  // 3. 超大规模（> 400 篇）：按大类聚合总览并逐级分簇下钻，保障极端规模下的流畅度
  const inlineGroupLimit = INLINE_GROUP_LIMIT;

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
          label: `${entry.group} #${String(ordinal).padStart(2, '0')}`,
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
