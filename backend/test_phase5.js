/**
 * ArchMind 2.0 - Phase 5 Cloud Architecture Intelligence Test Suite
 */
const assert = require('assert');
const { CLOUD_PROVIDERS, getPricingMetadata } = require('./services/cloudProviderService');
const { mapArchitectureToCloud } = require('./services/cloudServiceMapper');
const { generateCloudDiagram, LAYERS } = require('./services/cloudDiagramService');
const { estimateCloudCost } = require('./services/cloudCostEstimator');
const { compareCloudProviders } = require('./services/cloudComparisonService');
const { generateTerraform } = require('./services/terraformGenerator');
const { generateDeploymentPlan } = require('./services/deploymentPlanner');
const { analyzeCloudSecurity } = require('./services/cloudSecurityAdvisor');
const { planScalabilityScenarios } = require('./services/cloudScalabilityPlanner');
const {
  exportTerraformZip,
  exportCostEstimateCsv,
  exportDeploymentPlanMarkdown,
  exportServiceMappingJson,
} = require('./services/cloudExportService');
const CloudArchitecture = require('./models/CloudArchitecture');
const cloudRouter = require('./routes/cloud');

console.log('--- Running ArchMind 2.0 Phase 5 Unit Tests ---');

// Mock Architecture for testing
const mockArchitecture = {
  hld: {
    title: 'E-Commerce Cloud Engine',
    components: [
      { id: 'c1', name: 'Web Storefront', technology: 'React', tier: 'frontend', description: 'Customer Web UI' },
      { id: 'c2', name: 'API Gateway', technology: 'Express', tier: 'gateway', description: 'Request ingress' },
      { id: 'c3', name: 'Order Service', technology: 'Node.js', tier: 'backend', description: 'Processes customer orders' },
      { id: 'c4', name: 'PostgreSQL Database', technology: 'PostgreSQL', tier: 'database', description: 'Relational orders and inventory' },
      { id: 'c5', name: 'Redis Cache', technology: 'Redis', tier: 'cache', description: 'Catalog in-memory cache' },
      { id: 'c6', name: 'Order Queue', technology: 'RabbitMQ', tier: 'messaging', description: 'Asynchronous event stream' },
      { id: 'c7', name: 'Product Media Bucket', technology: 'S3/Blob', tier: 'storage', description: 'Product images storage' },
    ],
  },
  diagramData: {
    nodes: [],
    edges: [],
  },
};

// 1. Cloud Provider Service
console.log('Testing 1: Cloud Provider Service...');
assert(CLOUD_PROVIDERS.aws && CLOUD_PROVIDERS.azure && CLOUD_PROVIDERS.gcp, 'All 3 cloud providers must exist');
assert(CLOUD_PROVIDERS.aws.services.ecs && CLOUD_PROVIDERS.azure.services.appservice && CLOUD_PROVIDERS.gcp.services.cloudrun, 'Compute services must be defined');
const pricingMeta = getPricingMetadata('aws', 'us-east-1');
assert(pricingMeta.currency === 'USD', 'Currency should be USD');
assert(pricingMeta.status === 'Indicative Estimate', 'Pricing status must be Indicative Estimate');
assert(pricingMeta.disclaimer.length > 20, 'Pricing disclaimer must be present');
console.log('[PASS] 1. Cloud Provider Service & Pricing Metadata verified');

// 2. Intelligent Service Mapping
console.log('Testing 2: Cloud Service Mapping (AWS, Azure, GCP)...');
const awsMapping = mapArchitectureToCloud(mockArchitecture, 'aws');
assert.strictEqual(awsMapping.provider, 'aws');
assert.strictEqual(awsMapping.serviceMappings.length, 7);

const dbMapping = awsMapping.serviceMappings.find((m) => m.componentId === 'c4');
assert(dbMapping && dbMapping.mappedServiceId === 'rds', 'PostgreSQL should map to Amazon RDS');

const azureMapping = mapArchitectureToCloud(mockArchitecture, 'azure');
const azureDb = azureMapping.serviceMappings.find((m) => m.componentId === 'c4');
assert(azureDb && azureDb.mappedServiceId === 'azuresql', 'PostgreSQL should map to Azure SQL / Postgres');

const gcpMapping = mapArchitectureToCloud(mockArchitecture, 'gcp');
const gcpDb = gcpMapping.serviceMappings.find((m) => m.componentId === 'c4');
assert(gcpDb && gcpDb.mappedServiceId === 'cloudsql', 'PostgreSQL should map to Google Cloud SQL');

