const assert = require('assert');
const mongoose = require('mongoose');
const Conversation = require('./models/Conversation');
const { buildArchitectureContext } = require('./services/architectureContextBuilder');
const { classifyIntent } = require('./services/engineeringAssistant');
const { validateProposalStructure } = require('./services/architectureModificationService');

console.log('--- Running ArchMind 2.0 Phase 3 Unit Tests ---');

// 1. Conversation Model Validation
const dummyUserId = new mongoose.Types.ObjectId();
const dummyGenId = new mongoose.Types.ObjectId();

const convDoc = new Conversation({
  userId: dummyUserId,
  generationId: dummyGenId,
  title: 'Database failure discussion',
  messages: [
    {
      role: 'user',
      content: 'What happens if my database goes down?',
      timestamp: new Date(),
    },
    {
      role: 'assistant',
      content: 'If the primary database fails, backend services will experience connection timeouts.',
      actionType: 'impact_analysis',
      timestamp: new Date(),
    },
  ],
});

const convValErr = convDoc.validateSync();
assert.strictEqual(convValErr, undefined, 'Conversation model must validate required fields');
assert.strictEqual(convDoc.messages.length, 2);
assert.strictEqual(convDoc.messages[1].actionType, 'impact_analysis');
console.log('[PASS] 1. Conversation model schema validation & message embedding');

// 2. Architecture Context Builder
const sampleGeneration = {
  prompt: 'Build an e-commerce platform for 100,000 users',
  analyzedRequirements: {
    projectType: 'E-commerce Platform',
    expectedTraffic: '100,000 users',
  },
  architecture: {
    hld: {
      components: [
        { id: 'web', name: 'Web App', tier: 'frontend' },
        { id: 'api', name: 'Order Service', tier: 'backend' },
        { id: 'db', name: 'PostgreSQL', tier: 'database' },
      ],
    },
    diagramData: {
      nodes: [
        { id: 'web', data: { label: 'Web App', tier: 'frontend' } },
        { id: 'api', data: { label: 'Order Service', tier: 'backend' } },
        { id: 'db', data: { label: 'PostgreSQL', tier: 'database' } },
      ],
      edges: [
        { source: 'web', target: 'api', label: 'REST API' },
        { source: 'api', target: 'db', label: 'Database Connection' },
      ],
    },
    dbSchema: {
      tables: [{ name: 'orders', primaryKey: 'id', columns: [{ name: 'id', type: 'UUID' }] }],
    },
    apis: [{ method: 'POST', path: '/orders', description: 'Create order' }],
  },
};

const context = buildArchitectureContext({
  generation: sampleGeneration,
  selectedComponentId: 'db',
});

assert.strictEqual(context.components.length, 3);
assert.strictEqual(context.connections.length, 2);
assert(context.graph.incomingMap['db'].some((i) => i.sourceId === 'api'));
assert.strictEqual(context.selectedNode.id, 'db');
assert.deepStrictEqual(context.selectedNode.dependents, ['api']);
console.log('[PASS] 2. Architecture context builder & graph dependency traversal');

// 3. Natural Language Intent Classification
assert.strictEqual(classifyIntent('Replace MongoDB with PostgreSQL'), 'modification_proposal');
assert.strictEqual(classifyIntent('Add Redis caching to backend services'), 'modification_proposal');
assert.strictEqual(classifyIntent('Please add an API gateway'), 'modification_proposal');
assert.strictEqual(classifyIntent('What happens if my database goes down?'), 'impact_analysis');
assert.strictEqual(classifyIntent('What happens if traffic increases 10x?'), 'impact_analysis');
assert.strictEqual(classifyIntent('Should I use Kafka or RabbitMQ?'), 'technology_recommendation');
assert.strictEqual(classifyIntent('Which database is better: MongoDB vs PostgreSQL?'), 'technology_recommendation');
assert.strictEqual(classifyIntent('Where are the architectural bottlenecks?'), 'bottleneck_detection');
assert.strictEqual(classifyIntent('Review security weaknesses in this system'), 'security_advisory');
assert.strictEqual(classifyIntent('Explain my architecture and component relationships'), 'architecture_qa');
console.log('[PASS] 3. Natural-language intent classification for Phase 3 engineering workflows');

// 4. Architecture Modification Proposal Validation
const validProposal = validateProposalStructure({
  summary: 'Add Redis Cache layer',
  rationale: 'Reduce database read latency',
  affectedComponents: ['Order Service', 'PostgreSQL'],
  changes: {
    nodesToAdd: [{ id: 'redis-1', label: 'Redis Cache', tier: 'cache', technology: 'Redis' }],
    nodesToUpdate: [],
    nodesToRemove: [],
    edgesToAdd: [{ source: 'api', target: 'redis-1', label: 'Cache Query' }],
    edgesToUpdate: [],
    edgesToRemove: [],
  },
  risks: ['Cache invalidation complexity'],
  recommendations: ['Use write-through or cache-aside strategy'],
});

assert.strictEqual(validProposal.responseType, 'modification_proposal');
assert.strictEqual(validProposal.requiresApproval, true);
assert.strictEqual(validProposal.changes.nodesToAdd.length, 1);
assert.strictEqual(validProposal.changes.edgesToAdd.length, 1);

// Test malformed proposal handling
const fallbackProposal = validateProposalStructure({});
assert.strictEqual(fallbackProposal.requiresApproval, true);
assert(Array.isArray(fallbackProposal.changes.nodesToAdd));
assert(Array.isArray(fallbackProposal.changes.edgesToAdd));
console.log('[PASS] 4. Modification proposal schema validation & approval enforcement');

// 5. Express Assistant Routes Registered
const assistantRouter = require('./routes/assistant');
const registeredRoutes = assistantRouter.stack
  .filter((r) => r.route)
  .map((r) => ({
    path: r.route.path,
    methods: Object.keys(r.route.methods),
  }));

const hasChat = registeredRoutes.some((r) => r.path === '/chat' && r.methods.includes('post'));
const hasImpact = registeredRoutes.some((r) => r.path === '/analyze-impact' && r.methods.includes('post'));
const hasPropose = registeredRoutes.some((r) => r.path === '/propose-modification' && r.methods.includes('post'));
const hasApply = registeredRoutes.some((r) => r.path === '/apply-modification' && r.methods.includes('post'));
const hasTech = registeredRoutes.some((r) => r.path === '/recommend-technology' && r.methods.includes('post'));
const hasBottlenecks = registeredRoutes.some((r) => r.path === '/analyze-bottlenecks' && r.methods.includes('post'));
const hasSecurity = registeredRoutes.some((r) => r.path === '/security-review' && r.methods.includes('post'));
const hasConvList = registeredRoutes.some((r) => r.path === '/conversations' && r.methods.includes('get'));
const hasConvDelete = registeredRoutes.some((r) => r.path === '/conversations/:conversationId' && r.methods.includes('delete'));

assert(hasChat, 'POST /chat must be registered');
assert(hasImpact, 'POST /analyze-impact must be registered');
assert(hasPropose, 'POST /propose-modification must be registered');
assert(hasApply, 'POST /apply-modification must be registered');
assert(hasTech, 'POST /recommend-technology must be registered');
assert(hasBottlenecks, 'POST /analyze-bottlenecks must be registered');
assert(hasSecurity, 'POST /security-review must be registered');
assert(hasConvList, 'GET /conversations must be registered');
assert(hasConvDelete, 'DELETE /conversations/:conversationId must be registered');
console.log('[PASS] 5. Express Phase 3 assistant routes verified');

console.log('--- ALL PHASE 3 BACKEND TESTS PASSED ---');
