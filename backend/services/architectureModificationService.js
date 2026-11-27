const { generateStructuredJSON } = require('./aiProviderManager');
const { buildArchitectureContext } = require('./architectureContextBuilder');
const ArchitectureVersionService = require('./architectureVersionService');

/**
 * Validates the structure of a proposed architecture modification.
 */
function validateProposalStructure(proposal) {
  if (!proposal || typeof proposal !== 'object') {
    throw new Error('Invalid modification proposal: object expected');
  }
  const changes = proposal.changes || {};
  return {
    responseType: 'modification_proposal',
    summary: proposal.summary || 'Proposed Architecture Modification',
    rationale: proposal.rationale || '',
    affectedComponents: Array.isArray(proposal.affectedComponents) ? proposal.affectedComponents : [],
    changes: {
      nodesToAdd: Array.isArray(changes.nodesToAdd) ? changes.nodesToAdd : [],
      nodesToUpdate: Array.isArray(changes.nodesToUpdate) ? changes.nodesToUpdate : [],
      nodesToRemove: Array.isArray(changes.nodesToRemove) ? changes.nodesToRemove : [],
      edgesToAdd: Array.isArray(changes.edgesToAdd) ? changes.edgesToAdd : [],
      edgesToUpdate: Array.isArray(changes.edgesToUpdate) ? changes.edgesToUpdate : [],
      edgesToRemove: Array.isArray(changes.edgesToRemove) ? changes.edgesToRemove : [],
    },
    risks: Array.isArray(proposal.risks) ? proposal.risks : [],
    recommendations: Array.isArray(proposal.recommendations) ? proposal.recommendations : [],
    requiresApproval: true,
  };
}

/**
 * Generates a structured proposal for requested architectural modifications.
 * Never modifies the architecture directly.
 */
async function proposeModification({
  generation,
  architectureOverride = null,
  modificationRequest,
  selectedComponentId = null,
}) {
  const context = buildArchitectureContext({
    generation,
    architectureOverride,
    selectedComponentId,
    includeDeepSchema: true,
  });

  const systemPrompt = `
You are a Principal Cloud Architecture Transformation Specialist.
The user wants to modify their existing architecture with a natural-language request (e.g. "Add Redis caching", "Replace MongoDB with PostgreSQL", "Add an API Gateway", "Separate Payment service").

You MUST generate a structured modification proposal without executing it.
Follow these rules strictly:
1. Preserve all unrelated nodes and edges.
2. For added nodes, provide unique IDs (e.g., "node-cache-redis"), descriptive label, tier, and technology.
3. For modified nodes, specify what changes (e.g. technology, description, label).
4. For removed nodes, specify the exact node ID to remove.
5. For added edges, specify source, target, label, animated, and relationshipType.
6. Clearly describe any risks or migration considerations.

Return ONLY a valid JSON object matching this exact schema:
{
  "summary": "string (concise summary of changes, e.g. 'Replace MongoDB with PostgreSQL and add connection pool')",
  "rationale": "string (why this change fulfills the user request)",
  "affectedComponents": ["string"],
  "changes": {
    "nodesToAdd": [
      {
        "id": "string",
        "name": "string",
        "label": "string",
        "tier": "frontend | backend | gateway | auth | database | cache | queue | infrastructure | monitoring",
        "technology": "string",
        "description": "string",
        "position": { "x": 0, "y": 0 }
      }
    ],
    "nodesToUpdate": [
      {
        "id": "string",
        "name": "string",
        "label": "string",
        "tier": "string",
        "technology": "string",
        "description": "string"
      }
    ],
    "nodesToRemove": ["string (node IDs to delete)"],
    "edgesToAdd": [
      {
        "id": "string",
        "source": "string",
        "target": "string",
        "label": "string",
        "relationshipType": "REST API | Database Connection | Event Communication | Message Queue | HTTP Request",
        "animated": true
      }
    ],
    "edgesToUpdate": [
      {
        "id": "string",
        "label": "string",
        "relationshipType": "string",
        "animated": true
      }
    ],
    "edgesToRemove": ["string (edge IDs to delete)"]
  },
  "risks": ["string"],
  "recommendations": ["string"]
}
`;

  const userPrompt = `
User Modification Request:
"${modificationRequest}"

Selected Component (if any):
${JSON.stringify(context.selectedNode)}

Current Architecture Components:
${JSON.stringify(context.components, null, 2)}

Current Architecture Connections:
${JSON.stringify(context.connections, null, 2)}

System Requirements:
Prompt: ${context.prompt}
Traffic: ${context.expectedTraffic}
`;

  const { data, providerMetadata } = await generateStructuredJSON({
    systemPrompt,
    userPrompt,
    temperature: 0.3,
    taskName: 'propose-modification',
  });

  const validatedProposal = validateProposalStructure(data);

  return {
    proposal: validatedProposal,
    aiMetadata: providerMetadata,
  };
}

