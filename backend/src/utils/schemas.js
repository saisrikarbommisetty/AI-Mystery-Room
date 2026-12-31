const { z } = require('zod');

const MYSTERY_CATEGORIES = [
  'Murder Mystery',
  'Missing Person',
  'Theft / Robbery',
  'Corporate Crime',
  'Cybercrime',
  'Betrayal',
  'General Mystery',
  'Custom',
];

const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Expert'];

const INVESTIGATION_STYLES = [
  'Evidence-focused',
  'Timeline-focused',
  'Psychological',
  'Mixed investigation',
];

const createMysteryRequestSchema = z.object({
  scenario: z
    .string()
    .trim()
    .min(30, 'Scenario must be at least 30 characters.')
    .max(3000, 'Scenario cannot exceed 3,000 characters.'),
  category: z.enum(MYSTERY_CATEGORIES).default('Murder Mystery'),
  difficulty: z.enum(DIFFICULTIES).default('Medium'),
  suspectCount: z.coerce.number().int().min(3).max(6).default(4),
  investigationStyle: z.enum(INVESTIGATION_STYLES).default('Mixed investigation'),
});

const scenarioAnalysisSchema = z.object({
  mainIncident: z.string().min(5),
  crimeType: z.string().min(2),
  keyCharacters: z.array(z.string()).min(1).default([]),
  possibleMotives: z.array(z.string()).min(1).default([]),
  locations: z.array(z.string()).min(1).default([]),
  investigativeDirections: z.array(z.string()).min(1).default([]),
});

const timelineItemSchema = z.object({
  time: z.string().min(1),
  event: z.string().min(3),
  relatedPerson: z.string().default('Unknown'),
  source: z.string().default('Case File'),
  evidenceRef: z.string().nullable().optional().default(null),
});

const suspectBlueprintSchema = z.object({
  suspectKey: z.string().min(1),
  name: z.string().min(2),
  age: z.coerce.number().int().min(16).max(95).default(35),
  occupation: z.string().min(2),
  relationship: z.string().min(2),
  background: z.string().min(10),
  motive: z.string().min(5),
  alibi: z.string().min(5),
  personality: z.string().min(3),
  investigationNotes: z.string().default(''),
  hiddenSecrets: z.string().default(''),
  portraitPrompt: z.string().default(''),
});

const mysteryBlueprintSchema = z.object({
  title: z.string().min(3),
  storyIntroduction: z.string().min(20),
  incidentDetails: z.string().min(15),
  victimName: z.string().default('The Victim'),
  location: z.string().min(2),
  incidentDate: z.string().min(2),
  investigationObjective: z.string().min(10),
  initialNotes: z.array(z.string()).default([]),
  culpritKey: z.string().min(1),
  suspects: z.array(suspectBlueprintSchema).min(3).max(6),
  publicTimeline: z.array(timelineItemSchema).min(3),
  actualTimeline: z.array(timelineItemSchema).min(3),
  hiddenTruth: z.object({
    summary: z.string().min(15),
    motive: z.string().min(10),
    method: z.string().min(10),
    opportunity: z.string().min(10),
    keyContradiction: z.string().min(10),
    howOtherSuspectsInvolved: z.string().min(10),
    finalExplanation: z.string().min(30),
    hints: z.object({
      level1: z.string().min(10),
      level2: z.string().min(10),
      level3: z.string().min(10),
    }),
  }),
});

const evidenceItemSchema = z.object({
  evidenceKey: z.string().min(1),
  evidenceType: z.enum(['whatsapp', 'image', 'cctv', 'document', 'witness_statement']),
  title: z.string().min(3),
  description: z.string().min(10),
  timestamp: z.string().default('Unknown time'),
  location: z.string().default('Unknown location'),
  relatedSuspectKeys: z.array(z.string()).default([]),
  isCritical: z.boolean().default(false),
  significanceNote: z.string().default(''),
  imagePrompt: z.string().optional().default(''),
  content: z.record(z.any()).default({}),
});

const evidenceCollectionSchema = z.object({
  evidence: z.array(evidenceItemSchema).min(8).max(20),
});

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z.string().min(6).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

const noteUpdateSchema = z.object({
  action: z.enum(['add', 'update', 'delete']),
  noteId: z.string().optional(),
  title: z.string().trim().max(120).optional(),
  content: z.string().trim().max(3000).optional(),
  suspectId: z.string().nullable().optional(),
  evidenceId: z.string().nullable().optional(),
});

const accusationSchema = z.object({
  selectedSuspectId: z.string().min(1, 'Please select a suspect.'),
  reasoning: z.string().trim().max(2000).optional().default(''),
});

const assistantQuestionSchema = z.object({
  question: z.string().trim().min(2).max(1000),
});

const boardUpdateSchema = z.object({
  nodes: z.array(
    z.object({
      nodeId: z.string().min(1),
      type: z.enum(['suspect', 'evidence', 'event', 'location', 'note']),
      refId: z.string().nullable().optional().default(null),
      label: z.string().min(1).max(140),
      subtitle: z.string().max(300).optional().default(''),
      x: z.number(),
      y: z.number(),
    })
  ),
  connections: z.array(
    z.object({
      connectionId: z.string().min(1),
      fromNodeId: z.string().min(1),
      toNodeId: z.string().min(1),
      label: z.string().max(100).optional().default(''),
      color: z.string().max(30).optional().default('#E63946'),
    })
  ),
});

const reasoningEvaluationSchema = z.object({
  reasoningScore: z.coerce.number().min(0).max(10),
  feedback: z.string().min(5),
  explanation: z.string().min(20),
});

module.exports = {
  MYSTERY_CATEGORIES,
  DIFFICULTIES,
  INVESTIGATION_STYLES,
  createMysteryRequestSchema,
  scenarioAnalysisSchema,
  mysteryBlueprintSchema,
  evidenceCollectionSchema,
  evidenceItemSchema,
  registerSchema,
  loginSchema,
  noteUpdateSchema,
  accusationSchema,
  assistantQuestionSchema,
  boardUpdateSchema,
  reasoningEvaluationSchema,
};
