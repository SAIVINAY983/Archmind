/**
 * Generates standard Architecture Decision Records (MADR format)
 * documenting core technical choices made in the architecture.
 */

function generateADRs(architecture, requirements = {}) {
  const components = architecture?.hld?.components || [];
  const nodes = architecture?.diagramData?.nodes || [];
  const dbTables = architecture?.dbSchema?.tables || [];

  const hasMongo = nodes.some((n) => /mongo/i.test(`${n.data?.label} ${n.data?.technology}`));
  const dbChoice = hasMongo ? 'MongoDB' : 'PostgreSQL';
  const dbAlt = hasMongo ? 'PostgreSQL' : 'MongoDB';

  const hasRedis = nodes.some((n) => /redis|cache/i.test(`${n.data?.label} ${n.data?.technology}`));
  const hasQueue = nodes.some((n) => /rabbit|queue|kafka/i.test(`${n.data?.label} ${n.data?.technology}`));

  const adrs = [];

  // ADR-001: Primary Database Technology
  adrs.push({
    number: '001',
    title: `ADR-001: Choice of ${dbChoice} as Primary Database`,
    filename: `docs/adr/001-choice-of-${dbChoice.toLowerCase()}.md`,
    content: `# 001. Choice of ${dbChoice} as Primary Database

Date: ${new Date().toISOString().split('T')[0]}

## Status
Accepted

## Context
The application requirements call for managing ${dbTables.length} core data entities with reliable ACID compliance and support for scalable queries under an expected scale of ${requirements.expectedTraffic || 'production traffic'}.

## Decision
We chose **${dbChoice}** as the primary data store.

## Considered Alternatives
- **${dbAlt}**
- **Amazon DynamoDB**

## Consequences
### Positive
- Strict schema validation and transactional safety for critical records.
- Efficient indexing capabilities on primary and foreign keys.
- Mature ecosystem with battle-tested ORMs and migration tooling.

### Negative / Trade-offs
- Schema changes require structured migration scripts.
- Horizontal scaling requires connection pooling or replica topologies.

## Related Components
- ${components.filter((c) => c.tier === 'database').map((c) => c.name).join(', ') || 'Database Layer'}
`,
  });

  // ADR-002: Modular Service Architecture
  adrs.push({
    number: '002',
    title: 'ADR-002: Modular Service Decomposition Strategy',
    filename: 'docs/adr/002-service-decomposition.md',
    content: `# 002. Modular Service Decomposition Strategy

Date: ${new Date().toISOString().split('T')[0]}

## Status
Accepted

## Context
The system encompasses ${components.length} architectural components. We need an architecture that balances developer velocity with independent deployability without introducing premature distributed microservice complexity.

## Decision
We adopted a **Modular Clean Architecture** pattern. Service domains (Auth, Core Logic, Storage) are cleanly separated by route, controller, and service layers with clear interfaces.

## Considered Alternatives
- Monolithic single-script architecture (Poor maintainability)
- Pure distributed Microservices with Kubernetes (Overkill operational overhead for current scale)

## Consequences
### Positive
- Low operational complexity; single unified deployment artifact initially.
- Clear domain boundaries allow microservice extraction when traffic warrants it.

### Negative / Trade-offs
- Shared runtime resources requires careful query optimization and CPU monitoring.

## Related Components
- ${components.map((c) => c.name).slice(0, 4).join(', ')}
`,
  });

  // ADR-003: Caching & Asynchronous Decoupling
  if (hasRedis || hasQueue) {
    const techName = hasRedis ? 'Redis' : 'Message Queue Broker';
    adrs.push({
      number: '003',
      title: `ADR-003: Asynchronous Decoupling via ${techName}`,
      filename: `docs/adr/003-async-caching-${techName.toLowerCase().replace(/[^a-z0-9]/g, '-')}.md`,
      content: `# 003. Asynchronous Decoupling via ${techName}

Date: ${new Date().toISOString().split('T')[0]}

## Status
Accepted

## Context
High-frequency reads and asynchronous tasks (e.g. notifications, report generation, session state) can congest the main relational database if executed synchronously.

## Decision
We introduced **${techName}** as an intermediate layer for temporary data and task buffering.

## Considered Alternatives
- Direct database polling (Excessive DB load)
- In-memory Node.js process cache (Does not scale across horizontal replicas)

## Consequences
### Positive
- Read latency reduced to sub-millisecond ranges.
- Workers can process background workloads without blocking user HTTP requests.

### Negative / Trade-offs
- Cache invalidation and broker health monitoring required.
`,
    });
  }

  // ADR-004: JWT Bearer Authentication
  adrs.push({
    number: '004',
    title: 'ADR-004: Stateless JWT Bearer Authentication Scheme',
    filename: 'docs/adr/004-jwt-authentication.md',
    content: `# 004. Stateless JWT Bearer Authentication Scheme

Date: ${new Date().toISOString().split('T')[0]}

## Status
Accepted

## Context
The system exposes REST APIs to web and mobile clients that require secure identity verification without server-side session affinity.

## Decision
We adopted **Stateless JSON Web Tokens (JWT)** passed via standard \`Authorization: Bearer <token>\` HTTP headers.

## Considered Alternatives
- Stateful server sessions with cookies (Requires session store clustering)
- Basic Auth (Insecure and deprecated for modern APIs)

## Consequences
### Positive
- Stateless verification allows horizontal auto-scaling without sticky sessions.
- Compatible with modern Single Page Applications (SPAs) and mobile clients.

### Negative / Trade-offs
- Token revocation requires short expiration times or an active denylist.
`,
  });

  return adrs;
}

module.exports = {
  generateADRs,
};
