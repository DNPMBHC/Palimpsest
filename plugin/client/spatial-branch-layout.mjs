const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const ROOT_RADIUS = 32;

function hash01(value = '') {
  let hash = 2166136261;
  for (const character of String(value)) {
    hash ^= character.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) / 4294967295;
}

function nodeRadius(node = {}) {
  const count = Math.max(0, Number(node.aggregateCount) || 0);
  if (count) return Math.min(4.6, 2.2 + Math.log2(count + 1) * 0.28);
  const chars = Math.max(0, Number(node.chars) || 0);
  return chars > 10000 ? 2.6 : chars > 5000 ? 2.2 : chars > 2000 ? 1.9 : 1.55;
}

function pointFromSpherical(radius, azimuth, elevation) {
  return {
    x: Math.cos(azimuth) * Math.cos(elevation) * radius,
    y: Math.sin(elevation) * radius,
    z: Math.sin(azimuth) * Math.cos(elevation) * radius,
  };
}

function fibonacciDirection(index, count) {
  const y = 1 - 2 * ((index + 0.5) / Math.max(1, count));
  const ring = Math.sqrt(Math.max(0, 1 - y * y));
  const azimuth = index * GOLDEN_ANGLE;
  return { x: Math.cos(azimuth) * ring, y, z: Math.sin(azimuth) * ring };
}

function cross(a, b) {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function normalize(vector) {
  const length = Math.hypot(vector.x, vector.y, vector.z) || 1;
  return { x: vector.x / length, y: vector.y / length, z: vector.z / length };
}

/** Deterministic bounded 3D layout with up to three real core anchors and neural branches. */
function buildSpatialBranchLayout(nodes = [], fileMetaMap = new Map(), { centered = false } = {}) {
  const ordered = [...nodes].sort((a, b) => String(a.id).localeCompare(String(b.id)));
  const coreNodes = ordered.filter((node) => node.tier === 'core' && node.kind !== 'aggregate').slice(0, 3);
  const coreIds = new Set(coreNodes.map((node) => node.id));
  const placed = [];
  const byId = new Map();
  const groupClusters = [];

  coreNodes.forEach((node, index) => {
    const angle = -Math.PI / 2 + (Math.PI * 2 * index) / Math.max(3, coreNodes.length);
    const elevation = [-0.32, 0.3, 0.08][index] || 0;
    const p = pointFromSpherical(ROOT_RADIUS, angle, elevation);
    const file = fileMetaMap.get(node.path);
    const entry = {
      ...node,
      ...p,
      radius: nodeRadius(node) + 0.55,
      limit: file?.limit || null,
      bodyChars: file?.bodyChars ?? node.chars,
      limitUsageRatio: file?.limitUsageRatio ?? 0,
      overLimit: Boolean(file?.overLimit),
      originId: node.id,
      branchDepth: 0,
    };
    placed.push(entry);
    byId.set(node.id, entry);
  });

  const grouped = new Map();
  for (const node of ordered) {
    if (coreIds.has(node.id)) continue;
    const tier = node.tier === 'skill' ? 'skill' : 'external';
    const key = `${tier}:${node.group || 'OTHER'}`;
    if (!grouped.has(key)) grouped.set(key, { key, tier, name: node.group || 'OTHER', nodes: [] });
    grouped.get(key).nodes.push(node);
  }
  const groups = [...grouped.values()].sort((a, b) => (
    (a.tier === b.tier ? 0 : a.tier === 'skill' ? -1 : 1) || a.name.localeCompare(b.name)
  ));
  const corePositions = coreNodes.map((node) => byId.get(node.id));

  groups.forEach((group, groupIndex) => {
    const origin = corePositions.length ? corePositions[groupIndex % corePositions.length] : null;
    const direction = fibonacciDirection(groupIndex, groups.length);
    const tierRadius = centered ? 0 : group.tier === 'skill' ? 56 : 104 + Math.floor(groupIndex / 10) * 16;
    const center = {
      x: (origin?.x || 0) + direction.x * tierRadius,
      y: (origin?.y || 0) + direction.y * tierRadius,
      z: (origin?.z || 0) + direction.z * tierRadius,
    };
    const list = [...group.nodes].sort((a, b) => String(a.id).localeCompare(String(b.id)));
    const spread = Math.min(72, 12 + Math.sqrt(list.length) * 8);
    const directionVector = direction;
    const referenceAxis = Math.abs(directionVector.y) > 0.82
      ? { x: 1, y: 0, z: 0 }
      : { x: 0, y: 1, z: 0 };
    const tangent = normalize(cross(directionVector, referenceAxis));
    const bitangent = normalize(cross(directionVector, tangent));
    const entries = list.map((node, index) => {
      const seed = hash01(node.path || node.id);
      const theta = index * GOLDEN_ANGLE + seed * 0.5;
      const radial = spread * (0.25 + 0.75 * Math.sqrt((index + 0.5) / list.length));
      const depth = (hash01(`${node.id}:depth`) - 0.5) * spread * 1.35;
      const file = fileMetaMap.get(node.path);
      const entry = {
        ...node,
        x: center.x + tangent.x * Math.cos(theta) * radial + bitangent.x * Math.sin(theta) * radial + direction.x * depth,
        y: center.y + tangent.y * Math.cos(theta) * radial + bitangent.y * Math.sin(theta) * radial + direction.y * depth,
        z: center.z + tangent.z * Math.cos(theta) * radial + bitangent.z * Math.sin(theta) * radial + direction.z * depth,
        radius: nodeRadius(node),
        limit: file?.limit || null,
        bodyChars: file?.bodyChars ?? node.chars,
        limitUsageRatio: file?.limitUsageRatio ?? 0,
        overLimit: Boolean(file?.overLimit),
        originId: origin?.id || '',
        branchDepth: group.tier === 'skill' ? 1 : 2,
      };
      placed.push(entry);
      byId.set(node.id, entry);
      return entry;
    });
    const half = spread + 12;
    groupClusters.push({
      name: group.name,
      code: String(groupIndex + 1).padStart(2, '0'),
      title: group.tier === 'skill' ? 'SKILL BRANCH' : 'MEMORY BRANCH',
      tier: group.tier,
      count: list.length,
      nodeIds: entries.map((entry) => entry.id),
      originId: origin?.id || '',
      center,
      minX: center.x - half,
      maxX: center.x + half,
      minY: center.y - half,
      maxY: center.y + half,
      minZ: center.z - half,
      maxZ: center.z + half,
      corners: [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => ({
        x: center.x + x * half,
        y: center.y + y * half,
        z: center.z + z * half,
      })))),
    });
  });

  const extent = placed.reduce((max, node) => Math.max(max,
    Math.abs(node.x) + node.radius,
    Math.abs(node.y) + node.radius,
    Math.abs(node.z) + node.radius), ROOT_RADIUS);
  const bounds = { minX: -extent, maxX: extent, minY: -extent, maxY: extent, minZ: -extent, maxZ: extent };
  return { nodes: placed, byId, groupClusters, bounds, roots: coreNodes.map((node) => node.id) };
}

