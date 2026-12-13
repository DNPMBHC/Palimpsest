import assert from 'node:assert/strict';
import test from 'node:test';

import { computeGraphLayout, selectGraphLabelIds } from '../plugin/client/graph-layout.mjs';

function makeNode(id, group, chars = 900, tier = group === 'MEMORY' ? 'core' : 'external') {
  return {
    id,
    group,
    path: `${group}/${id}.md`,
    label: `记忆节点 ${id}`,
    chars,
    tier,
  };
}

test('graph layout creates an expanding core, skill, and outer-memory hierarchy', () => {
  const nodes = [
    ...Array.from({ length: 9 }, (_, index) => makeNode(`a-${index}`, 'ARCHIVE', 1200 + index * 300)),
    ...Array.from({ length: 4 }, (_, index) => makeNode(`b-${index}`, 'REFERENCE')),
    makeNode('c-1', 'MEMORY', 11000),
    makeNode('d-1', 'HUMAN', 900, 'core'),
    makeNode('e-1', 'PROJECTS'),
    makeNode('f-1', 'PERSONA', 900, 'core'),
    makeNode('g-1', 'SKILLS', 900, 'skill'),
    makeNode('h-1', 'ASSETS'),
  ];

  const layout = computeGraphLayout(nodes, new Map(), false, { width: 1120, height: 920 });

  for (let first = 0; first < layout.boxes.length; first += 1) {
    for (let second = first + 1; second < layout.boxes.length; second += 1) {
      const a = layout.boxes[first];
      const b = layout.boxes[second];
      const separated = a.maxX <= b.minX || b.maxX <= a.minX || a.maxY <= b.minY || b.maxY <= a.minY;
      assert.equal(separated, true, `${a.name} overlaps ${b.name}`);
    }
  }

  for (const node of layout.nodeMap.values()) {
    const group = layout.boxes.find((box) => box.nodeIds.includes(node.id));
    assert.ok(group);
    assert.equal(group.tier, node.tier);
    assert.ok(node.x > group.minX && node.x < group.maxX);
    assert.ok(node.y > group.minY && node.y < group.maxY);
  }

  const coreBox = layout.boxes.find((box) => box.tier === 'core');
  const skillBox = layout.boxes.find((box) => box.tier === 'skill');
  const externalBoxes = layout.boxes.filter((box) => box.tier === 'external');
  const centerRadius = (box) => Math.hypot((box.minX + box.maxX) / 2, (box.minY + box.maxY) / 2);
  const outerRadius = (box) => Math.max(
    Math.hypot(box.minX, box.minY),
    Math.hypot(box.minX, box.maxY),
    Math.hypot(box.maxX, box.minY),
    Math.hypot(box.maxX, box.maxY),
  );

  assert.equal(coreBox.name, 'CORE');
  assert.ok(centerRadius(coreBox) < 1, 'the core nucleus should stay centered');
  assert.ok(centerRadius(skillBox) > outerRadius(coreBox), 'skill modules should orbit outside the core');
  assert.ok(externalBoxes.every((box) => centerRadius(box) > outerRadius(skillBox)), 'external memories should form the outer orbit');

  const regionsByX = new Set(layout.boxes.map((box) => Math.round((box.minX + box.maxX) / 2)));
  const regionsByY = new Set(layout.boxes.map((box) => Math.round((box.minY + box.maxY) / 2)));
  assert.ok(layout.boxes.length >= 5, 'each orbit region should remain independently selectable');
  assert.ok(regionsByX.size >= 3, 'the orbital layout should spread across horizontal space');
  assert.ok(regionsByY.size >= 3, 'the orbital layout should spread across vertical space');
});

test('nodes form stable, naturally scattered clusters shared by both views', () => {
  const nodes = Array.from({ length: 24 }, (_, index) => makeNode(`node-${index}`, 'ARCHIVE'));
  const planar = computeGraphLayout(nodes, new Map(), false);
  const spatial = computeGraphLayout(nodes, new Map(), true);
  const planarNodes = [...planar.nodeMap.values()];
  const spatialNodes = [...spatial.nodeMap.values()];
  const xPositions = new Set(planarNodes.map((node) => node.rawX.toFixed(2)));
  const yPositions = new Set(planarNodes.map((node) => node.rawY.toFixed(2)));

  assert.ok(xPositions.size > 8);
  assert.ok(yPositions.size > 8);
  assert.deepEqual(
    planarNodes.map(({ id, rawX, rawY }) => ({ id, rawX, rawY })),
    spatialNodes.map(({ id, rawX, rawY }) => ({ id, rawX, rawY })),
  );
  assert.ok(spatialNodes.some((node, index) => (
    Math.abs(node.x - planarNodes[index].x) > 1 || Math.abs(node.y - planarNodes[index].y) > 1
  )));

  for (let first = 0; first < planarNodes.length; first += 1) {
    for (let second = first + 1; second < planarNodes.length; second += 1) {
      const a = planarNodes[first];
      const b = planarNodes[second];
      const distance = Math.hypot(a.rawX - b.rawX, a.rawY - b.rawY);
      assert.ok(distance >= a.r + b.r + 3, `${a.id} overlaps ${b.id}`);
    }
  }
});

