const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAIInstance = null;

function getGeminiApiKey() {
  return process.env.GEMINI_API_KEY || '';
}

function getGeminiModelName() {
  return process.env.GEMINI_MODEL || 'gemini-3.8-flash';
}

function getGeminiModelCandidates() {
  const primary = getGeminiModelName();
  const envFallbacks = (process.env.GEMINI_FALLBACK_MODELS || 'gemini-2.5-flash,gemini-2.5-flash-lite')
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean);

  return Array.from(new Set([primary, ...envFallbacks]));
}

function isGeminiConfigured() {
  const key = getGeminiApiKey();
  return Boolean(key && key !== 'your_gemini_api_key_here' && key.trim().length > 10);
}

function getGeminiClient() {
  if (!isGeminiConfigured()) {
    const err = new Error('GEMINI_API_KEY is not configured on the server.');
    err.statusCode = 503;
    err.code = 'GEMINI_NOT_CONFIGURED';
    throw err;
  }

  if (!genAIInstance) {
    genAIInstance = new GoogleGenerativeAI(getGeminiApiKey().trim());
  }

  return genAIInstance;
}

function getGenerativeModel(options = {}) {
  const client = getGeminiClient();
  const modelName = options.model || getGeminiModelName();

  return client.getGenerativeModel({
    model: modelName,
    generationConfig: {
      temperature: options.temperature ?? 0.7,
      topP: options.topP ?? 0.9,
      responseMimeType: options.responseMimeType || 'application/json',
    },
    ...(options.systemInstruction ? { systemInstruction: options.systemInstruction } : {}),
  });
}

module.exports = {
  getGeminiClient,
  getGenerativeModel,
  getGeminiModelName,
  getGeminiModelCandidates,
  isGeminiConfigured,
};
