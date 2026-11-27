/**
 * Cloud Service Mapper
 * Maps architecture components to AWS, Azure, GCP, or self-hosted configurations.
 */
const { CLOUD_PROVIDERS } = require('./cloudProviderService');

/**
 * Heuristics-based service mapping rule table
 */
const MAPPING_RULES = [
  // Web / Frontend
  {
    matches: (comp) => {
      const text = `${comp.name} ${comp.technology || ''} ${comp.tier || ''}`.toLowerCase();
      return text.includes('react') || text.includes('frontend') || text.includes('client') || text.includes('next') || text.includes('ui');
    },
    category: 'frontend',
    aws: { id: 'cloudfront', name: 'Amazon CloudFront + S3 (Static Web Hosting)', tier: 'Serverless/Edge', rationale: 'Global edge distribution with high availability and low latency asset delivery' },
    azure: { id: 'frontdoor', name: 'Azure Front Door + Blob Static Website', tier: 'Serverless/Edge', rationale: 'Unified global CDN, WAF, and secure static asset hosting' },
    gcp: { id: 'cloudcdn', name: 'Cloud CDN + Cloud Storage', tier: 'Serverless/Edge', rationale: 'Global Anycast IP content delivery with high cache hit ratios' },
    alternatives: ['Compute Engine / VM NGINX container', 'AWS Amplify / Azure Static Web Apps'],
  },

  // API Gateway
  {
    matches: (comp) => {
      const text = `${comp.name} ${comp.technology || ''} ${comp.tier || ''}`.toLowerCase();
      return text.includes('gateway') || text.includes('proxy') || text.includes('ingress');
    },
    category: 'networking',
    aws: { id: 'alb', name: 'Application Load Balancer (ALB) / API Gateway', tier: 'Managed Networking', rationale: 'High-throughput Layer 7 routing with SSL termination and health probes' },
    azure: { id: 'loadbalancer', name: 'Azure Application Gateway / API Management', tier: 'Managed Networking', rationale: 'Application-level routing, URL path-based rules, and SSL offloading' },
    gcp: { id: 'cloudloadbalancer', name: 'Cloud Load Balancing / API Gateway', tier: 'Managed Networking', rationale: 'Single Anycast IP global load balancer with integrated DDoS protection' },
    alternatives: ['NGINX Ingress Controller', 'Kong Gateway self-hosted'],
  },

  // Backend Application Services
  {
    matches: (comp) => {
      const text = `${comp.name} ${comp.technology || ''} ${comp.tier || ''}`.toLowerCase();
      return text.includes('backend') || text.includes('service') || text.includes('api') || text.includes('node') || text.includes('express') || text.includes('python') || text.includes('fastapi');
    },
    category: 'compute',
    aws: { id: 'ecs', name: 'Amazon ECS (Fargate Serverless Containers)', tier: 'Container PaaS', rationale: 'Serverless container execution without managing EC2 underlying instances' },
    azure: { id: 'appservice', name: 'Azure App Service / Container Apps', tier: 'Container PaaS', rationale: 'Managed container runtime with automatic scaling and zero-downtime deployments' },
    gcp: { id: 'cloudrun', name: 'Google Cloud Run', tier: 'Serverless Container', rationale: 'Scales from zero to thousands of concurrent requests with sub-second spin-up' },
    alternatives: ['Amazon EC2 / Azure VM', 'EKS / AKS / GKE (Managed Kubernetes)'],
  },

  // Relational Database
  {
    matches: (comp) => {
      const text = `${comp.name} ${comp.technology || ''} ${comp.tier || ''}`.toLowerCase();
      return text.includes('postgres') || text.includes('sql') || text.includes('mysql') || text.includes('relational');
    },
    category: 'database',
    aws: { id: 'rds', name: 'Amazon RDS for PostgreSQL/MySQL (Multi-AZ)', tier: 'Managed Database', rationale: 'Automated backups, synchronous failover replication, and read replicas' },
    azure: { id: 'azuresql', name: 'Azure Database for PostgreSQL / Azure SQL', tier: 'Managed Database', rationale: 'Built-in high availability, intelligent performance tuning, and automated backups' },
    gcp: { id: 'cloudsql', name: 'Google Cloud SQL (PostgreSQL/MySQL)', tier: 'Managed Database', rationale: 'Fully managed relational DB with automatic storage scaling and 99.95% SLA' },
    alternatives: ['Self-hosted DB on VM/Persistent Disk', 'Amazon Aurora / Azure Cosmos DB for PostgreSQL'],
  },

  // Document / NoSQL Database
  {
    matches: (comp) => {
      const text = `${comp.name} ${comp.technology || ''} ${comp.tier || ''}`.toLowerCase();
      return text.includes('mongo') || text.includes('nosql') || text.includes('dynamo') || text.includes('document');
    },
    category: 'database',
    aws: { id: 'dynamodb', name: 'Amazon DynamoDB / DocumentDB', tier: 'Managed NoSQL', rationale: 'Single-digit millisecond latency at any scale with on-demand capacity' },
    azure: { id: 'cosmosdb', name: 'Azure Cosmos DB (MongoDB API)', tier: 'Managed NoSQL', rationale: 'Turnkey global distribution with SLA-backed 99.999% availability' },
    gcp: { id: 'firestore', name: 'Google Cloud Firestore / MongoDB Atlas', tier: 'Managed NoSQL', rationale: 'ACID transactions, serverless autoscaling, and real-time syncing' },
    alternatives: ['MongoDB Atlas Dedicated Cluster', 'Self-hosted MongoDB on Compute Engine/EC2'],
  },

  // Cache
  {
    matches: (comp) => {
      const text = `${comp.name} ${comp.technology || ''} ${comp.tier || ''}`.toLowerCase();
      return text.includes('redis') || text.includes('cache') || text.includes('memcached');
    },
    category: 'caching',
    aws: { id: 'elasticache', name: 'Amazon ElastiCache for Redis', tier: 'In-Memory Cache', rationale: 'Sub-millisecond latency caching for session management and query acceleration' },
    azure: { id: 'rediscache', name: 'Azure Cache for Redis', tier: 'In-Memory Cache', rationale: 'High-throughput data cache with data persistence and automated clustering' },
    gcp: { id: 'memorystore', name: 'Google Cloud Memorystore for Redis', tier: 'In-Memory Cache', rationale: 'Fully managed in-memory service integrated with VPC private service access' },
    alternatives: ['Self-hosted Redis container', 'Redis Enterprise Cloud'],
  },

  // Queue / Messaging
  {
    matches: (comp) => {
      const text = `${comp.name} ${comp.technology || ''} ${comp.tier || ''}`.toLowerCase();
      return text.includes('queue') || text.includes('kafka') || text.includes('rabbitmq') || text.includes('message') || text.includes('pubsub');
    },
    category: 'messaging',
    aws: { id: 'sqs', name: 'Amazon SQS & SNS', tier: 'Managed Messaging', rationale: 'Decoupled asynchronous processing with dead-letter queueing and deduplication' },
    azure: { id: 'servicebus', name: 'Azure Service Bus', tier: 'Managed Messaging', rationale: 'Enterprise message broker with advanced pub/sub topics and dead-letter queues' },
    gcp: { id: 'pubsub', name: 'Google Cloud Pub/Sub', tier: 'Managed Messaging', rationale: 'Global messaging backbone with automatic scaling and zero provisioning' },
    alternatives: ['Self-hosted RabbitMQ on VM', 'Apache Kafka on Kubernetes'],
  },

  // Object Storage
  {
    matches: (comp) => {
      const text = `${comp.name} ${comp.technology || ''} ${comp.tier || ''}`.toLowerCase();
      return text.includes('storage') || text.includes('s3') || text.includes('blob') || text.includes('upload') || text.includes('bucket');
    },
    category: 'storage',
    aws: { id: 's3', name: 'Amazon S3 Standard', tier: 'Object Storage', rationale: 'Eleven 9s (99.999999999%) durability with lifecycle policies and SSE encryption' },
    azure: { id: 'blob', name: 'Azure Blob Storage', tier: 'Object Storage', rationale: 'Tiered storage (Hot/Cool/Archive) with immutable storage and soft-delete' },
    gcp: { id: 'cloudstorage', name: 'Google Cloud Storage', tier: 'Object Storage', rationale: 'Worldwide access with instant retrieval and customer-managed encryption keys' },
    alternatives: ['MinIO self-hosted object storage', 'Cloudflare R2'],
  },
];

