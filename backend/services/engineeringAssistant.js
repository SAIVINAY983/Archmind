const { generateStructuredJSON } = require('./aiProviderManager');
const { buildArchitectureContext } = require('./architectureContextBuilder');
const { proposeModification } = require('./architectureModificationService');
const { analyzeImpact } = require('./impactAnalysisService');
const { recommendTechnology } = require('./technologyAdvisor');
const { analyzeBottlenecks } = require('./bottleneckAnalyzer');
const { reviewSecurity } = require('./securityAdvisor');

/**
 * Classifies user intent from natural language message into one of:
 * - modification_proposal
 * - impact_analysis
 * - technology_recommendation
 * - bottleneck_detection
 * - security_advisory
 * - architecture_qa
 * - general_chat
 */
function classifyIntent(message) {
  const text = (message || '').toLowerCase();

  if (
    /^(add|remove|replace|delete|swap|change|introduce|split|convert|migrate|upgrade|wire|connect)\b/i.test(text) ||
    /can you (add|replace|remove|change|introduce|swap)/i.test(text) ||
    /please (add|replace|remove|change|introduce|swap)/i.test(text) ||
    /add (redis|cache|queue|kafka|rabbitmq|load balancer|alb|gateway|postgres|mongodb|service)/i.test(text)
  ) {
    return 'modification_proposal';
  }

  if (
    /what happens if|what if|goes down|crashes|failure|surge|outage|traffic increases|10x|failover|dies/i.test(text)
  ) {
    return 'impact_analysis';
  }

  if (
    /should i use|should we use|which is better|which database|which queue|which tech|\bvs\b|\bversus\b|recommend a database|recommend a queue|recommend a tech/i.test(text) ||
    /postgres or mongo|mongodb or postgres|kafka or rabbit|rest or grpc/i.test(text)
  ) {
    return 'technology_recommendation';
  }

  if (/bottleneck|slow|throughput|performance risk|concurrency limit/i.test(text)) {
    return 'bottleneck_detection';
  }

  if (/security|vulnerability|threat|encryption|attack|leak|ciso|audit/i.test(text)) {
    return 'security_advisory';
  }

  return 'architecture_qa';
}

/**
 * Main conversational assistant logic.
 */
