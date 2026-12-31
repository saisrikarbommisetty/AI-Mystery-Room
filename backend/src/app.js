const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const authRoutes = require('./routes/authRoutes');
const mysteryRoutes = require('./routes/mysteryRoutes');
const evidenceRoutes = require('./routes/evidenceRoutes');
const investigationRoutes = require('./routes/investigationRoutes');
const assistantRoutes = require('./routes/assistantRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');
const { isGeminiConfigured, getGeminiModelName } = require('./config/gemini');
const { sendSuccess } = require('./utils/responseFormatter');

const app = express();

// Security headers
app.use(helmet());

// CORS
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please slow down and try again shortly.',
    code: 'RATE_LIMITED',
  },
});

app.use('/api', apiLimiter);
app.use(express.json({ limit: '2mb' }));

// Health check
app.get('/api/v1/health', (_req, res) => {
  return sendSuccess(res, {
    status: 'ok',
    service: 'AI Mystery Room API',
    geminiConfigured: isGeminiConfigured(),
    geminiModel: getGeminiModelName(),
    timestamp: new Date().toISOString(),
  });
});

// REST API v1 routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/mysteries', mysteryRoutes);
app.use('/api/v1/mysteries', evidenceRoutes);
app.use('/api/v1/investigations', investigationRoutes);
app.use('/api/v1/investigations', assistantRoutes);

// Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
