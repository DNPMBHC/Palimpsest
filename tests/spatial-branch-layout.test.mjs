import assert from 'node:assert/strict';
import test from 'node:test';

import { buildSpatialBranchLayout, buildNeuralBranchSegments } from '../plugin/client/spatial-branch-layout.mjs';

function fixture(count = 24) {
  return [
    ...Array.from({ length: 3 }, (_, index) => ({
      id: `core-${index}`,
      path: `core-${index}.md`,
      label: `Core ${index}`,
      tier: 'core',
      group: ['MEMORY', 'PERSONA', 'HUMAN'][index],
    })),
    ...Array.from({ length: count }, (_, index) => ({
      id: `external-${index}`,
      path: `archive/item-${index}.md`,
      label: `Record ${index}`,
      tier: 'external',
      group: index % 2 ? 'ARCHIVE' : 'REFERENCE',
      chars: 500 + index,
    })),
    ...Array.from({ length: 8 }, (_, index) => ({
      id: `skill-${index}`,
      path: `skills/skill-${index}.md`,
      label: `Skill ${index}`,
      tier: 'skill',
      group: 'SKILLS',
      chars: 900,
    })),
  ];
}

test('3D branch layout anchors at up to three existing core nodes and expands by tier', () => {
  const nodes = fixture();
  const layout = buildSpatialBranchLayout(nodes);
  const core = layout.nodes.filter((node) => node.tier === 'core');
  const skills = layout.nodes.filter((node) => node.tier === 'skill');
  const external = layout.nodes.filter((node) => node.tier === 'external');
  const avgRadius = (items) => items.reduce((sum, node) => sum + Math.hypot(node.x, node.y, node.z), 0) / items.length;

  assert.equal(layout.roots.length, 3);
  assert.equal(core.length, 3);
  assert.ok(avgRadius(skills) > avgRadius(core));
  assert.ok(avgRadius(external) > avgRadius(skills));
  assert.ok(layout.groupClusters.every((cluster) => cluster.originId));
  assert.ok(external.every((node) => node.originId && node.branchDepth >= 1));
});

test('3D branch layout is deterministic, bounded, and does not invent missing roots', () => {
  const nodes = fixture(2000).filter((node) => node.id !== 'core-1' && node.id !== 'core-2');
  const first = buildSpatialBranchLayout(nodes);
  const second = buildSpatialBranchLayout(nodes);
  const points = (layout) => layout.nodes.map(({ id, x, y, z }) => ({ id, x, y, z }));

  assert.deepEqual(points(first), points(second));
  assert.deepEqual(first.roots, ['core-0']);
  assert.ok(first.nodes.length <= nodes.length);
  assert.ok(first.nodes.every((node) => [node.x, node.y, node.z].every(Number.isFinite)));
  assert.ok(first.bounds.maxX < 300 && first.bounds.maxZ < 300);
  assert.ok(first.groupClusters.length <= 3);
});

test('3D branch layout distributes category trunks through the full depth of the scene', () => {
  const layout = buildSpatialBranchLayout(fixture());
  const values = (items, axis) => items.map((item) => item[axis]);
  const spread = (items, axis) => Math.max(...values(items, axis)) - Math.min(...values(items, axis));

  assert.ok(layout.groupClusters.length >= 3);
  assert.ok(spread(layout.groupClusters.map((cluster) => cluster.center), 'y') > 70);
  assert.ok(spread(layout.groupClusters.map((cluster) => cluster.center), 'z') > 50);
  assert.ok(spread(layout.nodes.filter((node) => node.tier !== 'core'), 'y') > 80);
});

test('focused 3D branch layouts center their local hub and fan leaves outward', () => {
  const nodes = fixture(24).filter((node) => node.tier === 'external' && node.group === 'ARCHIVE');
  const layout = buildSpatialBranchLayout(nodes, new Map(), { centered: true });
  const cluster = layout.groupClusters[0];

  assert.deepEqual(cluster.center, { x: 0, y: 0, z: 0 });
  assert.ok(Math.max(...layout.nodes.map((node) => Math.hypot(node.x, node.y, node.z))) > 40);
  assert.ok(layout.nodes.every((node) => node.branchDepth === 2));
});

test('3D branch layout handles empty and core-free memory sets', () => {
  assert.deepEqual(buildSpatialBranchLayout([]).nodes, []);
  const layout = buildSpatialBranchLayout([
    { id: 'external-1', tier: 'external', group: 'ARCHIVE' },
    { id: 'external-2', tier: 'external', group: 'ARCHIVE' },
  ]);
  assert.equal(layout.roots.length, 0);
  assert.equal(layout.nodes.length, 2);
  assert.ok(layout.nodes.every((node) => [node.x, node.y, node.z].every(Number.isFinite)));
});

test('aggregated core satellites never replace real root memories', () => {
  const nodes = [{ id: 'aggregate-core', tier: 'core', group: 'CORE', kind: 'aggregate' }, ...fixture(0)];
  const layout = buildSpatialBranchLayout(nodes);
  assert.ok(!layout.roots.includes('aggregate-core'));
  assert.equal(layout.roots.length, 3);
});

test('focused bundles have secondary forks and exactly one membership route per memory', () => {
  const nodes = fixture(48).filter((node) => node.group === 'ARCHIVE');
  const layout = buildSpatialBranchLayout(nodes, new Map(), { centered: true });
  const segments = buildNeuralBranchSegments(layout);
  assert.ok(segments.some((segment) => segment.level === 'branch'));
  assert.equal(segments.filter((segment) => segment.level === 'leaf').length, nodes.length);
  assert.equal(new Set(segments.filter((segment) => segment.level === 'leaf').map((segment) => segment.nodeId)).size, nodes.length);
  assert.equal(segments.filter((segment) => segment.level === 'trunk').length, 0);
});

test('aggregate density fans stay bounded and do not invent semantic nodes', () => {
  const nodes = [...fixture(0).filter((node) => node.tier === 'core'), {
    id: 'aggregate-a', tier: 'external', group: 'ARCHIVE', kind: 'aggregate', aggregateCount: 50000,
  }];
  const layout = buildSpatialBranchLayout(nodes);
  const segments = buildNeuralBranchSegments(layout);
  assert.equal(segments.filter((segment) => segment.level === 'density').length, 6);
  assert.equal(layout.nodes.length, nodes.length);
  assert.ok(segments.filter((segment) => segment.nodeId).every((segment) => layout.byId.has(segment.nodeId)));
});
