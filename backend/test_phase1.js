const assert = require('assert');
const {
  parseJsonResponse,
  classifyError,
  getProvidersStatus,
} = require('./services/aiProviderManager');
const {
  normalizeAnalysis,
  extractHeuristicBaseline,
} = require('./services/requirementAnalyzer');
const { normalizeArchitecture } = require('./services/architectureGenerator');
const { validateArchitecture } = require('./services/architectureValidator');
const { scoreArchitecture, CATEGORY_WEIGHTS } = require('./services/architectureScorer');
const { inferRecommendedStyle } = require('./services/architectureAlternatives');

console.log('--- Running ArchMind 2.0 Phase 1 Unit Tests ---');

// 1. AI Provider Manager: JSON parsing & malformed response handling
const validJson = parseJsonResponse('{"hello": "world"}');
assert.strictEqual(validJson.hello, 'world');

const fencedJson = parseJsonResponse('```json\n{"nested": {"a": 1}}\n```');
assert.strictEqual(fencedJson.nested.a, 1);

assert.throws(() => parseJsonResponse('not json at all'), /Malformed JSON/);
console.log('[PASS] 1. parseJsonResponse & malformed AI response handling');

// 2. AI Provider Manager: Error classification
assert.deepStrictEqual(classifyError({ status: 401, message: 'Invalid API key' }), {
  type: 'AUTH_ERROR',
  retryable: false,
  switchProvider: true,
});
assert.deepStrictEqual(classifyError({ status: 400, message: 'Invalid argument' }), {
  type: 'INVALID_REQUEST',
  retryable: false,
  switchProvider: false,
});
assert.deepStrictEqual(classifyError({ status: 429, message: 'Quota exceeded' }), {
  type: 'RATE_LIMIT_OR_QUOTA',
  retryable: true,
  switchProvider: true,
});
assert.deepStrictEqual(classifyError({ name: 'AbortError', message: 'timed out' }), {
  type: 'TIMEOUT',
  retryable: true,
  switchProvider: true,
});
console.log('[PASS] 2. classifyError retry & fallback rules');

// 3. Provider status never exposes API keys
const statusList = getProvidersStatus();
assert.strictEqual(statusList.length, 3);
assert.strictEqual(statusList[0].id, 'gemini-2.5-flash');
assert.strictEqual(statusList[1].id, 'gemini-2.5-pro');
assert.strictEqual(statusList[2].id, 'gpt-4o-mini');
const serializedStatus = JSON.stringify(statusList);
assert(!serializedStatus.includes('AIza') && !serializedStatus.includes('sk-'), 'API keys must never be exposed');
console.log('[PASS] 3. getProvidersStatus sanitized');

// 4. Requirement Analyzer: Simple vs Complex prompts
const simpleBaseline = extractHeuristicBaseline('Build a simple personal blog');
assert.strictEqual(simpleBaseline.requiresPayment, false);
const simpleNorm = normalizeAnalysis({}, 'Build a simple personal blog');
assert(Array.isArray(simpleNorm.functionalRequirements) && simpleNorm.functionalRequirements.length > 0);
assert(Array.isArray(simpleNorm.missingOrAmbiguousRequirements));

const complexPrompt =
  'Build an e-commerce application supporting 100,000 users with online payments, authentication, product management and order tracking.';
const complexBaseline = extractHeuristicBaseline(complexPrompt);
assert.strictEqual(complexBaseline.requiresAuth, true);
assert.strictEqual(complexBaseline.requiresPayment, true);
assert(complexBaseline.estimatedUsers.includes('100,000'));
console.log('[PASS] 4. Requirement analyzer simple & complex prompt baselines');

