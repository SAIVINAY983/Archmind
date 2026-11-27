/**
 * Cloud Cost Estimator
 * Computes transparent, indicative infrastructure cost estimates across
 * compute, database, storage, networking, CDN, caching, monitoring, and backups.
 */
const { CLOUD_PROVIDERS, getPricingMetadata } = require('./cloudProviderService');

/**
 * Calculates itemized infrastructure costs based on architecture and user parameters.
 */
function estimateCloudCost(params = {}) {
  const provider = params.provider || 'aws';
  const provConfig = CLOUD_PROVIDERS[provider] || CLOUD_PROVIDERS.aws;

  // Find region multiplier
  const regionId = params.region || provConfig.defaultRegion;
  const regionConfig = provConfig.regions.find((r) => r.id === regionId) || provConfig.regions[0];
  const mult = regionConfig.multiplier || 1.0;

  // Extract usage inputs with safe defaults
  const monthlyUsers = Number(params.monthlyUsers) || 50000;
  const requestsPerUser = Number(params.requestsPerUser) || 40;
  const totalRequests = monthlyUsers * requestsPerUser; // e.g. 2,000,000 requests/mo

  const computeUnits = Number(params.computeInstances) || 2; // e.g., 2 container tasks / VMs
  const dbStorageGB = Number(params.dbStorageGB) || 100;
  const objectStorageGB = Number(params.objectStorageGB) || 250;
  const bandwidthGB = Number(params.bandwidthGB) || 500;
  const cacheMemoryGB = Number(params.cacheMemoryGB) || 8;
  const isMultiAZ = params.multiAZ !== undefined ? Boolean(params.multiAZ) : true;

  // 1. Compute Cost
  // ~730 hours in an average month
  const hoursPerMonth = 730;
  let baseComputeHourly = 0.040; // baseline 1 vCPU / 2GB RAM container task
  if (provider === 'aws') baseComputeHourly = 0.04048; // Fargate
  else if (provider === 'azure') baseComputeHourly = 0.038; // App Service / Container Apps
  else if (provider === 'gcp') baseComputeHourly = 0.036; // Cloud Run vCPU-hour

  const monthlyCompute = computeUnits * baseComputeHourly * hoursPerMonth * mult;

  // 2. Database Cost
  let baseDbHourly = 0.068; // db.t4g.medium / 2 vCore equivalent
  if (provider === 'aws') baseDbHourly = 0.068;
  else if (provider === 'azure') baseDbHourly = 0.065;
  else if (provider === 'gcp') baseDbHourly = 0.062;

  const dbInstanceCost = baseDbHourly * hoursPerMonth * (isMultiAZ ? 1.85 : 1.0) * mult;
  const dbStorageRate = 0.115; // per GB-month
  const dbStorageCost = dbStorageGB * dbStorageRate * mult;
  const monthlyDatabase = dbInstanceCost + dbStorageCost;

  // 3. Storage Cost (Object Storage & Snapshots)
  const objectStorageRate = provider === 'aws' ? 0.023 : provider === 'azure' ? 0.022 : 0.020;
  const storageOperationsCost = (totalRequests / 1000000) * 0.40; // PUT/GET requests
  const monthlyStorage = (objectStorageGB * objectStorageRate + storageOperationsCost) * mult;

  // 4. Networking Cost (Load Balancer + NAT Gateway + Egress)
  const albHourly = 0.0225;
  const albCost = albHourly * hoursPerMonth * mult;
  const natGatewayHourly = 0.045;
  const natCost = natGatewayHourly * hoursPerMonth * mult; // VPC egress routing
  const egressRate = 0.09; // per GB egress
  const egressCost = bandwidthGB * egressRate * mult;
  const monthlyNetworking = albCost + natCost + egressCost;

  // 5. CDN Cost
  const cdnTransferRate = 0.085;
  const cdnRequestsRate = (totalRequests / 10000) * 0.0075;
  const monthlyCDN = (bandwidthGB * 0.75 * cdnTransferRate + cdnRequestsRate) * mult;

  // 6. Caching Cost
  const cacheHourly = 0.034; // t4g.small cache instance
  const monthlyCaching = cacheHourly * hoursPerMonth * (isMultiAZ ? 1.8 : 1.0) * mult;

  // 7. Monitoring & Logging Cost
  const estimatedLogsGB = Math.max(10, Math.round((totalRequests * 0.00005) * 10) / 10);
  const logIngestionRate = 0.50;
  const monthlyMonitoring = (estimatedLogsGB * logIngestionRate + 10) * mult; // base alarms & dashboards

  // 8. Backup & Disaster Recovery Cost
  const backupStorageGB = dbStorageGB * 1.5; // daily incremental snapshots
  const backupRate = 0.05;
  const monthlyBackup = backupStorageGB * backupRate * mult;

  // Totals
  const breakdown = [
    { category: 'Compute', service: provider === 'aws' ? 'Amazon ECS (Fargate)' : provider === 'azure' ? 'Azure Container Apps' : 'Google Cloud Run', monthlyCost: round(monthlyCompute), percentage: 0 },
    { category: 'Database', service: provider === 'aws' ? 'Amazon RDS (PostgreSQL Multi-AZ)' : provider === 'azure' ? 'Azure Database for PostgreSQL' : 'Google Cloud SQL', monthlyCost: round(monthlyDatabase), percentage: 0 },
    { category: 'Storage', service: provider === 'aws' ? 'Amazon S3' : provider === 'azure' ? 'Azure Blob Storage' : 'Google Cloud Storage', monthlyCost: round(monthlyStorage), percentage: 0 },
    { category: 'Networking', service: provider === 'aws' ? 'Application Load Balancer & NAT' : provider === 'azure' ? 'Azure App Gateway & VNet' : 'Cloud Load Balancing & NAT', monthlyCost: round(monthlyNetworking), percentage: 0 },
    { category: 'CDN', service: provider === 'aws' ? 'Amazon CloudFront' : provider === 'azure' ? 'Azure Front Door' : 'Cloud CDN', monthlyCost: round(monthlyCDN), percentage: 0 },
    { category: 'Caching', service: provider === 'aws' ? 'Amazon ElastiCache Redis' : provider === 'azure' ? 'Azure Cache for Redis' : 'Google Memorystore', monthlyCost: round(monthlyCaching), percentage: 0 },
    { category: 'Monitoring', service: provider === 'aws' ? 'Amazon CloudWatch' : provider === 'azure' ? 'Azure Monitor' : 'Cloud Monitoring & Logging', monthlyCost: round(monthlyMonitoring), percentage: 0 },
    { category: 'Backup', service: provider === 'aws' ? 'AWS Backup' : provider === 'azure' ? 'Azure Backup' : 'Cloud Storage Backups', monthlyCost: round(monthlyBackup), percentage: 0 },
  ];

  const totalMonthly = round(breakdown.reduce((sum, item) => sum + item.monthlyCost, 0));
  const totalAnnual = round(totalMonthly * 12);

  // Calculate percentages
  breakdown.forEach((item) => {
    item.percentage = totalMonthly > 0 ? Math.round((item.monthlyCost / totalMonthly) * 100) : 0;
  });

  // Major contributors
  const majorContributors = [...breakdown]
    .sort((a, b) => b.monthlyCost - a.monthlyCost)
    .slice(0, 3)
    .map((c) => ({
      category: c.category,
      service: c.service,
      monthlyCost: c.monthlyCost,
      share: `${c.percentage}% of monthly spend`,
    }));

  // Lower-cost optimization opportunities
  const costOptimizations = [
    {
      title: 'Reserved Instances / Savings Plans',
      potentialSavings: `~30-40% ($${round(monthlyCompute * 0.35 + monthlyDatabase * 0.3)} / month)`,
      action: 'Commit to 1-year or 3-year compute and database reservations once baseline traffic stabilizes.',
    },
    {
      title: 'Single-AZ Database for Non-Production',
      potentialSavings: `~$${round(monthlyDatabase * 0.4)} / month`,
      action: 'Disable Multi-AZ synchronous standby instances in dev/staging environments.',
    },
    {
      title: 'Auto-Scaling Scale-to-Zero during Off-Peak',
      potentialSavings: `~$${round(monthlyCompute * 0.25)} / month`,
      action: 'Configure container min-instances to 1 (or 0 for dev) during non-business hours.',
    },
    {
      title: 'Object Storage Lifecycle Rules',
      potentialSavings: `~$${round(monthlyStorage * 0.4)} / month`,
      action: 'Transition files older than 60 days to Infrequent Access or Glacier/Archive tiers.',
    },
  ];

  const metadata = getPricingMetadata(provider, regionId);

  return {
    provider,
    region: regionId,
    regionName: regionConfig.name,
    totalMonthly,
    totalAnnual,
    currency: 'USD',
    breakdown,
    majorContributors,
    costOptimizations,
    usageAssumptions: {
      monthlyUsers: monthlyUsers.toLocaleString(),
      requestsPerUser,
      totalMonthlyRequests: totalRequests.toLocaleString(),
      computeInstances: computeUnits,
      databaseStorageGB: `${dbStorageGB} GB`,
      objectStorageGB: `${objectStorageGB} GB`,
      bandwidthGB: `${bandwidthGB} GB`,
      cacheMemoryGB: `${cacheMemoryGB} GB`,
      multiAZ: isMultiAZ ? 'Enabled (High Availability)' : 'Disabled (Single Zone)',
    },
    pricingMetadata: metadata,
  };
}

function round(val) {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

module.exports = {
  estimateCloudCost,
};
