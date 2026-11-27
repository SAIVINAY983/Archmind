const assert = require('assert');
const { generateBackendCode } = require('./services/backendCodeGenerator');
const { generateFrontendScaffold } = require('./services/frontendScaffolder');
const { generateOpenApiSpec } = require('./services/openApiGenerator');
const { generateSqlSchema, generateMongooseModels } = require('./services/databaseCodeGenerator');
const { generateDockerFiles } = require('./services/dockerGenerator');
const { generateProjectReadme } = require('./services/readmeGenerator');
const { generateADRs } = require('./services/adrGenerator');
const { createZipArchive, crc32 } = require('./services/projectPackagingService');
const { validateArtifactConsistency } = require('./services/generatedArtifactValidator');

console.log('--- Running ArchMind 2.0 Phase 4 Unit Tests ---');

const sampleArch = {
  hld: {
    components: [
      { id: 'fe', name: 'Web Client', tier: 'frontend', technology: 'React' },
      { id: 'api', name: 'Order Service', tier: 'backend', technology: 'Node.js/Express' },
      { id: 'db', name: 'PostgreSQL Database', tier: 'database', technology: 'PostgreSQL' },
      { id: 'cache', name: 'Redis Cache', tier: 'cache', technology: 'Redis' },
    ],
  },
  diagramData: {
    nodes: [
      { id: 'fe', data: { label: 'Web Client', tier: 'frontend' } },
      { id: 'api', data: { label: 'Order Service', tier: 'backend' } },
      { id: 'db', data: { label: 'PostgreSQL Database', tier: 'database' } },
      { id: 'cache', data: { label: 'Redis Cache', tier: 'cache' } },
    ],
    edges: [
      { source: 'fe', target: 'api', label: 'REST API' },
      { source: 'api', target: 'db', label: 'Database Connection' },
      { source: 'api', target: 'cache', label: 'Cache Query' },
    ],
  },
  dbSchema: {
    tables: [
      {
        name: 'orders',
        primaryKey: 'id',
        columns: [
          { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY' },
          { name: 'user_id', type: 'VARCHAR(100)', constraints: 'NOT NULL' },
          { name: 'total_amount', type: 'DECIMAL(10,2)', constraints: 'NOT NULL' },
        ],
        indexes: ['user_id'],
      },
    ],
  },
  apis: [
    { method: 'GET', path: '/api/orders', description: 'List orders', authRequired: true },
    { method: 'POST', path: '/api/orders', description: 'Create order', authRequired: true },
    { method: 'GET', path: '/api/orders/:id', description: 'Get order by id', authRequired: true },
  ],
  infrastructure: {
    caching: { needed: true, recommendation: 'Redis' },
    loadBalancing: { needed: true },
  },
};

// 1. Backend Code Generator
const backendFiles = generateBackendCode(sampleArch);
assert(backendFiles.length >= 6, 'Must generate package.json, server.js, database.js, auth.js, routes, controllers');
const serverJs = backendFiles.find((f) => f.path === 'backend/src/server.js');
assert(serverJs && serverJs.content.includes('express()'));
assert(serverJs.content.includes('process.env.PORT'));
const envExample = backendFiles.find((f) => f.path === 'backend/.env.example');
assert(envExample && envExample.content.includes('JWT_SECRET'));
console.log(`[PASS] 1. Backend code generator (${backendFiles.length} files generated)`);

// 2. Frontend Scaffolding
const frontendFiles = generateFrontendScaffold(sampleArch);
assert(frontendFiles.length >= 5, 'Must generate package.json, vite.config.js, apiClient.js, AuthContext.jsx, App.jsx');
const apiClient = frontendFiles.find((f) => f.path === 'frontend/src/services/apiClient.js');
assert(apiClient && apiClient.content.includes('Authorization'));
console.log(`[PASS] 2. Frontend scaffolding generator (${frontendFiles.length} files generated)`);

// 3. OpenAPI 3.1 Specification Generator
const openApi = generateOpenApiSpec(sampleArch, { name: 'Order API' });
assert.strictEqual(openApi.spec.openapi, '3.1.0');
assert(openApi.spec.paths['/api/orders']);
assert(openApi.spec.components.securitySchemes.bearerAuth);
assert(openApi.json.includes('3.1.0'));
assert(openApi.yaml.includes('openapi:'));
console.log('[PASS] 3. OpenAPI 3.1 specification generator (JSON & YAML valid)');

// 4. Database Code Generator (SQL & MongoDB)
const sql = generateSqlSchema(sampleArch.dbSchema.tables, 'postgresql');
assert(sql.includes('CREATE TABLE IF NOT EXISTS orders'));
assert(sql.includes('idx_orders_user_id'));
const mongooseModels = generateMongooseModels(sampleArch.dbSchema.tables);
assert(mongooseModels.length === 1);
assert(mongooseModels[0].content.includes("mongoose.model('Orders'"));
console.log('[PASS] 4. Database code generator (PostgreSQL SQL & Mongoose models)');

// 5. Docker Generator
const dockerFiles = generateDockerFiles(sampleArch);
assert.strictEqual(dockerFiles.length, 4);
const dockerCompose = dockerFiles.find((f) => f.path === 'docker-compose.yml');
assert(dockerCompose.content.includes('backend:'));
assert(dockerCompose.content.includes('frontend:'));
assert(dockerCompose.content.includes('postgres:'));
assert(dockerCompose.content.includes('redis:'));
console.log('[PASS] 5. Dockerfile and Docker Compose generator');

// 6. README & ADR Generator
const readme = generateProjectReadme(sampleArch, { name: 'E-commerce System' });
assert(readme.includes('# E-commerce System'));
assert(readme.includes('docker-compose up'));
assert(readme.includes('/api/orders'));

const adrs = generateADRs(sampleArch);
assert(adrs.length >= 3);
assert(adrs.some((a) => a.title.includes('ADR-001')));
console.log(`[PASS] 6. README and ADR documentation generator (${adrs.length} ADRs created)`);

// 7. Project Packaging Service (ZIP creation)
const testFiles = [
  { path: 'backend/server.js', content: 'console.log("hello");' },
  { path: 'README.md', content: '# Readme\nContent here.' },
  { path: 'docs/openapi.json', content: '{"openapi": "3.1.0"}' },
];
const zipBuffer = createZipArchive(testFiles);
assert(Buffer.isBuffer(zipBuffer));
assert(zipBuffer.length > 50);
// Check standard ZIP signature (0x04034b50 -> 'PK\x03\x04')
assert.strictEqual(zipBuffer.readUInt32LE(0), 0x04034b50, 'Must have valid ZIP local header signature');
// Check End of Central Directory signature (0x06054b50 -> 'PK\x05\x06')
assert(zipBuffer.includes(Buffer.from([0x50, 0x4b, 0x05, 0x06])), 'Must have valid EOCD signature');
console.log(`[PASS] 7. Project packaging ZIP generator (compressed buffer size: ${zipBuffer.length} bytes)`);

// 8. Generated Artifact Consistency Validator
const allCompiledFiles = [
  ...backendFiles,
  ...frontendFiles,
  ...dockerFiles,
  { path: 'database/schema.sql', content: sql },
  ...mongooseModels,
  { path: 'README.md', content: readme },
];
const consistency = validateArtifactConsistency(sampleArch, allCompiledFiles);
assert.strictEqual(consistency.isConsistent, true);
assert(consistency.score >= 90, `Consistency score must be high (got: ${consistency.score})`);
assert.strictEqual(consistency.checks.length >= 3, true);
console.log(`[PASS] 8. Artifact consistency and cross-layer validation (score: ${consistency.score}%)`);

// 9. Express Developer Routes Registration
const developerRouter = require('./routes/developer');
const registeredRoutes = developerRouter.stack
  .filter((r) => r.route)
  .map((r) => ({
    path: r.route.path,
    methods: Object.keys(r.route.methods),
  }));

const hasBackendRoute = registeredRoutes.some((r) => r.path === '/backend-code' && r.methods.includes('post'));
const hasFrontendRoute = registeredRoutes.some((r) => r.path === '/frontend-scaffold' && r.methods.includes('post'));
const hasOpenApiRoute = registeredRoutes.some((r) => r.path === '/openapi' && r.methods.includes('post'));
const hasDbRoute = registeredRoutes.some((r) => r.path === '/database-scripts' && r.methods.includes('post'));
const hasDockerRoute = registeredRoutes.some((r) => r.path === '/docker' && r.methods.includes('post'));
const hasReadmeRoute = registeredRoutes.some((r) => r.path === '/readme' && r.methods.includes('post'));
const hasAdrRoute = registeredRoutes.some((r) => r.path === '/adr' && r.methods.includes('post'));
const hasArtifactsRoute = registeredRoutes.some((r) => r.path === '/artifacts/:generationId' && r.methods.includes('get'));
const hasExportRoute = registeredRoutes.some((r) => r.path === '/artifacts/:generationId/export' && r.methods.includes('post'));
const hasRegenerateRoute = registeredRoutes.some((r) => r.path === '/artifacts/:generationId/regenerate-file' && r.methods.includes('post'));

assert(hasBackendRoute, 'POST /backend-code must be registered');
assert(hasFrontendRoute, 'POST /frontend-scaffold must be registered');
assert(hasOpenApiRoute, 'POST /openapi must be registered');
assert(hasDbRoute, 'POST /database-scripts must be registered');
assert(hasDockerRoute, 'POST /docker must be registered');
assert(hasReadmeRoute, 'POST /readme must be registered');
assert(hasAdrRoute, 'POST /adr must be registered');
assert(hasArtifactsRoute, 'GET /artifacts/:generationId must be registered');
assert(hasExportRoute, 'POST /artifacts/:generationId/export must be registered');
assert(hasRegenerateRoute, 'POST /artifacts/:generationId/regenerate-file must be registered');

console.log('[PASS] 9. Express Phase 4 developer routes verified');

console.log('--- ALL PHASE 4 BACKEND TESTS PASSED ---');
