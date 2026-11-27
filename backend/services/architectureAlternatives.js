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

  const { data, providerMetadata } = await generateStructuredJSON({
    systemPrompt,
    userPrompt,
    temperature: 0.35,
    taskName: 'architecture-alternatives',
  });

  const alternatives = Array.isArray(data?.alternatives) ? data.alternatives : [];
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
        `Based on the stated scale and domain complexity, ${recommendedStyle} offers the best balance of delivery speed, cost, and scalability.`,
      alternatives,
    },
    aiMetadata: providerMetadata,
  };
}

module.exports = {
  generateAlternatives,
  inferRecommendedStyle,
};
