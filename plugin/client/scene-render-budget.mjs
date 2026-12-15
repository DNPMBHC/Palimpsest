const DEFAULT_SCENE_EDGE_BUDGET = 160;

function selectSceneEdges(nodes = [], edges = [], limit = DEFAULT_SCENE_EDGE_BUDGET, priorityNodeId = '') {
  const nodeIds = new Set(nodes.map((node) => node.id));
  const valid = edges.filter((edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target));
  const budget = Math.max(0, Math.floor(Number(limit) || 0));
  if (valid.length <= budget) return valid;
  return [...valid].sort((a, b) => {
    const pinned = Number(Boolean(priorityNodeId && (b.source === priorityNodeId || b.target === priorityNodeId)))
      - Number(Boolean(priorityNodeId && (a.source === priorityNodeId || a.target === priorityNodeId)));
    const semantic = Number(a.kind === 'index') - Number(b.kind === 'index');
    const weight = (Number(b.count || b.weight) || 1) - (Number(a.count || a.weight) || 1);
    return pinned || semantic || weight || String(a.source).localeCompare(String(b.source)) || String(a.target).localeCompare(String(b.target));
  }).slice(0, budget);
}

export { DEFAULT_SCENE_EDGE_BUDGET, selectSceneEdges };
