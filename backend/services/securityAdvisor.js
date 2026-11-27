const { generateStructuredJSON } = require('./aiProviderManager');
const { buildArchitectureContext } = require('./architectureContextBuilder');

async function reviewSecurity({
  generation,
  architectureOverride = null,
}) {
  const context = buildArchitectureContext({
    generation,
    architectureOverride,
    includeDeepSchema: true,
  });

  const systemPrompt = `
You are a Chief Information Security Officer (CISO) and Cloud Security Architect.
Perform an architectural threat model and security posture review of the provided system design.

IMPORTANT DISCLAIMER:
This review is an architecture-level advisory check. It does NOT constitute a penetration test, static code analysis, or formal compliance audit.

Return ONLY a valid JSON object matching this exact schema:
{
  "summary": "string (executive security assessment)",
  "securityPosture": "STRONG | ADEQUATE | NEEDS_ATTENTION | CRITICAL_DEFICIENCIES",
  "findings": [
    {
      "category": "Authentication | Authorization | Data Protection | Network Security | Secrets Management | Audit & Logging",
      "title": "string",
      "description": "string",
      "affectedComponents": ["string"],
      "severity": "CRITICAL | HIGH | MEDIUM | LOW",
      "recommendedMitigation": "string"
    }
  ],
  "strengths": ["string"],
  "complianceObservations": [
    "string (considerations for GDPR, PCI-DSS, or SOC 2 based on data handled)"
  ],
  "disclaimer": "Advisory architectural security review. Does not replace formal penetration testing or production security audits."
}
`;

  const userPrompt = `
Project Type: ${context.projectType}
Traffic/Scale: ${context.expectedTraffic}
Prompt: ${context.prompt}

Components & Tiers:
${JSON.stringify(context.components, null, 2)}

Connections & Relationships:
${JSON.stringify(context.connections, null, 2)}

Identified Infrastructure Security:
${JSON.stringify(context.infrastructure, null, 2)}
`;

  const { data, providerMetadata } = await generateStructuredJSON({
    systemPrompt,
    userPrompt,
    temperature: 0.3,
    taskName: 'security-review',
  });

  return {
    securityReport: data,
    aiMetadata: providerMetadata,
  };
}

module.exports = {
  reviewSecurity,
};
