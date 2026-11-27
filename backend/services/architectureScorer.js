/**
 * Deterministic, rule-based Architecture Scoring Engine.
 * Weights:
 * - Scalability: 20%
 * - Security: 20%
 * - Reliability: 20%
 * - Maintainability: 15%
 * - Performance: 15%
 * - Cost Efficiency: 10%
 * Total = 100
 */

const CATEGORY_WEIGHTS = {
  scalability: 20,
  security: 20,
  reliability: 20,
  maintainability: 15,
  performance: 15,
  costEfficiency: 10,
};

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, Math.round(val)));
}

function scoreArchitecture(architecture, validationResult = null, analyzedRequirements = null) {
  const infra = architecture?.infrastructure || {};
  const hld = architecture?.hld || {};
  const lld = architecture?.lld || {};
  const db = architecture?.dbSchema || {};
  const apis = architecture?.apis || [];
  const securityList = architecture?.security || [];
  const scalabilityList = architecture?.scalability || [];

  const weaknesses = [];
  const recommendations = [];

  // 1. Scalability (max 20)
  let scalRaw = 6; // baseline
  if (infra.horizontalScaling?.needed || scalabilityList.some((s) => /horizontal|auto-scal|stateless/i.test(s))) scalRaw += 4;
  if (infra.loadBalancing?.needed) scalRaw += 3;
  if (infra.caching?.needed || hld.layers?.cacheLayer) scalRaw += 3;
  if (hld.layers?.messageQueue) scalRaw += 2;
  if (scalabilityList.length >= 2) scalRaw += 2;
  const scalabilityScore = clamp(scalRaw, 0, CATEGORY_WEIGHTS.scalability);
  if (scalabilityScore < 14) {
    weaknesses.push('Limited horizontal scaling or caching mechanisms defined.');
    recommendations.push('Introduce stateless service design, load balancing, and a distributed cache layer for read-heavy paths.');
  }

  // 2. Security (max 20)
  let secRaw = 5;
  const hasAuth = Boolean(hld.layers?.authService) || apis.some((a) => a.authRequired);
  if (hasAuth) secRaw += 5;
  if (infra.rateLimiting?.needed) secRaw += 3;
  if (securityList.some((s) => /tls|https|encrypt|jwt|oauth|rbac/i.test(s))) secRaw += 4;
  if (securityList.length >= 2) secRaw += 3;
  if (validationResult?.criticalIssues?.some((i) => /auth|security/i.test(i.title))) secRaw -= 5;
  const securityScore = clamp(secRaw, 0, CATEGORY_WEIGHTS.security);
  if (securityScore < 14) {
    weaknesses.push('Security posture lacks explicit authentication, rate limiting, or encryption details.');
    recommendations.push('Enforce JWT/OAuth2 authentication, API rate limiting, and TLS encryption.');
  }

  // 3. Reliability (max 20)
  let relRaw = 6;
  if ((lld.errorHandlingStrategies || []).length > 0) relRaw += 4;
  if (infra.databaseBackups?.needed) relRaw += 3;
  if (infra.databaseReplication?.needed) relRaw += 3;
  if (infra.monitoring?.needed && infra.logging?.needed) relRaw += 4;
  if (validationResult?.criticalIssues?.length > 0) relRaw -= Math.min(6, validationResult.criticalIssues.length * 3);
  const reliabilityScore = clamp(relRaw, 0, CATEGORY_WEIGHTS.reliability);
  if (reliabilityScore < 14) {
    weaknesses.push('Reliability could be improved with stronger error handling, backups, or observability.');
    recommendations.push('Add automated database backups, centralized logging, health monitoring, and retry/circuit-breaker patterns.');
  }

  // 4. Maintainability (max 15)
  let maintRaw = 5;
  if ((lld.designPatterns || []).length >= 2) maintRaw += 3;
  if ((lld.serviceResponsibilities || []).length >= 2) maintRaw += 3;
  if ((db.tables || []).length > 0 && db.tables.every((t) => t.primaryKey)) maintRaw += 2;
  if (apis.length >= 3) maintRaw += 2;
  const maintainabilityScore = clamp(maintRaw, 0, CATEGORY_WEIGHTS.maintainability);
  if (maintainabilityScore < 11) {
    weaknesses.push('Low-level design patterns or service boundaries are underspecified.');
    recommendations.push('Document clear service boundaries, design patterns, and primary/foreign key constraints.');
  }

  // 5. Performance (max 15)
  let perfRaw = 5;
  if (infra.caching?.needed || hld.layers?.cacheLayer) perfRaw += 4;
  if (infra.cdn?.needed) perfRaw += 2;
  const hasIndexes = (db.tables || []).some((t) => Array.isArray(t.indexes) && t.indexes.length > 0);
  if (hasIndexes) perfRaw += 4;
  const performanceScore = clamp(perfRaw, 0, CATEGORY_WEIGHTS.performance);
  if (performanceScore < 11) {
    weaknesses.push('Database indexing or caching strategy is not fully detailed.');
    recommendations.push('Define database indexes on high-cardinality query columns and cache frequent reads.');
  }

  // 6. Cost Efficiency (max 10)
  let costRaw = 8;
  const compCount = (hld.components || []).length;
  const traffic = (analyzedRequirements?.expectedTraffic || '').toLowerCase();
  const isSmall = /small|mvp|100|500|1,000|initial/i.test(traffic) && !/100,000|million/i.test(traffic);
  if (isSmall && compCount > 9) {
    costRaw -= 3;
    weaknesses.push('Component count may incur unnecessary infrastructure overhead for initial scale.');
    recommendations.push('Consolidate non-critical services until traffic justifies distributed operational cost.');
  } else if (compCount >= 3 && compCount <= 9) {
    costRaw += 2;
  }
  const costEfficiencyScore = clamp(costRaw, 0, CATEGORY_WEIGHTS.costEfficiency);

  const categories = [
    {
      key: 'scalability',
      label: 'Scalability',
      score: scalabilityScore,
      maxScore: CATEGORY_WEIGHTS.scalability,
      weight: '20%',
      explanation: `Evaluates horizontal scaling, load balancing, caching, and async decoupling (${scalabilityList.length} scaling strategies identified).`,
    },
    {
      key: 'security',
      label: 'Security',
      score: securityScore,
      maxScore: CATEGORY_WEIGHTS.security,
      weight: '20%',
      explanation: `Evaluates authentication (${hasAuth ? 'present' : 'missing'}), rate limiting, and encryption/security controls.`,
    },
    {
      key: 'reliability',
      label: 'Reliability',
      score: reliabilityScore,
      maxScore: CATEGORY_WEIGHTS.reliability,
      weight: '20%',
      explanation: `Evaluates error-handling strategies (${(lld.errorHandlingStrategies || []).length}), backups, monitoring, and validation findings.`,
    },
    {
      key: 'maintainability',
      label: 'Maintainability',
      score: maintainabilityScore,
      maxScore: CATEGORY_WEIGHTS.maintainability,
      weight: '15%',
      explanation: `Evaluates modular service responsibilities (${(lld.serviceResponsibilities || []).length}), design patterns, and schema clarity.`,
    },
    {
      key: 'performance',
      label: 'Performance',
      score: performanceScore,
      maxScore: CATEGORY_WEIGHTS.performance,
      weight: '15%',
      explanation: `Evaluates caching (${infra.caching?.needed ? 'enabled' : 'optional'}), CDN usage, and database index definitions.`,
    },
    {
      key: 'costEfficiency',
      label: 'Cost Efficiency',
      score: costEfficiencyScore,
      maxScore: CATEGORY_WEIGHTS.costEfficiency,
      weight: '10%',
      explanation: `Evaluates whether infrastructure complexity (${compCount} HLD components) is right-sized for expected traffic.`,
    },
  ];

  const overallScore = categories.reduce((sum, c) => sum + c.score, 0);

  return {
    overallScore,
    maxScore: 100,
    categories,
    weaknesses: weaknesses.length > 0 ? weaknesses : ['No major architectural weaknesses detected by rule-based checks.'],
    recommendations:
      recommendations.length > 0
        ? recommendations
        : ['Continue monitoring production metrics and iterate on bottleneck-driven optimizations.'],
    scoringMethod: 'Deterministic rule-based evaluation (evidence-backed)',
  };
}

module.exports = {
  scoreArchitecture,
  CATEGORY_WEIGHTS,
};
