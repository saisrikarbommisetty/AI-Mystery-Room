# AI MYSTERY ROOM
## Product Requirements & Technical Specification
**Document Type:** Single Source of Truth (SSOT)  
**Development Approach:** Spec-Driven Development  
**Project:** AI Mystery Room  
**Technology:** MERN Stack + Google Gemini AI  
**Status:** Initial Development Specification – v1.0

---

# 1. PROJECT OVERVIEW

## 1.1 Product Vision

AI Mystery Room is an interactive, AI-powered mystery investigation platform where users become detectives and solve fictional criminal mysteries using AI-generated evidence.

Users provide a short scenario, story, or mystery idea. Based on their input, the AI generates a complete fictional investigation containing:

- A mystery storyline.
- A list of suspects.
- A hidden culprit.
- Investigation locations.
- Evidence and clues.
- WhatsApp conversations.
- Images and photographs.
- CCTV footage or simulated recordings.
- Witness statements.
- Timelines and other investigation documents.

The user investigates the available evidence, connects the clues, identifies inconsistencies, and finally selects the person they believe is responsible.

The system evaluates the user's decision and reveals the actual culprit along with a detailed explanation of how the mystery was constructed and solved.

## 1.2 Core Concept

**Input → AI Mystery Generation → Investigation → Evidence Analysis → Culprit Selection → Reveal & Results**

The experience should feel like participating in a real detective investigation rather than simply answering a quiz.

## 1.3 Product Objectives

1. Generate unique mysteries from user-provided scenarios.
2. Create interconnected fictional evidence using AI.
3. Provide an immersive investigation experience.
4. Encourage critical thinking and logical deduction.
5. Maintain consistency between suspects, evidence, timelines, and the actual culprit.
6. Support multiple mystery categories and difficulty levels.
7. Provide an engaging final investigation report.

---

# 2. TECHNOLOGY STACK

## 2.1 Frontend

- React.js
- JavaScript
- HTML5
- CSS3
- Tailwind CSS
- React Router
- Axios
- Lucide React Icons

## 2.2 Backend

- Node.js
- Express.js
- REST API architecture
- JWT authentication
- Gemini API integration

## 2.3 Database

- MongoDB
- Mongoose ODM

## 2.4 AI Integration

**Primary AI Provider:** Google Gemini

Responsibilities:

- Story interpretation.
- Mystery generation.
- Suspect creation.
- Culprit selection.
- Evidence generation.
- Evidence consistency verification.
- Investigation hints.
- Final answer evaluation.
- Mystery solution explanation.

## 2.5 AI Media Generation

Use AI-generated or programmatically rendered assets for:

- Crime scene photographs.
- Suspect portraits.
- WhatsApp conversation screenshots.
- CCTV-style images.
- Investigation documents.
- Other visual evidence.

Media generation must use an interchangeable provider architecture.

The system should not assume that Gemini text generation automatically supports every image or video generation requirement.

For media:

- Use a suitable image-generation API for photographs and portraits.
- Render WhatsApp conversations using HTML/CSS templates populated with AI-generated messages.
- Generate CCTV-style visual evidence using an appropriate video-generation provider when available.
- Provide a realistic static CCTV frame or storyboard when video generation is unavailable.

All evidence must be fictional and clearly belong to the generated mystery.

---

# 3. USER ROLES

## 3.1 Guest User

A guest should be able to:

- Access the homepage.
- Create a mystery.
- Investigate generated mysteries.
- Submit a culprit selection.
- View investigation results.

Authentication should not be mandatory for the core MVP.

## 3.2 Registered User (Future Enhancement)

Registered users may additionally:

- Save investigations.
- Access previous mysteries.
- Resume incomplete investigations.
- View investigation statistics.
- Maintain a personal detective profile.

---

# 4. CORE USER JOURNEY

The complete application should follow this flow:

