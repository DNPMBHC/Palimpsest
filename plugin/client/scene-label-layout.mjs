function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function rectFor(candidate) {
  return {
    left: candidate.x - candidate.width / 2,
    right: candidate.x + candidate.width / 2,
    top: candidate.y - candidate.height / 2,
    bottom: candidate.y + candidate.height / 2,
  };
}

function measureOverlap(candidate, placed, gap) {
  const box = rectFor(candidate);
  let cost = 0;
  for (const other of placed) {
    const otherBox = rectFor(other);
    const overlapX = Math.min(box.right, otherBox.right + gap) - Math.max(box.left, otherBox.left - gap);
    const overlapY = Math.min(box.bottom, otherBox.bottom + gap) - Math.max(box.top, otherBox.top - gap);
    if (overlapX > 0 && overlapY > 0) cost += overlapX * overlapY;
  }
  return cost;
}

function leaderPenalty(candidate, leaders) {
  let cost = 0;
  for (const leader of leaders) {
    if (leader.id === candidate.id) continue;
    const lengthSquared = (leader.x2 - leader.x1) ** 2 + (leader.y2 - leader.y1) ** 2;
    if (lengthSquared < 1) continue;
    const t = clamp(((candidate.x - leader.x1) * (leader.x2 - leader.x1)
      + (candidate.y - leader.y1) * (leader.y2 - leader.y1)) / lengthSquared, 0, 1);
    const distance = Math.hypot(candidate.x - leader.x1 - t * (leader.x2 - leader.x1),
      candidate.y - leader.y1 - t * (leader.y2 - leader.y1));
    if (distance < 22) cost += (22 - distance) * 180;
  }
  return cost;
}

function resolveSceneLabelPositions(items = [], viewport = {}) {
  const width = Math.max(1, Number(viewport.width) || 1);
  const height = Math.max(1, Number(viewport.height) || 1);
  const gap = 8;
  const placed = [];
  const leaders = [];
  const positions = new Map();
  const ordered = [...items].sort((a, b) => (a.priority || 0) - (b.priority || 0)
    || Number(a.anchorY || 0) - Number(b.anchorY || 0)
    || Number(a.anchorX || 0) - Number(b.anchorX || 0)
    || String(a.id).localeCompare(String(b.id)));
  const maxFullWidth = ordered.reduce((max, item) => Math.max(max, Number(item.width) || 118), 1);
  const maxFullHeight = ordered.reduce((max, item) => Math.max(max, Number(item.height) || 25), 1);

  for (const item of ordered) {
    const anchorX = Number(item.anchorX) || 0;
    const anchorY = Number(item.anchorY) || 0;
    const preferred = item.preferredOffset || [0, 0];
    const canUseCard = !item.compactOnly;

    const findBest = (compact) => {
      const labelWidth = Math.min(Math.max(1, width - 16), compact ? 38 : Math.max(1, Number(item.width) || 118));
      const labelHeight = Math.min(Math.max(1, height - 16), compact ? 20 : Math.max(1, Number(item.height) || 25));
      const candidates = [];
      const add = (x, y, ring = 0, step = 0) => {
        if (!Number.isFinite(x) || !Number.isFinite(y)) return;
        if (candidates.some((candidate) => candidate.dx === x && candidate.dy === y)) return;
        candidates.push({ dx: x, dy: y, ring, step });
      };

      add(Number(preferred[0] || 0), Number(preferred[1] || 0));
      add(Number(item.previousOffset?.[0]), Number(item.previousOffset?.[1]));
      add(0, 0);
      const maxRadius = Math.hypot(width, height);
      const ringStep = Math.max(28, Math.min(labelWidth, labelHeight) + 10);
      for (let radius = ringStep; radius <= maxRadius; radius += ringStep) {
        for (let index = 0; index < 16; index += 1) {
          const angle = -Math.PI / 2 + (Math.PI * 2 * index) / 16;
          add(Number(preferred[0] || 0) + Math.cos(angle) * radius,
            Number(preferred[1] || 0) + Math.sin(angle) * radius, radius, index);
        }
      }

      const gridWidth = Math.max(labelWidth, ...placed.map((entry) => entry.width), compact ? 38 : maxFullWidth) + gap;
      const gridHeight = Math.max(labelHeight, ...placed.map((entry) => entry.height), compact ? 20 : maxFullHeight) + gap;
      const startX = gridWidth / 2 + 8;
      const startY = gridHeight / 2 + 8;
      let gridStep = 0;
      for (let y = startY; y <= height - gridHeight / 2 - 8; y += gridHeight) {
        for (let x = startX; x <= width - gridWidth / 2 - 8; x += gridWidth) {
          add(x - anchorX, y - anchorY, maxRadius + 1, gridStep++);
        }
      }

      let best = null;
      let bestScore = Infinity;
      let bestOverlap = Infinity;
      for (const offset of candidates) {
        const x = clamp(anchorX + offset.dx, labelWidth / 2 + 8, width - labelWidth / 2 - 8);
        const y = clamp(anchorY + offset.dy, labelHeight / 2 + 8, height - labelHeight / 2 - 8);
        const candidate = { id: item.id, x, y, width: labelWidth, height: labelHeight, compact };
        const overlap = measureOverlap(candidate, placed, gap);
        const leader = leaderPenalty(candidate, leaders);
        const anchorDistance = Math.hypot(x - anchorX - Number(preferred[0] || 0), y - anchorY - Number(preferred[1] || 0));
        const score = overlap * 1000 + leader + anchorDistance * 0.2 + offset.ring * 0.03 + offset.step * 0.0001;
        if (score < bestScore) {
          best = candidate;
          bestScore = score;
          bestOverlap = overlap;
        }
      }
      return { candidate: best, overlap: bestOverlap };
    };

    let result = findBest(!canUseCard);
    if (result.overlap > 0 && canUseCard) result = findBest(true);
    if (!result.candidate) continue;

    const chosen = { ...result.candidate, visible: result.overlap === 0 };
    if (chosen.visible) {
      placed.push(chosen);
      leaders.push({ id: item.id, x1: anchorX, y1: anchorY, x2: chosen.x, y2: chosen.y });
    }
    positions.set(item.id, {
      x: chosen.x,
      y: chosen.y,
      offsetX: chosen.x - anchorX,
      offsetY: chosen.y - anchorY,
      compact: chosen.compact,
      visible: chosen.visible,
    });
  }

  return positions;
}

export { resolveSceneLabelPositions };
