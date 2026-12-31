const { generateStructuredJson } = require('./geminiService');
const { generateEvidenceMedia } = require('./mediaGenerationService');
const { buildEvidenceGenerationPrompt } = require('../utils/prompts');
const { evidenceCollectionSchema } = require('../utils/schemas');

async function generateEvidenceForBlueprint({ blueprint, difficulty, investigationStyle }) {
  const prompt = buildEvidenceGenerationPrompt({
    blueprint,
    difficulty,
    investigationStyle,
  });

  const result = await generateStructuredJson({
    prompt,
    schema: evidenceCollectionSchema,
    temperature: 0.75,
    maxRetries: 2,
  });

  const items = result.evidence;

  // Ensure each evidence item has a unique key and safe media asset for visual types
  const seenKeys = new Set();
  const processed = await Promise.all(
    items.map(async (item, index) => {
      let key = item.evidenceKey || `ev_${index + 1}`;
      if (seenKeys.has(key)) {
        key = `ev_${index + 1}`;
      }
      seenKeys.add(key);

      const enriched = {
        ...item,
        evidenceKey: key,
        discoveryOrder: index + 1,
      };

      if (enriched.evidenceType === 'image' || enriched.evidenceType === 'cctv') {
        enriched.mediaUrl = await generateEvidenceMedia(enriched);
      } else {
        enriched.mediaUrl = '';
      }

      return enriched;
    })
  );

  return processed;
}

module.exports = {
  generateEvidenceForBlueprint,
};