1. User opens the homepage.
2. User selects Create Mystery.
3. User enters a scenario or story.
4. User chooses mystery category and difficulty.
5. User clicks Generate Mystery.
6. Backend sends the scenario to Gemini.
7. AI generates the mystery blueprint.
8. Backend validates the mystery structure and consistency.
9. AI media generation creates the supporting evidence.
10. User enters the investigation room.
11. User explores suspects, evidence, locations, and timelines.
12. User connects clues and investigates suspects.
13. User optionally requests investigation hints.
14. User selects the suspected culprit.
15. User submits the final accusation.
16. System evaluates the answer.
17. The actual culprit is revealed.
18. User receives a detailed explanation and investigation score.

**Important:** The culprit must be determined and stored before the investigation starts. It must never be changed based on the user's investigation choices.

---

# 5. APPLICATION MODULES

## 5.1 Homepage / Landing Page

### Purpose
Introduce the platform and encourage users to start an investigation.

### Required Elements

- AI Mystery Room logo.
- Navigation bar.
- Home.
- How It Works.
- About.
- Create Mystery CTA.
- Hero section.
- Short product description.
- Featured mystery examples.
- How the investigation works.
- Footer.

### Hero Section

Suggested headline:

"Every Mystery Has a Secret. Can You Find It?"

Supporting text:

"Create your own mystery, investigate AI-generated evidence, uncover hidden connections, and identify the culprit."

Primary CTA: Start Investigation.

Secondary CTA: How It Works.

### Design Direction

- Dark detective/investigation aesthetic.
- Charcoal and deep navy backgrounds.
- Red accent colour.
- Subtle investigation-board visuals.
- Evidence cards and document-style UI.
- Modern typography.
- Smooth animations.
- Professional and cinematic appearance.

Avoid excessive animations and clutter.

---

## 5.2 Mystery Creation Module

### Purpose
Collect the user's story and generate an investigation.

### Input Fields

**1. Mystery Scenario**

Multiline text area.

Placeholder:

"Describe your mystery. For example, a businessman disappears from his mansion, and the only people present were his wife, driver, and personal assistant."

Requirements:
- Required field.
- Minimum 30 characters.
- Maximum 3,000 characters.
- Show character count.
- Validate empty or invalid submissions.

**2. Mystery Category**

Options:
- Murder Mystery.
- Missing Person.
- Theft / Robbery.
- Corporate Crime.
- Cybercrime.
- Betrayal.
- General Mystery.
- Custom.

**3. Difficulty Level**

Options:
- Easy.
- Medium.
- Hard.
- Expert.

**4. Number of Suspects**

Options:
- 3 suspects.
- 4 suspects.
- 5 suspects.
- 6 suspects.

Default: 4 suspects.

**5. Investigation Style**

Options:
- Evidence-focused.
- Timeline-focused.
- Psychological.
- Mixed investigation.

Default: Mixed investigation.

### Generate Button

On clicking Generate Mystery:

- Validate inputs.
- Create a mystery generation request.
- Call the backend.
- Generate the mystery blueprint.
- Validate the response.
- Generate the evidence assets.
- Save the mystery in MongoDB.
- Redirect the user to the investigation room.

Display meaningful generation progress rather than a blank loading screen.

Suggested loading messages:

- Analysing your scenario...
- Creating suspects...
- Establishing the crime timeline...
- Generating investigation evidence...
- Connecting the clues...
- Preparing your investigation room...

---

# 6. AI MYSTERY GENERATION ENGINE

This is the most important backend component.

The AI should not simply generate random suspects and unrelated evidence.

It must construct a complete, logically consistent mystery.

## 6.1 Generation Process

### Stage 1: Scenario Analysis

Gemini analyses the user's scenario and identifies:

- Main incident.
- Crime or mystery type.
- Important characters.
- Possible motives.
- Relevant locations.
- Possible investigative directions.

### Stage 2: Mystery Blueprint

Gemini generates a structured mystery containing:

- Mystery title.
- Story introduction.
- Incident description.
- Actual culprit.
- Victim or missing person, where applicable.
- Suspects.
- Motives.
- Opportunity.
- Alibis.
- Timeline.
- Hidden truth.
- Evidence plan.
- Final explanation.

