import assert from 'node:assert/strict';
import test from 'node:test';
import { selectSceneEdges } from '../plugin/client/scene-render-budget.mjs';

test('3D relation budget favors meaningful weighted relations and ignores missing endpoints', () => {
  const nodes = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  const edges = [
    { source: 'a', target: 'b', kind: 'index', count: 100 },
    { source: 'a', target: 'c', kind: 'link', count: 4 },
    { source: 'b', target: 'c', kind: 'link', count: 10 },
    { source: 'missing', target: 'a', kind: 'link', count: 999 },
  ];
  assert.deepEqual(selectSceneEdges(nodes, edges, 2), [edges[2], edges[1]]);
});

test('large scene relations never exceed the renderer edge budget', () => {
  const nodes = Array.from({ length: 50 }, (_, index) => ({ id: `n${index}` }));
  const edges = Array.from({ length: 1200 }, (_, index) => ({
    source: `n${index % 50}`, target: `n${(index * 7 + 1) % 50}`, kind: index % 5 ? 'link' : 'index', count: index % 11 + 1,
  }));
  assert.equal(selectSceneEdges(nodes, edges).length, 160);
});

test('the selected memory keeps its relations inside the bounded edge set', () => {
  const nodes = Array.from({ length: 5 }, (_, index) => ({ id: `n${index}` }));
  const edges = Array.from({ length: 8 }, (_, index) => ({
    source: 'n0', target: `n${(index % 4) + 1}`, kind: 'index', count: 1,
  }));
  const selected = { source: 'n4', target: 'n1', kind: 'link', count: 1 };
  edges.push(selected);
  assert.ok(selectSceneEdges(nodes, edges, 1, 'n4').includes(selected));
});
