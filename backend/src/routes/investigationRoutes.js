const express = require('express');
const {
  createOrResumeInvestigation,
  getInvestigationSession,
  updateInvestigationNotes,
  markEvidenceReviewed,
  requestHint,
  submitAccusation,
  getResults,
  getBoard,
  updateBoard,
} = require('../controllers/investigationController');
const { optionalAuth } = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validationMiddleware');
const {
  noteUpdateSchema,
  accusationSchema,
  boardUpdateSchema,
} = require('../utils/schemas');

const router = express.Router();

router.post('/', optionalAuth, createOrResumeInvestigation);
router.get('/:id', optionalAuth, getInvestigationSession);
router.patch('/:id/notes', optionalAuth, validateBody(noteUpdateSchema), updateInvestigationNotes);
router.post('/:id/evidence/:evidenceId/review', optionalAuth, markEvidenceReviewed);
router.post('/:id/hint', optionalAuth, requestHint);
router.post('/:id/accuse', optionalAuth, validateBody(accusationSchema), submitAccusation);
router.get('/:id/results', optionalAuth, getResults);
router.get('/:id/board', optionalAuth, getBoard);
router.put('/:id/board', optionalAuth, validateBody(boardUpdateSchema), updateBoard);

module.exports = router;
