const { generateStructuredJSON } = require('./aiProviderManager');

/**
 * Ensures generated architecture has all expected fields and backward-compatible
 * structures for React Flow and legacy Dashboard tabs.
 */
function normalizeArchitecture(raw) {
  const arch = raw && typeof raw === 'object' ? raw : {};

  // HLD normalization
  const hldRaw = arch.hld || {};
  const layers = hldRaw.layers || {};
  const components = Array.isArray(hldRaw.components) ? hldRaw.components : [];
  const relations = Array.isArray(hldRaw.relations) ? hldRaw.relations : [];

  // LLD normalization
  const lldRaw = arch.lld || {};
  const serviceResponsibilities = Array.isArray(lldRaw.serviceResponsibilities)
    ? lldRaw.serviceResponsibilities
    : Array.isArray(lldRaw.services)
    ? lldRaw.services
    : [];

  const designPatterns = Array.isArray(lldRaw.designPatterns)
    ? lldRaw.designPatterns
    : Array.isArray(lldRaw.patterns)
    ? lldRaw.patterns
    : [];

  const technologyRecommendations = Array.isArray(lldRaw.technologyRecommendations)
    ? lldRaw.technologyRecommendations
    : Array.isArray(lldRaw.techStack)
    ? lldRaw.techStack
    : [];

  // DB Schema normalization
  const dbRaw = arch.dbSchema || {};
  const tables = Array.isArray(dbRaw.tables)
    ? dbRaw.tables.map((t) => ({
        name: t.name || 'UnnamedTable',
        primaryKey: t.primaryKey || 'id',
        foreignKeys: Array.isArray(t.foreignKeys) ? t.foreignKeys : [],
        relationships: Array.isArray(t.relationships) ? t.relationships : [],
        indexes: Array.isArray(t.indexes) ? t.indexes : [],
        constraints: Array.isArray(t.constraints) ? t.constraints : [],
        columns: Array.isArray(t.columns) ? t.columns : [],
      }))
    : [];

  // APIs normalization
  const apis = Array.isArray(arch.apis)
    ? arch.apis.map((api) => ({
        method: (api.method || 'GET').toUpperCase(),
        path: api.path || api.url || '/api/resource',
        description: api.description || '',
        requestParams: api.requestParams || null,
        requestBody: api.requestBody || null,
        responseStructure: api.responseStructure || null,
        authRequired: typeof api.authRequired === 'boolean' ? api.authRequired : true,
        statusCodes: Array.isArray(api.statusCodes) ? api.statusCodes : ['200 OK', '400 Bad Request', '500 Internal Server Error'],
      }))
    : [];

  // Diagram Data normalization for @xyflow/react with clean tiered spacing
  const diagramRaw = arch.diagramData || {};
  let nodes = Array.isArray(diagramRaw.nodes) ? diagramRaw.nodes : [];
  let edges = Array.isArray(diagramRaw.edges) ? diagramRaw.edges : [];

  const tierOrder = {
    frontend: 0, client: 0, cdn: 0,
    gateway: 1, ingress: 1, auth: 1,
    backend: 2, service: 2, api: 2,
    database: 3, db: 3, cache: 3, storage: 3,
    queue: 4, messaging: 4, external: 4, infrastructure: 4, monitoring: 4,
  };
  const tierY = { 0: 60, 1: 240, 2: 420, 3: 600, 4: 780 };
  const tierCounts = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };

  // Ensure nodes have valid id, data.label, and generous tier-aligned position
  nodes = nodes.map((n, idx) => {
    const tierKey = (n.data?.tier || n.data?.category || n.tier || 'backend').toLowerCase();
    const rank = tierOrder[tierKey] !== undefined ? tierOrder[tierKey] : 2;
    const col = tierCounts[rank]++;
    const defaultX = 60 + col * 330;
    const defaultY = tierY[rank] || 420;

    return {
      id: String(n.id || `node-${idx + 1}`),
      data: {
        label: n.data?.label || n.label || n.id || `Component ${idx + 1}`,
        type: n.data?.type || n.type || 'service',
        tier: n.data?.tier || n.tier || 'backend',
      },
      position: n.position || { x: defaultX, y: defaultY },
    };
  });

  edges = edges.map((e, idx) => ({
    id: String(e.id || `edge-${idx + 1}`),
    source: String(e.source),
    target: String(e.target),
    label: e.label || undefined,
    animated: e.animated !== undefined ? Boolean(e.animated) : true,
  }));

  // Infrastructure normalization
  const infra = arch.infrastructure || {};

  return {
    hld: {
      components,
      relations,
      layers: {
        frontendLayer: layers.frontendLayer || null,
        apiGateway: layers.apiGateway || null,
        backendServices: Array.isArray(layers.backendServices) ? layers.backendServices : [],
        authService: layers.authService || null,
        databaseLayer: layers.databaseLayer || null,
        cacheLayer: layers.cacheLayer || null,
        messageQueue: layers.messageQueue || null,
        externalIntegrations: Array.isArray(layers.externalIntegrations) ? layers.externalIntegrations : [],
        infrastructureLayer: layers.infrastructureLayer || null,
      },
    },
    lld: {
      patterns: designPatterns,
      techStack: technologyRecommendations,
      services: serviceResponsibilities,
      serviceResponsibilities,
      designPatterns,
      componentInteractions: Array.isArray(lldRaw.componentInteractions) ? lldRaw.componentInteractions : [],
      technologyRecommendations,
      serviceDependencies: Array.isArray(lldRaw.serviceDependencies) ? lldRaw.serviceDependencies : [],
      errorHandlingStrategies: Array.isArray(lldRaw.errorHandlingStrategies) ? lldRaw.errorHandlingStrategies : [],
      communicationProtocols: Array.isArray(lldRaw.communicationProtocols) ? lldRaw.communicationProtocols : [],
    },
    dbSchema: { tables },
    apis,
    infrastructure: {
      loadBalancing: infra.loadBalancing || { needed: false, recommendation: 'Single instance sufficient for initial scale' },
      cdn: infra.cdn || { needed: false, recommendation: 'Optional for static assets' },
      caching: infra.caching || { needed: false, recommendation: 'In-memory or Redis if read-heavy' },
      databaseReplication: infra.databaseReplication || { needed: false, recommendation: 'Single primary DB initially' },
      databaseBackups: infra.databaseBackups || { needed: true, recommendation: 'Automated daily snapshots' },
      horizontalScaling: infra.horizontalScaling || { needed: false, recommendation: 'Scale vertically first, horizontally on demand' },
      rateLimiting: infra.rateLimiting || { needed: true, recommendation: 'API rate limiting per IP/user' },
      monitoring: infra.monitoring || { needed: true, recommendation: 'Health checks and metrics' },
      logging: infra.logging || { needed: true, recommendation: 'Structured centralized logging' },
    },
    diagramData: { nodes, edges },
    scalability: Array.isArray(arch.scalability) ? arch.scalability : [],
    security: Array.isArray(arch.security) ? arch.security : [],
  };
}

