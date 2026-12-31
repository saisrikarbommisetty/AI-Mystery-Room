const { getGenerativeModel, getGeminiModelCandidates } = require('../config/gemini');
const { AppError } = require('../utils/responseFormatter');

function extractJsonText(rawText) {
  if (!rawText) return '';
  let cleaned = rawText.trim();
  // Strip accidental markdown code fences if returned
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  }
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return cleaned.slice(firstBrace, lastBrace + 1);
  }
  return cleaned;
}

function isTransientOverloadError(msg = '') {
  const lower = msg.toLowerCase();
  return (
    msg.includes('503') ||
    msg.includes('429') ||
    lower.includes('high demand') ||
    lower.includes('service unavailable') ||
    lower.includes('overloaded') ||
    lower.includes('quota') ||
    lower.includes('rate limit')
  );
}

function isModelMissingError(msg = '') {
  return msg.includes('404 Not Found') || msg.includes('is no longer available');
}

async function generateStructuredJson({ prompt, schema, systemInstruction, temperature = 0.7, maxRetries = 1 }) {
  const candidates = getGeminiModelCandidates();
  let lastError = null;
  let activePrompt = prompt;

  for (const modelName of candidates) {
    const model = getGenerativeModel({
      model: modelName,
      temperature,
      responseMimeType: 'application/json',
      systemInstruction,
    });

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        console.log(`[Gemini] Calling ${modelName} (attempt ${attempt + 1}/${maxRetries + 1})...`);
        const response = await model.generateContent(activePrompt);
        const text = response?.response?.text?.() || '';
        const jsonString = extractJsonText(text);

        let parsed;
        try {
          parsed = JSON.parse(jsonString);
        } catch (parseErr) {
          throw new Error(`Invalid JSON syntax: ${parseErr.message}`);
        }

        if (schema) {
          const validation = schema.safeParse(parsed);
          if (!validation.success) {
            const issues = validation.error.issues
              .slice(0, 6)
              .map((i) => `${i.path.join('.')}: ${i.message}`)
              .join('; ');
            throw new Error(`Schema validation failed: ${issues}`);
          }
          return validation.data;
        }

        return parsed;
      } catch (error) {
        lastError = error;
        const msg = error?.message || '';

        if (msg.includes('API_KEY_INVALID') || msg.includes('401') || msg.includes('403')) {
          throw new AppError(
            'Gemini API key is invalid or unauthorized. Please check GEMINI_API_KEY in backend/.env.',
            502,
            'GEMINI_AUTH_ERROR'
          );
        }

        // If this model is retired/missing or overloaded, switch straight to next fallback model
        if (isModelMissingError(msg)) {
          console.warn(`[Gemini] Model ${modelName} unavailable (404). Trying next fallback...`);
          break;
        }

        if (isTransientOverloadError(msg)) {
          console.warn(`[Gemini] Model ${modelName} returned 503/429 (high demand). Trying next fallback...`);
          break;
        }

        // JSON/schema error: retry once with correction prompt on the same model
        if (attempt < maxRetries) {
          activePrompt = `${prompt}\n\nPREVIOUS ATTEMPT FAILED VALIDATION:\n${error.message}\n\nPlease fix every error and return ONLY valid JSON matching the exact required schema.`;
        }
      }
    }
  }

  throw new AppError(
    `All configured Gemini models (${candidates.join(', ')}) failed: ${lastError?.message || 'Unknown error'}`,
    503,
    'GEMINI_UNAVAILABLE'
  );
}

async function generateTextResponse({ prompt, systemInstruction, temperature = 0.5 }) {
  const candidates = getGeminiModelCandidates();
  let lastError = null;

  for (const modelName of candidates) {
    const model = getGenerativeModel({
      model: modelName,
      temperature,
      responseMimeType: 'text/plain',
      systemInstruction,
    });

    try {
      const response = await model.generateContent(prompt);
      const text = response?.response?.text?.() || '';
      return text.trim();
    } catch (error) {
      lastError = error;
      const msg = error?.message || '';
      if (isModelMissingError(msg) || isTransientOverloadError(msg)) {
        console.warn(`[Gemini] Assistant model ${modelName} unavailable/overloaded. Trying fallback...`);
        continue;
      }
      throw new AppError(`AI assistant failed to respond: ${msg}`, 502, 'GEMINI_ERROR');
    }
  }

  throw new AppError(
    `AI assistant is temporarily unavailable across all models: ${lastError?.message || 'High demand'}`,
    503,
    'GEMINI_UNAVAILABLE'
  );
}

module.exports = {
  generateStructuredJson,
  generateTextResponse,
};
