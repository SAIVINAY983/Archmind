/**
 * Cloud Provider Service
 * Service catalogs, capabilities, region definitions, and pricing rate cards
 * for AWS, Azure, and Google Cloud Platform.
 */

const CLOUD_PROVIDERS = {
  aws: {
    id: 'aws',
    name: 'Amazon Web Services',
    shortName: 'AWS',
    badgeColor: '#FF9900',
    defaultRegion: 'us-east-1',
    regions: [
      { id: 'us-east-1', name: 'US East (N. Virginia)', multiplier: 1.0 },
      { id: 'us-west-2', name: 'US West (Oregon)', multiplier: 1.02 },
      { id: 'eu-west-1', name: 'Europe (Ireland)', multiplier: 1.08 },
      { id: 'ap-southeast-1', name: 'Asia Pacific (Singapore)', multiplier: 1.12 },
    ],
    services: {
      // Compute
      ec2: { id: 'ec2', name: 'Amazon EC2', category: 'compute', type: 'Virtual Machines', unit: 'instance-hour', baseHourly: 0.0416, desc: 'Elastic Compute Cloud scalable virtual servers' },
      lambda: { id: 'lambda', name: 'AWS Lambda', category: 'compute', type: 'Serverless Functions', unit: 'million-requests', baseUnitCost: 0.20, desc: 'Serverless event-driven computing' },
      ecs: { id: 'ecs', name: 'Amazon ECS (Fargate)', category: 'compute', type: 'Containers', unit: 'vCPU-hour', baseHourly: 0.04048, desc: 'Fully managed container orchestration service' },
      eks: { id: 'eks', name: 'Amazon EKS', category: 'compute', type: 'Kubernetes', unit: 'cluster-hour', baseHourly: 0.10, desc: 'Managed Kubernetes service' },
      
      // Storage
      s3: { id: 's3', name: 'Amazon S3', category: 'storage', type: 'Object Storage', unit: 'GB-month', baseUnitCost: 0.023, desc: 'Scalable cloud object storage' },
      ebs: { id: 'ebs', name: 'Amazon EBS (gp3)', category: 'storage', type: 'Block Storage', unit: 'GB-month', baseUnitCost: 0.08, desc: 'High performance block storage' },
      
      // Database
      rds: { id: 'rds', name: 'Amazon RDS (PostgreSQL/MySQL)', category: 'database', type: 'Relational Database', unit: 'instance-hour', baseHourly: 0.068, desc: 'Managed relational database engine' },
      dynamodb: { id: 'dynamodb', name: 'Amazon DynamoDB', category: 'database', type: 'NoSQL Database', unit: 'million-writes', baseUnitCost: 1.25, desc: 'Serverless key-value and document database' },
      
      // Caching & In-Memory
      elasticache: { id: 'elasticache', name: 'Amazon ElastiCache (Redis)', category: 'caching', type: 'In-Memory Cache', unit: 'cache.t4g.small-hour', baseHourly: 0.034, desc: 'Managed in-memory Redis/Memcached cache' },
      
      // Networking & CDN
      cloudfront: { id: 'cloudfront', name: 'Amazon CloudFront', category: 'networking', type: 'CDN', unit: 'GB-transfer', baseUnitCost: 0.085, desc: 'Global content delivery network' },
      alb: { id: 'alb', name: 'Application Load Balancer', category: 'networking', type: 'Load Balancer', unit: 'hour', baseHourly: 0.0225, desc: 'Layer 7 HTTP/HTTPS traffic distribution' },
      vpc: { id: 'vpc', name: 'Amazon VPC & NAT Gateway', category: 'networking', type: 'Virtual Network', unit: 'nat-hour', baseHourly: 0.045, desc: 'Isolated cloud network environment' },
      
      // Messaging & Queues
      sqs: { id: 'sqs', name: 'Amazon SQS', category: 'messaging', type: 'Message Queue', unit: 'million-requests', baseUnitCost: 0.40, desc: 'Fully managed message queuing service' },
      sns: { id: 'sns', name: 'Amazon SNS', category: 'messaging', type: 'Pub/Sub Messaging', unit: 'million-publishes', baseUnitCost: 0.50, desc: 'High-throughput pub/sub messaging' },
      
      // Monitoring & Observability
      cloudwatch: { id: 'cloudwatch', name: 'Amazon CloudWatch', category: 'monitoring', type: 'Logging & Metrics', unit: 'GB-ingestion', baseUnitCost: 0.50, desc: 'Infrastructure metrics, logs, and alarms' },
      
      // Security & Identity
      iam: { id: 'iam', name: 'AWS IAM & Cognito', category: 'security', type: 'Identity & Access', unit: 'MAU', baseUnitCost: 0.0055, desc: 'Access management and user identity authentication' },
      secretsmanager: { id: 'secretsmanager', name: 'AWS Secrets Manager', category: 'security', type: 'Key Management', unit: 'secret-month', baseUnitCost: 0.40, desc: 'Secret rotation, encryption, and lifecycle management' },
    },
  },

  azure: {
    id: 'azure',
    name: 'Microsoft Azure',
    shortName: 'Azure',
    badgeColor: '#0089D6',
    defaultRegion: 'eastus',
    regions: [
      { id: 'eastus', name: 'East US', multiplier: 1.0 },
      { id: 'westus2', name: 'West US 2', multiplier: 1.03 },
      { id: 'westeurope', name: 'West Europe', multiplier: 1.07 },
      { id: 'southeastasia', name: 'Southeast Asia', multiplier: 1.11 },
    ],
    services: {
      // Compute
      vms: { id: 'vms', name: 'Azure Virtual Machines', category: 'compute', type: 'Virtual Machines', unit: 'vm-hour', baseHourly: 0.0416, desc: 'On-demand Linux and Windows virtual compute' },
      functions: { id: 'functions', name: 'Azure Functions', category: 'compute', type: 'Serverless Functions', unit: 'million-executions', baseUnitCost: 0.20, desc: 'Serverless event-driven code execution' },
      appservice: { id: 'appservice', name: 'Azure App Service', category: 'compute', type: 'PaaS Web Apps', unit: 'plan-hour', baseHourly: 0.038, desc: 'Fully managed web application hosting' },
      aks: { id: 'aks', name: 'Azure Kubernetes Service (AKS)', category: 'compute', type: 'Kubernetes', unit: 'cluster-hour', baseHourly: 0.10, desc: 'Managed Kubernetes container orchestration' },

      // Storage
      blob: { id: 'blob', name: 'Azure Blob Storage', category: 'storage', type: 'Object Storage', unit: 'GB-month', baseUnitCost: 0.022, desc: 'Massively scalable object storage' },
      manageddisks: { id: 'manageddisks', name: 'Azure Managed Disks', category: 'storage', type: 'Block Storage', unit: 'GB-month', baseUnitCost: 0.078, desc: 'Persistent block storage for VMs' },

      // Database
      azuresql: { id: 'azuresql', name: 'Azure SQL Database', category: 'database', type: 'Relational Database', unit: 'vCore-hour', baseHourly: 0.065, desc: 'Intelligent, scalable cloud database service' },
      cosmosdb: { id: 'cosmosdb', name: 'Azure Cosmos DB', category: 'database', type: 'NoSQL Database', unit: '100 RU/s-hour', baseHourly: 0.008, desc: 'Globally distributed multi-model NoSQL database' },

      // Caching
      rediscache: { id: 'rediscache', name: 'Azure Cache for Redis', category: 'caching', type: 'In-Memory Cache', unit: 'instance-hour', baseHourly: 0.033, desc: 'High-throughput in-memory data store' },

      // Networking & CDN
      frontdoor: { id: 'frontdoor', name: 'Azure Front Door / CDN', category: 'networking', type: 'CDN & Global Ingress', unit: 'GB-transfer', baseUnitCost: 0.081, desc: 'Global Web Application routing and CDN' },
      loadbalancer: { id: 'loadbalancer', name: 'Azure Load Balancer', category: 'networking', type: 'Load Balancer', unit: 'hour', baseHourly: 0.025, desc: 'Ultra-low latency Layer 4 load balancing' },
      vnet: { id: 'vnet', name: 'Azure Virtual Network & NAT', category: 'networking', type: 'Virtual Network', unit: 'nat-hour', baseHourly: 0.045, desc: 'Isolated virtual networks and subnetting' },

      // Messaging
      servicebus: { id: 'servicebus', name: 'Azure Service Bus', category: 'messaging', type: 'Message Queue & PubSub', unit: 'million-messages', baseUnitCost: 0.45, desc: 'Reliable cloud messaging as a service' },

      // Monitoring
      monitor: { id: 'monitor', name: 'Azure Monitor & Log Analytics', category: 'monitoring', type: 'Logging & Metrics', unit: 'GB-ingestion', baseUnitCost: 0.52, desc: 'Full-stack observability and application insights' },

      // Security
      entraid: { id: 'entraid', name: 'Microsoft Entra ID (Azure AD)', category: 'security', type: 'Identity & Access', unit: 'MAU', baseUnitCost: 0.0055, desc: 'Universal enterprise identity platform' },
      keyvault: { id: 'keyvault', name: 'Azure Key Vault', category: 'security', type: 'Key Management', unit: '10k-ops', baseUnitCost: 0.03, desc: 'Safeguard cryptographic keys and secrets' },
    },
  },

  gcp: {
    id: 'gcp',
    name: 'Google Cloud Platform',
    shortName: 'GCP',
    badgeColor: '#4285F4',
    defaultRegion: 'us-central1',
    regions: [
      { id: 'us-central1', name: 'Iowa (us-central1)', multiplier: 1.0 },
      { id: 'us-east4', name: 'N. Virginia (us-east4)', multiplier: 1.02 },
      { id: 'europe-west1', name: 'Belgium (europe-west1)', multiplier: 1.06 },
      { id: 'asia-southeast1', name: 'Singapore (asia-southeast1)', multiplier: 1.10 },
    ],
    services: {
      // Compute
      computeengine: { id: 'computeengine', name: 'Google Compute Engine', category: 'compute', type: 'Virtual Machines', unit: 'vm-hour', baseHourly: 0.0388, desc: 'Scalable, high-performance virtual machines' },
      cloudrun: { id: 'cloudrun', name: 'Google Cloud Run', category: 'compute', type: 'Serverless Containers', unit: 'vCPU-hour', baseHourly: 0.036, desc: 'Fully managed serverless container runtime' },
      cloudfunctions: { id: 'cloudfunctions', name: 'Google Cloud Functions', category: 'compute', type: 'Serverless Functions', unit: 'million-invocations', baseUnitCost: 0.20, desc: 'Event-driven serverless compute platform' },
      gke: { id: 'gke', name: 'Google Kubernetes Engine (GKE)', category: 'compute', type: 'Kubernetes', unit: 'cluster-hour', baseHourly: 0.10, desc: 'Industry-leading managed Kubernetes service' },

      // Storage
      cloudstorage: { id: 'cloudstorage', name: 'Google Cloud Storage', category: 'storage', type: 'Object Storage', unit: 'GB-month', baseUnitCost: 0.020, desc: 'Unified object storage with worldwide edge points' },
      persistentdisk: { id: 'persistentdisk', name: 'Persistent Disk (pd-balanced)', category: 'storage', type: 'Block Storage', unit: 'GB-month', baseUnitCost: 0.08, desc: 'Durable block storage attached to instances' },

      // Database
      cloudsql: { id: 'cloudsql', name: 'Google Cloud SQL', category: 'database', type: 'Relational Database', unit: 'instance-hour', baseHourly: 0.062, desc: 'Fully managed relational database for MySQL, PostgreSQL, SQL Server' },
      firestore: { id: 'firestore', name: 'Google Cloud Firestore', category: 'database', type: 'NoSQL Database', unit: 'million-reads', baseUnitCost: 0.60, desc: 'Scalable serverless document database' },

      // Caching
      memorystore: { id: 'memorystore', name: 'Google Cloud Memorystore (Redis)', category: 'caching', type: 'In-Memory Cache', unit: 'instance-hour', baseHourly: 0.032, desc: 'In-memory data store service for Redis' },

      // Networking & CDN
      cloudcdn: { id: 'cloudcdn', name: 'Google Cloud CDN', category: 'networking', type: 'CDN', unit: 'GB-transfer', baseUnitCost: 0.080, desc: 'Low-latency global web and video content delivery' },
      cloudloadbalancer: { id: 'cloudloadbalancer', name: 'Cloud Load Balancing', category: 'networking', type: 'Load Balancer', unit: 'hour', baseHourly: 0.025, desc: 'Global Anycast Layer 7/Layer 4 load balancing' },
      vpcnetwork: { id: 'vpcnetwork', name: 'Cloud NAT & VPC', category: 'networking', type: 'Virtual Network', unit: 'nat-hour', baseHourly: 0.045, desc: 'Software-defined global Virtual Private Cloud' },

      // Messaging
      pubsub: { id: 'pubsub', name: 'Google Cloud Pub/Sub', category: 'messaging', type: 'Message Queue & Stream', unit: 'million-messages', baseUnitCost: 0.40, desc: 'Asynchronous and scalable global messaging service' },

      // Monitoring
      cloudmonitoring: { id: 'cloudmonitoring', name: 'Cloud Monitoring & Logging', category: 'monitoring', type: 'Logging & Metrics', unit: 'GB-ingestion', baseUnitCost: 0.50, desc: 'Integrated observability, metrics, and tracing' },

      // Security
      secretmanager: { id: 'secretmanager', name: 'Google Secret Manager', category: 'security', type: 'Key Management', unit: '10k-accesses', baseUnitCost: 0.03, desc: 'Centralized secret management and auditing' },
      cloudiam: { id: 'cloudiam', name: 'Cloud IAM & Identity Platform', category: 'security', type: 'Identity & Access', unit: 'MAU', baseUnitCost: 0.0055, desc: 'Fine-grained access control and user authentication' },
    },
  },
};