// 5. Architecture Normalization
const sampleArch = normalizeArchitecture({
  hld: {
    components: [
      { id: 'fe', name: 'React Web App', description: 'SPA frontend', technology: 'React', tier: 'frontend' },
      { id: 'api', name: 'API Gateway & Core Service', description: 'REST API', technology: 'Node.js', tier: 'backend' },
      { id: 'auth', name: 'Auth Service', description: 'JWT Auth', technology: 'JWT', tier: 'auth' },
      { id: 'db', name: 'PostgreSQL DB', description: 'Primary store', technology: 'PostgreSQL', tier: 'database' },
    ],
    layers: {
      authService: { name: 'JWT Auth', technology: 'JWT', description: 'Token auth' },
      cacheLayer: { name: 'Redis', technology: 'Redis', description: 'Read cache' },
    },
  },
  lld: {
    designPatterns: ['Repository Pattern', 'Middleware Chain'],
    serviceResponsibilities: [
      { name: 'OrderService', responsibilities: ['Create orders'] },
      { name: 'ProductService', responsibilities: ['Manage catalog'] },
    ],
    errorHandlingStrategies: ['Centralized Express error middleware', 'Exponential retry on payment gateway'],
  },
  dbSchema: {
    tables: [
      {
        name: 'users',
        primaryKey: 'id',
        indexes: ['email'],
        columns: [{ name: 'id', type: 'UUID' }, { name: 'email', type: 'VARCHAR' }],
      },
    ],
  },
  apis: [
    { method: 'POST', path: '/api/auth/login', description: 'Login', authRequired: false },
    { method: 'GET', path: '/api/products', description: 'List products', authRequired: false },
    { method: 'POST', path: '/api/orders', description: 'Create order', authRequired: true },
  ],
  infrastructure: {
    loadBalancing: { needed: true, recommendation: 'ALB' },
    caching: { needed: true, recommendation: 'Redis' },
    databaseBackups: { needed: true, recommendation: 'Daily snapshots' },
    databaseReplication: { needed: true, recommendation: 'Read replica' },
    horizontalScaling: { needed: true, recommendation: 'Auto-scaling group' },
    rateLimiting: { needed: true, recommendation: '100 req/min' },
    monitoring: { needed: true, recommendation: 'Prometheus' },
    logging: { needed: true, recommendation: 'Structured JSON logs' },
  },
  diagramData: {
    nodes: [
      { id: 'fe', data: { label: 'React Frontend', tier: 'frontend' } },
      { id: 'api', data: { label: 'Backend API', tier: 'backend' } },
      { id: 'db', data: { label: 'PostgreSQL Database', tier: 'database' } },
    ],
    edges: [
      { id: 'e1', source: 'fe', target: 'api' },
      { id: 'e2', source: 'api', target: 'db' },
    ],
  },
  scalability: ['Horizontal pod autoscaling', 'Redis caching'],
  security: ['TLS 1.3 encryption', 'Rate limiting on API gateway'],
});

assert.strictEqual(sampleArch.diagramData.nodes.length, 3);
assert.strictEqual(sampleArch.diagramData.edges.length, 2);
console.log('[PASS] 5. Architecture normalization');

// 6. Architecture Validation (valid vs flawed)
const validReport = validateArchitecture(sampleArch, { expectedTraffic: '100,000 users' });
assert.strictEqual(validReport.criticalIssues.length, 0, 'Valid sample architecture should have 0 critical issues');
assert(validReport.passedChecks.length >= 5);
assert(validReport.disclaimer.toLowerCase().includes('heuristic'));

const flawedArch = normalizeArchitecture({
  hld: {
    components: [
      { id: '1', name: 'DuplicateSvc', description: 'A' },
      { id: '2', name: 'DuplicateSvc', description: 'B' },
    ],
  },
  apis: [{ method: 'INVALID', path: 'no-leading-slash', description: 'Bad' }],
  diagramData: {
    nodes: [
      { id: 'fe', data: { label: 'Frontend', tier: 'frontend' } },
      { id: 'be', data: { label: 'Backend', tier: 'backend' } },
      { id: 'db', data: { label: 'Postgres', tier: 'database' } },
    ],
    edges: [{ id: 'bad', source: 'fe', target: 'non-existent' }],
  },
});
const flawedReport = validateArchitecture(flawedArch);
assert(flawedReport.criticalIssues.length >= 3, 'Flawed architecture should trigger critical issues');
assert(flawedReport.warnings.length >= 2, 'Flawed architecture should trigger warnings');
console.log('[PASS] 6. Architecture validation (valid & flawed cases)');

// 7. Architecture Scoring consistency & weights
const totalWeight = Object.values(CATEGORY_WEIGHTS).reduce((a, b) => a + b, 0);
assert.strictEqual(totalWeight, 100);

const score1 = scoreArchitecture(sampleArch, validReport, { expectedTraffic: '100,000 users' });
const score2 = scoreArchitecture(sampleArch, validReport, { expectedTraffic: '100,000 users' });
assert.strictEqual(score1.overallScore, score2.overallScore, 'Deterministic scoring must be consistent');
assert(score1.overallScore >= 80 && score1.overallScore <= 100);
assert.strictEqual(score1.categories.length, 6);
console.log(`[PASS] 7. Architecture scoring consistency (score: ${score1.overallScore}/100)`);

// 8. Architecture Alternatives style inference
assert.strictEqual(inferRecommendedStyle('Simple internal todo app for 50 users', {}), 'monolithic');
assert.strictEqual(
  inferRecommendedStyle('Event-driven webhook processor for burst traffic', {}),
  'serverless'
);
assert.strictEqual(
  inferRecommendedStyle('100,000 users e-commerce with order, payment, inventory and analytics', {}),
  'microservices'
);
console.log('[PASS] 8. Architecture alternatives contextual recommendation');

// 9. Route & Model require checks
require('./models/Generation');
require('./routes/architecture');
require('./routes/generate');
console.log('[PASS] 9. Mongoose model & Express routes load cleanly');

console.log('--- ALL PHASE 1 TESTS PASSED ---');