### Stage 3: Evidence Generation

The system generates multiple evidence items connected to the mystery blueprint.

### Stage 4: Consistency Validation

Verify that:

- The actual culprit exists in the suspect list.
- Evidence references valid suspects.
- Evidence timestamps match the timeline.
- Motives are logically connected.
- Alibis are consistent or intentionally misleading.
- At least one valid reasoning path leads to the culprit.
- No evidence contradicts the hidden truth unintentionally.
- The mystery has sufficient information to be solved.

If validation fails, regenerate or repair the inconsistent sections.

## 6.2 Suspect Structure

Each suspect should contain:

- Unique suspect ID.
- Full name.
- Age.
- Occupation.
- Relationship with the victim.
- Profile image.
- Background information.
- Known motive.
- Publicly stated alibi.
- Personality description.
- Relevant investigation notes.

Some information should remain hidden until the user discovers relevant evidence.

## 6.3 Culprit Logic

The AI must establish one actual culprit before evidence generation.

The culprit must have:

- A logical motive.
- An opportunity.
- A connection to the incident.
- Supporting evidence.
- At least one meaningful contradiction or hidden detail that helps identify them.

Other suspects should have believable reasons to appear suspicious.

The mystery must not make the culprit immediately obvious.

---

# 7. EVIDENCE GENERATION SYSTEM

Evidence is the heart of the application.

Every evidence item must have a unique ID and be connected to the mystery blueprint.

## 7.1 Evidence Categories

### A. WhatsApp Conversations

Generate fictional chat conversations between relevant characters.

Include:
- Sender and receiver.
- Message content.
- Timestamp.
- Date.
- Read receipts where relevant.
- Deleted messages where relevant.
- Suspicious conversations.
- Contextual information.

Display them using a realistic WhatsApp-inspired interface.

Example:

Person A: "Did you move the documents?"

Person B: "Everything is handled. Don't discuss it here."

Person A: "What about the cameras?"

Person B: "I already took care of that."

The messages should be grounded in the actual story and not inserted randomly.

### B. Images and Photographs

Possible evidence:

- Crime scene photographs.
- Objects found at the scene.
- Suspect photographs.
- Handwritten notes.
- Documents.
- Damaged objects.
- Location photographs.
- Relevant personal belongings.

Each image must include:

- Evidence ID.
- Image URL.
- Title.
- Description.
- Capture date/time, if applicable.
- Location.
- Associated suspects.
- Investigation significance.

### C. CCTV Evidence

Generate CCTV-style evidence.

Possible formats:

- CCTV still images.
- Short video clips.
- Simulated recording timelines.
- Camera activity logs.

Each item should include:

- Camera ID.
- Location.
- Recording timestamp.
- Description.
- Associated suspects.
- Relevant visual observations.

If actual video generation is unavailable, use a realistic CCTV still or storyboard instead of presenting a nonexistent video.

### D. Documents

Generate:

- Police reports.
- Letters.
- Receipts.
- Bank transaction records.
- Call logs.
- Medical reports, when relevant.
- Newspaper clippings.
- Security logs.

### E. Witness Statements

Generate statements from people connected to the incident.

Each statement should contain:
- Witness name.
- Relationship.
- Statement.
- Time recorded.
- Reliability indicator, if appropriate.
- Contradictions or inconsistencies, where relevant.

## 7.2 Evidence Metadata

Every evidence item must follow this structure:

- evidenceId
- mysteryId
- evidenceType
- title
- description
- content
- mediaUrl
- timestamp
- location
- relatedSuspects
- discoveryOrder
- isCritical
- createdAt

`isCritical` and any information that reveals the hidden solution must never be exposed to the client.

## 7.3 Evidence Distribution

The system should generate:

- 3–6 suspects.
- 10–18 evidence items.
- At least 4 different evidence types when suitable.
- Multiple interconnected clues.
- Red herrings.
- At least 3 meaningful clues that contribute to identifying the culprit.