/**
 * Maps an architecture to a selected cloud provider.
 */
function mapArchitectureToCloud(architecture, provider = 'aws', overrides = []) {
  const targetProvider = CLOUD_PROVIDERS[provider] ? provider : 'aws';
  const components = [];

  // Extract from HLD components
  if (Array.isArray(architecture?.hld?.components)) {
    architecture.hld.components.forEach((c, idx) => {
      components.push({
        id: c.id || `comp-${idx + 1}`,
        name: c.name || `Component ${idx + 1}`,
        technology: c.technology || '',
        tier: c.tier || 'application',
        description: c.description || '',
      });
    });
  }

  // Fallback to diagramData nodes if HLD components empty
  if (components.length === 0 && Array.isArray(architecture?.diagramData?.nodes)) {
    architecture.diagramData.nodes.forEach((n, idx) => {
      components.push({
        id: n.id || `node-${idx + 1}`,
        name: n.data?.label || n.data?.name || `Node ${idx + 1}`,
        technology: n.data?.technology || '',
        tier: n.data?.category || 'compute',
        description: n.data?.description || '',
      });
    });
  }

  // Ensure default baseline components exist if none found
  if (components.length === 0) {
    components.push(
      { id: 'web-app', name: 'Web Client', technology: 'React', tier: 'frontend', description: 'Single Page Web Application' },
      { id: 'api-service', name: 'Backend API Service', technology: 'Node.js/Express', tier: 'backend', description: 'REST API core backend' },
      { id: 'primary-db', name: 'Primary Database', technology: 'PostgreSQL', tier: 'database', description: 'Main transactional datastore' }
    );
  }

  // Create override lookup
  const overrideMap = new Map();
  if (Array.isArray(overrides)) {
    overrides.forEach((o) => {
      if (o.componentId) overrideMap.set(o.componentId, o);
    });
  }

  // Map each component
  const serviceMappings = components.map((comp) => {
    // Check manual override first
    if (overrideMap.has(comp.id)) {
      const ov = overrideMap.get(comp.id);
      return {
        componentId: comp.id,
        componentName: comp.name,
        originalTechnology: comp.technology,
        category: ov.category || 'compute',
        mappedServiceId: ov.mappedServiceId || 'custom',
        mappedServiceName: ov.mappedServiceName || 'Custom Service',
        provider: ov.isSelfHosted ? 'self-hosted' : targetProvider,
        tier: ov.tier || 'Custom',
        rationale: ov.rationale || 'User-specified service configuration',
        alternatives: ov.alternatives || [],
        dependencies: ov.dependencies || [],
        isSelfHosted: Boolean(ov.isSelfHosted),
        configurationRecommendation: ov.configurationRecommendation || 'Custom user configuration',
      };
    }

    // Match rule
    const rule = MAPPING_RULES.find((r) => r.matches(comp));
    const providerMapping = rule ? rule[targetProvider] : null;

    if (providerMapping) {
      return {
        componentId: comp.id,
        componentName: comp.name,
        originalTechnology: comp.technology,
        category: rule.category,
        mappedServiceId: providerMapping.id,
        mappedServiceName: providerMapping.name,
        provider: targetProvider,
        tier: providerMapping.tier,
        rationale: providerMapping.rationale,
        alternatives: rule.alternatives || [],
        dependencies: getInferredDependencies(comp, components),
        isSelfHosted: false,
        configurationRecommendation: getConfigurationRecommendation(rule.category, targetProvider),
      };
    }

    // Default general compute
    return {
      componentId: comp.id,
      componentName: comp.name,
      originalTechnology: comp.technology,
      category: 'compute',
      mappedServiceId: targetProvider === 'aws' ? 'ecs' : targetProvider === 'azure' ? 'appservice' : 'cloudrun',
      mappedServiceName:
        targetProvider === 'aws'
          ? 'Amazon ECS (Fargate)'
          : targetProvider === 'azure'
          ? 'Azure App Service'
          : 'Google Cloud Run',
      provider: targetProvider,
      tier: 'Container Runtime',
      rationale: 'Managed container environment for customized application services',
      alternatives: ['Virtual Machine Instance', 'Serverless Functions'],
      dependencies: getInferredDependencies(comp, components),
      isSelfHosted: false,
      configurationRecommendation: '0.5 vCPU, 1 GB RAM baseline with autoscaling up to 5 instances',
    };
  });

  return {
    provider: targetProvider,
    providerName: CLOUD_PROVIDERS[targetProvider].name,
    totalComponents: serviceMappings.length,
    serviceMappings,
  };
}

