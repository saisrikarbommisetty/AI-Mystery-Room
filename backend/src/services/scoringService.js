function getScoringConfig() {
  return {
    culpritPoints: Number(process.env.SCORE_CULPRIT_POINTS) || 60,
    criticalEvidencePoints: Number(process.env.SCORE_CRITICAL_EVIDENCE_POINTS) || 20,
    coveragePoints: Number(process.env.SCORE_COVERAGE_POINTS) || 10,
    reasoningPoints: Number(process.env.SCORE_REASONING_POINTS) || 10,
    hintPenalty: Number(process.env.SCORE_HINT_PENALTY) || 5,
    maxHintPenalty: Number(process.env.SCORE_MAX_HINT_PENALTY) || 15,
  };
}

function calculateInvestigationScore({
  isCorrect,
  totalEvidenceCount,
  reviewedEvidenceCount,
  totalCriticalCount,
  reviewedCriticalCount,
  hintsUsedCount,
  aiReasoningScore,
}) {
  const cfg = getScoringConfig();

  const culpritPoints = isCorrect ? cfg.culpritPoints : 0;

  const criticalRatio = totalCriticalCount > 0 ? Math.min(1, reviewedCriticalCount / totalCriticalCount) : 0;
  const criticalEvidencePoints = Math.round(criticalRatio * cfg.criticalEvidencePoints);

  const coverageRatio = totalEvidenceCount > 0 ? Math.min(1, reviewedEvidenceCount / totalEvidenceCount) : 0;
  const coveragePoints = Math.round(coverageRatio * cfg.coveragePoints);

  const boundedReasoning = Math.max(0, Math.min(10, Number(aiReasoningScore) || 0));
  const reasoningPoints = Math.round((boundedReasoning / 10) * cfg.reasoningPoints);

  const rawHintPenalty = hintsUsedCount * cfg.hintPenalty;
  const hintPenalty = Math.min(cfg.maxHintPenalty, rawHintPenalty);

  const maxTotal =
    cfg.culpritPoints + cfg.criticalEvidencePoints + cfg.coveragePoints + cfg.reasoningPoints;
  const total = Math.max(
    0,
    Math.min(maxTotal, culpritPoints + criticalEvidencePoints + coveragePoints + reasoningPoints - hintPenalty)
  );

  return {
    total,
    maxTotal,
    culpritPoints,
    criticalEvidencePoints,
    coveragePoints,
    reasoningPoints,
    hintPenalty,
  };
}

module.exports = {
  getScoringConfig,
  calculateInvestigationScore,
};