These numbers are configurable and should not be treated as rigid requirements for every possible scenario.

---

# 8. INVESTIGATION ROOM

## 8.1 Purpose

The investigation room is the primary interactive interface.

It should feel like an actual detective workspace.

## 8.2 Layout

### Top Navigation

- Mystery title.
- Investigation status.
- Progress indicator.
- Exit investigation.
- Help / instructions.

### Main Workspace

Use a tab-based or sidebar-based interface.

Required sections:

1. Case Overview.
2. Suspects.
3. Evidence.
4. Timeline.
5. Investigation Board.
6. Final Accusation.

## 8.3 Case Overview

Display:

- Mystery title.
- Story introduction.
- Incident details.
- Location.
- Date of incident.
- Investigation objective.
- Important initial information.

Do not reveal the culprit.

## 8.4 Suspects Section

Display suspect cards.

Each card should show:

- Profile image.
- Name.
- Occupation.
- Relationship with the incident.
- Short description.
- Investigative status.

Clicking a suspect opens their detailed profile.

Suspect profiles should reveal only information the user is allowed to discover.

## 8.5 Evidence Section

Display all available evidence in a searchable and filterable layout.

Filters:

- All.
- Messages.
- Images.
- CCTV.
- Documents.
- Witness Statements.

Users should be able to:

- Open evidence.
- Zoom images.
- Play available recordings.
- Read messages.
- View evidence descriptions.
- Mark evidence as reviewed.
- Revisit previously reviewed evidence.

## 8.6 Timeline Section

Display important events chronologically.

Each timeline entry should include:

- Time.
- Event.
- Related person.
- Source of information.
- Evidence reference.

Users should be able to identify gaps and contradictions in the timeline.

## 8.7 Investigation Board

Provide an interactive space where users can connect:

- Suspects.
- Evidence.
- Events.
- Locations.
- Important observations.

Users should be able to create connections between evidence cards.

The board should support adding personal notes and observations.

This feature should not automatically disclose the correct connections.

## 8.8 Investigation Notes

Allow users to maintain private investigation notes.

Users should be able to:

- Add notes.
- Edit notes.
- Delete notes.
- Associate notes with suspects.
- Associate notes with evidence.

Notes must be saved against the investigation session.

---

# 9. AI INVESTIGATION ASSISTANT

Provide an optional AI detective assistant.

### Purpose

Help users understand evidence without directly revealing the answer.

### Supported Questions

- "Explain this evidence."
- "What is suspicious about this conversation?"
- "Show me inconsistencies in the timeline."
- "What should I investigate next?"
- "What information do I have about this suspect?"

### Rules

1. The assistant must only use information from the current mystery.
2. It must not invent additional evidence.
3. It must not reveal the actual culprit directly.
4. It must not contradict existing evidence.
5. It should encourage the user to reason independently.
6. It should provide hints rather than direct answers.

### Hint System

Allow users to request hints.

Suggested levels:

- Hint 1: General investigative direction.
- Hint 2: Point towards a relevant evidence item.
- Hint 3: Highlight a specific inconsistency.

Track the number of hints used for scoring purposes.

---

# 10. FINAL ACCUSATION & RESULTS

## 10.1 Culprit Selection

Display all suspects.

The user must select one suspect as the culprit.

Optional:

Provide a text field:

"Why do you believe this person is responsible?"

The user can explain their reasoning.

## 10.2 Confirmation

Before submission, show:

"Are you sure you want to submit your final accusation? You may not change your answer afterward."

Once submitted, the accusation becomes final.

## 10.3 Evaluation

Compare the selected suspect ID with the stored actual culprit ID.

Do not ask Gemini to decide whether the user's answer is correct.

The backend should perform this deterministic comparison.

Gemini may generate the explanatory feedback using the already established mystery solution.

## 10.4 Results Page

Display:

- Mystery title.
- User's selected suspect.
- Actual culprit.
- Correct / Incorrect result.
- Investigation score.
- Evidence reviewed.
- Hints used.
- Explanation of the crime.
- Key evidence that exposed the culprit.
- How the other suspects were involved.
- Timeline of the actual incident.

