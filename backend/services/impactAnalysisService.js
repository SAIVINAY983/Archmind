const { generateStructuredJSON } = require('./aiProviderManager');
const { buildArchitectureContext } = require('./architectureContextBuilder');

const PRESET_SCENARIOS = {
  database_outage: 'Database Outage / Primary DB Unavailability',
  backend_failure: 'Core Backend Service Crash / Instance Failure',
  api_gateway_failure: 'API Gateway Failure / Ingress Crash',
  redis_failure: 'Redis / In-Memory Cache Outage',
  message_queue_failure: 'Message Queue / Broker Outage (RabbitMQ/Kafka)',
  traffic_10x: 'Sudden 10x Surge in Peak Concurrent User Traffic',
  payment_provider_outage: 'External Payment Gateway / 3rd-Party API Outage',
  network_partition: 'Inter-Service Network Latency Spike / Partition',
};

async function analyzeImpact({
  generation,
  architectureOverride = null,
  scenarioKey,
  customScenario = null,
  targetComponentId = null,
}) {
  const context = buildArchitectureContext({
    generation,
    architectureOverride,
    selectedComponentId: targetComponentId,
  });

  const scenarioDescription = customScenario || PRESET_SCENARIOS[scenarioKey] || 'Component Failure Scenario';

  // Graph traversal to identify directly connected nodes
  const directDependents = [];
  if (targetComponentId) {
    const incoming = context.graph.incomingMap[targetComponentId] || [];
    incoming.forEach((conn) => {
      const match = context.components.find((c) => c.id === conn.sourceId);
      if (match) directDependents.push({ ...match, connectionType: conn.type });
    });
  }

  const systemPrompt = `
You are a Principal Chaos Engineering and Distributed Systems Resilience Specialist.
Analyze the architecture-level consequences of a failure or traffic surge scenario for the given system.

You MUST return ONLY a valid JSON object matching this exact schema:
{
  "scenario": "string (name of simulated failure scenario)",
  "affectedComponents": [
    {
      "componentId": "string",
      "componentName": "string",
      "impactLevel": "CRITICAL | HIGH | MEDIUM | LOW",
      "impactDescription": "string (what breaks or degrades in this service)"
    }
  ],
  "dependentServices": [
    {
      "componentName": "string",
      "consequence": "string (cascading degradation, timeout, or failure)"
    }
  ],
  "applicationImpact": "string (end-user experience degradation e.g. checkout broken, read-only mode, total outage)",
  "failurePropagation": [
    "string (step-by-step cascading failure path, e.g. Step 1 -> Step 2 -> Step 3)"
  ],
  "existingResilience": [
    "string (resilience mechanisms already evident in the architecture, e.g., caching, timeouts, decoupled queues)"
  ],
  "missingResilience": [
    "string (missing circuit breakers, fallbacks, read-replicas, dead-letter queues)"
  ],
  "recommendedSolutions": [
    "string (concrete architectural improvements to survive this scenario)"
  ],
  "disclaimer": "Architecture-level resilience analysis based on dependency graph topology. Not an actual live infrastructure simulation."
}
`;

  const userPrompt = `
Failure Scenario to Analyze:
${scenarioDescription}

Target Component:
${targetComponentId ? JSON.stringify(context.selectedNode) : 'System-wide / Scenario Target'}

Directly Connected Downstream Dependents:
${JSON.stringify(directDependents, null, 2)}

System Architecture Context:
Components: ${JSON.stringify(context.components, null, 2)}
Connections: ${JSON.stringify(context.connections, null, 2)}
Expected Scale: ${context.expectedTraffic}
`;

  const { data, providerMetadata } = await generateStructuredJSON({
    systemPrompt,
    userPrompt,
    temperature: 0.3,
    taskName: 'impact-analysis',
  });

  return {
    impactReport: data,
    aiMetadata: providerMetadata,
  };
}

module.exports = {
  analyzeImpact,
  PRESET_SCENARIOS,
};