/** Routing junctions are geometry, not additional memory records or semantic edges. */
function buildNeuralBranchSegments(layout) {
  const segments = [];
  const lerp = (a, b, t) => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  });
  const add = (from, to, key, level, nodeId = '') => {
    if (Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z) < 0.5) return;
    segments.push({ from, to, seed: hash01(key), level, nodeId });
  };
  for (const cluster of layout.groupClusters) {
    const origin = layout.byId.get(cluster.originId);
    const junction = origin ? lerp(origin, cluster.center, 0.58) : cluster.center;
    if (origin) add(origin, junction, `trunk:${cluster.name}`, 'trunk');
    const members = cluster.nodeIds.map((id) => layout.byId.get(id)).filter(Boolean);
    const sectors = new Map();
    for (const node of members) {
      const angle = Math.atan2(node.z - junction.z, node.x - junction.x);
      const sector = members.length < 8 ? 0 : Math.floor((angle + Math.PI) / (Math.PI / 2)) % 4;
      if (!sectors.has(sector)) sectors.set(sector, []);
      sectors.get(sector).push(node);
    }
    for (const [sector, leaves] of sectors) {
      const centroid = leaves.reduce((sum, node) => ({
        x: sum.x + node.x / leaves.length,
        y: sum.y + node.y / leaves.length,
        z: sum.z + node.z / leaves.length,
      }), { x: 0, y: 0, z: 0 });
      const fork = leaves.length > 2 ? lerp(junction, centroid, 0.52) : junction;
      if (leaves.length > 2) add(junction, fork, `fork:${cluster.name}:${sector}`, 'branch');
      for (const node of leaves) {
        add(fork, node, `leaf:${node.id}`, 'leaf', node.id);
        if (node.kind !== 'aggregate') continue;
        // A bounded fan encodes aggregate density; it has no synthetic labels or hit targets.
        const count = Math.min(6, Math.max(2, Math.ceil(Math.log2(Number(node.aggregateCount) || 2))));
        const direction = normalize({ x: node.x - fork.x, y: node.y - fork.y, z: node.z - fork.z });
        const axis = Math.abs(direction.y) > 0.82 ? { x: 1, y: 0, z: 0 } : { x: 0, y: 1, z: 0 };
        const tangent = normalize(cross(direction, axis));
        const bitangent = normalize(cross(direction, tangent));
        const fanRoot = lerp(fork, node, 0.32);
        const fanRadius = Math.min(16, 7 + count);
        for (let index = 0; index < count; index += 1) {
          const angle = (index / count) * Math.PI * 2;
          const tip = {
            x: node.x + tangent.x * Math.cos(angle) * fanRadius + bitangent.x * Math.sin(angle) * fanRadius,
            y: node.y + tangent.y * Math.cos(angle) * fanRadius + bitangent.y * Math.sin(angle) * fanRadius,
            z: node.z + tangent.z * Math.cos(angle) * fanRadius + bitangent.z * Math.sin(angle) * fanRadius,
          };
          add(fanRoot, tip, `density:${node.id}:${index}`, 'density', node.id);
        }
      }
    }
  }
  return segments;
}

export { buildSpatialBranchLayout, buildNeuralBranchSegments };
