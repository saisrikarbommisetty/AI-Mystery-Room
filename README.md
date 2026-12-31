# 🔎 AI Mystery Room

**Every Mystery Has a Secret. Can You Find It?**

AI Mystery Room is an AI-powered interactive investigation platform where users create fictional mystery scenarios and solve them by analyzing AI-generated evidence, investigating suspects, and identifying the actual culprit.

## 🚀 Project Overview

Users provide a short story or mystery scenario, and the AI generates a complete fictional investigation containing suspects, motives, clues, WhatsApp conversations, images, CCTV-style recordings, witness statements, and other supporting evidence.

Users investigate the case, connect clues, analyze evidence, and submit their final accusation to uncover the truth.

## ✨ Key Features

- 🕵️ AI-powered mystery generation.
- 👥 Dynamic suspect creation.
- 💬 AI-generated WhatsApp conversations.
- 📸 AI-generated visual evidence.
- 🎥 CCTV-style investigation evidence.
- 📄 Digital investigation documents.
- 🧩 Interactive evidence investigation.
- 📅 Chronological crime timeline.
- 🤖 AI investigation assistant.
- 💡 Contextual investigation hints.
- 🎯 Culprit selection and evaluation.
- 🏆 Investigation scoring and final case report.

## 🛠️ Tech Stack

**Frontend**
- React.js
- JavaScript
- Tailwind CSS

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB
- Mongoose

**Artificial Intelligence**
- Google Gemini API
- AI-powered content and mystery generation
- AI-generated visual evidence through compatible media services

## ⚙️ Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB
- Google Gemini API Key

### Installation

1. Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/ai-mystery-room.git
```

2. Navigate to the project:

```bash
cd ai-mystery-room
```

3. Install frontend dependencies:

```bash
cd frontend
npm install
```

4. Install backend dependencies:

```bash
cd ../backend
npm install
```

### Environment Variables

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET=your_jwt_secret
```

Add any additional environment variables required by your configured media-generation providers.

### Run the Application

Start the backend:

```bash
cd backend
npm run dev
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

Open the local frontend URL displayed by Vite.

## 🎮 How It Works

1. Enter a mystery scenario.
2. Choose the mystery category and difficulty.
3. Generate an AI-powered investigation.
4. Explore suspects and available evidence.
5. Analyze conversations, images, documents, and clues.
6. Connect evidence and investigate the timeline.
7. Select the suspected culprit.
8. Reveal the truth and view your investigation results.

## 🏗️ Project Status

🚧 Under Development

## 🔐 Security

- API keys are stored in environment variables.
- Sensitive mystery information is maintained on the backend.
- Generated investigation content is fictional.

## 👨‍💻 Author

**Sai Srikar Bommisetty**

GitHub: https://github.com/saisrikarbommisetty

---

*Don't just read a mystery. Investigate it. Solve it. Uncover the truth.*