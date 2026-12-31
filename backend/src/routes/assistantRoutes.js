const express = require('express');
const { askAssistant } = require('../controllers/assistantController');
const { optionalAuth } = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validationMiddleware');
const { assistantQuestionSchema } = require('../utils/schemas');

const router = express.Router();

router.post('/:id/assistant', optionalAuth, validateBody(assistantQuestionSchema), askAssistant);

module.exports = router;
