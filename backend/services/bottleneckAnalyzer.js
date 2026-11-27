const { generateStructuredJSON } = require('./aiProviderManager');
const { buildArchitectureContext } = require('./architectureContextBuilder');

async function analyzeBottlenecks({
  generation,
  architectureOverride = null,
}) {
  const context = buildArchitectureContext({
    generation,
    architectureOverride,
  });

  // Calculate in-degree (concentration of dependencies)
  const dependencyCounts = [];
  Object.entries(context.graph.incomingMap).forEach(([nodeId, incoming]) => {
    const comp = context.components.find((c) => c.id === nodeId);
    if (comp) {
      dependencyCounts.push({
        id: comp.id,
        name: comp.name,
        tier: comp.tier,
        incomingDependencies: incoming.length,
      });
    }
  });

  const systemPrompt = `
You are a Principal Cloud Performance Architect specializing in distributed systems bottleneck identification.
Analyze the architecture graph topology and configuration to identify potential throughput, latency, and single-point-of-failure bottlenecks.

Clearly label all findings as ARCHITECTURAL RISKS rather than measured runtime measurements.
Do NOT invent actual runtime latency numbers or throughput statistics.

Return ONLY a valid JSON object matching this exact schema:
{
  "summary": "string (high-level performance health summary)",
  "overallRiskLevel": "LOW | MODERATE | HIGH | CRITICAL",
  "bottlenecks": [
    {
      "title": "string",
      "description": "string (why this architectural configuration is a bottleneck)",
      "affectedComponents": ["string"],
      "severity": "CRITICAL | HIGH | MEDIUM | LOW",
      "potentialImpact": "string (e.g. database pool exhaustion, gateway queuing)",
      "recommendedImprovement": "string (concrete architectural mitigation e.g. read replica, caching, async broker)"
    }
  ],
  "graphInsights": [
    "string (observations about dependency fan-in, sync vs async boundaries, and single points of failure)"
  ]
}
`;

  const userPrompt = `
System Requirements:
Scale: ${context.expectedTraffic}
Original Prompt: ${context.prompt}

Components:
${JSON.stringify(context.components, null, 2)}

Connections:
${JSON.stringify(context.connections, null, 2)}

Dependency Concentrations (Incoming Connections):
${JSON.stringify(dependencyCounts, null, 2)}
`;

  const { data, providerMetadata } = await generateStructuredJSON({
    systemPrompt,
    userPrompt,
    temperature: 0.3,
    taskName: 'bottleneck-analysis',
  });

  return {
    bottleneckReport: data,
    aiMetadata: providerMetadata,
  };
}

module.exports = {
  analyzeBottlenecks,
};
