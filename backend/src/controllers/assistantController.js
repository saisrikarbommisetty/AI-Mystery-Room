const Mystery = require('../models/Mystery');
const Suspect = require('../models/Suspect');
const Evidence = require('../models/Evidence');
const InvestigationSession = require('../models/InvestigationSession');
const { generateTextResponse } = require('../services/geminiService');
const { buildAssistantPrompt } = require('../utils/prompts');
const { sendSuccess, sendError } = require('../utils/responseFormatter');

async function askAssistant(req, res, next) {
  try {
    const session = await InvestigationSession.findById(req.params.id);
    if (!session) {
      return sendError(res, 'Investigation session not found.', 404, 'SESSION_NOT_FOUND');
    }

    const { question } = req.validatedBody;

    const [mystery, suspects, evidence] = await Promise.all([
      Mystery.findById(session.mysteryId).select('+hiddenTruth'),
      Suspect.find({ mysteryId: session.mysteryId }).select('-hiddenSecrets'),
      Evidence.find({ mysteryId: session.mysteryId }).select('-isCritical -significanceNote').sort({ discoveryOrder: 1 }),
    ]);

    if (!mystery) {
      return sendError(res, 'Mystery not found.', 404, 'MYSTERY_NOT_FOUND');
    }

    const reviewedIds = new Set(session.reviewedEvidenceIds.map(String));
    const prompt = buildAssistantPrompt({
      mystery,
      suspects,
      evidence,
      reviewedIds,
      question,
      history: session.assistantHistory || [],
    });

    const answer = await generateTextResponse({
      prompt,
      temperature: 0.45,
    });

    session.assistantHistory.push({ role: 'user', content: question, timestamp: new Date() });
    session.assistantHistory.push({ role: 'assistant', content: answer, timestamp: new Date() });
    await session.save();

    return sendSuccess(res, {
      answer,
      history: session.assistantHistory,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  askAssistant,
};