### Result Messages

Correct:

"You cracked the case! Your investigation successfully uncovered the truth."

Incorrect:

"The mystery remains solved, but the culprit escaped your investigation. Here's what actually happened."

### Investigation Score

Suggested scoring:

- Correct culprit identification: 60 points.
- Critical evidence reviewed: 20 points.
- Evidence coverage: 10 points.
- Investigation reasoning: 10 points.

Deduct points for excessive hints if required.

The scoring formula should be configurable.

---

# 11. DATABASE DESIGN

Use MongoDB with Mongoose.

## 11.1 User Collection

Fields:

- _id
- name
- email
- passwordHash
- createdAt
- updatedAt

Authentication is optional for the initial MVP.

## 11.2 Mystery Collection

Fields:

- _id
- userId (nullable for guest users)
- title
- scenario
- category
- difficulty
- investigationStyle
- status
- storyIntroduction
- incidentDetails
- location
- incidentDate
- culpritId (server-only)
- hiddenTruth (server-only)
- timeline
- generationStatus
- createdAt
- updatedAt

## 11.3 Suspect Collection

Fields:

- _id
- mysteryId
- name
- age
- occupation
- relationship
- profileImage
- background
- motive
- alibi
- personality
- createdAt

## 11.4 Evidence Collection

Fields:

- _id
- mysteryId
- evidenceType
- title
- description
- content
- mediaUrl
- timestamp
- location
- relatedSuspects
- discoveryOrder
- isCritical
- createdAt

## 11.5 Investigation Session Collection

Fields:

- _id
- mysteryId
- userId
- sessionStatus
- reviewedEvidenceIds
- selectedSuspectId
- submittedReasoning
- hintsUsed
- investigationNotes
- score
- startedAt
- completedAt

## 11.6 Investigation Board Collection

Fields:

- _id
- sessionId
- nodes
- connections
- updatedAt

## 11.7 AI Generation Job Collection

Fields:

- _id
- mysteryId
- jobType
- status
- progress
- errorMessage
- startedAt
- completedAt

Use separate collections where appropriate and establish MongoDB references using ObjectId.

---

# 12. BACKEND ARCHITECTURE

Use a modular Express.js backend.

Suggested project structure:

backend/
- src/
  - config/
    - db.js
    - gemini.js
  - controllers/
    - authController.js
    - mysteryController.js
    - evidenceController.js
    - investigationController.js
    - assistantController.js
  - models/
    - User.js
    - Mystery.js
    - Suspect.js
    - Evidence.js
    - InvestigationSession.js
    - InvestigationBoard.js
    - GenerationJob.js
  - routes/
    - authRoutes.js
    - mysteryRoutes.js
    - evidenceRoutes.js
    - investigationRoutes.js
    - assistantRoutes.js
  - services/
    - geminiService.js
    - mysteryGenerationService.js
    - evidenceGenerationService.js
    - mediaGenerationService.js
    - validationService.js
    - investigationService.js
    - scoringService.js
  - middleware/
    - authMiddleware.js
    - errorMiddleware.js
    - validationMiddleware.js
  - utils/
    - prompts.js
    - responseFormatter.js
  - app.js
  - server.js
- .env
- package.json

Maintain separation between controllers, business logic, AI services, and database operations.

---

# 13. REST API SPECIFICATION

Base URL:

`/api/v1`

## Authentication

POST `/auth/register`

Register a new user.

POST `/auth/login`

Authenticate an existing user.

GET `/auth/me`

Retrieve authenticated user details.

## Mystery

POST `/mysteries`

Create a new mystery generation request.

GET `/mysteries/:id`

Retrieve mystery overview.

GET `/mysteries/:id/status`

Retrieve generation progress.

GET `/mysteries/:id/suspects`

Retrieve public suspect information.

GET `/mysteries/:id/evidence`

Retrieve available evidence.

