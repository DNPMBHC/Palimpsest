const GROUP_ORDER = [
  'ASSETS',
  'ARCHIVE',
  'PROJECTS',
  'REFERENCE',
  'HUMAN',
  'PERSONA',
  'MEMORY',
  'SYSTEM',
  'CORE',
  'SKILLS',
];

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const CORE_ORBIT_ANGLE = (Math.PI * 2) / 3;
const NODE_SPACING = 54;
const GROUP_GAP = 48;
const GROUP_PADDING_X = 34;
const GROUP_HEADER_HEIGHT = 32;
const GROUP_BOTTOM_PADDING = 24;
const TIER_ORDER = ['core', 'skill', 'external'];

function nodeRadius(chars = 0) {
  const size = Math.max(0, Number(chars) || 0);
  if (size >= 10000) return 17.5;
  if (size >= 5000) return 13.5;
  if (size >= 2000) return 11;
  return 8.5;
}

function graphNodeRadius(node = {}) {
  if (node.kind === 'aggregate') {
    return Math.min(26, 12 + Math.log2(Math.max(1, Number(node.aggregateCount) || 1) + 1) * 1.35);
  }
  return nodeRadius(node.chars);
}

function stableAngle(value) {
  let hash = 2166136261;
  for (const character of String(value)) {
    hash ^= character.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) / 0xffffffff) * Math.PI * 2;
}

function compareGroups(a, b) {
  const aIndex = GROUP_ORDER.indexOf(a);
  const bIndex = GROUP_ORDER.indexOf(b);
  if (aIndex >= 0 && bIndex >= 0) return aIndex - bIndex;
  if (aIndex >= 0) return -1;
  if (bIndex >= 0) return 1;
  return a.localeCompare(b);
}

function makeStarCloud(id, name, tier, nodes) {
  const orderedNodes = [...nodes].sort((a, b) => String(a.id).localeCompare(String(b.id)));
  const angleOffset = stableAngle(name);
  const points = orderedNodes.map((node, index) => {
    const isCoreTriad = tier === 'core' && index < 3;
    const distance = tier === 'core'
      ? NODE_SPACING * 0.68 + (isCoreTriad ? 0 : NODE_SPACING * Math.sqrt(Math.ceil((index - 2) / 3)))
      : NODE_SPACING * Math.sqrt(index);
    const angle = isCoreTriad
      ? angleOffset + index * CORE_ORBIT_ANGLE
      : angleOffset + index * GOLDEN_ANGLE;
    return {
      node,
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance * 0.9,
      radius: graphNodeRadius(node),
    };
  });

  const cloudBounds = points.reduce((bounds, point) => ({
    minX: Math.min(bounds.minX, point.x - point.radius),
    maxX: Math.max(bounds.maxX, point.x + point.radius),
    minY: Math.min(bounds.minY, point.y - point.radius),
    maxY: Math.max(bounds.maxY, point.y + point.radius),
  }), { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity });
  const { minX, maxX, minY, maxY } = cloudBounds;
  const cloudCenter = { x: (minX + maxX) / 2, y: (minY + maxY) / 2 };
  const isCoreGroup = tier === 'core';

  return {
    id,
    name,
    tier,
    points,
    cloudCenter,
    isCoreGroup,
    z: tier === 'core' ? 48 : tier === 'skill' ? 20 : 0,
    width: Math.max(104, maxX - minX + GROUP_PADDING_X * 2),
    height: Math.max(92, maxY - minY + GROUP_HEADER_HEIGHT + GROUP_BOTTOM_PADDING),
  };
}

function groupBounds(group, center) {
  return {
    minX: center.x - group.width / 2,
    maxX: center.x + group.width / 2,
    minY: center.y - group.height / 2,
    maxY: center.y + group.height / 2,
  };
}

function overlapsWithGap(first, second) {
  return first.minX < second.maxX + GROUP_GAP
    && first.maxX + GROUP_GAP > second.minX
    && first.minY < second.maxY + GROUP_GAP
    && first.maxY + GROUP_GAP > second.minY;
}

function supportRadius(group, angle) {
  return Math.abs(Math.cos(angle)) * group.width / 2
    + Math.abs(Math.sin(angle)) * group.height / 2;
}

function radialExtent(bounds) {
  return Math.max(
    Math.hypot(bounds.minX, bounds.minY),
    Math.hypot(bounds.minX, bounds.maxY),
    Math.hypot(bounds.maxX, bounds.minY),
    Math.hypot(bounds.maxX, bounds.maxY),
  );
}

