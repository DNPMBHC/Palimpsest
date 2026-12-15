const MAX_VISIBLE_CHILDREN = 36;
const MAX_VISIBLE_EDGES = 480;
const CORE_NODE_LIMIT = 6;
const LARGE_FILE_CHARS = 2500;
const HUB_DEGREE_THRESHOLD = 4;
const DIRECT_OVERVIEW_LIMIT = 60;
const MID_SCALE_LIMIT = 1500;
const MAX_LANDMARKS_PER_GROUP = 14;
const SCATTERED_GROUP_TRIGGER = 10;
const MIN_CLUSTER_SIZE = 3;
const INLINE_GROUP_LIMIT = 16;
const TIER_ORDER = ['core', 'skill', 'external'];

function pathSegments(node = {}) {
  return String(node?.path || node?.id || '')
    .replace(/\\/g, '/')
    .replace(/^\/+/, '')
    .split('/')
    .filter(Boolean);
}

function stableClusterHash(members = []) {
  const raw = members
    .map((n) => `${n.path || n.id}:${String(n.description || '').slice(0, 24)}`)
    .sort()
    .join('|');
  let h = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function heuristicClusterLabel(members = [], fallback = '零散记忆') {
  const dirs = new Set(members.map((n) => {
    const segs = pathSegments(n);
    return segs.length >= 2 ? segs[segs.length - 2] : '';
  }).filter(Boolean));
  if (dirs.size === 1) {
    const onlyDir = [...dirs][0];
    return `${onlyDir}/`;
  }
  const firstDesc = members.map((n) => String(n.description || '').trim()).find(Boolean);
  if (firstDesc) {
    return firstDesc.replace(/[#*`\[\]()]/g, '').trim().slice(0, 8) || fallback;
  }
  const firstLabel = members.map((n) => String(n.label || '').trim()).find(Boolean);
  return (firstLabel || fallback).slice(0, 8);
}

/**
 * 将同组内的零散小文件按「引用边连通分量 + 共同子目录」聚合成关联簇
 */
function clusterScatteredNodes(scattered = [], edges = []) {
  if (scattered.length < MIN_CLUSTER_SIZE) return { clusters: [], singles: scattered };
  const idSet = new Set(scattered.map((n) => n.id));
  const nodeById = new Map(scattered.map((n) => [n.id, n]));
  const adj = new Map(scattered.map((n) => [n.id, new Set()]));

  for (const e of edges) {
    if (idSet.has(e.source) && idSet.has(e.target) && e.source !== e.target) {
      adj.get(e.source).add(e.target);
      adj.get(e.target).add(e.source);
    }
  }

  // 1. 先按真实引用边找连通分量
  const visited = new Set();
  const clusters = [];
  const remaining = [];
  for (const node of scattered) {
    if (visited.has(node.id)) continue;
    const comp = [];
    const stack = [node.id];
    visited.add(node.id);
    while (stack.length > 0) {
      const cur = stack.pop();
      comp.push(nodeById.get(cur));
      for (const nb of adj.get(cur) || []) {
        if (!visited.has(nb)) {
          visited.add(nb);
          stack.push(nb);
        }
      }
    }
    if (comp.length >= MIN_CLUSTER_SIZE) {
      clusters.push(comp.sort(compareNodes));
    } else {
      remaining.push(...comp);
    }
  }

  // 2. 对未连边的零散碎片按共同子目录归簇
  const byDir = new Map();
  const singles = [];
  for (const node of remaining) {
    const segs = pathSegments(node);
    const dirKey = segs.length >= 2 ? segs.slice(0, Math.min(2, segs.length - 1)).join('/') : '';
    if (!dirKey) {
      singles.push(node);
    } else {
      if (!byDir.has(dirKey)) byDir.set(dirKey, []);
      byDir.get(dirKey).push(node);
    }
  }
  for (const [, dirNodes] of [...byDir.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    if (dirNodes.length >= MIN_CLUSTER_SIZE) {
      clusters.push(dirNodes.sort(compareNodes));
    } else {
      singles.push(...dirNodes);
    }
  }

  return { clusters, singles };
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
  const memberItems = members.slice(0, 12).map((n) => ({
    path: n.path || n.id,
    label: n.label || n.path || n.id,
    description: n.description || '',
  }));
  return {
    id,
    path: '',
    label,
    description: `${count.toLocaleString()} 篇相关零散记忆，点击展开查看`,
    tier,
    group,
    chars,
    aggregateChars: chars,
    aggregateCount: count,
    aggregateKind: kind,
    clusterHash: members.length ? stableClusterHash(members) : id,
    memberItems,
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

  // 计算每个节点的真实连接度（入度 + 出度），高连接度枢纽视为地标永不收纳
  const degreeMap = new Map();
  for (const e of edges) {
    degreeMap.set(e.source, (degreeMap.get(e.source) || 0) + 1);
    degreeMap.set(e.target, (degreeMap.get(e.target) || 0) + 1);
  }
  const isLandmark = (node) =>
    tierOf(node) === 'core'
    || (Number(node.chars) || 0) >= LARGE_FILE_CHARS
    || (degreeMap.get(node.id) || 0) >= HUB_DEGREE_THRESHOLD;

  // 1. 小规模（<= 60 篇）：全部直出，用户一眼看清所有记忆文件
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

  // 2. 常规与中大规模（61 ~ 400 篇）：大文件/枢纽永远直出；仅对达到阈值的零散小文件按关联度聚簇收纳
  if (nodes.length <= MID_SCALE_LIMIT) {
    const buildClusterChildren = (parentId, members, depth, keyPrefix, parentPath) => {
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
          label: heuristicClusterLabel(chunk, `${keyPrefix.split('/').pop() || '碎片'} #${ordinal}`),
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
        buildClusterChildren(childId, chunk, depth + 1, `${keyPrefix}:${ordinal}`, [...parentPath, childId]);
      });
      childrenById.set(parentId, childIds);
    };

    for (const entry of groups) {
      const landmarkCandidates = [];
      const scattered = [];
      for (const node of entry.nodes) {
        if (isLandmark(node)) landmarkCandidates.push(node);
        else scattered.push(node);
      }

      // 若某分组（如 500+ 篇的 REFERENCE）大文件也很多，优先直出体量最大/连接最核心的前 14 篇作为地标，其余并入关联碎片聚簇，避免撑爆画布
      landmarkCandidates.sort((a, b) => {
        const scoreA = (Number(a.chars) || 0) + (degreeMap.get(a.id) || 0) * 800;
        const scoreB = (Number(b.chars) || 0) + (degreeMap.get(b.id) || 0) * 800;
        return scoreB - scoreA || compareNodes(a, b);
      });
      const landmarks = landmarkCandidates.slice(0, MAX_LANDMARKS_PER_GROUP);
      if (landmarkCandidates.length > MAX_LANDMARKS_PER_GROUP) {
        scattered.push(...landmarkCandidates.slice(MAX_LANDMARKS_PER_GROUP));
      }

      // 大文件与枢纽节点永远直出
      for (const node of landmarks) {
        roots.push(node.id);
        pathByNodeId.set(node.id, [node.id]);
      }

      // 零散小文件数量未超阈值时全部直出
      if (scattered.length < SCATTERED_GROUP_TRIGGER) {
        for (const node of scattered) {
          roots.push(node.id);
          pathByNodeId.set(node.id, [node.id]);
        }
        continue;
      }

      // 仅对关联的零散小文件按连通分量 + 共同子目录收纳成簇
      const { clusters, singles } = clusterScatteredNodes(scattered, edges);
      for (const node of singles) {
        roots.push(node.id);
        pathByNodeId.set(node.id, [node.id]);
      }
      clusters.forEach((clusterMembers, idx) => {
        const cid = aggregateId('scattered', entry.tier, `${entry.group}:${idx + 1}:${stableClusterHash(clusterMembers)}`);
        const agg = makeAggregate({
          id: cid,
          label: heuristicClusterLabel(clusterMembers, `${entry.group} 碎片`),
          tier: entry.tier,
          group: entry.group,
          children: [],
          members: clusterMembers,
          kind: 'group',
          depth: 1,
        });
        itemById.set(cid, agg);
        aggregateIds.add(cid);
        roots.push(cid);
        for (const n of clusterMembers) pathByNodeId.set(n.id, [cid, n.id]);
        buildClusterChildren(cid, clusterMembers, 1, `${entry.group}:${idx + 1}`, [cid]);
      });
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
