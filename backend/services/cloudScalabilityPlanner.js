/**
 * Cloud Scalability & Reliability Planner
 * Evaluates architectural elasticity, autoscaling triggers, and models
 * hypothetical traffic scenarios (1x, 2x, 5x, 10x).
 */

function planScalabilityScenarios(architecture, provider = 'aws') {
  const prov = (provider || 'aws').toLowerCase();

  const scenarios = [
    {
      multiplier: '1x',
      title: 'Normal Baseline Traffic',
      trafficVolume: '~50,000 active monthly users (2M monthly requests)',
      potentialBottlenecks: 'Minimal; standard provisioned resources easily absorb nominal steady-state load.',
      infrastructureTopology: {
        compute: '2 container tasks / instances across 2 Availability Zones',
        database: '1 Primary instance + Multi-AZ synchronous standby',
        caching: 'Single node Redis cache (t4g.small / 1.5 GB)',
        loadBalancer: '1 Application Load Balancer with round-robin distribution',
      },
      recommendedChanges: 'Maintain active health probes and CPU threshold alerts at 75%.',
      costImpact: 'Baseline spend (~$180 - $220 / month)',
      reliabilityRating: '99.9% availability SLA',
    },
    {
      multiplier: '2x',
      title: 'Traffic Surge (Marketing Campaign / Morning Peak)',
      trafficVolume: '~100,000 active monthly users (4M monthly requests)',
      potentialBottlenecks: 'CPU spikes on container tasks; elevated read queries on primary database.',
      infrastructureTopology: {
        compute: 'Autoscaling group scales horizontally from 2 to 4 container tasks',
        database: 'Existing Primary DB instance sufficient (CPU utilization ~45-55%)',
        caching: 'Increase Redis cache memory hit ratio; cache TTL tuned to 300s',
        loadBalancer: 'ALB seamlessly distributes elevated connection pool',
      },
      recommendedChanges: 'Configure target tracking autoscaling policy based on average CPU > 70% or 1000 requests/target.',
      costImpact: '+$40 - $60 / month (+25% increase)',
      reliabilityRating: '99.95% availability with automated horizontal elasticity',
    },
    {
      multiplier: '5x',
      title: 'High Peak Event (Flash Sale / Product Launch)',
      trafficVolume: '~250,000 active monthly users (10M monthly requests)',
      potentialBottlenecks: 'Database connection exhaustion; IOPS limits on primary database; write queue delays.',
      infrastructureTopology: {
        compute: '8 - 12 container tasks running across 3 Availability Zones',
        database: '1 Primary Writer + 2 Read Replicas with read-write query splitting',
        caching: 'Redis Cluster with 2 nodes (primary + replica) and read offloading',
        messaging: 'SQS / PubSub buffering asynchronous notifications and order processing',
      },
      recommendedChanges: 'Implement database connection pooling (AWS RDS Proxy / PgBouncer); route all SELECT queries to Read Replicas.',
      costImpact: '+$200 - $280 / month (~2x baseline spend)',
      reliabilityRating: '99.99% availability with zero database connection lockups',
    },
    {
      multiplier: '10x',
      title: 'Hyper-Scale Traffic (Viral Adoption / Enterprise Scale)',
      trafficVolume: '~500,000+ active monthly users (20M+ monthly requests)',
      potentialBottlenecks: 'Monolithic database write locks; network bandwidth saturation; external API rate limits.',
      infrastructureTopology: {
        compute: '20+ auto-scaled serverless container instances across multi-region edge points',
        database: 'Aurora Global Database / Distributed multi-region active-passive or sharded database',
        caching: 'ElastiCache Redis Multi-AZ cluster with cluster mode enabled (sharding)',
        edge: 'Aggressive edge caching on CloudFront/CDN for 85%+ static and API response hit ratio',
      },
      recommendedChanges: 'Deconstruct transactional writes into event-driven message queues; adopt CQRS and database read-replica auto-scaling.',
      costImpact: '+$550 - $750 / month (~3.5x - 4x baseline spend)',
      reliabilityRating: 'Enterprise resilience with automatic regional failover',
    },
  ];

  const architecturalStrategies = [
    {
      name: 'Horizontal Auto-Scaling',
      status: 'Recommended',
      description: 'Scale stateless application containers dynamically based on real-time metrics rather than over-provisioning large static servers.',
      trigger: 'Target Tracking: Average CPU > 70% or Target Response Time > 250ms',
    },
    {
      name: 'Database Read Replicas & Connection Pooling',
      status: 'Critical for >2x traffic',
      description: 'Separate read queries from write transactions. Utilize RDS Proxy or PgBouncer to prevent thread starvation under sudden connection spikes.',
      trigger: 'Read IOPS > 70% of provisioned capacity or Connection Count > 80% of max_connections',
    },
    {
      name: 'Asynchronous Decoupling via Queues',
      status: 'Implemented',
      description: 'Offload long-running operations (email sending, image processing, analytics) to background worker queues to keep API latency under 100ms.',
      trigger: 'Queue depth > 50 messages triggers worker container scale-up',
    },
    {
      name: 'Multi-AZ High Availability',
      status: 'Standard',
      description: 'Distribute all compute and database components across at least 2 distinct physical Availability Zones within the cloud region.',
      trigger: 'Automated health probe failover (<30 second recovery)',
    },
  ];

  return {
    provider: prov,
    scenarios,
    architecturalStrategies,
    disclaimer:
      'Scalability plans represent hypothetical architectural capacity planning models based on standard scaling dynamics. They are not empirical benchmark measurements.',
  };
}

module.exports = {
  planScalabilityScenarios,
};
