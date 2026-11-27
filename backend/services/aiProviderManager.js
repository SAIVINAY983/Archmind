const { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } = require('@google/generative-ai');
const OpenAI = require('openai');

const PROVIDER_CONFIG = [
  {
    id: 'gemini-2.5-flash',
    provider: 'google',
    model: 'gemini-2.5-flash',
    displayName: 'Gemini 2.5 Flash',
    envKey: 'GEMINI_API_KEY',
    timeoutMs: 120000,
    maxRetries: 1,
  },
  {
    id: 'gemini-2.5-pro',
    provider: 'google',
    model: 'gemini-2.5-flash', // Fallback to flash since pro quota is restricted on free tier
    displayName: 'Gemini 2.5 Fallback',
    envKey: 'GEMINI_API_KEY',
    timeoutMs: 120000,
    maxRetries: 1,
  },
  {
    id: 'gpt-4o-mini',
    provider: 'openai',
    model: 'gpt-4o-mini',
    displayName: 'OpenAI GPT-4o-mini',
    envKey: 'OPENAI_API_KEY',
    timeoutMs: 45000,
    maxRetries: 1,
  },
];

// In-memory runtime telemetry (never stores secrets)
const providerTelemetry = {};
for (const cfg of PROVIDER_CONFIG) {
  providerTelemetry[cfg.id] = {
    successCount: 0,
    failureCount: 0,
    lastUsedAt: null,
    lastErrorType: null,
    lastLatencyMs: null,
  };
}

function classifyError(err) {
  const msg = (err?.message || '').toLowerCase();
  const status = err?.status || err?.statusCode || err?.response?.status;

  if (
    status === 401 ||
    status === 403 ||
    msg.includes('api key not valid') ||
    msg.includes('invalid api key') ||
    msg.includes('unauthorized') ||
    msg.includes('permission denied')
  ) {
    return { type: 'AUTH_ERROR', retryable: false, switchProvider: true };
  }

  if (status === 400 || msg.includes('invalid argument') || msg.includes('malformed request')) {
    return { type: 'INVALID_REQUEST', retryable: false, switchProvider: false };
  }

  if (msg.includes('safety') || msg.includes('blocked')) {
    return { type: 'SAFETY_BLOCK', retryable: false, switchProvider: true };
  }

  if (status === 429 || msg.includes('quota') || msg.includes('rate limit') || msg.includes('resource_exhausted')) {
    return { type: 'RATE_LIMIT_OR_QUOTA', retryable: true, switchProvider: true };
  }

  if (msg.includes('timeout') || msg.includes('timed out') || err?.name === 'AbortError') {
    return { type: 'TIMEOUT', retryable: true, switchProvider: true };
  }

  if (status === 503 || status === 502 || status === 500 || msg.includes('overloaded') || msg.includes('unavailable')) {
    return { type: 'PROVIDER_UNAVAILABLE', retryable: true, switchProvider: true };
  }

  if (msg.includes('json') || msg.includes('unexpected token')) {
    return { type: 'MALFORMED_RESPONSE', retryable: true, switchProvider: true };
  }

  return { type: 'UNKNOWN_ERROR', retryable: true, switchProvider: true };
}

function withTimeout(promise, ms, label) {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error(`${label} timed out after ${ms}ms`);
      err.name = 'AbortError';
      reject(err);
    }, ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timer));
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Safely extract and parse JSON from an LLM response, handling markdown fences or surrounding text.
 */
function parseJsonResponse(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty response text from AI provider');
  }

  let cleaned = rawText.trim();
  // Strip markdown code fences if present
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

  try {
    return JSON.parse(cleaned);
  } catch (_) {
    // Attempt to locate outermost JSON object
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      const slice = cleaned.slice(firstBrace, lastBrace + 1);
      return JSON.parse(slice);
    }
    throw new Error('Malformed JSON response from AI provider');
  }
}

