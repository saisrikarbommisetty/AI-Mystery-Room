const express = require('express');
const { getMysteryEvidence } = require('../controllers/evidenceController');
const { optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/:id/evidence', optionalAuth, getMysteryEvidence);

module.exports = router;
