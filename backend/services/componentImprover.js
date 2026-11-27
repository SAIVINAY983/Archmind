const { generateStructuredJSON } = require('./aiProviderManager');

/**
 * Partial AI Regeneration Engine for a single selected architecture component.
 * Provides targeted improvements while preserving the rest of the architecture.
 */
async function improveComponent({
  component,
  connectedNodes = [],
  requirements = null,
  currentTechStack = [],
  architectureContext = {},
}) {
  if (!component || !component.name) {
    const err = new Error('Component data is required for AI improvement');
    err.statusCode = 400;
    throw err;
  }

  const systemPrompt = `
You are an elite Software Architecture Refinement Expert.
Your task is to analyze a SINGLE selected system architecture component within its larger system context and propose concrete, production-grade improvements.

Do NOT redesign the entire system. Focus strictly on enhancing the selected component and identifying any critical missing connections with other existing components.

You MUST return your response as a VALID JSON OBJECT with this EXACT structure:
{
  "improvedComponent": {
    "id": "${component.id || 'comp-1'}",
    "name": "string (refined name if helpful, or keep unchanged)",
    "description": "string (comprehensive description with responsibilities)",
    "technology": "string (production-grade technology recommendation)",
    "tier": "${component.tier || 'backend'}",
    "responsibilities": ["string"],
    "scalingStrategy": "string",
    "securityConsiderations": "string"
  },
  "rationale": "string (concise explanation of why these improvements are recommended)",
  "recommendedConnections": [
    {
      "targetComponentId": "string (must match one of the provided existing component IDs)",
      "targetComponentName": "string",
      "relationshipType": "HTTP Request | REST API | Database Connection | Event Communication | Message Queue | Authentication | Data Flow | Internal Service Communication",
      "label": "string",
      "reason": "string"
    }
  ]
}
Ensure recommendedConnections only references existing components provided in the architecture context when relevant. If no new connections are needed, return an empty array for recommendedConnections.
Do not include any text outside the JSON block.
`;

  const userPrompt = `
Selected Component to Improve:
${JSON.stringify(component, null, 2)}

Directly Connected Nodes:
${JSON.stringify(connectedNodes, null, 2)}

Existing Tech Stack:
${JSON.stringify(currentTechStack, null, 2)}

Broader System Requirements:
${JSON.stringify(requirements || 'Not provided', null, 2)}

Existing Architecture Components:
${JSON.stringify(architectureContext?.components || [], null, 2)}
`;

  const { data, providerMetadata } = await generateStructuredJSON({
    systemPrompt,
    userPrompt,
    temperature: 0.3,
    taskName: 'improve-component',
  });

  return {
    improvements: data,
    aiMetadata: providerMetadata,
  };
}

module.exports = {
  improveComponent,
};
