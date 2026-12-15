import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateSceneCameraFit } from '../plugin/client/scene-camera-fit.mjs';

test('camera framing follows occupied nodes instead of symmetric world bounds', () => {
  const nodes = [
    { x: -44, y: -10, z: 0, radius: 2 },
    { x: 52, y: 18, z: -24, radius: 3 },
    { x: 10, y: 2, z: 60, radius: 2 },
  ];
  const fit = calculateSceneCameraFit({ nodes, width: 1200, height: 700 });
  assert.deepEqual(fit.target, { x: 4, y: 4, z: 18 });
  assert.ok(fit.distance > 112 && fit.distance < 300);

  const broadBoundsOnly = calculateSceneCameraFit({ nodes: [], width: 1200, height: 700 });
  assert.equal(broadBoundsOnly.distance, 112);
});

test('camera framing expands for a narrow viewport and includes category anchors', () => {
  const nodes = [{ x: 0, y: 0, z: 0, radius: 2 }, { x: 20, y: 10, z: 8, radius: 2 }];
  const wide = calculateSceneCameraFit({ nodes, width: 1200, height: 700 });
  const narrow = calculateSceneCameraFit({ nodes, width: 360, height: 700 });
  const withCluster = calculateSceneCameraFit({
    nodes, clusters: [{ center: { x: 170, y: 24, z: -40 } }], width: 1200, height: 700,
  });

  assert.ok(narrow.distance > wide.distance);
  assert.ok(withCluster.distance > wide.distance);
});
