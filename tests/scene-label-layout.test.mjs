import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveSceneLabelPositions } from '../plugin/client/scene-label-layout.mjs';

test('scene labels move apart while staying within the viewport', () => {
  const labels = [
    { id: 'core-a', anchorX: 420, anchorY: 220, width: 118, height: 25, priority: 0, preferredOffset: [0, -72] },
    { id: 'core-b', anchorX: 430, anchorY: 225, width: 118, height: 25, priority: 0, preferredOffset: [-82, 36] },
    { id: 'group-a', anchorX: 426, anchorY: 222, width: 130, height: 25, priority: 1 },
    { id: 'group-b', anchorX: 422, anchorY: 224, width: 130, height: 25, priority: 1 },
  ];
  const positions = resolveSceneLabelPositions(labels, { width: 840, height: 440 });
  const boxes = labels.map((label) => ({ ...label, ...positions.get(label.id) }));

  for (let index = 0; index < boxes.length; index += 1) {
    const box = boxes[index];
    assert.ok(box.x >= box.width / 2 + 8 && box.x <= 840 - box.width / 2 - 8);
    assert.ok(box.y >= box.height / 2 + 8 && box.y <= 440 - box.height / 2 - 8);
    for (let otherIndex = index + 1; otherIndex < boxes.length; otherIndex += 1) {
      const other = boxes[otherIndex];
      const separated = Math.abs(box.x - other.x) >= (box.width + other.width) / 2 + 8
        || Math.abs(box.y - other.y) >= (box.height + other.height) / 2 + 8;
      assert.ok(separated, `${box.id} overlaps ${other.id}`);
    }
  }
});

test('scene label placements remain stable when the camera moves smoothly', () => {
  const first = resolveSceneLabelPositions([
    { id: 'a', anchorX: 200, anchorY: 140, width: 120, height: 25, priority: 0 },
    { id: 'b', anchorX: 204, anchorY: 142, width: 120, height: 25, priority: 1 },
  ], { width: 500, height: 320 });
  const next = resolveSceneLabelPositions([
    { id: 'a', anchorX: 205, anchorY: 143, width: 120, height: 25, priority: 0, previousOffset: [first.get('a').offsetX, first.get('a').offsetY] },
    { id: 'b', anchorX: 209, anchorY: 145, width: 120, height: 25, priority: 1, previousOffset: [first.get('b').offsetX, first.get('b').offsetY] },
  ], { width: 500, height: 320 });

  assert.deepEqual(next.get('a'), { ...first.get('a'), x: first.get('a').x + 5, y: first.get('a').y + 3 });
  assert.deepEqual(next.get('b'), { ...first.get('b'), x: first.get('b').x + 5, y: first.get('b').y + 3 });
});

test('crowded labels around several close anchors remain separated and on canvas', () => {
  const labels = Array.from({ length: 24 }, (_, index) => ({
    id: `branch-${index}`,
    anchorX: 257 + Math.sin(index * 1.7) * 22,
    anchorY: 150 + Math.cos(index * 2.1) * 27,
    width: 118,
    height: 25,
    priority: index < 3 ? 0 : 1,
    compactOnly: index >= 10,
    preferredOffset: index < 3 ? [[0, -72], [-82, 36], [82, 36]][index] : [0, 0],
  }));
  const positions = resolveSceneLabelPositions(labels, { width: 514, height: 444 });
  const boxes = labels.map((label) => {
    const position = positions.get(label.id);
    return { ...label, ...position, width: position.compact ? 38 : label.width, height: position.compact ? 20 : label.height };
  }).filter((box) => box.visible);
  assert.equal(boxes.filter((box) => box.compact).length, 14);
  assert.equal(boxes.filter((box) => !box.compact).length, 10);

  for (let index = 0; index < boxes.length; index += 1) {
    const box = boxes[index];
    assert.ok(box.x >= box.width / 2 + 8 && box.x <= 514 - box.width / 2 - 8);
    assert.ok(box.y >= box.height / 2 + 8 && box.y <= 444 - box.height / 2 - 8);
    for (let otherIndex = index + 1; otherIndex < boxes.length; otherIndex += 1) {
      const other = boxes[otherIndex];
      const separated = Math.abs(box.x - other.x) >= (box.width + other.width) / 2 + 8
        || Math.abs(box.y - other.y) >= (box.height + other.height) / 2 + 8;
      assert.ok(separated, `${box.id} overlaps ${other.id}`);
    }
  }
});

test('very dense scenes hide overflow labels instead of stacking them', () => {
  const labels = Array.from({ length: 100 }, (_, index) => ({
    id: `dense-${index}`,
    anchorX: 150 + Math.sin(index * 1.7) * 8,
    anchorY: 90 + Math.cos(index * 1.3) * 8,
    width: 118,
    height: 25,
    compactOnly: true,
  }));
  const positions = resolveSceneLabelPositions(labels, { width: 300, height: 180 });
  const visible = [...positions.values()].filter((position) => position.visible);
  const hidden = [...positions.values()].filter((position) => !position.visible);

  assert.ok(visible.length > 0);
  assert.ok(hidden.length > 0);
  for (let index = 0; index < visible.length; index += 1) {
    for (let otherIndex = index + 1; otherIndex < visible.length; otherIndex += 1) {
      const first = visible[index];
      const second = visible[otherIndex];
      const separated = Math.abs(first.x - second.x) >= (38 + 38) / 2 + 8
        || Math.abs(first.y - second.y) >= (20 + 20) / 2 + 8;
      assert.ok(separated, 'visible compact markers should not overlap');
    }
  }
});
