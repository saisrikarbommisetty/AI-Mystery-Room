const Mystery = require('../models/Mystery');
const Evidence = require('../models/Evidence');
const InvestigationSession = require('../models/InvestigationSession');
const InvestigationBoard = require('../models/InvestigationBoard');
const {
  getNextHint,
  submitFinalAccusation,
  buildInvestigationResults,
} = require('../services/investigationService');
const { sendSuccess, sendError } = require('../utils/responseFormatter');

async function createOrResumeInvestigation(req, res, next) {
  try {
    const { mysteryId } = req.body || {};
    if (!mysteryId) {
      return sendError(res, 'mysteryId is required.', 400, 'VALIDATION_ERROR');
    }

    const mystery = await Mystery.findById(mysteryId).select('status title');
    if (!mystery) {
      return sendError(res, 'Mystery not found.', 404, 'MYSTERY_NOT_FOUND');
    }
    if (mystery.status !== 'ready') {
      return sendError(res, 'This mystery is not ready for investigation yet.', 400, 'MYSTERY_NOT_READY');
    }

    const session = await InvestigationSession.create({
      mysteryId: mystery._id,
      userId: req.user ? req.user._id : null,
      sessionStatus: 'active',
    });

    await InvestigationBoard.create({
      sessionId: session._id,
      nodes: [],
      connections: [],
    });

    return sendSuccess(res, { session }, 'Investigation session started.', 201);
  } catch (err) {
    return next(err);
  }
}

async function getInvestigationSession(req, res, next) {
  try {
    const session = await InvestigationSession.findById(req.params.id);
    if (!session) {
      return sendError(res, 'Investigation session not found.', 404, 'SESSION_NOT_FOUND');
    }
    return sendSuccess(res, { session });
  } catch (err) {
    return next(err);
  }
}

async function updateInvestigationNotes(req, res, next) {
  try {
    const session = await InvestigationSession.findById(req.params.id);
    if (!session) {
      return sendError(res, 'Investigation session not found.', 404, 'SESSION_NOT_FOUND');
    }

    const { action, noteId, title, content, suspectId, evidenceId } = req.validatedBody;

    if (action === 'add') {
      if (!content || !content.trim()) {
        return sendError(res, 'Note content is required.', 400, 'VALIDATION_ERROR');
      }
      session.investigationNotes.push({
        title: title || 'Case Note',
        content: content.trim(),
        suspectId: suspectId || null,
        evidenceId: evidenceId || null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    } else if (action === 'update') {
      const note = session.investigationNotes.id(noteId);
      if (!note) {
        return sendError(res, 'Note not found.', 404, 'NOTE_NOT_FOUND');
      }
      if (title !== undefined) note.title = title;
      if (content !== undefined) note.content = content;
      if (suspectId !== undefined) note.suspectId = suspectId || null;
      if (evidenceId !== undefined) note.evidenceId = evidenceId || null;
      note.updatedAt = new Date();
    } else if (action === 'delete') {
      const note = session.investigationNotes.id(noteId);
      if (!note) {
        return sendError(res, 'Note not found.', 404, 'NOTE_NOT_FOUND');
      }
      note.deleteOne();
    }

    await session.save();
    return sendSuccess(res, { notes: session.investigationNotes }, 'Investigation notes updated.');
  } catch (err) {
    return next(err);
  }
}

async function markEvidenceReviewed(req, res, next) {
  try {
    const { id, evidenceId } = req.params;
    const session = await InvestigationSession.findById(id);
    if (!session) {
      return sendError(res, 'Investigation session not found.', 404, 'SESSION_NOT_FOUND');
    }

    const evidence = await Evidence.findOne({ _id: evidenceId, mysteryId: session.mysteryId }).select('_id');
    if (!evidence) {
      return sendError(res, 'Evidence item not found for this mystery.', 404, 'EVIDENCE_NOT_FOUND');
    }

    const exists = session.reviewedEvidenceIds.some((eid) => String(eid) === String(evidence._id));
    if (!exists) {
      session.reviewedEvidenceIds.push(evidence._id);
      await session.save();
    }

    return sendSuccess(res, { reviewedEvidenceIds: session.reviewedEvidenceIds }, 'Evidence marked as reviewed.');
  } catch (err) {
    return next(err);
  }
}

async function requestHint(req, res, next) {
  try {
    const session = await InvestigationSession.findById(req.params.id);
    if (!session) {
      return sendError(res, 'Investigation session not found.', 404, 'SESSION_NOT_FOUND');
    }
    if (session.sessionStatus === 'completed') {
      return sendError(res, 'Hints are unavailable after submitting the final accusation.', 400, 'SESSION_COMPLETED');
    }

    const hintPayload = await getNextHint(session);
    return sendSuccess(res, hintPayload, 'Hint retrieved.');
  } catch (err) {
    return next(err);
  }
}

async function submitAccusation(req, res, next) {
  try {
    const session = await InvestigationSession.findById(req.params.id);
    if (!session) {
      return sendError(res, 'Investigation session not found.', 404, 'SESSION_NOT_FOUND');
    }

    const { selectedSuspectId, reasoning } = req.validatedBody;
    const results = await submitFinalAccusation(session, selectedSuspectId, reasoning);
    return sendSuccess(res, results, 'Final accusation evaluated.');
  } catch (err) {
    return next(err);
  }
}

async function getResults(req, res, next) {
  try {
    const results = await buildInvestigationResults(req.params.id);
    return sendSuccess(res, results);
  } catch (err) {
    return next(err);
  }
}

async function getBoard(req, res, next) {
  try {
    const session = await InvestigationSession.findById(req.params.id);
    if (!session) {
      return sendError(res, 'Investigation session not found.', 404, 'SESSION_NOT_FOUND');
    }

    let board = await InvestigationBoard.findOne({ sessionId: session._id });
    if (!board) {
      board = await InvestigationBoard.create({
        sessionId: session._id,
        nodes: [],
        connections: [],
      });
    }

    return sendSuccess(res, { board });
  } catch (err) {
    return next(err);
  }
}

async function updateBoard(req, res, next) {
  try {
    const session = await InvestigationSession.findById(req.params.id);
    if (!session) {
      return sendError(res, 'Investigation session not found.', 404, 'SESSION_NOT_FOUND');
    }

    const { nodes, connections } = req.validatedBody;
    const board = await InvestigationBoard.findOneAndUpdate(
      { sessionId: session._id },
      { nodes, connections },
      { new: true, upsert: true }
    );

    return sendSuccess(res, { board }, 'Investigation board saved.');
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createOrResumeInvestigation,
  getInvestigationSession,
  updateInvestigationNotes,
  markEvidenceReviewed,
  requestHint,
  submitAccusation,
  getResults,
  getBoard,
  updateBoard,
};