GET `/mysteries/:id/timeline`

Retrieve public investigation timeline information.

## Investigation

POST `/investigations`

Create an investigation session.

GET `/investigations/:id`

Retrieve session details.

PATCH `/investigations/:id/notes`

Update investigation notes.

POST `/investigations/:id/evidence/:evidenceId/review`

Mark evidence as reviewed.

POST `/investigations/:id/hint`

Request an investigation hint.

POST `/investigations/:id/accuse`

Submit final culprit selection.

GET `/investigations/:id/results`

Retrieve completed investigation results.

## Investigation Assistant

POST `/investigations/:id/assistant`

Send a question to the AI investigation assistant.

## Investigation Board

GET `/investigations/:id/board`

Retrieve investigation board.

PUT `/investigations/:id/board`

Save investigation board connections and nodes.

All APIs must use structured JSON responses and consistent error handling.

---

# 14. GEMINI AI INTEGRATION

## 14.1 Integration Responsibilities

Use Gemini for:

- Scenario analysis.
- Mystery generation.
- Suspect generation.
- Evidence content generation.
- Witness statement generation.
- Investigation hints.
- Evidence explanations.
- Final mystery explanations.

## 14.2 Structured Output

AI responses must follow predefined JSON schemas.

Never rely on unstructured AI text for core database operations.

Validate every generated response before saving.

If JSON parsing or validation fails:

1. Retry generation with a correction prompt.
2. Validate the corrected response.
3. Return a meaningful error if generation still fails.

## 14.3 Core Mystery Generation Prompt

The backend should use a structured prompt similar to:

"You are an expert mystery writer and criminal investigation designer.

Your task is to construct a realistic, fictional, logically consistent mystery investigation based on the user's scenario.

Generate a complete investigation containing:

1. Mystery title and introduction.
2. Incident details.
3. Three to six unique suspects.
4. Exactly one actual culprit.
5. A logical motive for the culprit.
6. A complete incident timeline.
7. Multiple interconnected pieces of evidence.
8. WhatsApp conversations.
9. Visual evidence descriptions.
10. CCTV or security observations.
11. Witness statements.
12. Red herrings.
13. A hidden solution.
14. A detailed explanation of the actual incident.

IMPORTANT RULES:

- All characters, events, evidence, and conversations must be fictional.
- Every evidence item must connect to the central mystery.
- All timestamps must be logically consistent.
- Every suspect must have a believable background.
- The culprit must be identifiable through logical deduction.
- Do not make the culprit immediately obvious.
- Include meaningful clues and misleading information.
- Do not generate contradictory facts unless the contradiction is intentionally part of the mystery.
- Maintain one fixed culprit throughout the investigation.
- Return valid structured JSON matching the required schema."

## 14.4 AI Security

- Never expose the Gemini API key in frontend code.
- Store API credentials in backend environment variables.
- Never send hiddenTruth or culpritId to frontend APIs before submission.
- Never trust client-provided scoring.
- Never allow user input to override system-level mystery rules.
- Prevent prompt injection from changing the mystery solution.
- Validate all AI outputs before saving.

---

# 15. FRONTEND PROJECT STRUCTURE

Suggested structure:

frontend/
- src/
  - assets/
  - components/
    - Navbar.jsx
    - Footer.jsx
    - Button.jsx
    - LoadingScreen.jsx
    - SuspectCard.jsx
    - EvidenceCard.jsx
    - EvidenceViewer.jsx
    - Timeline.jsx
    - InvestigationBoard.jsx
    - ChatAssistant.jsx
  - pages/
    - Home.jsx
    - CreateMystery.jsx
    - GenerationProgress.jsx
    - InvestigationRoom.jsx
    - Results.jsx
    - NotFound.jsx
  - services/
    - api.js
    - mysteryService.js
    - investigationService.js
  - hooks/
  - context/
  - utils/
  - styles/
  - App.jsx
  - main.jsx

Use reusable components and maintain a consistent design system.

---

# 16. UI/UX DESIGN SYSTEM

