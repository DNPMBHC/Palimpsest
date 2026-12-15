import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { createTaperedTubeGeometry } from '../plugin/client/scene-geometry.mjs';

test('tapered neural tubes expose outward-facing lit surfaces', () => {
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0, 10),
    new THREE.Vector3(0, 0, 20),
  );
  const geometry = createTaperedTubeGeometry(THREE, curve, { radius: 2, segments: 12, radialSegments: 8 });
  const positions = geometry.getAttribute('position');
  const indices = geometry.getIndex();
  const vertex = (index) => new THREE.Vector3().fromBufferAttribute(positions, index);
  const first = vertex(indices.getX(0));
  const second = vertex(indices.getX(1));
  const third = vertex(indices.getX(2));
  const faceNormal = second.sub(first).cross(third.sub(first)).normalize();
  const radial = first.sub(curve.getPointAt(0)).normalize();

  assert.ok(faceNormal.dot(radial) > 0.8, 'triangle winding should point toward the outside of the tube');
  geometry.dispose();
});
