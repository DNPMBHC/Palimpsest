function dot(a, b) {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function normalize(vector) {
  const length = Math.hypot(vector.x, vector.y, vector.z) || 1;
  return { x: vector.x / length, y: vector.y / length, z: vector.z / length };
}

/** Frame actual scene content rather than the deliberately broad layout bounds. */
function calculateSceneCameraFit({
  nodes = [],
  clusters = [],
  width = 1000,
  height = 700,
  fovDegrees = 34,
  viewDirection = { x: 0.22, y: 0.58, z: 1 },
  minDistance = 112,
  padding = 1.16,
} = {}) {
  const points = [
    ...nodes.map((node) => ({
      x: Number(node.x) || 0,
      y: Number(node.y) || 0,
      z: Number(node.z) || 0,
      radius: Math.max(1, Number(node.radius) || 1) + 7,
    })),
    ...clusters.map((cluster) => ({ ...cluster.center, radius: 12 })),
  ];
  if (!points.length) {
    return { target: { x: 0, y: 0, z: 0 }, direction: normalize(viewDirection), distance: minDistance };
  }

  const min = { x: Infinity, y: Infinity, z: Infinity };
  const max = { x: -Infinity, y: -Infinity, z: -Infinity };
  for (const point of points) {
    for (const axis of ['x', 'y', 'z']) {
      min[axis] = Math.min(min[axis], point[axis]);
      max[axis] = Math.max(max[axis], point[axis]);
    }
  }
  const target = {
    x: (min.x + max.x) / 2,
    y: (min.y + max.y) / 2,
    z: (min.z + max.z) / 2,
  };
  const direction = normalize(viewDirection);
  let right = normalize({ x: direction.z, y: 0, z: -direction.x });
  if (Math.hypot(right.x, right.y, right.z) < 0.001) right = { x: 1, y: 0, z: 0 };
  const up = normalize({
    x: direction.y * right.z - direction.z * right.y,
    y: direction.z * right.x - direction.x * right.z,
    z: direction.x * right.y - direction.y * right.x,
  });
  const aspect = Math.max(0.35, Number(width) / Math.max(1, Number(height)));
  const verticalHalfFov = (Number(fovDegrees) * Math.PI) / 360;
  const horizontalHalfFov = Math.atan(Math.tan(verticalHalfFov) * aspect);
  const verticalTangent = Math.tan(verticalHalfFov) / padding;
  const horizontalTangent = Math.tan(horizontalHalfFov) / padding;
  const distance = points.reduce((required, point) => {
    const relative = { x: point.x - target.x, y: point.y - target.y, z: point.z - target.z };
    const depth = dot(relative, direction);
    const horizontal = Math.abs(dot(relative, right)) + point.radius;
    const vertical = Math.abs(dot(relative, up)) + point.radius;
    return Math.max(required, depth + horizontal / horizontalTangent, depth + vertical / verticalTangent);
  }, minDistance) * 1.04;

  return { target, direction, distance };
}

export { calculateSceneCameraFit };
