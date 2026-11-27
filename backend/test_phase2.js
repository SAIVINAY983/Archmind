const assert = require('assert');
const mongoose = require('mongoose');
const Generation = require('./models/Generation');
const ArchitectureVersion = require('./models/ArchitectureVersion');
const ArchitectureVersionService = require('./services/architectureVersionService');
const { improveComponent } = require('./services/componentImprover');

console.log('--- Running ArchMind 2.0 Phase 2 Unit Tests ---');

// 1. ArchitectureVersion Schema Validation
const dummyUserId = new mongoose.Types.ObjectId();
const dummyGenId = new mongoose.Types.ObjectId();

const versionDoc = new ArchitectureVersion({
  generationId: dummyGenId,
  userId: dummyUserId,
  name: 'v1.0 - Initial Test Version',
  versionNumber: 1,
  architecture: {
    diagramData: {
      nodes: [{ id: 'n1', data: { label: 'Web App', tier: 'frontend' } }],
      edges: [],
    },
  },
  notes: 'First test version',
});

const valErr = versionDoc.validateSync();
assert.strictEqual(valErr, undefined, 'ArchitectureVersion must validate with required fields');
assert.strictEqual(versionDoc.name, 'v1.0 - Initial Test Version');
assert.strictEqual(versionDoc.versionNumber, 1);
console.log('[PASS] 1. ArchitectureVersion model schema validation');

// 2. Generation schema supports originalArchitecture & updatedAt
const genDoc = new Generation({
  userId: dummyUserId,
  prompt: 'E-commerce platform',
  architecture: { hld: {}, diagramData: { nodes: [], edges: [] } },
  originalArchitecture: { hld: {}, diagramData: { nodes: [], edges: [] } },
  version: '2.0',
});
const genValErr = genDoc.validateSync();
assert.strictEqual(genValErr, undefined, 'Generation must validate with Phase 2 fields');
assert(genDoc.createdAt);
assert(genDoc.updatedAt);
console.log('[PASS] 2. Generation schema Phase 2 fields & backward compatibility');

// 3. Component Improver input validation
assert.rejects(
  async () => {
    await improveComponent({});
  },
  /Component data is required/,
  'Component improver must reject missing component data'
);
console.log('[PASS] 3. Component improver input validation');

// 4. Test Route registration in Express
const archRouter = require('./routes/architecture');
const registeredRoutes = archRouter.stack
  .filter((r) => r.route)
  .map((r) => ({
    path: r.route.path,
    methods: Object.keys(r.route.methods),
  }));

const hasCanvasRoute = registeredRoutes.some(
  (r) => r.path === '/:generationId/canvas' && r.methods.includes('put')
);
const hasVersionsRoute = registeredRoutes.some(
  (r) => r.path === '/:generationId/versions' && r.methods.includes('post')
);
const hasRestoreRoute = registeredRoutes.some(
  (r) => r.path === '/:generationId/restore/:versionId' && r.methods.includes('post')
);
const hasImproveRoute = registeredRoutes.some(
  (r) => r.path === '/:generationId/improve-component' && r.methods.includes('post')
);

assert(hasCanvasRoute, 'PUT /:generationId/canvas route must be registered');
assert(hasVersionsRoute, 'POST /:generationId/versions route must be registered');
assert(hasRestoreRoute, 'POST /:generationId/restore/:versionId route must be registered');
assert(hasImproveRoute, 'POST /:generationId/improve-component route must be registered');
console.log('[PASS] 4. Express Phase 2 visual editor & version routes registered');

// 5. Version Service method definitions
assert.strictEqual(typeof ArchitectureVersionService.createVersion, 'function');
assert.strictEqual(typeof ArchitectureVersionService.listVersions, 'function');
assert.strictEqual(typeof ArchitectureVersionService.getVersion, 'function');
assert.strictEqual(typeof ArchitectureVersionService.restoreVersion, 'function');
assert.strictEqual(typeof ArchitectureVersionService.updateCanvas, 'function');
console.log('[PASS] 5. ArchitectureVersionService API contracts verified');

console.log('--- ALL PHASE 2 BACKEND TESTS PASSED ---');
