const express = require('express');
const {
  createMystery,
  retryMysteryGeneration,
  getMysteryOverview,
  getMysteryStatus,
  getMysterySuspects,
  getMysteryTimeline,
} = require('../controllers/mysteryController');
const { getMysteryEvidence } = require('../controllers/evidenceController');
const { optionalAuth } = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validationMiddleware');
const { createMysteryRequestSchema } = require('../utils/schemas');

const router = express.Router();

router.post('/', optionalAuth, validateBody(createMysteryRequestSchema), createMystery);
router.post('/:id/retry', optionalAuth, retryMysteryGeneration);
router.get('/:id', optionalAuth, getMysteryOverview);
router.get('/:id/status', optionalAuth, getMysteryStatus);
router.get('/:id/suspects', optionalAuth, getMysterySuspects);
router.get('/:id/evidence', optionalAuth, getMysteryEvidence);
router.get('/:id/timeline', optionalAuth, getMysteryTimeline);

module.exports = router;
