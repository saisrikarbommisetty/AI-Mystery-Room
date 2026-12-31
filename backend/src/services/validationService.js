/**
 * Stage 4: Consistency Validation Service
 * Ensures the generated mystery blueprint and evidence are logically solvable
 * and free of structural inconsistencies before saving or exposing to users.
 */

function validateMysteryConsistency(blueprint, evidenceItems) {
  const issues = [];

  const suspectKeys = new Set((blueprint.suspects || []).map((s) => s.suspectKey));

  // 1. Verify actual culprit exists in suspect list
  if (!suspectKeys.has(blueprint.culpritKey)) {
    issues.push(`culpritKey "${blueprint.culpritKey}" is not present in suspects list.`);
  }

  // 2. Verify suspect uniqueness
  if (suspectKeys.size !== (blueprint.suspects || []).length) {
    issues.push('Duplicate suspectKey detected in suspects list.');
  }

  // 3. Verify evidence references valid suspects (auto-sanitize minor mismatches, report severe ones)
  let validCriticalCount = 0;
  const typeSet = new Set();

  for (const item of evidenceItems || []) {
    typeSet.add(item.evidenceType);

    if (item.isCritical) {
      validCriticalCount += 1;
    }

    if (Array.isArray(item.relatedSuspectKeys)) {
      item.relatedSuspectKeys = item.relatedSuspectKeys.filter((key) => suspectKeys.has(key));
    } else {
      item.relatedSuspectKeys = [];
    }
  }

  // 4. Require at least 3 meaningful critical clues pointing to the solution
  if (validCriticalCount < 3) {
    issues.push(`Only ${validCriticalCount} critical evidence items generated; at least 3 are required.`);
  }

  // 5. Require sufficient diversity of evidence types (at least 4 types)
  if (typeSet.size < 4) {
    issues.push(`Only ${typeSet.size} evidence types generated; at least 4 distinct types are recommended.`);
  }

  // 6. Verify timelines exist
  if (!Array.isArray(blueprint.publicTimeline) || blueprint.publicTimeline.length < 2) {
    issues.push('publicTimeline has too few entries.');
  }
  if (!Array.isArray(blueprint.actualTimeline) || blueprint.actualTimeline.length < 2) {
    issues.push('actualTimeline has too few entries.');
  }

  return {
    isValid: issues.length === 0,
    issues,
    stats: {
      suspectCount: suspectKeys.size,
      evidenceCount: (evidenceItems || []).length,
      criticalCount: validCriticalCount,
      evidenceTypes: Array.from(typeSet),
    },
  };
}

module.exports = {
  validateMysteryConsistency,
};