function placeGroups(groups) {
  const centers = new Map();
  const placed = [];
  const coreHub = groups.find((group) => group.tier === 'core');
  const fallbackHub = coreHub
    || groups.find((group) => group.name === 'MEMORY')
    || [...groups].sort((a, b) => b.points.length - a.points.length)[0];

  if (fallbackHub) {
    const center = { x: 0, y: 0 };
    centers.set(fallbackHub.id, center);
    placed.push(groupBounds(fallbackHub, center));
  }

  let extent = placed.length ? radialExtent(placed[0]) : 0;
  let ringIndex = 0;

  for (const tier of TIER_ORDER) {
    const ringGroups = groups.filter((group) => group.tier === tier && group !== fallbackHub);
    if (ringGroups.length === 0) continue;

    const ringRadius = extent
      + Math.max(...ringGroups.map((group) => Math.hypot(group.width / 2, group.height / 2)))
      + GROUP_GAP;
    const angularStep = (Math.PI * 2) / ringGroups.length;
    const phase = -Math.PI / 2 + (ringIndex % 2) * angularStep * 0.5;

    for (let index = 0; index < ringGroups.length; index += 1) {
      const group = ringGroups[index];
      const angle = phase + index * angularStep;
      const step = Math.max(24, Math.min(group.width, group.height) * 0.16);
      let distance = ringRadius;
      let center;
      let bounds;

      do {
        center = {
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance,
        };
        bounds = groupBounds(group, center);
        if (placed.some((other) => overlapsWithGap(bounds, other))) distance += step;
        else break;
      } while (true);

      centers.set(group.id, center);
      placed.push(bounds);
    }

    extent = Math.max(...placed.map(radialExtent));
    ringIndex += 1;
  }

  return centers;
}

