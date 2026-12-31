const mongoose = require('mongoose');

const evidenceSchema = new mongoose.Schema(
  {
    mysteryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mystery',
      required: true,
      index: true,
    },
    evidenceKey: {
      type: String,
      required: true,
      trim: true,
    },
    evidenceType: {
      type: String,
      enum: ['whatsapp', 'image', 'cctv', 'document', 'witness_statement'],
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    content: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    mediaUrl: {
      type: String,
      default: '',
    },
    timestamp: {
      type: String,
      default: '',
    },
    location: {
      type: String,
      default: '',
    },
    relatedSuspects: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Suspect',
      },
    ],
    relatedSuspectNames: [{ type: String }],
    discoveryOrder: {
      type: Number,
      default: 0,
    },
    // SERVER-ONLY — never sent to client before final accusation
    isCritical: {
      type: Boolean,
      default: false,
      select: false,
    },
    significanceNote: {
      type: String,
      default: '',
      select: false,
    },
  },
  { timestamps: true }
);

evidenceSchema.index({ mysteryId: 1, evidenceKey: 1 }, { unique: true });

module.exports = mongoose.model('Evidence', evidenceSchema);
