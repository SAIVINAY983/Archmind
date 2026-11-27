/**
 * Multi-Cloud Comparison Service
 * Compares AWS, Azure, and GCP side-by-side for cost, services, lock-in, and operational capabilities.
 */
const { estimateCloudCost } = require('./cloudCostEstimator');

function compareCloudProviders(architecture, params = {}) {
  // Compute estimates for each provider using equivalent parameters
  const awsEstimate = estimateCloudCost({ ...params, provider: 'aws' });
  const azureEstimate = estimateCloudCost({ ...params, provider: 'azure' });
  const gcpEstimate = estimateCloudCost({ ...params, provider: 'gcp' });

  // Compute cost comparison matrix
  const costComparison = {
    aws: {
      monthly: awsEstimate.totalMonthly,
      annual: awsEstimate.totalAnnual,
      varianceVsAverage: 0,
    },
    azure: {
      monthly: azureEstimate.totalMonthly,
      annual: azureEstimate.totalAnnual,
      varianceVsAverage: 0,
    },
    gcp: {
      monthly: gcpEstimate.totalMonthly,
      annual: gcpEstimate.totalAnnual,
      varianceVsAverage: 0,
    },
  };

  const avgMonthly = (awsEstimate.totalMonthly + azureEstimate.totalMonthly + gcpEstimate.totalMonthly) / 3;
  costComparison.aws.varianceVsAverage = Math.round(((awsEstimate.totalMonthly - avgMonthly) / avgMonthly) * 100);
  costComparison.azure.varianceVsAverage = Math.round(((azureEstimate.totalMonthly - avgMonthly) / avgMonthly) * 100);
  costComparison.gcp.varianceVsAverage = Math.round(((gcpEstimate.totalMonthly - avgMonthly) / avgMonthly) * 100);

  // Matrix comparing dimensions
  const comparisonMatrix = [
    {
      dimension: 'Estimated Monthly Cost',
      aws: `$${awsEstimate.totalMonthly.toFixed(2)}`,
      azure: `$${azureEstimate.totalMonthly.toFixed(2)}`,
      gcp: `$${gcpEstimate.totalMonthly.toFixed(2)}`,
      notes: 'Estimates based on identical compute, storage, and networking baseline parameters',
    },
    {
      dimension: 'Container / PaaS Runtime',
      aws: 'Amazon ECS (Fargate) & EKS',
      azure: 'Azure Container Apps & AKS',
      gcp: 'Google Cloud Run & GKE',
      notes: 'Cloud Run provides the fastest cold-start times; EKS has largest marketplace ecosystem',
    },
    {
      dimension: 'Relational Database Engine',
      aws: 'Amazon RDS / Aurora Multi-AZ',
      azure: 'Azure Database for PostgreSQL',
      gcp: 'Google Cloud SQL / AlloyDB',
      notes: 'Aurora & AlloyDB offer distributed storage engines with sub-minute failovers',
    },
    {
      dimension: 'NoSQL & Caching',
      aws: 'DynamoDB & ElastiCache Redis',
      azure: 'Cosmos DB & Azure Redis Cache',
      gcp: 'Firestore & Memorystore Redis',
      notes: 'DynamoDB and Firestore provide turnkey autoscaling single-digit ms latencies',
    },
    {
      dimension: 'Global Ingress & CDN',
      aws: 'CloudFront (600+ PoPs)',
      azure: 'Azure Front Door (Enterprise WAF)',
      gcp: 'Google Cloud CDN (Anycast Backbone)',
      notes: 'GCP routes all traffic across its private global fiber network; CloudFront has broadest presence',
    },
    {
      dimension: 'Operational Complexity',
      aws: 'Moderate (Deep IAM policy semantics)',
      azure: 'Moderate (Enterprise tenant hierarchy)',
      gcp: 'Lower (Intuitive project & service model)',
      notes: 'GCP has simpler permission structure; AWS offers the most granular policy conditions',
    },
    {
      dimension: 'Vendor Lock-in Exposure',
      aws: 'Medium (Containerized / RDS portable)',
      azure: 'Medium (Compatible PaaS APIs)',
      gcp: 'Low-Medium (High adherence to open standards)',
      notes: 'Standard containers and Postgres/MySQL allow cross-cloud migration without code rewrite',
    },
    {
      dimension: 'Developer Ecosystem',
      aws: 'Extensive (Largest community & third-party tooling)',
      azure: 'Enterprise (.NET, GitHub & Microsoft 365 synergy)',
      gcp: 'Modern / Data-centric (Kubernetes & AI origin)',
      notes: 'AWS has the largest pool of certified developers worldwide',
    },
  ];

  // Evaluate project context to recommend best fit
  const techStack = JSON.stringify(architecture || {}).toLowerCase();
  let recommendedProvider = 'aws';
  let recommendationRationale = '';

  if (techStack.includes('.net') || techStack.includes('c#') || techStack.includes('azure') || techStack.includes('microsoft')) {
    recommendedProvider = 'azure';
    recommendationRationale =
      'Azure provides seamless native integration with enterprise Microsoft toolchains, Visual Studio, Entra ID identity federation, and cost-effective hybrid licensing.';
  } else if (techStack.includes('kubernetes') || techStack.includes('k8s') || techStack.includes('machine learning') || techStack.includes('ai') || techStack.includes('bigquery')) {
    recommendedProvider = 'gcp';
    recommendationRationale =
      'Google Cloud Platform leads in container orchestration (GKE), serverless containers (Cloud Run), and modern developer experience with competitive per-second compute billing.';
  } else {
    recommendedProvider = 'aws';
    recommendationRationale =
      'Amazon Web Services offers the most mature cloud ecosystem, deepest service portfolio, highest global availability zone density, and broadest community support for this architecture.';
  }

  const providerSummaries = {
    aws: {
      name: 'Amazon Web Services',
      advantages: [
        'Broadest and deepest service catalog with mature SLAs',
        'Largest talent pool and comprehensive third-party integrations',
        'Robust multi-AZ architecture with extensive regional availability',
        'Granular IAM security policy controls',
      ],
      disadvantages: [
        'Complex IAM and billing management',
        'Egress bandwidth pricing can scale rapidly if unmonitored',
      ],
      lockInScore: 'Medium',
    },
    azure: {
      name: 'Microsoft Azure',
      advantages: [
        'Superior integration with Microsoft enterprise ecosystems and Active Directory',
        'Attractive hybrid benefit licensing for Windows/SQL Server workloads',
        'Strong compliance and enterprise governance tooling',
      ],
      disadvantages: [
        'Portal and API experience can vary between classic and Resource Manager tools',
        'Slightly higher latency for pure non-Windows PaaS components in some regions',
      ],
      lockInScore: 'Medium',
    },
    gcp: {
      name: 'Google Cloud Platform',
      advantages: [
        'Best-in-class Kubernetes engine (GKE) and Cloud Run serverless experience',
        'Exceptional global private fiber network with Anycast IP routing',
        'Competitive sustained use discounts without upfront reservation locks',
      ],
      disadvantages: [
        'Smaller enterprise consulting and support partner network compared to AWS',
        'Fewer niche managed services compared to AWS portfolio',
      ],
      lockInScore: 'Low-Medium',
    },
  };

  return {
    costComparison,
    comparisonMatrix,
    recommendedProvider,
    recommendationRationale,
    providerSummaries,
    pricingMetadata: awsEstimate.pricingMetadata,
  };
}

module.exports = {
  compareCloudProviders,
};
