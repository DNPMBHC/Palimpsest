function normalizeWheelDelta(deltaY, deltaMode = 0, viewportHeight = 800) {
  const unit = deltaMode === 1 ? 16 : deltaMode === 2 ? Math.max(1, viewportHeight) : 1;
  return Math.max(-600, Math.min(600, (Number(deltaY) || 0) * unit));
}

function wheelZoomFactor(deltaY, deltaMode = 0, viewportHeight = 800) {
  return Math.exp(-normalizeWheelDelta(deltaY, deltaMode, viewportHeight) * 0.0012);
}

export { normalizeWheelDelta, wheelZoomFactor };
