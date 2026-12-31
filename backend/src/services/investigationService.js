const Mystery = require('../models/Mystery');
const Suspect = require('../models/Suspect');
const Evidence = require('../models/Evidence');
const InvestigationSession = require('../models/InvestigationSession');
const { AppError } = require('../utils/responseFormatter');
const { generateStructuredJson } = require('./geminiService');
const { calculateInvestigationScore } = require('./scoringService');
const { buildPostAccusationEvaluationPrompt } = require('../utils/prompts');
const { reasoningEvaluationSchema } = require('../utils/schemas');

async function getNextHint(session) {
  const usedLevels = new Set(session.hintsUsed.map((h) => h.level));
  let nextLevel = null;
  if (!usedLevels.has(1)) nextLevel = 1;
  else if (!usedLevels.has(2)) nextLevel = 2;
  else if (!usedLevels.has(3)) nextLevel = 3;

  if (!nextLevel) {
    throw new AppError('All 3 investigation hints have already been used.', 400, 'HINTS_EXHAUSTED');
  }

  const mystery = await Mystery.findById(session.mysteryId).select('+hiddenTruth');
  if (!mystery) {
    throw new AppError('Mystery not found.', 404, 'MYSTERY_NOT_FOUND');
  }

  const hintText =
    mystery.hiddenTruth?.hints?.[`level${nextLevel}`] ||
    'Compare each suspect alibi carefully against the timestamps in CCTV logs and WhatsApp messages.';

  const entry = {
    level: nextLevel,
    text: hintText,
    requestedAt: new Date(),
  };

  session.hintsUsed.push(entry);
  await session.save();

  return {
    hint: entry,
    hintsRemaining: 3 - nextLevel,
    hintsUsed: session.hintsUsed,
  };
}

async function submitFinalAccusation(session, selectedSuspectId, reasoning) {
  if (session.sessionStatus === 'completed') {
    throw new AppError('Final accusation has already been submitted for this investigation.', 409, 'ALREADY_SUBMITTED');
  }

  const mystery = await Mystery.findById(session.mysteryId).select('+culpritId +hiddenTruth');
  if (!mystery || mystery.status !== 'ready') {
    throw new AppError('Mystery is not ready for accusation.', 400, 'MYSTERY_NOT_READY');
  }

  const [suspects, allEvidence] = await Promise.all([
    Suspect.find({ mysteryId: mystery._id }).select('+hiddenSecrets'),
    Evidence.find({ mysteryId: mystery._id }).select('+isCritical +significanceNote'),
  ]);

  const selectedSuspect = suspects.find((s) => String(s._id) === String(selectedSuspectId));
  if (!selectedSuspect) {
    throw new AppError('Selected suspect does not belong to this mystery.', 400, 'INVALID_SUSPECT');
  }

  const culpritSuspect = suspects.find((s) => String(s._id) === String(mystery.culpritId));
  if (!culpritSuspect) {
    throw new AppError('Mystery culprit record is missing.', 500, 'CULPRIT_MISSING');
  }

  // Deterministic backend verification — NEVER delegated to Gemini
  const isCorrect = String(selectedSuspect._id) === String(culpritSuspect._id);

  const reviewedSet = new Set(session.reviewedEvidenceIds.map(String));
  const criticalEvidence = allEvidence.filter((e) => e.isCritical);
  const reviewedCriticalCount = criticalEvidence.filter((e) => reviewedSet.has(String(e._id))).length;

  let reasoningScore = 0;
  let reasoningFeedback = reasoning
    ? 'Reasoning recorded with your final accusation.'
    : 'No written reasoning was submitted.';
  let aiExplanation = mystery.hiddenTruth?.finalExplanation || mystery.hiddenTruth?.summary || '';

  try {
    const evalResult = await generateStructuredJson({
      prompt: buildPostAccusationEvaluationPrompt({
        mystery,
        selectedSuspect,
        culpritSuspect,
        isCorrect,
        reasoning,
        criticalEvidenceTitles: criticalEvidence.map((e) => e.title),
      }),
      schema: reasoningEvaluationSchema,
      temperature: 0.4,
      maxRetries: 1,
    });
    reasoningScore = evalResult.reasoningScore;
    reasoningFeedback = evalResult.feedback;
    aiExplanation = evalResult.explanation;
  } catch (err) {
    console.warn('AI post-accusation evaluation fallback used:', err.message);
    if (reasoning && reasoning.trim().length > 20) {
      reasoningScore = isCorrect ? 6 : 3;
    }
  }

  const scoreBreakdown = calculateInvestigationScore({
    isCorrect,
    totalEvidenceCount: allEvidence.length,
    reviewedEvidenceCount: reviewedSet.size,
    totalCriticalCount: criticalEvidence.length,
    reviewedCriticalCount,
    hintsUsedCount: session.hintsUsed.length,
    aiReasoningScore: reasoningScore,
  });

  session.sessionStatus = 'completed';
  session.selectedSuspectId = selectedSuspect._id;
  session.submittedReasoning = reasoning || '';
  session.isCorrect = isCorrect;
  session.score = {
    ...scoreBreakdown,
    reasoningFeedback,
  };
  session.aiExplanation = aiExplanation;
  session.completedAt = new Date();
  await session.save();

  return buildInvestigationResults(session._id);
}