// Test manual override
const overrideMapping = mapArchitectureToCloud(mockArchitecture, 'aws', [
  { componentId: 'c4', mappedServiceName: 'Self-Hosted PostgreSQL on EC2', isSelfHosted: true, category: 'database' },
]);
const overriddenDb = overrideMapping.serviceMappings.find((m) => m.componentId === 'c4');
assert.strictEqual(overriddenDb.isSelfHosted, true);
assert.strictEqual(overriddenDb.provider, 'self-hosted');
console.log('[PASS] 2. Intelligent Cloud Service Mapping (AWS/Azure/GCP/Self-hosted) verified');

// 3. Cloud Architecture Diagram Generator
console.log('Testing 3: Cloud Architecture Diagram Generator...');
const diagram = generateCloudDiagram(mockArchitecture, 'aws');
assert(Array.isArray(diagram.nodes) && diagram.nodes.length >= 7, 'Diagram should contain at least 7 nodes');
assert(Array.isArray(diagram.edges) && diagram.edges.length > 0, 'Diagram should contain edges between layers');
assert.strictEqual(diagram.layers.length, 6, 'Diagram must have 6 logical layers');
const firstNode = diagram.nodes[0];
assert(firstNode.type === 'customCloud', 'Node type should be customCloud');
assert(firstNode.data.layerName, 'Node must contain layerName');
console.log(`[PASS] 3. Cloud Architecture Diagram Generator (${diagram.totalNodes} nodes, ${diagram.totalEdges} edges across 6 layers) verified`);

// 4. Cloud Infrastructure Cost Estimator
console.log('Testing 4: Cloud Cost Estimator...');
const costEstimate = estimateCloudCost({
  provider: 'aws',
  region: 'us-east-1',
  monthlyUsers: 50000,
  requestsPerUser: 40,
  computeInstances: 2,
  dbStorageGB: 100,
  objectStorageGB: 250,
  bandwidthGB: 500,
  cacheMemoryGB: 8,
  multiAZ: true,
});
assert(costEstimate.totalMonthly > 50, 'Total monthly cost should be calculated');
assert(costEstimate.totalAnnual === Math.round(costEstimate.totalMonthly * 12 * 100) / 100, 'Annual should equal monthly * 12');
assert.strictEqual(costEstimate.breakdown.length, 8, 'Breakdown must have 8 standard categories');
assert(costEstimate.majorContributors.length > 0, 'Major contributors must be identified');
assert(costEstimate.costOptimizations.length >= 3, 'Cost optimizations must be recommended');
assert(costEstimate.pricingMetadata.disclaimer, 'Pricing disclaimer required in estimate');
console.log(`[PASS] 4. Cloud Cost Estimator ($${costEstimate.totalMonthly}/mo, $${costEstimate.totalAnnual}/yr) verified`);

// 5. Multi-Cloud Comparison Engine
console.log('Testing 5: Multi-Cloud Comparison Engine...');
const comparison = compareCloudProviders(mockArchitecture, { monthlyUsers: 50000 });
assert(comparison.costComparison.aws.monthly > 0, 'AWS cost comparison present');
assert(comparison.costComparison.azure.monthly > 0, 'Azure cost comparison present');
assert(comparison.costComparison.gcp.monthly > 0, 'GCP cost comparison present');
assert(comparison.comparisonMatrix.length >= 6, 'Comparison matrix must have key dimensions');
assert(['aws', 'azure', 'gcp'].includes(comparison.recommendedProvider), 'Recommended provider must be valid');
assert(comparison.recommendationRationale.length > 10, 'Recommendation rationale must be populated');
console.log(`[PASS] 5. Multi-Cloud Comparison Engine (Recommended: ${comparison.recommendedProvider}) verified`);

// 6. Terraform Infrastructure Generator
console.log('Testing 6: Terraform Infrastructure Generator...');
const awsTf = generateTerraform(mockArchitecture, 'aws', { projectName: 'ecommerce-app' });
assert.strictEqual(awsTf.length, 6, 'AWS Terraform must generate 6 files (providers, variables, main, outputs, tfvars, readme)');
const mainAws = awsTf.find((f) => f.name === 'main.tf');
assert(mainAws.content.includes('aws_vpc') && mainAws.content.includes('aws_db_instance') && mainAws.content.includes('aws_s3_bucket'), 'AWS main.tf must contain VPC, DB, and S3');

const azureTf = generateTerraform(mockArchitecture, 'azure', { projectName: 'ecommerce-app' });
const mainAzure = azureTf.find((f) => f.name === 'main.tf');
assert(mainAzure.content.includes('azurerm_resource_group') && mainAzure.content.includes('azurerm_postgresql_flexible_server'), 'Azure main.tf must contain resource group and DB');

const gcpTf = generateTerraform(mockArchitecture, 'gcp', { projectName: 'ecommerce-app' });
const mainGcp = gcpTf.find((f) => f.name === 'main.tf');
assert(mainGcp.content.includes('google_compute_network') && mainGcp.content.includes('google_sql_database_instance'), 'GCP main.tf must contain VPC and Cloud SQL');
console.log('[PASS] 6. Terraform Generator for AWS, Azure, and GCP verified');

