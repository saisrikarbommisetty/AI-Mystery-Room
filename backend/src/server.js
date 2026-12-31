require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const { isGeminiConfigured, getGeminiModelName } = require('./config/gemini');

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`AI Mystery Room API listening on http://localhost:${PORT}/api/v1`);
      console.log(
        isGeminiConfigured()
          ? `Gemini AI configured (model: ${getGeminiModelName()})`
          : 'WARNING: GEMINI_API_KEY is not set in backend/.env. Mystery generation will return 503 until configured.'
      );
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