async function buildInvestigationResults(sessionId) {
  const session = await InvestigationSession.findById(sessionId);
  if (!session) {
    throw new AppError('Investigation session not found.', 404, 'SESSION_NOT_FOUND');
  }
  if (session.sessionStatus !== 'completed') {
    throw new AppError('Results are locked until the final accusation is submitted.', 403, 'RESULTS_LOCKED');
  }

  const mystery = await Mystery.findById(session.mysteryId).select('+culpritId +hiddenTruth');
  const [suspects, allEvidence] = await Promise.all([
    Suspect.find({ mysteryId: mystery._id }).select('+hiddenSecrets'),
    Evidence.find({ mysteryId: mystery._id }).select('+isCritical +significanceNote').sort({ discoveryOrder: 1 }),
  ]);

  const culprit = suspects.find((s) => String(s._id) === String(mystery.culpritId));
  const selectedSuspect = suspects.find((s) => String(s._id) === String(session.selectedSuspectId));
  const reviewedSet = new Set(session.reviewedEvidenceIds.map(String));

  return {
    mystery: {
      _id: mystery._id,
      title: mystery.title,
      category: mystery.category,
      difficulty: mystery.difficulty,
      location: mystery.location,
      incidentDate: mystery.incidentDate,
      victimName: mystery.victimName,
    },
    isCorrect: session.isCorrect,
    resultHeadline: session.isCorrect
      ? 'You cracked the case! Your investigation successfully uncovered the truth.'
      : "The mystery remains solved, but the culprit escaped your investigation. Here's what actually happened.",
    selectedSuspect,
    actualCulprit: culprit,
    submittedReasoning: session.submittedReasoning,
    score: session.score,
    hintsUsed: session.hintsUsed,
    evidenceStats: {
      reviewed: reviewedSet.size,
      total: allEvidence.length,
      criticalReviewed: allEvidence.filter((e) => e.isCritical && reviewedSet.has(String(e._id))).length,
      criticalTotal: allEvidence.filter((e) => e.isCritical).length,
    },
    explanation: {
      aiNarrative: session.aiExplanation,
      summary: mystery.hiddenTruth?.summary,
      motive: mystery.hiddenTruth?.motive,
      method: mystery.hiddenTruth?.method,
      opportunity: mystery.hiddenTruth?.opportunity,
      keyContradiction: mystery.hiddenTruth?.keyContradiction,
      howOtherSuspectsInvolved: mystery.hiddenTruth?.howOtherSuspectsInvolved,
      finalExplanation: mystery.hiddenTruth?.finalExplanation,
    },
    actualTimeline: mystery.hiddenTruth?.actualTimeline || [],
    keyEvidence: allEvidence.filter((e) => e.isCritical).map((e) => ({
      _id: e._id,
      evidenceKey: e.evidenceKey,
      evidenceType: e.evidenceType,
      title: e.title,
      description: e.description,
      timestamp: e.timestamp,
      significanceNote: e.significanceNote,
      wasReviewed: reviewedSet.has(String(e._id)),
    })),
    otherSuspects: suspects
      .filter((s) => String(s._id) !== String(mystery.culpritId))
      .map((s) => ({
        _id: s._id,
        name: s.name,
        occupation: s.occupation,
        relationship: s.relationship,
        profileImage: s.profileImage,
        hiddenSecrets: s.hiddenSecrets,
      })),
    completedAt: session.completedAt,
  };
}

module.exports = {
  getNextHint,
  submitFinalAccusation,
  buildInvestigationResults,
};
