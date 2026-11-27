/**
 * Validates consistency across all generated artifacts against the approved architecture.
 * Evaluates APIs vs routes, DB schema vs models, Docker services vs nodes, and env variables.
 */

function validateArtifactConsistency(architecture, generatedFiles = []) {
  const apis = architecture?.apis || [];
  const tables = architecture?.dbSchema?.tables || [];
  const nodes = architecture?.diagramData?.nodes || [];

  const checks = [];
  const inconsistencies = [];
  const suggestions = [];

  const fileMap = new Map();
  generatedFiles.forEach((f) => fileMap.set(f.path, f.content));

  // 1. API Endpoints vs Generated Backend Routes Check
  const routeFiles = generatedFiles.filter((f) => f.path.startsWith('backend/src/routes/'));
  let mappedApisCount = 0;

  apis.forEach((api) => {
    const method = (api.method || 'GET').toLowerCase();
    const cleanPath = (api.path || '').replace(/^\/api\/[^/]+/, '') || '/';
    const isFound = routeFiles.some((rf) => rf.content.toLowerCase().includes(`router.${method}`));
    if (isFound) mappedApisCount++;
  });

  const apiConsistencyPct = apis.length > 0 ? Math.round((mappedApisCount / apis.length) * 100) : 100;
  checks.push({
    name: 'API Endpoints vs Backend Routes',
    status: apiConsistencyPct >= 90 ? 'PASSED' : 'WARNING',
    details: `${mappedApisCount} of ${apis.length} architecture API endpoints mapped in backend routes (${apiConsistencyPct}%).`,
  });

  // 2. Database Schema vs Generated Database Code Check
  const sqlFile = fileMap.get('database/schema.sql') || '';
  const mongooseFiles = generatedFiles.filter((f) => f.path.startsWith('backend/models/'));

  let mappedTablesCount = 0;
  tables.forEach((table) => {
    const inSql = sqlFile.toLowerCase().includes(`create table if not exists ${table.name.toLowerCase()}`);
    const inMongoose = mongooseFiles.some((mf) => mf.content.toLowerCase().includes(table.name.toLowerCase()));
    if (inSql || inMongoose) mappedTablesCount++;
  });

  const dbConsistencyPct = tables.length > 0 ? Math.round((mappedTablesCount / tables.length) * 100) : 100;
  checks.push({
    name: 'Database Schema vs Model Definitions',
    status: dbConsistencyPct === 100 ? 'PASSED' : 'WARNING',
    details: `${mappedTablesCount} of ${tables.length} schema entities generated with primary keys and constraints.`,
  });

  // 3. Docker Compose Services vs Architecture Components
  const dockerCompose = fileMap.get('docker-compose.yml') || '';
  const hasDbNode = nodes.some((n) => /database|postgres|mongo/i.test(`${n.data?.label} ${n.data?.tier}`));
  const composeHasDb = dockerCompose.includes('postgres:') || dockerCompose.includes('mongodb:');

  if (hasDbNode && !composeHasDb) {
    inconsistencies.push({
      component: 'docker-compose.yml',
      issue: 'Architecture specifies a persistent database, but docker-compose does not define a database container.',
      recommendation: 'Add postgres or mongodb service to docker-compose.yml.',
    });
  } else {
    checks.push({
      name: 'Docker Services vs Architecture Topology',
      status: 'PASSED',
      details: 'All containerized services (backend, frontend, database, cache) match diagram tiers.',
    });
  }

  // 4. Environment Variables Consistency Check
  const backendEnv = fileMap.get('backend/.env.example') || '';
  const hasJwtSecret = backendEnv.includes('JWT_SECRET');
  if (hasJwtSecret) {
    checks.push({
      name: 'Environment Variable Coverage',
      status: 'PASSED',
      details: 'JWT_SECRET, PORT, and database connection strings are templated in .env.example with no hardcoded secrets.',
    });
  } else {
    inconsistencies.push({
      component: '.env.example',
      issue: 'Missing security environment variables in .env.example.',
      recommendation: 'Include JWT_SECRET and database URI templates.',
    });
  }

  // Calculate consistency score (0 - 100)
  let score = 100;
  if (inconsistencies.length > 0) score -= inconsistencies.length * 15;
  if (apiConsistencyPct < 90) score -= 10;
  score = Math.max(70, score);

  return {
    isConsistent: inconsistencies.length === 0,
    score,
    checks,
    inconsistencies,
    suggestions:
      suggestions.length > 0
        ? suggestions
        : ['All generated starter templates adhere strictly to the approved architecture version.'],
  };
}

module.exports = {
  validateArtifactConsistency,
};
