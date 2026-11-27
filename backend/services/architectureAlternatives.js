const { generateStructuredJSON } = require('./aiProviderManager');

/**
 * Computes a sensible baseline recommendation so the AI does not blindly
 * recommend microservices for every single project.
 */
function inferRecommendedStyle(prompt, analyzedRequirements) {
  const combined = `${prompt || ''} ${JSON.stringify(analyzedRequirements || {})}`.toLowerCase();

  const isEventDrivenOrBurst = /webhook|cron|batch|event-driven|irregular|burst|serverless|lambda/i.test(combined);
  const isHighScaleMultiDomain =
    (/100,000|100k|million|enterprise|multi-team|high traffic/i.test(combined) &&
      /payment|order|inventory|notification|analytics|streaming/i.test(combined));

  if (isHighScaleMultiDomain) return 'microservices';
  if (isEventDrivenOrBurst && !/long-running|websocket|heavy compute/i.test(combined)) return 'serverless';
  return 'monolithic';
}

async function generateAlternatives(prompt, analyzedRequirements = null) {
  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    const err = new Error('Prompt is required to generate architecture alternatives');
    err.statusCode = 400;
    throw err;
  }

  const baselineFit = inferRecommendedStyle(prompt, analyzedRequirements);

  const systemPrompt = `
You are a Principal Cloud Architect comparing three distinct architectural styles for a specific project:
1. Monolithic Architecture (e.g., Modular Monolith)
2. Microservices Architecture
3. Serverless Architecture

Do NOT automatically recommend Microservices for every project. Recommend the genuinely most appropriate style based on team/traffic/complexity trade-offs.
Return ONLY a valid JSON object matching this EXACT structure:
{
  "recommendedStyle": "monolithic | microservices | serverless",
  "recommendationReason": "string",
  "alternatives": [
    {
      "style": "monolithic | microservices | serverless",
      "title": "string",
      "overview": "string",
      "recommendedTechStack": ["string"],
      "advantages": ["string"],
      "disadvantages": ["string"],
      "scalabilityCharacteristics": "string",
      "maintenanceComplexity": "Low | Medium | High",
      "infrastructureConsiderations": "string",
      "estimatedRelativeCost": "Low | Medium | High",
      "suitableScenarios": ["string"]
    }
  ]
}
`;

  const userPrompt = `Product Requirements:\n${prompt.trim()}\n\nAnalyzed Context:\n${JSON.stringify(
    analyzedRequirements || {},
    null,
    2
  )}\n\nHeuristic Fit Hint (override only if strong reason): ${baselineFit}`;

  let data;
  let providerMetadata;

  try {
    const aiResult = await generateStructuredJSON({
      systemPrompt,
      userPrompt,
      temperature: 0.35,
      taskName: 'architecture-alternatives',
    });
    data = aiResult.data;
    providerMetadata = aiResult.providerMetadata;
  } catch (aiErr) {
    console.warn('[ArchitectureAlternatives] AI provider call failed or timed out. Generating deterministic architectural fallback comparison:', aiErr.message);
    data = buildFallbackAlternatives(prompt, analyzedRequirements, baselineFit);
    providerMetadata = {
      providerUsed: 'deterministic-fallback',
      displayName: 'ArchMind Architectural Engine',
      fallbackUsed: true,
      errorDetails: aiErr.message,
      timestamp: new Date().toISOString(),
    };
  }

  const alternatives = Array.isArray(data?.alternatives) && data.alternatives.length > 0
    ? data.alternatives
    : buildFallbackAlternatives(prompt, analyzedRequirements, baselineFit).alternatives;

  const recommendedStyle = ['monolithic', 'microservices', 'serverless'].includes(
    (data?.recommendedStyle || '').toLowerCase()
  )
    ? data.recommendedStyle.toLowerCase()
    : baselineFit;

  return {
    alternativesResult: {
      recommendedStyle,
      recommendationReason:
        data?.recommendationReason ||
        `Based on domain complexity and operational requirements, ${recommendedStyle} provides the optimal balance of engineering velocity, cost, and horizontal scalability.`,
      alternatives,
    },
    aiMetadata: providerMetadata,
  };
}

/**
 * Intelligent deterministic fallback comparison ensuring 100% uptime in production
 * even if third-party AI APIs experience intermittent rate limits or timeouts.
 */
