const mongoose = require('mongoose');

const suspectSchema = new mongoose.Schema(
  {
    mysteryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mystery',
      required: true,
      index: true,
    },
    suspectKey: {
      type: String,
      required: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    age: {
      type: Number,
      default: 35,
    },
    occupation: {
      type: String,
      required: true,
      trim: true,
    },
    relationship: {
      type: String,
      required: true,
      trim: true,
    },
    profileImage: {
      type: String,
      default: '',
    },
    background: {
      type: String,
      default: '',
    },
    motive: {
      type: String,
      default: '',
    },
    alibi: {
      type: String,
      default: '',
    },
    personality: {
      type: String,
      default: '',
    },
    investigationNotes: {
      type: String,
      default: '',
    },
    hiddenSecrets: {
      type: String,
      default: '',
      select: false,
    },
  },
  { timestamps: true }
);

suspectSchema.index({ mysteryId: 1, suspectKey: 1 }, { unique: true });

module.exports = mongoose.model('Suspect', suspectSchema);
