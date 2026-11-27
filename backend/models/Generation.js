const mongoose = require('mongoose');

const generationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  prompt: {
    type: String,
    required: true,
  },
  analyzedRequirements: {
    type: Object,
    default: null,
  },
  architecture: {
    hld: { type: Object },
    lld: { type: Object },
    dbSchema: { type: Object },
    apis: { type: Array },
    infrastructure: { type: Object },
    diagramData: { type: Object },
    scalability: { type: Array },
    security: { type: Array },
  },
  originalArchitecture: {
    type: Object,
    default: null,
  },
  validation: {
    type: Object,
    default: null,
  },
  scores: {
    type: Object,
    default: null,
  },
  alternatives: {
    type: Object,
    default: null,
  },
  aiMetadata: {
    type: Object,
    default: null,
  },
  version: {
    type: String,
    default: '2.0',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Generation', generationSchema);