async function callGemini(cfg, systemPrompt, userPrompt) {
  const apiKey = process.env[cfg.envKey];
  if (!apiKey) {
    const err = new Error(`${cfg.envKey} is not configured`);
    err.status = 401;
    throw err;
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: cfg.model,
    safetySettings: [
      { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
      { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
      { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
      { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
    ],
  });

  const chatSession = model.startChat({
    generationConfig: { responseMimeType: 'application/json' },
  });

  const result = await withTimeout(
    chatSession.sendMessage(`System Prompt: ${systemPrompt}\n\nUser Request: ${userPrompt}`),
    cfg.timeoutMs,
    cfg.displayName
  );

  return result.response.text();
}

async function callOpenAI(cfg, systemPrompt, userPrompt, temperature = 0.4) {
  const apiKey = process.env[cfg.envKey];
  if (!apiKey) {
    const err = new Error(`${cfg.envKey} is not configured`);
    err.status = 401;
    throw err;
  }

  const openai = new OpenAI({ apiKey, timeout: cfg.timeoutMs });
  const response = await withTimeout(
    openai.chat.completions.create({
      model: cfg.model,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature,
    }),
    cfg.timeoutMs,
    cfg.displayName
  );

  const content = response?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('OpenAI returned an empty response');
  }
  return content;
}

/**
 * Normalized interface to generate structured JSON using configured AI providers with
 * limited exponential backoff retries and ordered fallback.
 */
async function generateStructuredJSON({ systemPrompt, userPrompt, temperature = 0.4, taskName = 'generation' }) {
  const attempts = [];
  const startAll = Date.now();

  for (const cfg of PROVIDER_CONFIG) {
    const hasKey = Boolean(process.env[cfg.envKey]);
    if (!hasKey) {
      attempts.push({
        provider: cfg.id,
        status: 'skipped',
        reason: 'API key not configured',
      });
      continue;
    }

    const maxAttempts = 1 + (cfg.maxRetries || 0);
    let shouldSwitch = false;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const attemptStart = Date.now();
      try {
        console.log(`[AIProviderManager] [${taskName}] Calling ${cfg.id} (attempt ${attempt}/${maxAttempts})`);
        const rawText =
          cfg.provider === 'google'
            ? await callGemini(cfg, systemPrompt, userPrompt)
            : await callOpenAI(cfg, systemPrompt, userPrompt, temperature);

        const parsed = parseJsonResponse(rawText);
        const latencyMs = Date.now() - attemptStart;

        providerTelemetry[cfg.id].successCount += 1;
        providerTelemetry[cfg.id].lastUsedAt = new Date().toISOString();
        providerTelemetry[cfg.id].lastLatencyMs = latencyMs;
        providerTelemetry[cfg.id].lastErrorType = null;

        attempts.push({
          provider: cfg.id,
          attempt,
          status: 'success',
          latencyMs,
        });

        return {
          data: parsed,
          providerMetadata: {
            providerUsed: cfg.id,
            displayName: cfg.displayName,
            fallbackUsed: attempts.some((a) => a.status === 'failed'),
            totalLatencyMs: Date.now() - startAll,
            attempts,
            timestamp: new Date().toISOString(),
          },
        };
      } catch (err) {
        const latencyMs = Date.now() - attemptStart;
        const classification = classifyError(err);

        providerTelemetry[cfg.id].failureCount += 1;
        providerTelemetry[cfg.id].lastErrorType = classification.type;

        console.warn(
          `[AIProviderManager] [${taskName}] ${cfg.id} attempt ${attempt} failed (${classification.type}): ${err.message}`
        );

        attempts.push({
          provider: cfg.id,
          attempt,
          status: 'failed',
          errorType: classification.type,
          latencyMs,
        });

        if (!classification.retryable) {
          shouldSwitch = classification.switchProvider;
          if (!shouldSwitch) {
            const clientErr = new Error(`Invalid request: ${err.message}`);
            clientErr.statusCode = 400;
            throw clientErr;
          }
          break;
        }

        if (attempt < maxAttempts) {
          const backoffMs = Math.min(1000 * Math.pow(2, attempt - 1), 4000);
          await sleep(backoffMs);
        } else {
          shouldSwitch = true;
        }
      }
    }

    if (!shouldSwitch) break;
  }

  const error = new Error(
    'All configured AI providers failed to produce a valid response. Please verify API credentials and quotas.'
  );
  error.statusCode = 502;
  error.providerAttempts = attempts;
  throw error;
}

/**
 * Returns sanitized provider configuration and runtime status (never exposes API keys).
 */
function getProvidersStatus() {
  return PROVIDER_CONFIG.map((cfg, index) => ({
    id: cfg.id,
    displayName: cfg.displayName,
    provider: cfg.provider,
    priority: index + 1,
    configured: Boolean(process.env[cfg.envKey]),
    timeoutMs: cfg.timeoutMs,
    maxRetries: cfg.maxRetries,
    telemetry: { ...providerTelemetry[cfg.id] },
  }));
}

module.exports = {
  PROVIDER_CONFIG,
  generateStructuredJSON,
  getProvidersStatus,
  parseJsonResponse,
  classifyError,
};