function projectPoint(x, y, z, pivot, spatial) {
  if (!spatial) return { x, y };

  const dx = x - pivot.x;
  const dy = y - pivot.y;
  const angle = (-13 * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const rotatedX = dx * cos - dy * sin;
  const rotatedY = (dx * sin + dy * cos) * 0.74;

  return {
    x: pivot.x + rotatedX,
    y: pivot.y + rotatedY - z,
  };
}

/** Creates stable, non-overlapping category regions with naturally scattered nodes. */
function computeGraphLayout(nodes = [], fileMetaMap = new Map(), spatial = false) {
  const coreNodes = [];
  const groupsByKey = new Map();
  for (const node of nodes) {
    const tier = node.tier === 'core' ? 'core' : node.tier === 'skill' ? 'skill' : 'external';
    if (tier === 'core') {
      coreNodes.push(node);
      continue;
    }
    const groupName = node.group || 'OTHER';
    const id = `${tier}:${groupName}`;
    if (!groupsByKey.has(id)) groupsByKey.set(id, { id, name: groupName, tier, nodes: [] });
    groupsByKey.get(id).nodes.push(node);
  }

  const groupEntries = [...groupsByKey.values()];
  if (coreNodes.length > 0) {
    groupEntries.push({ id: 'core-nucleus', name: 'CORE', tier: 'core', nodes: coreNodes });
  }

  const duplicateNames = new Set(groupEntries
    .filter((group) => group.tier !== 'core')
    .filter((group, index, all) => all.some((candidate, otherIndex) => (
      otherIndex !== index && candidate.name === group.name
    )))
    .map((group) => group.name));
  const groups = groupEntries
    .sort((a, b) => TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier)
      || compareGroups(a.name, b.name))
    .map((group) => {
      const displayName = group.tier === 'core'
        ? 'CORE'
        : duplicateNames.has(group.name)
          ? `${group.name} / ${group.tier === 'skill' ? 'SKILL' : 'EXT'}`
          : group.name;
      return makeStarCloud(group.id, displayName, group.tier, group.nodes);
    });

  if (groups.length === 0) {
    return {
      nodeMap: new Map(),
      boxes: [],
      bounds: { x: -40, y: -40, w: 400, h: 340 },
    };
  }

  const centers = placeGroups(groups);
  const rawBoxes = [];
  const rawNodes = [];

  for (const group of groups) {
    const center = centers.get(group.id);
    const bounds = groupBounds(group, center);
    const contentOffsetY = (GROUP_HEADER_HEIGHT - GROUP_BOTTOM_PADDING) / 2;

    rawBoxes.push({
      id: group.id,
      name: group.name,
      tier: group.tier,
      nodeIds: group.points.map(({ node }) => node.id),
      isCoreGroup: group.isCoreGroup,
      z: group.z,
      ...bounds,
    });

    for (const point of group.points) {
      const fileMeta = fileMetaMap.get(point.node.path);
      rawNodes.push({
        ...point.node,
        rawX: center.x + point.x - group.cloudCenter.x,
        rawY: center.y + point.y - group.cloudCenter.y + contentOffsetY,
        z: group.z,
        r: point.radius,
        limit: fileMeta?.limit || null,
        bodyChars: fileMeta?.bodyChars ?? point.node.chars,
        limitUsageRatio: fileMeta?.limitUsageRatio ?? 0,
        overLimit: Boolean(fileMeta?.overLimit),
      });
    }
  }

  const minRawX = Math.min(...rawBoxes.map((box) => box.minX));
  const maxRawX = Math.max(...rawBoxes.map((box) => box.maxX));
  const minRawY = Math.min(...rawBoxes.map((box) => box.minY));
  const maxRawY = Math.max(...rawBoxes.map((box) => box.maxY));
  const pivot = { x: (minRawX + maxRawX) / 2, y: (minRawY + maxRawY) / 2 };
  const nodeMap = new Map();
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  const includePoint = (point, margin = 0) => {
    minX = Math.min(minX, point.x - margin);
    minY = Math.min(minY, point.y - margin);
    maxX = Math.max(maxX, point.x + margin);
    maxY = Math.max(maxY, point.y + margin);
  };

  const boxes = rawBoxes.map((box) => {
    const corners = [
      projectPoint(box.minX, box.minY, box.z, pivot, spatial),
      projectPoint(box.maxX, box.minY, box.z, pivot, spatial),
      projectPoint(box.maxX, box.maxY, box.z, pivot, spatial),
      projectPoint(box.minX, box.maxY, box.z, pivot, spatial),
    ];
    const groundCorners = [
      projectPoint(box.minX, box.minY, 0, pivot, spatial),
      projectPoint(box.maxX, box.minY, 0, pivot, spatial),
      projectPoint(box.maxX, box.maxY, 0, pivot, spatial),
      projectPoint(box.minX, box.maxY, 0, pivot, spatial),
    ];

    corners.forEach((point) => includePoint(point, 14));
    groundCorners.forEach((point) => includePoint(point, 10));

    return {
      ...box,
      corners,
      groundCorners,
      points: corners.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' '),
      groundPoints: groundCorners.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' '),
      labelPos: { x: corners[0].x + 18, y: corners[0].y + 24 },
    };
  });

  for (const node of rawNodes) {
    const position = projectPoint(node.rawX, node.rawY, node.z, pivot, spatial);
    const ground = projectPoint(node.rawX, node.rawY, 0, pivot, spatial);
    includePoint(position, node.r + 22);
    includePoint(ground, node.r + 10);
    nodeMap.set(node.id, {
      ...node,
      x: position.x,
      y: position.y,
      gx: ground.x,
      gy: ground.y,
    });
  }

  const padding = 46;
  return {
    nodeMap,
    boxes,
    bounds: {
      x: minX - padding,
      y: minY - padding,
      w: Math.max(400, maxX - minX + padding * 2),
      h: Math.max(340, maxY - minY + padding * 2),
    },
  };
}

function selectGraphLabelIds(nodes = [], { budget = 180, priorityIds = [] } = {}) {
  const limit = Math.max(0, Math.floor(Number(budget) || 0));
  if (nodes.length <= limit) return new Set(nodes.map((node) => node.id));
  if (limit === 0) return new Set();

  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const selected = new Set();
  const add = (id) => {
    if (selected.size >= limit || !nodeById.has(id)) return;
    selected.add(id);
  };

  const priorityLimit = Math.min(limit, Math.ceil(limit * 0.45));
  for (const id of priorityIds) {
    if (selected.size >= priorityLimit) break;
    add(id);
  }
  for (const tier of ['core', 'skill']) {
    for (const node of nodes) {
      if (node.tier === tier) add(node.id);
      if (selected.size >= limit) break;
    }
    if (selected.size >= limit) break;
  }

  const remaining = limit - selected.size;
  const stride = Math.max(1, Math.ceil(nodes.length / Math.max(1, remaining)));
  for (let index = 0; index < nodes.length && selected.size < limit; index += stride) {
    selected.add(nodes[index].id);
  }
  for (const node of nodes) {
    if (selected.size >= limit) break;
    selected.add(node.id);
  }

  return selected;
}

export { GROUP_ORDER, computeGraphLayout, selectGraphLabelIds };