function buildFallbackAlternatives(prompt, analyzedRequirements, baselineFit) {
  const isMicro = baselineFit === 'microservices';
  const isServerless = baselineFit === 'serverless';

  return {
    recommendedStyle: baselineFit,
    recommendationReason: isMicro
      ? 'Given the multi-domain scale, independent team deployment boundaries, and decoupled microservices needs, Microservices provides the highest operational autonomy and granular horizontal scalability.'
      : isServerless
      ? 'Because the application exhibits bursty or event-driven request flows, Serverless minimizes idle compute overhead and provides instant automatic concurrency scaling.'
      : 'Given the cohesive domain logic and need for fast engineering velocity with ACID transaction integrity, a Modular Monolith avoids distributed systems overhead and simplifies continuous deployment.',
    alternatives: [
      {
        style: 'monolithic',
        title: 'Modular Monolith Architecture',
        overview: 'A single unified deployable codebase structured into strictly encapsulated domain modules sharing a unified relational database.',
        recommendedTechStack: ['Node.js / Express or NestJS', 'PostgreSQL Multi-AZ', 'Redis In-Memory Cache', 'Docker'],
        advantages: [
          'Streamlined CI/CD deployment pipeline with zero distributed network overhead',
          'Guaranteed ACID transactional integrity across all domain modules',
          'Single codebase simplifies refactoring, end-to-end testing, and local developer setup',
          'Substantially lower cloud infrastructure cost and zero service mesh complexity'
        ],
        disadvantages: [
          'Scaling necessitates replicating the entire monolithic instance',
          'Risk of tight coupling over time if internal domain boundaries are breached',
          'Shared resource contention under unpredicted hotspot workloads'
        ],
        scalabilityCharacteristics: 'Horizontal replication behind an Application Load Balancer with stateless sessions stored in Redis.',
        maintenanceComplexity: 'Low',
        infrastructureConsiderations: 'Multi-AZ container or VM deployment with managed relational database and read replicas.',
        estimatedRelativeCost: 'Low',
        suitableScenarios: [
          'Small to medium-sized engineering teams (< 15 engineers)',
          'Early-stage product launch requiring rapid feature iteration',
          'Domain models requiring strict cross-entity transactional guarantees'
        ]
      },
      {
        style: 'microservices',
        title: 'Decoupled Microservices Architecture',
        overview: 'Independently deployable, single-purpose services communicating asynchronously via message brokers and synchronously via an API Gateway.',
        recommendedTechStack: ['Go / Node.js / FastAPI', 'Kong / AWS API Gateway', 'Apache Kafka / RabbitMQ', 'PostgreSQL / MongoDB per service', 'Kubernetes (EKS/GKE)'],
        advantages: [
          'Autonomous deployment and independent release lifecycles across product teams',
          'Targeted horizontal autoscaling for individual bottleneck services',
          'High fault isolation preventing single-service failures from cascading',
          'Freedom to adopt specialized polyglot datastores tailored per domain'
        ],
        disadvantages: [
          'Cross-service consistency requires eventual consistency and Saga orchestrators',
          'Network serialization latency and distributed debugging complexity',
          'Substantial infrastructure overhead (Service Mesh, OpenTelemetry, Jaeger)'
        ],
        scalabilityCharacteristics: 'Granular Kubernetes Horizontal Pod Autoscaling based on CPU, memory, and message queue lag.',
        maintenanceComplexity: 'High',
        infrastructureConsiderations: 'Managed Kubernetes clusters, distributed tracing, decentralized secrets, and multi-tenant message brokers.',
        estimatedRelativeCost: 'High',
        suitableScenarios: [
          'Large multi-team engineering organizations (> 20 engineers)',
          'High-throughput platforms with asymmetric traffic across services',
          'Mission-critical systems requiring zero-downtime independent rolling deploys'
        ]
      },
      {
        style: 'serverless',
        title: 'Event-Driven Serverless Architecture',
        overview: 'Ephemeral, event-triggered stateless compute functions integrated natively with managed cloud message queues and managed serverless datastores.',
        recommendedTechStack: ['AWS Lambda / Cloud Functions', 'Amazon EventBridge / SQS', 'DynamoDB / PlanetScale', 'CloudFront CDN Edge'],
        advantages: [
          'Zero idle infrastructure expense with true pay-per-execution billing',
          'Native cloud-managed scaling from zero to tens of thousands of concurrent invocations',
          'Completely eliminates server patching, OS maintenance, and capacity planning',
          'Tight seamless integration with cloud events and object storage triggers'
        ],
        disadvantages: [
          'Cold start latency spikes during burst traffic spikes or infrequently run functions',
          'Strict execution timeout constraints (typically 15 minutes)',
          'Cloud vendor lock-in to proprietary trigger formats and IAM policies'
        ],
        scalabilityCharacteristics: 'Fully automated instantaneous concurrency scaling handled directly by cloud provider control planes.',
        maintenanceComplexity: 'Medium',
        infrastructureConsiderations: 'Infrastructure as Code managed via Terraform or Serverless Framework with CloudWatch observability.',
        estimatedRelativeCost: 'Medium',
        suitableScenarios: [
          'Irregular, bursty, webhook-driven, or batch processing pipelines',
          'Rapid lean prototypes with unpredictable traffic profiles',
          'Lightweight REST endpoints and background asynchronous workflows'
        ]
      }
    ]
  };
}

module.exports = {
  generateAlternatives,
  inferRecommendedStyle,
};
