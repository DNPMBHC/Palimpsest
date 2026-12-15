import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeWheelDelta, wheelZoomFactor } from '../plugin/client/scene-interaction.mjs';

test('wheel deltas normalize pixels, lines, pages, and extreme input', () => {
  assert.equal(normalizeWheelDelta(3, 1, 800), 48);
  assert.equal(normalizeWheelDelta(-1, 2, 700), -600);
  assert.equal(normalizeWheelDelta(900, 0, 800), 600);
  assert.equal(normalizeWheelDelta(-20, 0, 800), -20);
});

test('wheel zoom direction and factor stay bounded for both graph modes', () => {
  assert.ok(wheelZoomFactor(-80) > 1);
  assert.ok(wheelZoomFactor(80) < 1);
  assert.ok(wheelZoomFactor(-5000) < 3);
  assert.ok(wheelZoomFactor(5000) > 0.4);
});
