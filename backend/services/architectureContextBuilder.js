/**
 * Builds a compact, relevant context window from the current architecture,
 * requirements, validation, and scores without sending bloated payloads.
 */
function buildArchitectureContext({
  generation,
  architectureOverride = null,
  selectedComponentId = null,
  includeDeepSchema = false,
}) {
  const arch = architectureOverride || generation?.architecture || {};
  const prompt = generation?.prompt || '';
  const requirements = generation?.analyzedRequirements || {};
  const validation = generation?.validation || {};
  const scores = generation?.scores || {};

  const nodes = arch.diagramData?.nodes || [];
  const edges = arch.diagramData?.edges || [];
  const components = arch.hld?.components || [];
  const tables = arch.dbSchema?.tables || [];
  const apis = arch.apis || [];

  // Compact node summaries
  const compactNodes = nodes.map((n) => ({
    id: String(n.id),
    name: n.data?.label || n.data?.name || n.id,
    tier: n.data?.tier || 'backend',
    technology: n.data?.technology || '',
    description: n.data?.description || '',
  }));

  // Compact edge graph
  const compactEdges = edges.map((e) => ({
    from: String(e.source),
    to: String(e.target),
    type: e.data?.relationshipType || e.label || 'Connection',
  }));

  // Map dependencies for failure impact and traversal
  const outgoingMap = {};
  const incomingMap = {};
  compactNodes.forEach((n) => {
    outgoingMap[n.id] = [];
    incomingMap[n.id] = [];
  });
  compactEdges.forEach((e) => {
    if (outgoingMap[e.from]) outgoingMap[e.from].push({ targetId: e.to, type: e.type });
    if (incomingMap[e.to]) incomingMap[e.to].push({ sourceId: e.from, type: e.type });
  });

  // Selected node context
  let selectedNodeContext = null;
  if (selectedComponentId) {
    const found = compactNodes.find((n) => n.id === String(selectedComponentId));
    if (found) {
      selectedNodeContext = {
        ...found,
        dependents: (incomingMap[found.id] || []).map((i) => i.sourceId),
        dependencies: (outgoingMap[found.id] || []).map((o) => o.targetId),
      };
    }
  }

  // Compact API specs (top 8 to avoid context overflow)
  const compactApis = apis.slice(0, 8).map((a) => `${a.method} ${a.path} - ${a.description}`);

  // Compact Table schemas
  const compactTables = tables.map((t) => ({
    name: t.name,
    primaryKey: t.primaryKey,
    columns: (t.columns || []).map((c) => `${c.name} (${c.type})`),
  }));

  // Critical issues & warnings from validation
  const validationIssues = [
    ...(validation.criticalIssues || []).map((i) => `CRITICAL: ${i.title} (${i.affectedComponent})`),
    ...(validation.warnings || []).map((i) => `WARNING: ${i.title} (${i.affectedComponent})`),
  ];

  return {
    prompt,
    projectType: requirements.projectType || 'Cloud System',
    expectedTraffic: requirements.expectedTraffic || 'Not specified',
    components: compactNodes,
    connections: compactEdges,
    graph: { outgoingMap, incomingMap },
    selectedNode: selectedNodeContext,
    apis: compactApis,
    databaseTables: includeDeepSchema ? compactTables : tables.map((t) => t.name),
    validationIssues: validationIssues.slice(0, 6),
    architectureScore: scores.overallScore || 'Not scored',
    infrastructure: arch.infrastructure || {},
  };
}

module.exports = {
  buildArchitectureContext,
};
