const mongoose = require('mongoose');

const timelineEntrySchema = new mongoose.Schema(
  {
    time: { type: String, required: true, trim: true },
    event: { type: String, required: true, trim: true },
    relatedPerson: { type: String, default: 'Unknown', trim: true },
    source: { type: String, default: 'Investigation File', trim: true },
    evidenceRef: { type: String, default: null },
    isPublic: { type: Boolean, default: true },
  },
  { _id: false }
);

const hiddenTruthSchema = new mongoose.Schema(
  {
    summary: { type: String, default: '' },
    motive: { type: String, default: '' },
    method: { type: String, default: '' },
    opportunity: { type: String, default: '' },
    keyContradiction: { type: String, default: '' },
    howOtherSuspectsInvolved: { type: String, default: '' },
    finalExplanation: { type: String, default: '' },
    actualTimeline: { type: [timelineEntrySchema], default: [] },
    hints: {
      level1: { type: String, default: '' },
      level2: { type: String, default: '' },
      level3: { type: String, default: '' },
    },
  },
  { _id: false }
);

const mysterySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    title: {
      type: String,
      default: 'Generating Case File...',
      trim: true,
    },
    scenario: {
      type: String,
      required: true,
      minlength: 30,
      maxlength: 3000,
      trim: true,
    },
    category: {
      type: String,
      enum: [
        'Murder Mystery',
        'Missing Person',
        'Theft / Robbery',
        'Corporate Crime',
        'Cybercrime',
        'Betrayal',
        'General Mystery',
        'Custom',
      ],
      default: 'Murder Mystery',
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard', 'Expert'],
      default: 'Medium',
    },
    suspectCount: {
      type: Number,
      min: 3,
      max: 6,
      default: 4,
    },
    investigationStyle: {
      type: String,
      enum: ['Evidence-focused', 'Timeline-focused', 'Psychological', 'Mixed investigation'],
      default: 'Mixed investigation',
    },
    status: {
      type: String,
      enum: ['generating', 'ready', 'failed'],
      default: 'generating',
      index: true,
    },
    generationStatus: {
      stage: { type: String, default: 'queued' },
      message: { type: String, default: 'Queued for mystery generation...' },
      progress: { type: Number, min: 0, max: 100, default: 0 },
      errorMessage: { type: String, default: null },
    },
    storyIntroduction: { type: String, default: '' },
    incidentDetails: { type: String, default: '' },
    victimName: { type: String, default: '' },
    location: { type: String, default: '' },
    incidentDate: { type: String, default: '' },
    investigationObjective: { type: String, default: '' },
    initialNotes: [{ type: String }],
    // SERVER-ONLY FIELDS — NEVER exposed before final accusation
    culpritId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Suspect',
      default: null,
      select: false,
    },
    culpritKey: {
      type: String,
      default: null,
      select: false,
    },
    hiddenTruth: {
      type: hiddenTruthSchema,
      default: () => ({}),
      select: false,
    },
    timeline: {
      type: [timelineEntrySchema],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Mystery', mysterySchema);
