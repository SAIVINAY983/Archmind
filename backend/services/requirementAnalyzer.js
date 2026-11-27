const { generateStructuredJSON } = require('./aiProviderManager');

/**
 * Deterministic baseline extractor to guarantee resilient defaults and fill
 * missing fields even if the prompt is minimal.
 */
function extractHeuristicBaseline(prompt) {
  const lower = (prompt || '').toLowerCase();

  let estimatedUsers = 'Not specified (assumed 1,000 - 10,000 initial users)';
  const numMatch = prompt.match(/(\d[\d,]*\s*(?:k|m|million|thousand)?)\s*(?:users|concurrent|requests|dau|mau)/i);
  if (numMatch) {
    estimatedUsers = numMatch[0].trim();
  }

  const requiresAuth = /auth|login|signup|user|account|role|permission|jwt|oauth|admin/i.test(lower);
  const requiresPayment = /payment|stripe|razorpay|paypal|checkout|billing|subscription|ecommerce|e-commerce|order/i.test(lower);
  const requiresRealtime = /chat|realtime|real-time|socket|websocket|live|notification|streaming/i.test(lower);

  const integrations = [];
  if (requiresPayment) integrations.push('Payment Gateway (e.g., Stripe / Razorpay)');
  if (/email|notification|alert/i.test(lower)) integrations.push('Email / Notification Service (e.g., SendGrid / SES)');
  if (/storage|upload|image|video|media|file/i.test(lower)) integrations.push('Object Storage / CDN (e.g., S3 / CloudFront)');
  if (/search|elasticsearch/i.test(lower)) integrations.push('Search Engine (e.g., Elasticsearch / Algolia)');

  return {
    estimatedUsers,
    requiresAuth,
    requiresPayment,
    requiresRealtime,
    integrations,
  };
}

function normalizeAnalysis(raw, prompt) {
  const baseline = extractHeuristicBaseline(prompt);
  const arr = (val, fallback = []) => (Array.isArray(val) ? val.filter(Boolean) : fallback);

  return {
    projectType: raw?.projectType || 'Web / Cloud Application',
    applicationCategory: raw?.applicationCategory || 'General Software System',
    targetUsers: raw?.targetUsers || 'End users and administrators',
    expectedTraffic: raw?.expectedTraffic || baseline.estimatedUsers,
    functionalRequirements: arr(raw?.functionalRequirements, ['Core CRUD operations and user workflows']),
    nonFunctionalRequirements: arr(raw?.nonFunctionalRequirements, [
      'High availability and fault tolerance',
      'Maintainable and modular codebase',
    ]),
    securityRequirements: arr(
      raw?.securityRequirements,
      baseline.requiresAuth
        ? ['Authentication & role-based authorization', 'HTTPS/TLS encryption in transit']
        : ['Input validation and rate limiting', 'HTTPS/TLS encryption in transit']
    ),
    performanceRequirements: arr(raw?.performanceRequirements, [
      'Low-latency API responses (< 300ms p95)',
      'Efficient database indexing and query optimization',
    ]),
    databaseRequirements: {
      recommendedType: raw?.databaseRequirements?.recommendedType || 'Relational (PostgreSQL)',
      reasoning:
        raw?.databaseRequirements?.reasoning ||
        'Provides ACID compliance and structured relational modeling for core application data.',
      dataEntities: arr(raw?.databaseRequirements?.dataEntities, ['Users', 'CoreEntities']),
    },
    thirdPartyIntegrations: arr(raw?.thirdPartyIntegrations, baseline.integrations),
    deploymentPreferences: raw?.deploymentPreferences || 'Cloud-native containerized deployment (Docker / Managed Cloud)',
    assumptions: arr(raw?.assumptions, [
      'Standard cloud deployment with HTTPS enabled.',
      'Moderate initial traffic with room for horizontal scaling.',
    ]),
    missingOrAmbiguousRequirements: arr(raw?.missingOrAmbiguousRequirements, [
      'Exact peak concurrent user load and geographic distribution not specified.',
      'Specific compliance standards (e.g., GDPR, PCI-DSS, HIPAA) not explicitly stated.',
    ]),
  };
}

/**
 * Analyze natural-language product requirements before architecture generation.
 */
async function analyzeRequirements(prompt) {
  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    const err = new Error('Prompt is required for requirement analysis');
    err.statusCode = 400;
    throw err;
  }

  const systemPrompt = `
You are a Principal Solutions Architect performing Requirement Engineering.
Analyze the user's natural-language product requirements and return ONLY a valid JSON object matching this exact schema:
{
  "projectType": "string (e.g. Web Application, SaaS Platform, Mobile Backend, API Service)",
  "applicationCategory": "string (e.g. E-Commerce, FinTech, Social Network, Video Streaming, Healthcare, Productivity)",
  "targetUsers": "string",
  "expectedTraffic": "string (estimate traffic/scale from prompt or state reasonable assumption)",
  "functionalRequirements": ["string"],
  "nonFunctionalRequirements": ["string"],
  "securityRequirements": ["string"],
  "performanceRequirements": ["string"],
  "databaseRequirements": {
    "recommendedType": "string (e.g. PostgreSQL, MongoDB, PostgreSQL + Redis)",
    "reasoning": "string",
    "dataEntities": ["string"]
  },
  "thirdPartyIntegrations": ["string"],
  "deploymentPreferences": "string",
  "assumptions": ["string (reasonable assumptions made for unspecified details)"],
  "missingOrAmbiguousRequirements": ["string (optional or unclear requirements that do not block generation)"]
}
Do not include any markdown or text outside the JSON object.
`;

  const { data, providerMetadata } = await generateStructuredJSON({
    systemPrompt,
    userPrompt: `Product Requirements:\n${prompt.trim()}`,
    temperature: 0.3,
    taskName: 'requirement-analysis',
  });

  return {
    analyzedRequirements: normalizeAnalysis(data, prompt),
    aiMetadata: providerMetadata,
  };
}

module.exports = {
  analyzeRequirements,
  normalizeAnalysis,
  extractHeuristicBaseline,
};