test('graph layout is deterministic and supports long labels and empty data', () => {
  const nodes = [
    { ...makeNode('one', 'REFERENCE'), label: '一段很长的中文记忆标题用于验证画布布局不会崩坏' },
    makeNode('two', 'REFERENCE'),
    makeNode('three', 'ARCHIVE'),
  ];
  const first = computeGraphLayout(nodes, new Map(), false, { width: 820, height: 640 });
  const second = computeGraphLayout(nodes, new Map(), false, { width: 820, height: 640 });

  assert.deepEqual([...first.nodeMap.values()].map(({ id, x, y }) => ({ id, x, y })),
    [...second.nodeMap.values()].map(({ id, x, y }) => ({ id, x, y })));
  assert.deepEqual(computeGraphLayout([], new Map()).boxes, []);
  assert.equal(computeGraphLayout([], new Map()).nodeMap.size, 0);
});

test('graph layout includes file capacity metadata without changing node identity', () => {
  const node = makeNode('core', 'MEMORY', 12000);
  const metadata = new Map([[node.path, {
    limit: 16000,
    bodyChars: 12000,
    limitUsageRatio: 0.75,
    overLimit: false,
  }]]);
  const layout = computeGraphLayout([node], metadata, false, { width: 900, height: 700 });
  const result = layout.nodeMap.get(node.id);

  assert.equal(result.path, node.path);
  assert.equal(result.bodyChars, 12000);
  assert.equal(result.limit, 16000);
  assert.equal(result.limitUsageRatio, 0.75);
  assert.equal(result.overLimit, false);
});

test('large scenes keep a bounded label layer while preserving core, skill, and focused nodes', () => {
  const nodes = Array.from({ length: 5000 }, (_, index) => ({
    id: `node-${index}`,
    tier: index < 3 ? 'core' : index < 80 ? 'skill' : 'external',
  }));
  const labels = selectGraphLabelIds(nodes, { budget: 180, priorityIds: ['node-4999'] });

  assert.equal(labels.size, 180);
  assert.ok(labels.has('node-0'));
  assert.ok(labels.has('node-79'));
  assert.ok(labels.has('node-4999'));
  assert.equal(selectGraphLabelIds(nodes.slice(0, 3), { budget: 180 }).size, 3);
  assert.equal(selectGraphLabelIds(nodes, { budget: 0 }).size, 0);
});

import { MAX_VISIBLE_CHILDREN, buildGraphHierarchy, createGraphSceneView } from '../plugin/client/graph-hierarchy.mjs';