// 7. Cloud Deployment Planner
console.log('Testing 7: Cloud Deployment Planner...');
const deployPlan = generateDeploymentPlan(mockArchitecture, 'aws');
assert.strictEqual(deployPlan.environments.length, 4, 'Must define 4 environments (dev, test, stage, prod)');
assert.strictEqual(deployPlan.deploymentSteps.length, 6, 'Must define 6 sequential deployment steps');
assert(deployPlan.cicdStrategy.pipelineStages.length === 4, 'Must provide 4-stage CI/CD strategy');
assert(deployPlan.disasterRecovery.rpo && deployPlan.disasterRecovery.rto, 'RTO and RPO must be specified');
console.log('[PASS] 7. Cloud Deployment Planner verified');

// 8. Cloud Security Advisor
console.log('Testing 8: Cloud Security Advisor...');
const securityAudit = analyzeCloudSecurity(mockArchitecture, 'aws');
assert(securityAudit.findings.length >= 6, 'Must contain at least 6 security check findings');
assert(securityAudit.summary.critical > 0, 'Critical findings identified');
assert(securityAudit.securityScore >= 0 && securityAudit.securityScore <= 100, 'Security score in 0-100 range');
assert(securityAudit.disclaimer, 'Security disclaimer present');
console.log(`[PASS] 8. Cloud Security Advisor (${securityAudit.findings.length} findings, score: ${securityAudit.securityScore}/100) verified`);

// 9. Scalability & Reliability Planner
console.log('Testing 9: Scalability & Reliability Planner...');
const scalability = planScalabilityScenarios(mockArchitecture, 'aws');
assert.strictEqual(scalability.scenarios.length, 4, 'Must provide 4 scenarios (1x, 2x, 5x, 10x)');
assert.strictEqual(scalability.architecturalStrategies.length, 4, 'Must provide 4 architectural scaling strategies');
console.log('[PASS] 9. Scalability & Reliability Planner (1x, 2x, 5x, 10x scenarios) verified');

// 10. Cloud Export Service
console.log('Testing 10: Cloud Export Service...');
const zipBuffer = exportTerraformZip(mockArchitecture, 'aws');
assert(Buffer.isBuffer(zipBuffer) && zipBuffer.length > 100, 'Terraform ZIP must be valid Buffer');
// Check PKZip header (0x50, 0x4b, 0x03, 0x04)
assert(zipBuffer[0] === 0x50 && zipBuffer[1] === 0x4b && zipBuffer[2] === 0x03 && zipBuffer[3] === 0x04, 'ZIP must have standard PKZip magic bytes');

const csv = exportCostEstimateCsv(costEstimate);
assert(csv.includes('Category,Service,Monthly Cost (USD)'), 'CSV must include header');
assert(csv.includes('Total Monthly Cost'), 'CSV must include total');

const markdownPlan = exportDeploymentPlanMarkdown(deployPlan, 'E-Commerce Engine');
assert(markdownPlan.includes('# Cloud Deployment Plan'), 'Markdown plan must have header');
assert(markdownPlan.includes('Step 1:'), 'Markdown plan must include steps');

const jsonMappings = exportServiceMappingJson(awsMapping.serviceMappings);
assert(JSON.parse(jsonMappings).length === 7, 'JSON mappings must be valid array of 7 services');
console.log('[PASS] 10. Cloud Export Service (Terraform ZIP, CSV, Markdown, JSON) verified');

// 11. Mongoose Model & Express Router
console.log('Testing 11: Mongoose Model & Express Router...');
assert(CloudArchitecture.schema.paths.userId, 'CloudArchitecture must define userId');
assert(CloudArchitecture.schema.paths.generationId, 'CloudArchitecture must define generationId');
assert(CloudArchitecture.schema.paths.provider, 'CloudArchitecture must define provider');

const routePaths = cloudRouter.stack.filter((r) => r.route).map((r) => r.route.path);
const requiredPaths = [
  '/map-services',
  '/generate-architecture',
  '/estimate-cost',
  '/compare-providers',
  '/generate-terraform',
  '/deployment-plan',
  '/security-analysis',
  '/scalability-analysis',
  '/pricing/metadata',
  '/export',
  '/:generationId',
  '/:generationId/save',
];
requiredPaths.forEach((path) => {
  assert(routePaths.includes(path), `Router must register path: ${path}`);
});
console.log(`[PASS] 11. CloudArchitecture model & ${routePaths.length} Express routes registered`);

console.log('--- ALL PHASE 5 BACKEND TESTS PASSED ---');