function getInferredDependencies(comp, allComps) {
  const deps = [];
  const text = `${comp.name} ${comp.tier}`.toLowerCase();
  
  if (text.includes('frontend') || text.includes('client')) {
    const api = allComps.find((c) => `${c.name} ${c.tier}`.toLowerCase().includes('backend') || `${c.name}`.toLowerCase().includes('api'));
    if (api) deps.push(api.name);
  } else if (text.includes('backend') || text.includes('service') || text.includes('api')) {
    const db = allComps.find((c) => `${c.name} ${c.tier}`.toLowerCase().includes('db') || `${c.name}`.toLowerCase().includes('database'));
    if (db) deps.push(db.name);
    const cache = allComps.find((c) => `${c.name} ${c.tier}`.toLowerCase().includes('redis') || `${c.name}`.toLowerCase().includes('cache'));
    if (cache) deps.push(cache.name);
  }
  return deps;
}

function getConfigurationRecommendation(category, provider) {
  switch (category) {
    case 'frontend':
      return 'Edge CDN caching with gzip/brotli compression enabled and TLS 1.3 enforcement';
    case 'networking':
      return 'Multi-AZ application load balancer with health checks and HTTP/2 support';
    case 'compute':
      return provider === 'aws'
        ? 'Fargate tasks with 1 vCPU, 2GB RAM; Min: 2, Max: 10 auto-scaling on 70% CPU target'
        : 'Auto-scaling instances across 2 availability zones; Min: 2, Max: 10';
    case 'database':
      return 'Multi-AZ replica deployment with automated daily snapshots and 7-day point-in-time recovery';
    case 'caching':
      return 'Cluster mode with 1 primary and 1 read replica across distinct availability zones';
    case 'messaging':
      return 'Standard FIFO queue with dead-letter queue (DLQ) configured for 5 retries';
    case 'storage':
      return 'Standard tier with server-side AES-256 encryption and 30-day lifecycle transition to cold tier';
    default:
      return 'Standard managed cloud deployment';
  }
}

module.exports = {
  mapArchitectureToCloud,
  MAPPING_RULES,
};