## 16.1 Visual Identity

The application should look like a premium detective investigation platform.

Suggested colours:

- Background: #0B0F14
- Secondary background: #141B24
- Card background: #1B2430
- Primary accent: #E63946
- Secondary accent: #D4AF37
- Primary text: #F5F5F5
- Secondary text: #A0AAB5
- Border: #303B48

## 16.2 Typography

Suggested fonts:

- Headings: Space Grotesk.
- Body: Inter.
- Evidence / document elements: IBM Plex Mono.

## 16.3 Design Principles

- Dark cinematic interface.
- High readability.
- Clear information hierarchy.
- Evidence-focused layouts.
- Smooth transitions.
- Responsive components.
- Consistent buttons and cards.
- Subtle hover effects.
- Avoid unnecessary visual clutter.

## 16.4 Responsive Requirements

Desktop:
- Full investigation workspace.
- Sidebar navigation.
- Multi-column evidence layout.

Tablet:
- Collapsible sidebar.
- Flexible card layouts.

Mobile:
- Bottom navigation or compact menu.
- Single-column evidence cards.
- Touch-friendly controls.
- Responsive evidence viewer.

---

# 17. ERROR HANDLING & EDGE CASES

The application must handle:

1. Empty scenario submission.
2. Invalid or extremely short scenarios.
3. Gemini API rate limits.
4. Gemini API unavailable.
5. Invalid AI JSON output.
6. Media-generation failures.
7. Incomplete mystery generation.
8. MongoDB connection failures.
9. Duplicate mystery generation requests.
10. Missing evidence assets.
11. Expired investigation sessions.
12. Repeated accusation submissions.
13. Unauthorized API requests.
14. Network interruption during generation.

### Important Behaviour

If image generation fails, the mystery should still be usable with a clearly identified fallback asset or evidence representation.

If one media asset fails, do not regenerate the entire mystery unnecessarily.

If mystery generation fails, show a retry option.

If generation takes time, maintain the generation job status and allow the frontend to retrieve progress.

---

# 18. SECURITY & DATA PRIVACY

- Store passwords using bcrypt or Argon2.
- Use JWT authentication where accounts are enabled.
- Validate and sanitize user input.
- Apply API rate limiting.
- Implement CORS restrictions.
- Keep all API keys on the backend.
- Protect investigation sessions.
- Prevent unauthorized access to other users' investigations.
- Keep the actual culprit and hidden solution server-side.
- Validate all user submissions.
- Prevent users from submitting accusations more than once.
- Restrict file uploads by type and size if uploads are introduced.

All generated cases are fictional. The application must not present generated evidence as genuine police records or real-world investigative findings.

---

# 19. PERFORMANCE REQUIREMENTS

- Use lazy loading for evidence images.
- Compress and optimize media.
- Cache generated media URLs.
- Avoid unnecessary Gemini API calls.
- Generate evidence asynchronously.
- Use background jobs for long-running media operations.
- Use pagination for large evidence collections.
- Provide meaningful generation progress.
- Avoid blocking the entire application while assets are being generated.

The application should remain responsive while AI generation is running.

---

# 20. MVP DEVELOPMENT PRIORITIES

Build the project incrementally.

## Phase 1 – Foundation

- Project setup.
- MERN configuration.
- MongoDB integration.
- Homepage.
- Mystery creation form.
- Backend API structure.

## Phase 2 – AI Mystery Engine

- Gemini integration.
- Scenario analysis.
- Mystery blueprint generation.
- Suspect generation.
- Culprit assignment.
- JSON validation.
- Mystery persistence.

## Phase 3 – Evidence Generation

- WhatsApp evidence.
- Image evidence.
- CCTV evidence representation.
- Document generation.
- Witness statements.
- Evidence metadata and consistency validation.

## Phase 4 – Investigation Experience

- Investigation room.
- Suspect profiles.
- Evidence viewer.
- Timeline.
- Investigation notes.
- Investigation board.

## Phase 5 – AI Assistant

