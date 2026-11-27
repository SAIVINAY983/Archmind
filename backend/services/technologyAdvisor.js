const { generateStructuredJSON } = require('./aiProviderManager');
const { buildArchitectureContext } = require('./architectureContextBuilder');

async function recommendTechnology({
  generation,
  architectureOverride = null,
  query,
  targetComponentId = null,
}) {
  const context = buildArchitectureContext({
    generation,
    architectureOverride,
    selectedComponentId: targetComponentId,
  });

  const systemPrompt = `
You are an expert Systems Architect & Technology Evaluation Advisor.
Provide an objective, context-driven technology comparison and recommendation for the user's software project.
Do NOT simply recommend technologies because they are trendy. Base the recommendation strictly on:
- Actual product requirements and scale.
- Data relational/document fit.
- Operational & maintenance overhead.
- Cloud hosting cost and team complexity.

Return ONLY a valid JSON object matching this exact schema:
{
  "query": "string (the user's question, e.g. 'MongoDB vs PostgreSQL')",
  "recommendedTechnology": "string",
  "recommendedRole": "string (e.g. Primary Transactional Store)",
  "rationale": "string (comprehensive justification based on project context)",
  "tradeOffs": {
    "advantages": ["string"],
    "disadvantages": ["string"],
    "costConsideration": "string",
    "maintenanceOverhead": "Low | Medium | High"
  },
  "alternativeTechnologies": [
    {
      "name": "string",
      "bestWhen": "string (scenarios where this alternative would be better)"
    }
  ],
  "implementationGuidance": "string (practical next steps to integrate this technology safely)"
}
`;

  const userPrompt = `
Technology Decision Query:
"${query}"

System Requirements:
Project: ${context.projectType}
Expected Scale: ${context.expectedTraffic}
Original Request: ${context.prompt}

Current Architecture Components:
${JSON.stringify(context.components, null, 2)}
`;

  const { data, providerMetadata } = await generateStructuredJSON({
    systemPrompt,
    userPrompt,
    temperature: 0.35,
    taskName: 'technology-advisor',
  });

  return {
    recommendation: data,
    aiMetadata: providerMetadata,
  };
}

module.exports = {
  recommendTechnology,
};
