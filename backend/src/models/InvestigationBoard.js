const mongoose = require('mongoose');

const boardNodeSchema = new mongoose.Schema(
  {
    nodeId: { type: String, required: true },
    type: {
      type: String,
      enum: ['suspect', 'evidence', 'event', 'location', 'note'],
      required: true,
    },
    refId: { type: String, default: null },
    label: { type: String, required: true, maxlength: 140 },
    subtitle: { type: String, default: '', maxlength: 300 },
    x: { type: Number, default: 100 },
    y: { type: Number, default: 100 },
  },
  { _id: false }
);

const boardConnectionSchema = new mongoose.Schema(
  {
    connectionId: { type: String, required: true },
    fromNodeId: { type: String, required: true },
    toNodeId: { type: String, required: true },
    label: { type: String, default: '', maxlength: 100 },
    color: { type: String, default: '#E63946' },
  },
  { _id: false }
);

const investigationBoardSchema = new mongoose.Schema(
  {
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InvestigationSession',
      required: true,
      unique: true,
      index: true,
    },
    nodes: {
      type: [boardNodeSchema],
      default: [],
    },
    connections: {
      type: [boardConnectionSchema],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('InvestigationBoard', investigationBoardSchema);