- Evidence-aware assistant.
- Contextual hints.
- Investigation questions.
- Hint tracking.

## Phase 6 – Accusation & Results

- Culprit selection.
- Final submission.
- Answer validation.
- Scoring.
- Solution reveal.
- Final investigation report.

## Phase 7 – Quality & Deployment

- Responsive design.
- Error handling.
- Security testing.
- Performance optimization.
- End-to-end testing.
- Production deployment.

---

# 21. ACCEPTANCE CRITERIA

The project is considered MVP-complete when all the following conditions are met.

### Mystery Generation

- [ ] Users can submit their own mystery scenario.
- [ ] Users can select a category and difficulty.
- [ ] Gemini generates a structured mystery.
- [ ] The mystery includes multiple suspects.
- [ ] Exactly one culprit is established.
- [ ] The generated mystery is saved in MongoDB.
- [ ] Evidence is logically connected to the mystery.

### Evidence

- [ ] WhatsApp conversations can be viewed.
- [ ] AI-generated or rendered images can be viewed.
- [ ] CCTV evidence can be accessed.
- [ ] Documents and witness statements can be viewed.
- [ ] Evidence metadata is consistent.
- [ ] Evidence does not reveal the culprit directly.

### Investigation

- [ ] Users can explore all suspects.
- [ ] Users can view evidence.
- [ ] Users can review the investigation timeline.
- [ ] Users can save personal notes.
- [ ] Users can connect clues on the investigation board.
- [ ] Users can request contextual hints.

### Final Results

- [ ] Users can select a culprit.
- [ ] The backend validates the selected culprit.
- [ ] The correct answer is revealed only after submission.
- [ ] A detailed explanation is generated.
- [ ] An investigation score is displayed.
- [ ] Completed investigations cannot be resubmitted.

### Technical

- [ ] MERN stack is implemented.
- [ ] Gemini integration works through the backend.
- [ ] MongoDB persistence works.
- [ ] API keys are secure.
- [ ] API validation and error handling work.
- [ ] Frontend is responsive.
- [ ] No hardcoded mystery or result data is used as the production generation mechanism.

---

# 22. IMPORTANT DEVELOPMENT RULES FOR ANTIGRAVITY

These rules must be followed throughout development.

1. This specification is the single source of truth for the project.
2. Do not introduce features that are outside this specification without explicitly updating the specification.
3. Do not replace real backend functionality with mock data or hardcoded responses.
4. All generated mysteries must come from Gemini.
5. All generated mystery data must be persisted in MongoDB.
6. Maintain consistency across suspects, clues, evidence, and timelines.
7. The actual culprit must be fixed before the investigation begins.
8. Never expose the actual culprit or hidden solution through frontend API responses.
9. Keep frontend, backend, AI services, and database logic properly separated.
10. Use reusable React components.
11. Maintain consistent UI/UX across all pages.
12. Do not leave non-functional buttons or placeholder navigation.
13. Handle all loading, error, empty, and success states.
14. Never expose API credentials in client-side code.
15. Do not compromise existing functionality while adding new features.
16. Test each module before moving to the next development phase.
17. Do not mark a feature complete unless its actual functionality has been tested.
18. Keep the codebase clean, modular, maintainable, and scalable.

---

# 23. FINAL PRODUCT EXPECTATION

The final product should be a fully functional AI-powered mystery investigation platform.

A user should be able to enter any suitable fictional mystery scenario and receive a complete detective investigation experience.

The generated mystery should feel like a real case file, with believable characters, interconnected evidence, suspicious conversations, visual clues, and a logical hidden solution.

The user should be able to investigate independently, form theories, connect evidence, and make a final accusation.

The final reveal should explain exactly what happened, why the culprit committed the incident, and how the available evidence proves the solution.

**The core product principle:**

"Don't just tell users a mystery. Give them a mystery to solve."

---

**END OF SPECIFICATION**

Version: 1.0  
Project: AI Mystery Room  
Architecture: MERN + Gemini  
Document Role: Single Source of Truth for Antigravity Development