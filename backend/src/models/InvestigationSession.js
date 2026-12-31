const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    title: { type: String, default: 'Case Note', trim: true, maxlength: 120 },
    content: { type: String, required: true, trim: true, maxlength: 3000 },
    suspectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Suspect', default: null },
    evidenceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Evidence', default: null },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const assistantMessageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const investigationSessionSchema = new mongoose.Schema(
  {
    mysteryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mystery',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    sessionStatus: {
      type: String,
      enum: ['active', 'completed'],
      default: 'active',
      index: true,
    },
    reviewedEvidenceIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Evidence',
      },
    ],
    selectedSuspectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Suspect',
      default: null,
    },
    submittedReasoning: {
      type: String,
      default: '',
      maxlength: 2000,
    },
    isCorrect: {
      type: Boolean,
      default: null,
    },
    hintsUsed: [
      {
        level: { type: Number, min: 1, max: 3, required: true },
        text: { type: String, required: true },
        requestedAt: { type: Date, default: Date.now },
      },
    ],
    investigationNotes: {
      type: [noteSchema],
      default: [],
    },
    assistantHistory: {
      type: [assistantMessageSchema],
      default: [],
    },
    score: {
      total: { type: Number, default: 0 },
      maxTotal: { type: Number, default: 100 },
      culpritPoints: { type: Number, default: 0 },
      criticalEvidencePoints: { type: Number, default: 0 },
      coveragePoints: { type: Number, default: 0 },
      reasoningPoints: { type: Number, default: 0 },
      hintPenalty: { type: Number, default: 0 },
      reasoningFeedback: { type: String, default: '' },
    },
    aiExplanation: {
      type: String,
      default: '',
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('InvestigationSession', investigationSessionSchema);