/**
 * Returns metadata describing the pricing data sources, assumptions, and disclaimer.
 */
function getPricingMetadata(provider = 'aws', region = null) {
  const prov = CLOUD_PROVIDERS[provider] || CLOUD_PROVIDERS.aws;
  const reg = prov.regions.find((r) => r.id === region) || prov.regions[0];

  return {
    provider: prov.name,
    providerId: prov.id,
    region: reg.name,
    regionId: reg.id,
    currency: 'USD',
    source: 'Public Cloud Standard Rate Cards (US/EU/APAC Baseline, Q4 2025/2026)',
    lastUpdated: '2026-02-15T00:00:00Z',
    status: 'Indicative Estimate',
    disclaimer:
      'Estimates are indicative calculations based on standard on-demand public rate cards. Actual invoices depend on usage patterns, sustained use discounts, reserved instances, data transfer ingress/egress variance, and local tax rates. Never treat estimates as guaranteed billing amounts.',
    excludedCosts: [
      'Applicable local and state sales taxes / VAT',
      'Third-party domain registrations and external SSL certificates',
      'Premium enterprise technical support plans (AWS Business Support, Azure Premier, GCP Enterprise Support)',
      'Cross-region data transfer egress spikes beyond stated estimates',
    ],
  };
}

module.exports = {
  CLOUD_PROVIDERS,
  getPricingMetadata,
};
