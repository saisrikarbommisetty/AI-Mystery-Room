const Mystery = require('../models/Mystery');
const Suspect = require('../models/Suspect');
const Evidence = require('../models/Evidence');
const GenerationJob = require('../models/GenerationJob');
const { generateStructuredJson } = require('./geminiService');
const { generateEvidenceForBlueprint } = require('./evidenceGenerationService');
const { generateSuspectPortrait } = require('./mediaGenerationService');
const { validateMysteryConsistency } = require('./validationService');
const {
  buildScenarioAnalysisPrompt,
  buildMysteryBlueprintPrompt,
} = require('../utils/prompts');
const {
  scenarioAnalysisSchema,
  mysteryBlueprintSchema,
} = require('../utils/schemas');

async function updateProgress(mysteryId, jobId, { stage, message, progress, status = 'processing', errorMessage = null }) {
  await Promise.all([
    Mystery.findByIdAndUpdate(mysteryId, {
      'generationStatus.stage': stage,
      'generationStatus.message': message,
      'generationStatus.progress': progress,
      'generationStatus.errorMessage': errorMessage,
      ...(status === 'failed' ? { status: 'failed' } : {}),
      ...(status === 'completed' ? { status: 'ready' } : {}),
    }),
    GenerationJob.findByIdAndUpdate(jobId, {
      stage,
      message,
      progress,
      status,
      errorMessage,
      ...(status === 'completed' || status === 'failed' ? { completedAt: new Date() } : {}),
    }),
  ]);
}

