const Mystery = require('../models/Mystery');
const Suspect = require('../models/Suspect');
const Evidence = require('../models/Evidence');
const GenerationJob = require('../models/GenerationJob');
const { isGeminiConfigured } = require('../config/gemini');
const { startMysteryGeneration } = require('../services/mysteryGenerationService');
const { sendSuccess, sendError } = require('../utils/responseFormatter');

async function createMystery(req, res, next) {
  try {
    if (!isGeminiConfigured()) {
      return sendError(
        res,
        'Gemini API key is not configured on the server. Add GEMINI_API_KEY to backend/.env to generate mysteries.',
        503,
        'GEMINI_NOT_CONFIGURED'
      );
    }

    const { scenario, category, difficulty, suspectCount, investigationStyle } = req.validatedBody;

    const mystery = await Mystery.create({
      userId: req.user ? req.user._id : null,
      scenario,
      category,
      difficulty,
      suspectCount,
      investigationStyle,
      status: 'generating',
      generationStatus: {
        stage: 'queued',
        message: 'Analysing your scenario...',
        progress: 5,
        errorMessage: null,
      },
    });

    const job = await startMysteryGeneration(mystery._id);

    return sendSuccess(
      res,
      {
        mysteryId: mystery._id,
        jobId: job._id,
        status: mystery.status,
        generationStatus: mystery.generationStatus,
      },
      'Mystery generation started.',
      202
    );
  } catch (err) {
    return next(err);
  }
}

async function retryMysteryGeneration(req, res, next) {
  try {
    const mystery = await Mystery.findById(req.params.id);
    if (!mystery) {
      return sendError(res, 'Mystery not found.', 404, 'MYSTERY_NOT_FOUND');
    }
    if (!isGeminiConfigured()) {
      return sendError(
        res,
        'Gemini API key is not configured on the server.',
        503,
        'GEMINI_NOT_CONFIGURED'
      );
    }

    mystery.status = 'generating';
    mystery.generationStatus = {
      stage: 'queued',
      message: 'Retrying mystery generation...',
      progress: 5,
      errorMessage: null,
    };
    await mystery.save();

    const job = await startMysteryGeneration(mystery._id);
    return sendSuccess(res, {
      mysteryId: mystery._id,
      jobId: job._id,
      status: mystery.status,
      generationStatus: mystery.generationStatus,
    }, 'Mystery generation restarted.', 202);
  } catch (err) {
    return next(err);
  }
}

async function getMysteryOverview(req, res, next) {
  try {
    // Explicit exclusion of culpritId and hiddenTruth (also select: false on schema)
    const mystery = await Mystery.findById(req.params.id).select('-culpritId -culpritKey -hiddenTruth');
    if (!mystery) {
      return sendError(res, 'Mystery not found.', 404, 'MYSTERY_NOT_FOUND');
    }

    const [suspectCount, evidenceCount] = await Promise.all([
      Suspect.countDocuments({ mysteryId: mystery._id }),
      Evidence.countDocuments({ mysteryId: mystery._id }),
    ]);

    return sendSuccess(res, {
      mystery,
      counts: {
        suspects: suspectCount,
        evidence: evidenceCount,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function getMysteryStatus(req, res, next) {
  try {
    const mystery = await Mystery.findById(req.params.id).select('status generationStatus title');
    if (!mystery) {
      return sendError(res, 'Mystery not found.', 404, 'MYSTERY_NOT_FOUND');
    }

    const latestJob = await GenerationJob.findOne({ mysteryId: mystery._id }).sort({ createdAt: -1 });
    return sendSuccess(res, {
      mysteryId: mystery._id,
      title: mystery.title,
      status: mystery.status,
      generationStatus: mystery.generationStatus,
      job: latestJob,
    });
  } catch (err) {
    return next(err);
  }
}

async function getMysterySuspects(req, res, next) {
  try {
    const mysteryExists = await Mystery.exists({ _id: req.params.id });
    if (!mysteryExists) {
      return sendError(res, 'Mystery not found.', 404, 'MYSTERY_NOT_FOUND');
    }

    // Never expose hiddenSecrets before accusation
    const suspects = await Suspect.find({ mysteryId: req.params.id })
      .select('-hiddenSecrets')
      .sort({ suspectKey: 1 });

    return sendSuccess(res, { suspects });
  } catch (err) {
    return next(err);
  }
}

async function getMysteryTimeline(req, res, next) {
  try {
    const mystery = await Mystery.findById(req.params.id).select('timeline incidentDate location');
    if (!mystery) {
      return sendError(res, 'Mystery not found.', 404, 'MYSTERY_NOT_FOUND');
    }

    return sendSuccess(res, {
      incidentDate: mystery.incidentDate,
      location: mystery.location,
      timeline: (mystery.timeline || []).filter((entry) => entry.isPublic !== false),
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createMystery,
  retryMysteryGeneration,
  getMysteryOverview,
  getMysteryStatus,
  getMysterySuspects,
  getMysteryTimeline,
};
