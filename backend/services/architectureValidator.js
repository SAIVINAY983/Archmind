/**
 * Deterministic, rule-based Architecture Validation Engine.
 * Performs structural, security, reliability, and complexity heuristic checks.
 * NOTE: These are heuristic engineering checks and NOT formal security audits or mathematical proofs.
 */

function makeIssue({ title, description, severity, affectedComponent, recommendedSolution }) {
  return {
    title,
    description,
    severity, // 'critical' | 'warning' | 'suggestion'
    affectedComponent,
    recommendedSolution,
  };
}

function validateArchitecture(architecture, analyzedRequirements = null) {
  const criticalIssues = [];
  const warnings = [];
  const suggestions = [];
  const passedChecks = [];

  if (!architecture || typeof architecture !== 'object') {
    criticalIssues.push(
      makeIssue({
        title: 'Missing Architecture Payload',
        description: 'No architecture object was provided for validation.',
        severity: 'critical',
        affectedComponent: 'Root Architecture',
        recommendedSolution: 'Generate a valid architecture before running validation.',
      })
    );
    return {
      criticalIssues,
      warnings,
      suggestions,
      passedChecks,
      summary: { totalChecks: 1, criticalCount: 1, warningCount: 0, suggestionCount: 0, passedCount: 0 },
      disclaimer:
        'Heuristic validation only: checks structural patterns and common best practices. Not a formal security audit or mathematical proof.',
    };
  }

  const components = architecture.hld?.components || [];
  const nodes = architecture.diagramData?.nodes || [];
  const edges = architecture.diagramData?.edges || [];
  const tables = architecture.dbSchema?.tables || [];
  const apis = architecture.apis || [];
  const errorStrategies = architecture.lld?.errorHandlingStrategies || [];
  const securityList = architecture.security || [];
  const infra = architecture.infrastructure || {};

  // 1. Check Frontend / Backend connections
  const nodeIds = new Set(nodes.map((n) => String(n.id)));
  const frontendNodes = nodes.filter(
    (n) =>
      n.data?.tier === 'frontend' ||
      /frontend|client|web|mobile|ui|react|next/i.test(n.data?.label || '')
  );
  const backendNodes = nodes.filter(
    (n) =>
      ['backend', 'gateway', 'auth'].includes(n.data?.tier) ||
      /api|gateway|backend|server|service/i.test(n.data?.label || '')
  );

  const hasFrontendToBackendEdge = edges.some((e) => {
    const srcIsFe = frontendNodes.some((f) => f.id === String(e.source));
    const tgtIsBe = backendNodes.some((b) => b.id === String(e.target));
    return srcIsFe && tgtIsBe;
  });

  if (frontendNodes.length > 0 && backendNodes.length > 0 && !hasFrontendToBackendEdge) {
    criticalIssues.push(
      makeIssue({
        title: 'Missing Frontend-to-Backend Connection',
        description: 'Diagram contains frontend and backend nodes, but no edge connects the frontend to an API/backend node.',
        severity: 'critical',
        affectedComponent: 'Diagram / HLD Communication',
        recommendedSolution: 'Connect the frontend client node to the API Gateway or backend service node.',
      })
    );
  } else if (nodes.length > 0 && (frontendNodes.length === 0 || backendNodes.length === 0)) {
    warnings.push(
      makeIssue({
        title: 'Incomplete Tier Representation',
        description: 'Architecture diagram is missing an explicit frontend or backend tier node.',
        severity: 'warning',
        affectedComponent: 'HLD / Diagram Nodes',
        recommendedSolution: 'Ensure both client-facing and backend processing tiers are explicitly represented.',
      })
    );
  } else if (nodes.length > 0) {
    passedChecks.push('Frontend-to-backend connectivity verified in architecture diagram.');
  }

  // 2. Check Database Dependencies
  const dbNodes = nodes.filter(
    (n) =>
      n.data?.tier === 'database' ||
      /database|db|postgres|mysql|mongo|dynamo|sql/i.test(n.data?.label || '')
  );
  const hasDbEdge = edges.some((e) =>
    dbNodes.some((d) => d.id === String(e.target) || d.id === String(e.source))
  );

  if (tables.length > 0 && dbNodes.length === 0) {
    warnings.push(
      makeIssue({
        title: 'Database Schema Without Diagram Node',
        description: 'Database tables are defined in dbSchema, but no database node appears in the architecture diagram.',
        severity: 'warning',
        affectedComponent: 'Database Layer',
        recommendedSolution: 'Add a dedicated database node to diagramData and link backend services to it.',
      })
    );
  } else if (dbNodes.length > 0 && !hasDbEdge) {
    criticalIssues.push(
      makeIssue({
        title: 'Disconnected Database Node',
        description: 'A database node exists in the diagram but has no incoming or outgoing edges from backend services.',
        severity: 'critical',
        affectedComponent: 'Database Layer',
        recommendedSolution: 'Add edges from backend services to the database node.',
      })
    );
  } else if (tables.length === 0 && dbNodes.length === 0) {
    warnings.push(
      makeIssue({
        title: 'No Persistent Database Defined',
        description: 'No database schema tables or database nodes were detected.',
        severity: 'warning',
        affectedComponent: 'Database Design',
        recommendedSolution: 'Define persistent storage entities if the system retains state.',
      })
    );
  } else {
    passedChecks.push('Database layer and service dependencies are properly connected.');
  }

  // 3. Invalid Node Relationships (dangling edges or isolated nodes)
  const invalidEdges = edges.filter(
    (e) => !nodeIds.has(String(e.source)) || !nodeIds.has(String(e.target))
  );
  if (invalidEdges.length > 0) {
    criticalIssues.push(
      makeIssue({
        title: 'Invalid Diagram Edge References',
        description: `${invalidEdges.length} edge(s) reference non-existent source or target node IDs.`,
        severity: 'critical',
        affectedComponent: 'Diagram Edges',
        recommendedSolution: 'Remove or fix edges whose source/target IDs do not match existing diagram nodes.',
      })
    );
  } else if (edges.length > 0) {
    passedChecks.push('All diagram edges reference valid source and target nodes.');
  }

  const connectedNodeIds = new Set();
  edges.forEach((e) => {
    connectedNodeIds.add(String(e.source));
    connectedNodeIds.add(String(e.target));
  });
  const isolatedNodes = nodes.filter((n) => !connectedNodeIds.has(String(n.id)));
  if (nodes.length > 1 && isolatedNodes.length > 0) {
    warnings.push(
      makeIssue({
        title: 'Isolated Architecture Nodes',
        description: `${isolatedNodes.length} node(s) (${isolatedNodes.map((n) => n.data?.label).join(', ')}) have no connections.`,
        severity: 'warning',
        affectedComponent: 'Diagram Topology',
        recommendedSolution: 'Connect isolated components to their upstream or downstream dependencies.',
      })
    );
  }

  // 4. Duplicate Architecture Components
  const compNames = components.map((c) => (c.name || '').trim().toLowerCase()).filter(Boolean);
  const duplicates = compNames.filter((name, idx) => compNames.indexOf(name) !== idx);
  if (duplicates.length > 0) {
    warnings.push(
      makeIssue({
        title: 'Duplicate HLD Components Detected',
        description: `Duplicate component names found: ${[...new Set(duplicates)].join(', ')}.`,
        severity: 'warning',
        affectedComponent: 'HLD Components',
        recommendedSolution: 'Consolidate duplicate components or clarify distinct responsibilities.',
      })
    );
  } else if (components.length > 0) {
    passedChecks.push('No duplicate HLD components detected.');
  }

  // 5. Missing Authentication Mechanisms
  const reqSecurityText = JSON.stringify(analyzedRequirements?.securityRequirements || []).toLowerCase();
  const hasAuthInHld =
    Boolean(architecture.hld?.layers?.authService) ||
    components.some((c) => /auth|identity|oauth|jwt|cognito|keycloak/i.test(`${c.name} ${c.description}`));
  const hasAuthApis = apis.some((a) => a.authRequired === true || /auth|login|token|signup/i.test(a.path || ''));

  if (!hasAuthInHld && !hasAuthApis && !/public only|no auth/i.test(reqSecurityText)) {
    criticalIssues.push(
      makeIssue({
        title: 'Missing Authentication Mechanism',
        description: 'No dedicated authentication service, auth middleware, or authenticated API endpoints were detected.',
        severity: 'critical',
        affectedComponent: 'Authentication & Access Control',
        recommendedSolution: 'Add JWT, OAuth 2.0, or managed identity authentication to protect sensitive routes.',
      })
    );
  } else {
    passedChecks.push('Authentication mechanism is represented in the architecture.');
  }

  // 6. Missing Error-Handling Strategies
  if (errorStrategies.length === 0) {
    warnings.push(
      makeIssue({
        title: 'Missing Error-Handling Strategies',
        description: 'LLD does not specify error-handling, retry, or circuit-breaker strategies.',
        severity: 'warning',
        affectedComponent: 'LLD / Reliability',
        recommendedSolution: 'Define centralized error middleware, structured error responses, and retry/circuit-breaker policies.',
      })
    );
  } else {
    passedChecks.push('LLD includes explicit error-handling strategies.');
  }

  // 7. Potential Single Points of Failure (SPOF)
  const spofIndicators = [];
  if (infra.loadBalancing && !infra.loadBalancing.needed && /high|100,000|million|scale/i.test(analyzedRequirements?.expectedTraffic || '')) {
    spofIndicators.push('Load balancing is disabled despite high expected traffic');
  }
  if (infra.databaseReplication && !infra.databaseReplication.needed && /high|100,000|million|scale/i.test(analyzedRequirements?.expectedTraffic || '')) {
    spofIndicators.push('Database replication is not enabled for high-traffic workload');
  }
  if (spofIndicators.length > 0) {
    warnings.push(
      makeIssue({
        title: 'Potential Single Point of Failure',
        description: spofIndicators.join('; ') + '.',
        severity: 'warning',
        affectedComponent: 'Infrastructure / High Availability',
        recommendedSolution: 'Enable multi-instance load balancing and primary-replica database failover.',
      })
    );
  } else {
    passedChecks.push('No obvious single-point-of-failure mismatches against stated traffic expectations.');
  }

  // 8. Inconsistent API Definitions
  const validMethods = new Set(['GET', 'POST', 'PUT', 'DELETE', 'PATCH']);
  const badApis = apis.filter(
    (a) => !validMethods.has((a.method || '').toUpperCase()) || !(a.path || '').startsWith('/')
  );
  if (apis.length === 0) {
    warnings.push(
      makeIssue({
        title: 'No API Endpoints Defined',
        description: 'The architecture does not include any API endpoint specifications.',
        severity: 'warning',
        affectedComponent: 'API Specifications',
        recommendedSolution: 'Define REST or RPC endpoints for core functional workflows.',
      })
    );
  } else if (badApis.length > 0) {
    warnings.push(
      makeIssue({
        title: 'Inconsistent API Definitions',
        description: `${badApis.length} API endpoint(s) have invalid HTTP methods or malformed paths not starting with '/'.`,
        severity: 'warning',
        affectedComponent: 'API Specifications',
        recommendedSolution: 'Ensure every endpoint specifies a standard HTTP method and a path starting with "/".',
      })
    );
  } else {
    passedChecks.push('All API endpoint definitions follow consistent method and path conventions.');
  }

  // 9. Missing Security Controls
  const hasRateLimiting = Boolean(infra.rateLimiting?.needed) || securityList.some((s) => /rate|limit|throttle|waf/i.test(s));
  const hasEncryption = securityList.some((s) => /tls|https|ssl|encrypt|hash|bcrypt/i.test(s));
  if (!hasRateLimiting || !hasEncryption) {
    suggestions.push(
      makeIssue({
        title: 'Strengthen Baseline Security Controls',
        description: 'Explicit mention of rate limiting or transport/storage encryption is limited in security recommendations.',
        severity: 'suggestion',
        affectedComponent: 'Security Controls',
        recommendedSolution: 'Include TLS/HTTPS, password hashing, input sanitization, and API rate limiting.',
      })
    );
  } else {
    passedChecks.push('Baseline security controls (encryption and rate limiting) are present.');
  }

  // 10. Unnecessary Architectural Complexity
  const trafficText = (analyzedRequirements?.expectedTraffic || '').toLowerCase();
  const isSmallScale = /small|mvp|100|500|1,000|initial|prototype|internal/i.test(trafficText) && !/100,000|million/i.test(trafficText);
  const hasHeavyInfra =
    components.length > 10 ||
    (Boolean(architecture.hld?.layers?.messageQueue) && Boolean(architecture.hld?.layers?.cacheLayer) && isSmallScale);

  if (isSmallScale && hasHeavyInfra) {
    suggestions.push(
      makeIssue({
        title: 'Potential Over-Engineering for Initial Scale',
        description: `Architecture includes ${components.length} components and heavy distributed layers for a relatively small/MVP traffic profile.`,
        severity: 'suggestion',
        affectedComponent: 'Architectural Complexity',
        recommendedSolution: 'Consider starting with a modular monolith and managed database before introducing message brokers or many microservices.',
      })
    );
  } else {
    passedChecks.push('Architectural complexity is proportionate to stated requirements.');
  }

  return {
    criticalIssues,
    warnings,
    suggestions,
    passedChecks,
    summary: {
      totalChecks: criticalIssues.length + warnings.length + suggestions.length + passedChecks.length,
      criticalCount: criticalIssues.length,
      warningCount: warnings.length,
      suggestionCount: suggestions.length,
      passedCount: passedChecks.length,
    },
    disclaimer:
      'Heuristic validation only: these checks evaluate structural completeness and common architectural patterns. They do not constitute a formal security audit or mathematical proof.',
  };
}

module.exports = {
  validateArchitecture,
};