test('large graph overview folds categories and expands one bounded branch at a time', () => {
  const nodes = [
    ...Array.from({ length: 3 }, (_, index) => ({ id: `core-${index}`, tier: 'core', group: 'CORE' })),
    ...Array.from({ length: 5000 }, (_, index) => ({
      id: `memory-${String(index).padStart(5, '0')}`,
      path: `memory-${String(index).padStart(5, '0')}.md`,
      label: `记忆 ${index}`,
      tier: index % 5 === 0 ? 'skill' : 'external',
      group: index % 5 === 0 ? 'SKILL' : 'ARCHIVE',
      chars: 40 + (index % 500),
    })),
  ];
  const edges = Array.from({ length: 4999 }, (_, index) => ({
    source: nodes[index + 3].id,
    target: nodes[index + 4].id,
    kind: 'link',
  }));
  const graph = { nodes, edges };
  const hierarchy = buildGraphHierarchy(graph);
  const overview = createGraphSceneView(graph, hierarchy);
  const overviewLayout = computeGraphLayout(overview.nodes);
  assert.ok(hierarchy.aggregateIds.size < 300, 'the hierarchy stays compact relative to the source nodes');

  assert.equal(overview.nodes.filter((node) => node.tier === 'core' && node.kind !== 'aggregate').length, 3);
  assert.ok(overview.nodes.length <= 8, 'overview stays limited to the core and category aggregates');
  assert.equal(overviewLayout.nodeMap.size, overview.nodes.length, '2D layout receives only the bounded scene projection');
  assert.ok(overview.nodes.filter((node) => node.kind === 'aggregate').every((node) => node.aggregateCount > 0));

  const externalRegion = overview.nodes.find((node) => node.kind === 'aggregate' && node.group === 'ARCHIVE');
  assert.ok(externalRegion);
  const firstLevel = createGraphSceneView(graph, hierarchy, [externalRegion.id]);
  assert.ok(firstLevel.nodes.length <= 3 + 1 + MAX_VISIBLE_CHILDREN);
  assert.ok(firstLevel.nodes.some((node) => node.kind === 'aggregate' && node.aggregateCount > MAX_VISIBLE_CHILDREN));

  const firstCluster = firstLevel.nodes.find((node) => node.kind === 'aggregate' && node.aggregateKind === 'cluster');
  assert.ok(firstCluster);
  const leafPath = hierarchy.pathByNodeId.get('memory-04999').slice(0, -1);
  const leafView = createGraphSceneView(graph, hierarchy, leafPath);
  assert.ok(leafView.nodes.length <= 3 + 1 + MAX_VISIBLE_CHILDREN * 2);
  assert.ok(leafView.nodes.some((node) => node.id === 'memory-04999' && node.kind !== 'aggregate'));
  assert.ok(leafView.edges.every((edge) => leafView.nodes.some((node) => node.id === edge.source)
    && leafView.nodes.some((node) => node.id === edge.target)));
});

test('search can reveal a deep leaf and aggregate relationships are counted without self-links', () => {
  const nodes = [
    ...Array.from({ length: 180 }, (_, index) => ({
      id: `item-${index}`,
      path: `folder/item-${index}.md`,
      label: `Item ${index}`,
      tier: 'external',
      group: 'ARCHIVE',
      chars: index + 1,
    })),
    ...Array.from({ length: 2 }, (_, index) => ({
      id: `skill-${index}`,
      path: `skills/skill-${index}.md`,
      label: `Skill ${index}`,
      tier: 'skill',
      group: 'SKILLS',
      chars: 10,
    })),
  ];
  const edges = [
    { source: 'item-0', target: 'skill-0', kind: 'link' },
    { source: 'item-2', target: 'skill-0', kind: 'link' },
    { source: 'item-4', target: 'item-5', kind: 'index' },
    { source: 'item-4', target: 'item-5', kind: 'index' },
  ];
  const graph = { nodes, edges };
  const hierarchy = buildGraphHierarchy(graph);
  const revealPath = hierarchy.pathByNodeId.get('item-179').slice(0, -1);
  const revealed = createGraphSceneView(graph, hierarchy, revealPath);
  const summary = createGraphSceneView(graph, hierarchy);

  assert.equal(revealed.nodes.some((node) => node.id === 'item-179'), true);
  assert.deepEqual(revealed.expandedPath, revealPath);
  assert.equal(summary.edges.some((edge) => edge.source === edge.target), false);
  assert.equal(summary.edges.find((edge) => edge.target === 'skill-0')?.count, 2);
  assert.ok(summary.edges.every((edge) => edge.count >= 1));
  assert.ok(revealed.breadcrumbs.length >= 2);
});

test('small graphs keep individual memories visible in the overview', () => {
  const nodes = [
    ...Array.from({ length: 3 }, (_, index) => ({
      id: `core-${index}`,
      path: `core-${index}.md`,
      label: `Core ${index}`,
      tier: 'core',
      group: 'CORE',
    })),
    ...Array.from({ length: 20 }, (_, index) => ({
      id: `archive-${index}`,
      path: `archive/item-${index}.md`,
      label: `Archive item ${index}`,
      tier: 'external',
      group: 'ARCHIVE',
      chars: 500 + index * 30,
    })),
  ];
  const graph = { nodes, edges: [] };
  const hierarchy = buildGraphHierarchy(graph);
  const overview = createGraphSceneView(graph, hierarchy);

  assert.equal(overview.nodes.length, nodes.length);
  assert.equal(overview.nodes.some((node) => node.kind === 'aggregate'), false);
});
