const mongoose = require('mongoose');

const generationJobSchema = new mongoose.Schema(
  {
    mysteryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mystery',
      required: true,
      index: true,
    },
    jobType: {
      type: String,
      enum: ['mystery_generation', 'media_generation'],
      default: 'mystery_generation',
    },
    status: {
      type: String,
      enum: ['queued', 'processing', 'completed', 'failed'],
      default: 'queued',
      index: true,
    },
    stage: {
      type: String,
      default: 'queued',
    },
    message: {
      type: String,
      default: 'Preparing your investigation room...',
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    errorMessage: {
      type: String,
      default: null,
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

module.exports = mongoose.model('GenerationJob', generationJobSchema);
