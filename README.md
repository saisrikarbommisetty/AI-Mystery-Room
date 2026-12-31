# AI Mystery Room

Interactive AI-powered mystery investigation platform built on the **MERN stack + Google Gemini AI**, following [spec.md](./spec.md) as the Single Source of Truth.

## Project Structure

- `backend/` — Express.js REST API (`/api/v1`), MongoDB/Mongoose models, 4-stage Gemini mystery generation engine, consistency validator, interchangeable media generation layer, deterministic accusation verification, and scoring engine.
- `frontend/` — React.js (Vite + Tailwind CSS) cinematic detective UI with Homepage, Mystery Creation form, live Generation Progress, Investigation Room (Overview, Suspects, Evidence Viewer, Timeline, Interactive Investigation Board, Notes, AI Assistant & Hints, Final Accusation), and Results reveal report.

## Setup & Running Locally

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env and set MONGODB_URI and GEMINI_API_KEY
npm install
npm run dev
```

The API runs on `http://localhost:5000/api/v1` (health check: `GET /api/v1/health`).

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The app runs on `http://localhost:5173` and proxies `/api` requests to the backend.

## Key Security Guarantees

- `GEMINI_API_KEY` stays strictly on the backend.
- `culpritId`, `culpritKey`, `hiddenTruth`, `hiddenSecrets`, and `isCritical` are excluded (`select: false` + explicit projection) from all pre-submission API responses.
- Final accusation correctness is verified **deterministically** on the backend against the stored `culpritId`—never by Gemini.
- Accusations are locked after one submission.