async function processAssistantMessage({
  generation,
  architectureOverride = null,
  message,
  history = [],
  selectedComponentId = null,
}) {
  const intent = classifyIntent(message);
  const context = buildArchitectureContext({
    generation,
    architectureOverride,
    selectedComponentId,
  });

  // Handle Architecture Modification requests
  if (intent === 'modification_proposal') {
    const { proposal, aiMetadata } = await proposeModification({
      generation,
      architectureOverride,
      modificationRequest: message,
      selectedComponentId,
    });

    return {
      role: 'assistant',
      actionType: 'modification_proposal',
      content: `I've analyzed your request: "${message}". Here is a formal architecture change proposal. Please review the proposed node and edge modifications below before applying them to your canvas.`,
      proposalData: proposal,
      relatedComponentIds: proposal.affectedComponents || [],
      aiMetadata,
    };
  }

  // Handle Failure / Impact Analysis
  if (intent === 'impact_analysis') {
    const { impactReport, aiMetadata } = await analyzeImpact({
      generation,
      architectureOverride,
      customScenario: message,
      targetComponentId: selectedComponentId,
    });

    const affectedNames = (impactReport.affectedComponents || []).map((c) => c.componentName).join(', ');
    const summaryText = `### Failure Impact Analysis: ${impactReport.scenario}\n\n**Application Impact:** ${impactReport.applicationImpact}\n\n**Affected Components:** ${affectedNames || 'System-wide'}\n\n**Failure Propagation:**\n${(impactReport.failurePropagation || []).map((s) => `- ${s}`).join('\n')}\n\n**Recommended Solutions:**\n${(impactReport.recommendedSolutions || []).map((s) => `- ${s}`).join('\n')}`;

    return {
      role: 'assistant',
      actionType: 'impact_analysis',
      content: summaryText,
      proposalData: impactReport,
      relatedComponentIds: (impactReport.affectedComponents || []).map((c) => c.componentId).filter(Boolean),
      aiMetadata,
    };
  }

  // Handle Technology Recommendations
  if (intent === 'technology_recommendation') {
    const { recommendation, aiMetadata } = await recommendTechnology({
      generation,
      architectureOverride,
      query: message,
      targetComponentId: selectedComponentId,
    });

    const contentText = `### Technology Recommendation: ${recommendation.recommendedTechnology}\n\n**Role:** ${recommendation.recommendedRole}\n\n**Rationale:** ${recommendation.rationale}\n\n**Advantages:**\n${(recommendation.tradeOffs?.advantages || []).map((a) => `- ${a}`).join('\n')}\n\n**Disadvantages & Trade-offs:**\n${(recommendation.tradeOffs?.disadvantages || []).map((d) => `- ${d}`).join('\n')}\n\n**Guidance:** ${recommendation.implementationGuidance}`;

    return {
      role: 'assistant',
      actionType: 'technology_recommendation',
      content: contentText,
      proposalData: recommendation,
      relatedComponentIds: [],
      aiMetadata,
    };
  }

  // Handle Bottleneck Analysis
  if (intent === 'bottleneck_detection') {
    const { bottleneckReport, aiMetadata } = await analyzeBottlenecks({
      generation,
      architectureOverride,
    });

    const contentText = `### Bottleneck Analysis\n**Overall Risk Level:** ${bottleneckReport.overallRiskLevel}\n\n${bottleneckReport.summary}\n\n**Key Findings:**\n${(bottleneckReport.bottlenecks || []).map((b) => `• **${b.title}** (${b.severity}): ${b.description} — *Fix: ${b.recommendedImprovement}*`).join('\n')}`;

    return {
      role: 'assistant',
      actionType: 'bottleneck_detection',
      content: contentText,
      proposalData: bottleneckReport,
      relatedComponentIds: [],
      aiMetadata,
    };
  }

  // Handle Security Review
  if (intent === 'security_advisory') {
    const { securityReport, aiMetadata } = await reviewSecurity({
      generation,
      architectureOverride,
    });

    const contentText = `### Security Architecture Review\n**Posture:** ${securityReport.securityPosture}\n\n${securityReport.summary}\n\n**Key Observations:**\n${(securityReport.findings || []).map((f) => `• **[${f.severity}] ${f.title}**: ${f.description} (Mitigation: ${f.recommendedMitigation})`).join('\n')}\n\n*Note: ${securityReport.disclaimer}*`;

    return {
      role: 'assistant',
      actionType: 'security_advisory',
      content: contentText,
      proposalData: securityReport,
      relatedComponentIds: [],
      aiMetadata,
    };
  }

  // Default: Architecture Q&A
  const recentHistory = history.slice(-6).map((m) => `${m.role.toUpperCase()}: ${m.content}`).join('\n');

  const systemPrompt = `
You are ArchMind's Senior Cloud Software Engineering Assistant.
You are in a live discussion with an engineer about their current system architecture.
Answer their questions accurately, referring explicitly to components, tiers, database entities, and connections present in their architecture.
Do NOT hallucinate nonexistent components. If the user asks about an aspect that has not been configured in their system, clearly state that it is not currently configured and explain how it could be added.

Return ONLY a valid JSON object matching this schema:
{
  "content": "string (markdown formatted response with clear headers, bullets, and technical depth)",
  "relatedComponentIds": ["string (component IDs mentioned from the architecture context)"]
}
`;

  const userPrompt = `
Current Architecture Context:
Components: ${JSON.stringify(context.components, null, 2)}
Connections: ${JSON.stringify(context.connections, null, 2)}
APIs: ${JSON.stringify(context.apis, null, 2)}
Database: ${JSON.stringify(context.databaseTables, null, 2)}
Requirements: ${context.prompt}
Traffic Scale: ${context.expectedTraffic}
Validation Issues: ${JSON.stringify(context.validationIssues, null, 2)}
Selected Component: ${JSON.stringify(context.selectedNode)}

Conversation History:
${recentHistory || 'No previous messages'}

User Question:
"${message}"
`;

  const { data, providerMetadata } = await generateStructuredJSON({
    systemPrompt,
    userPrompt,
    temperature: 0.35,
    taskName: 'architecture-qa',
  });

  return {
    role: 'assistant',
    actionType: 'architecture_qa',
    content: data.content || 'I have reviewed your architecture.',
    proposalData: null,
    relatedComponentIds: Array.isArray(data.relatedComponentIds) ? data.relatedComponentIds : [],
    aiMetadata: providerMetadata,
  };
}

module.exports = {
  processAssistantMessage,
  classifyIntent,
};
