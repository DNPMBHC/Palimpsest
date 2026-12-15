function createTaperedTubeGeometry(THREE, curve, { radius, segments = 32, radialSegments = 7, offsetRadius = 0, fiberCount = 1, phase = 0, endScale = 0.12 }) {
  const frames = curve.computeFrenetFrames(segments, false);
  const positions = [];
  const indices = [];
  let vertexOffset = 0;

  const addTube = (fiberIndex) => {
    const angle = phase + (Math.PI * 2 * fiberIndex) / fiberCount;
    for (let ring = 0; ring <= segments; ring += 1) {
      const t = ring / segments;
      const center = curve.getPointAt(t);
      const taper = 1 - Math.pow(t, 1.15) * (1 - Math.max(0.02, Math.min(1, endScale)));
      const orbit = offsetRadius * taper;
      center.addScaledVector(frames.normals[ring], Math.cos(angle) * orbit);
      center.addScaledVector(frames.binormals[ring], Math.sin(angle) * orbit);
      const tubeRadius = radius * taper;
      for (let side = 0; side <= radialSegments; side += 1) {
        const theta = (side / radialSegments) * Math.PI * 2;
        const normal = frames.normals[ring].clone().multiplyScalar(Math.cos(theta))
          .addScaledVector(frames.binormals[ring], Math.sin(theta));
        const vertex = center.clone().addScaledVector(normal, tubeRadius);
        positions.push(vertex.x, vertex.y, vertex.z);
      }
    }

    const ringSize = radialSegments + 1;
    for (let ring = 0; ring < segments; ring += 1) {
      for (let side = 0; side < radialSegments; side += 1) {
        const a = vertexOffset + ring * ringSize + side;
        const b = a + ringSize;
        // The Frenet frame uses tangent × binormal = -normal; reverse winding
        // so front faces and lit normals point out from the fiber bundle.
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    vertexOffset += (segments + 1) * ringSize;
  };

  for (let index = 0; index < fiberCount; index += 1) addTube(index);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export { createTaperedTubeGeometry };
