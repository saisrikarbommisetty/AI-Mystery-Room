const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendError } = require('../utils/responseFormatter');

function getJwtSecret() {
  return process.env.JWT_SECRET || 'dev_secret_change_in_production_ai_mystery_room';
}

async function optionalAuth(req, _res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }

  try {
    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.userId).select('-passwordHash');
    req.user = user || null;
  } catch {
    req.user = null;
  }
  return next();
}

async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return sendError(res, 'Authentication required.', 401, 'UNAUTHORIZED');
  }

  try {
    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.userId).select('-passwordHash');
    if (!user) {
      return sendError(res, 'User not found.', 401, 'UNAUTHORIZED');
    }
    req.user = user;
    return next();
  } catch {
    return sendError(res, 'Invalid or expired token.', 401, 'UNAUTHORIZED');
  }
}

module.exports = {
  getJwtSecret,
  optionalAuth,
  requireAuth,
};
