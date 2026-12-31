const { sendError } = require('../utils/responseFormatter');

function notFoundHandler(req, res) {
  return sendError(res, `Route not found: ${req.method} ${req.originalUrl}`, 404, 'ROUTE_NOT_FOUND');
}

function errorHandler(err, req, res, _next) {
  console.error(`[API Error] ${req.method} ${req.originalUrl}:`, err.message);

  if (err.name === 'CastError') {
    return sendError(res, 'Invalid resource identifier.', 400, 'INVALID_ID');
  }

  if (err.name === 'ValidationError') {
    return sendError(res, 'Database validation failed.', 400, 'VALIDATION_ERROR', err.message);
  }

  if (err.code === 11000) {
    return sendError(res, 'A record with that unique value already exists.', 409, 'DUPLICATE_KEY');
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return sendError(res, 'Invalid or expired authentication token.', 401, 'UNAUTHORIZED');
  }

  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message = statusCode >= 500 && process.env.NODE_ENV === 'production'
    ? 'An unexpected server error occurred.'
    : err.message || 'An unexpected server error occurred.';

  return sendError(res, message, statusCode, code, err.details || null);
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