async function runMysteryGenerationPipeline(mysteryId, jobId) {
  try {
    const mystery = await Mystery.findById(mysteryId);
    if (!mystery) return;

    const params = {
      scenario: mystery.scenario,
      category: mystery.category,
      difficulty: mystery.difficulty,
      suspectCount: mystery.suspectCount,
      investigationStyle: mystery.investigationStyle,
    };

    // Stage 1: Scenario Analysis
    await updateProgress(mysteryId, jobId, {
      stage: 'analysis',
      message: 'Analysing your scenario...',
      progress: 15,
    });

    const analysis = await generateStructuredJson({
      prompt: buildScenarioAnalysisPrompt(params),
      schema: scenarioAnalysisSchema,
      temperature: 0.6,
      maxRetries: 2,
    });

    // Stage 2: Mystery Blueprint & Suspect Creation
    await updateProgress(mysteryId, jobId, {
      stage: 'blueprint',
      message: 'Creating suspects and establishing the crime timeline...',
      progress: 40,
    });

    const blueprint = await generateStructuredJson({
      prompt: buildMysteryBlueprintPrompt({ ...params, analysis }),
      schema: mysteryBlueprintSchema,
      temperature: 0.75,
      maxRetries: 2,
    });

    // Stage 3: Evidence Generation
    await updateProgress(mysteryId, jobId, {
      stage: 'evidence',
      message: 'Generating investigation evidence and conversations...',
      progress: 68,
    });

    let evidenceItems = await generateEvidenceForBlueprint({
      blueprint,
      difficulty: params.difficulty,
      investigationStyle: params.investigationStyle,
    });

    // Stage 4: Consistency Validation
    await updateProgress(mysteryId, jobId, {
      stage: 'validation',
      message: 'Connecting the clues and verifying consistency...',
      progress: 86,
    });

    let validation = validateMysteryConsistency(blueprint, evidenceItems);
    if (!validation.isValid) {
      console.warn(`Consistency validation issues for mystery ${mysteryId}:`, validation.issues);
      // Repair by regenerating evidence if culprit/blueprint is valid
      if (blueprint.suspects.some((s) => s.suspectKey === blueprint.culpritKey)) {
        evidenceItems = await generateEvidenceForBlueprint({
          blueprint,
          difficulty: params.difficulty,
          investigationStyle: params.investigationStyle,
        });
        validation = validateMysteryConsistency(blueprint, evidenceItems);
      }

      // If still missing critical flags, ensure at least 3 are marked critical safely
      if (validation.stats.criticalCount < 3 && evidenceItems.length >= 3) {
        evidenceItems.slice(0, 3).forEach((item) => {
          item.isCritical = true;
        });
      }
    }

    // Persist suspects with generated portraits
    await updateProgress(mysteryId, jobId, {
      stage: 'finalizing',
      message: 'Preparing your investigation room...',
      progress: 94,
    });

    await Suspect.deleteMany({ mysteryId });
    await Evidence.deleteMany({ mysteryId });

    const suspectDocs = await Promise.all(
      blueprint.suspects.map(async (s) => {
        const profileImage = await generateSuspectPortrait(s);
        return Suspect.create({
          mysteryId,
          suspectKey: s.suspectKey,
          name: s.name,
          age: s.age,
          occupation: s.occupation,
          relationship: s.relationship,
          profileImage,
          background: s.background,
          motive: s.motive,
          alibi: s.alibi,
          personality: s.personality,
          investigationNotes: s.investigationNotes,
          hiddenSecrets: s.hiddenSecrets,
        });
      })
    );

    const suspectKeyToDoc = new Map();
    for (const doc of suspectDocs) {
      suspectKeyToDoc.set(doc.suspectKey, doc);
    }

    const culpritDoc = suspectKeyToDoc.get(blueprint.culpritKey) || suspectDocs[0];

    await Evidence.insertMany(
      evidenceItems.map((item) => {
        const relatedIds = [];
        const relatedNames = [];
        for (const key of item.relatedSuspectKeys || []) {
          const found = suspectKeyToDoc.get(key);
          if (found) {
            relatedIds.push(found._id);
            relatedNames.push(found.name);
          }
        }
        return {
          mysteryId,
          evidenceKey: item.evidenceKey,
          evidenceType: item.evidenceType,
          title: item.title,
          description: item.description,
          content: item.content,
          mediaUrl: item.mediaUrl,
          timestamp: item.timestamp,
          location: item.location,
          relatedSuspects: relatedIds,
          relatedSuspectNames: relatedNames,
          discoveryOrder: item.discoveryOrder,
          isCritical: item.isCritical,
          significanceNote: item.significanceNote,
        };
      })
    );

    // Save Mystery document with fixed server-side culprit & hiddenTruth
    await Mystery.findByIdAndUpdate(mysteryId, {
      title: blueprint.title,
      storyIntroduction: blueprint.storyIntroduction,
      incidentDetails: blueprint.incidentDetails,
      victimName: blueprint.victimName,
      location: blueprint.location,
      incidentDate: blueprint.incidentDate,
      investigationObjective: blueprint.investigationObjective,
      initialNotes: blueprint.initialNotes,
      culpritId: culpritDoc._id,
      culpritKey: culpritDoc.suspectKey,
      timeline: blueprint.publicTimeline.map((t) => ({ ...t, isPublic: true })),
      hiddenTruth: {
        summary: blueprint.hiddenTruth.summary,
        motive: blueprint.hiddenTruth.motive,
        method: blueprint.hiddenTruth.method,
        opportunity: blueprint.hiddenTruth.opportunity,
        keyContradiction: blueprint.hiddenTruth.keyContradiction,
        howOtherSuspectsInvolved: blueprint.hiddenTruth.howOtherSuspectsInvolved,
        finalExplanation: blueprint.hiddenTruth.finalExplanation,
        actualTimeline: blueprint.actualTimeline.map((t) => ({ ...t, isPublic: false })),
        hints: blueprint.hiddenTruth.hints,
      },
      status: 'ready',
      generationStatus: {
        stage: 'completed',
        message: 'Investigation room is ready!',
        progress: 100,
        errorMessage: null,
      },
    });

    await GenerationJob.findByIdAndUpdate(jobId, {
      stage: 'completed',
      message: 'Investigation room is ready!',
      progress: 100,
      status: 'completed',
      errorMessage: null,
      completedAt: new Date(),
    });
  } catch (error) {
    console.error(`Mystery generation failed for ${mysteryId}:`, error.message);
    await updateProgress(mysteryId, jobId, {
      stage: 'failed',
      message: error.message || 'Mystery generation failed.',
      progress: 100,
      status: 'failed',
      errorMessage: error.message || 'Unknown generation error.',
    });
  }
}

async function startMysteryGeneration(mysteryId) {
  const job = await GenerationJob.create({
    mysteryId,
    jobType: 'mystery_generation',
    status: 'queued',
    stage: 'queued',
    message: 'Starting mystery generation...',
    progress: 5,
  });

  // Fire-and-forget background processing so API returns immediately with job status
  setImmediate(() => {
    runMysteryGenerationPipeline(mysteryId, job._id).catch((err) => {
      console.error('Unhandled pipeline error:', err);
    });
  });

  return job;
}

module.exports = {
  startMysteryGeneration,
  runMysteryGenerationPipeline,
};
