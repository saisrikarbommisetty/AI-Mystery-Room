const { sendError } = require('../utils/responseFormatter');

function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return sendError(
        res,
        details[0]?.message || 'Invalid request body.',
        400,
        'VALIDATION_ERROR',
        details
      );
    }
    req.validatedBody = result.data;
    return next();
  };
}

module.exports = {
  validateBody,
};