/**
 * Applies an approved modification proposal to the architecture.
 * Automatically saves a named version checkpoint before applying.
 */
async function applyApprovedModification({
  generationId,
  userId,
  proposal,
  currentArchitecture,
}) {
  const validated = validateProposalStructure(proposal);
  const changes = validated.changes;

  // 1. Create a version checkpoint BEFORE applying modifications
  await ArchitectureVersionService.createVersion({
    generationId,
    userId,
    name: `Pre-Modification: ${validated.summary.slice(0, 40)}`,
    architecture: currentArchitecture,
    notes: `Automatic safety checkpoint before applying: ${validated.summary}`,
  });

  let currentNodes = [...(currentArchitecture?.diagramData?.nodes || [])];
  let currentEdges = [...(currentArchitecture?.diagramData?.edges || [])];

  // Apply node removals
  const removeNodeIds = new Set(changes.nodesToRemove.map(String));
  currentNodes = currentNodes.filter((n) => !removeNodeIds.has(String(n.id)));
  currentEdges = currentEdges.filter(
    (e) => !removeNodeIds.has(String(e.source)) && !removeNodeIds.has(String(e.target))
  );

  // Apply edge removals
  const removeEdgeIds = new Set(changes.edgesToRemove.map(String));
  currentEdges = currentEdges.filter((e) => !removeEdgeIds.has(String(e.id)));

  // Apply node updates
  const updateNodeMap = new Map();
  changes.nodesToUpdate.forEach((u) => updateNodeMap.set(String(u.id), u));
  currentNodes = currentNodes.map((node) => {
    if (updateNodeMap.has(String(node.id))) {
      const u = updateNodeMap.get(String(node.id));
      return {
        ...node,
        data: {
          ...node.data,
          label: u.label || u.name || node.data?.label,
          name: u.name || u.label || node.data?.name,
          technology: u.technology || node.data?.technology,
          description: u.description || node.data?.description,
          tier: u.tier || node.data?.tier,
        },
      };
    }
    return node;
  });

  // Apply node additions (compute decent layout position if unspecified)
  changes.nodesToAdd.forEach((add, idx) => {
    const defaultX = 250 + (idx % 3) * 260;
    const defaultY = 200 + Math.floor(idx / 3) * 160;
    currentNodes.push({
      id: String(add.id || `node-added-${Date.now()}-${idx}`),
      type: 'customArchitecture',
      position: add.position?.x !== undefined ? add.position : { x: defaultX, y: defaultY },
      data: {
        label: add.label || add.name || 'Component',
        name: add.name || add.label || 'Component',
        technology: add.technology || '',
        description: add.description || '',
        tier: add.tier || 'backend',
        responsibilities: [add.description || 'Service component'],
      },
    });
  });

  // Apply edge updates
  const updateEdgeMap = new Map();
  changes.edgesToUpdate.forEach((u) => updateEdgeMap.set(String(u.id), u));
  currentEdges = currentEdges.map((edge) => {
    if (updateEdgeMap.has(String(edge.id))) {
      const u = updateEdgeMap.get(String(edge.id));
      return {
        ...edge,
        label: u.label || edge.label,
        data: {
          ...(edge.data || {}),
          relationshipType: u.relationshipType || edge.data?.relationshipType || u.label,
          label: u.label || edge.label,
        },
      };
    }
    return edge;
  });

  // Apply edge additions
  changes.edgesToAdd.forEach((add, idx) => {
    currentEdges.push({
      id: String(add.id || `edge-added-${Date.now()}-${idx}`),
      source: String(add.source),
      target: String(add.target),
      label: add.label || add.relationshipType || 'Connected',
      animated: add.animated !== undefined ? Boolean(add.animated) : true,
      data: {
        relationshipType: add.relationshipType || add.label || 'Connected',
        label: add.label || add.relationshipType || 'Connected',
      },
    });
  });

  // Update HLD components to reflect added/updated/removed nodes
  const updatedHldComponents = currentNodes.map((n) => ({
    id: n.id,
    name: n.data?.label || n.data?.name || n.id,
    description: n.data?.description || '',
    technology: n.data?.technology || '',
    tier: n.data?.tier || 'backend',
  }));

  // Persist updated canvas in DB
  const updateResult = await ArchitectureVersionService.updateCanvas(generationId, userId, {
    nodes: currentNodes,
    edges: currentEdges,
    hldComponents: updatedHldComponents,
  });

  // Create post-modification version checkpoint
  const postVersion = await ArchitectureVersionService.createVersion({
    generationId,
    userId,
    name: `Applied: ${validated.summary.slice(0, 40)}`,
    architecture: updateResult.architecture,
    notes: `Result of applied modification: ${validated.summary}`,
  });

  return {
    success: true,
    summary: validated.summary,
    architecture: updateResult.architecture,
    validation: updateResult.validation,
    scores: updateResult.scores,
    versionDoc: postVersion,
  };
}

module.exports = {
  proposeModification,
  applyApprovedModification,
  validateProposalStructure,
};