/**
 * Generates an advanced, requirements-driven software architecture.
 */
async function generateArchitecture(prompt, analyzedRequirements = null) {
  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    const err = new Error('Prompt is required for architecture generation');
    err.statusCode = 400;
    throw err;
  }

  const systemPrompt = `
You are an elite Principal Cloud Software Architect. Design a realistic, right-sized, production-grade system architecture strictly tailored to the user's requirements.
Do NOT add unnecessary infrastructure (e.g., do not add Kafka or Kubernetes if a simple web app does not need them).
Keep all descriptions crisp and concise (1-2 sentences maximum per field).
Provide 5 to 7 core high-level components, 3 to 4 essential database tables, and 4 to 6 key REST API endpoints.
You MUST return ONLY a valid JSON object matching this EXACT structure:
{
  "hld": {
    "components": [
      { "id": "string", "name": "string", "description": "string", "technology": "string", "tier": "frontend|gateway|backend|auth|database|cache|queue|external|infrastructure" }
    ],
    "relations": [
      { "from": "component_id", "to": "component_id", "label": "string" }
    ],
    "layers": {
      "frontendLayer": { "name": "string", "technology": "string", "description": "string" },
      "apiGateway": { "name": "string", "technology": "string", "description": "string" },
      "backendServices": [{ "name": "string", "technology": "string", "description": "string" }],
      "authService": { "name": "string", "technology": "string", "description": "string" },
      "databaseLayer": { "name": "string", "technology": "string", "description": "string" },
      "cacheLayer": { "name": "string", "technology": "string", "description": "string" },
      "messageQueue": { "name": "string", "technology": "string", "description": "string" },
      "externalIntegrations": [{ "name": "string", "purpose": "string" }],
      "infrastructureLayer": { "name": "string", "technology": "string", "description": "string" }
    }
  },
  "lld": {
    "serviceResponsibilities": [{ "name": "string", "responsibilities": ["string"], "endpoints": ["string"] }],
    "designPatterns": ["string"],
    "componentInteractions": ["string"],
    "technologyRecommendations": ["string"],
    "serviceDependencies": [{ "service": "string", "dependsOn": ["string"] }],
    "errorHandlingStrategies": ["string"],
    "communicationProtocols": ["string"]
  },
  "dbSchema": {
    "tables": [
      {
        "name": "string",
        "primaryKey": "string",
        "foreignKeys": ["string"],
        "relationships": ["string"],
        "indexes": ["string"],
        "constraints": ["string"],
        "columns": [{ "name": "string", "type": "string", "constraints": "string" }]
      }
    ]
  },
  "apis": [
    {
      "method": "GET|POST|PUT|DELETE|PATCH",
      "path": "/api/...",
      "description": "string",
      "requestParams": "string or object",
      "requestBody": "string or object",
      "responseStructure": "string or object",
      "authRequired": true,
      "statusCodes": ["200 OK", "400 Bad Request", "401 Unauthorized"]
    }
  ],
  "infrastructure": {
    "loadBalancing": { "needed": true, "recommendation": "string" },
    "cdn": { "needed": false, "recommendation": "string" },
    "caching": { "needed": true, "recommendation": "string" },
    "databaseReplication": { "needed": false, "recommendation": "string" },
    "databaseBackups": { "needed": true, "recommendation": "string" },
    "horizontalScaling": { "needed": true, "recommendation": "string" },
    "rateLimiting": { "needed": true, "recommendation": "string" },
    "monitoring": { "needed": true, "recommendation": "string" },
    "logging": { "needed": true, "recommendation": "string" }
  },
  "diagramData": {
    "nodes": [{ "id": "string", "data": { "label": "string", "type": "string", "tier": "string" } }],
    "edges": [{ "id": "string", "source": "node_id", "target": "node_id", "label": "string", "animated": true }]
  },
  "scalability": ["string"],
  "security": ["string"]
}
Ensure all diagramData.edges reference valid diagramData.nodes ids, and ensure frontend, backend, and database nodes are connected.
Do not include any text outside the JSON block.
`;

  const userPrompt = analyzedRequirements
    ? `Original Prompt:\n${prompt.trim()}\n\nAnalyzed & Confirmed Requirements:\n${JSON.stringify(analyzedRequirements, null, 2)}`
    : `Product Requirements:\n${prompt.trim()}`;

  const { data, providerMetadata } = await generateStructuredJSON({
    systemPrompt,
    userPrompt,
    temperature: 0.35,
    taskName: 'architecture-generation',
  });

  return {
    architecture: normalizeArchitecture(data),
    aiMetadata: providerMetadata,
  };
}

module.exports = {
  generateArchitecture,
  normalizeArchitecture,
};
