const mongoose = require('mongoose');

const architectureVersionSchema = new mongoose.Schema({
  generationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Generation',
    required: true,
    index: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  versionNumber: {
    type: Number,
    required: true,
  },
  architecture: {
    type: Object,
    required: true,
  },
  validation: {
    type: Object,
    default: null,
  },
  scores: {
    type: Object,
    default: null,
  },
  notes: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

architectureVersionSchema.index({ generationId: 1, versionNumber: -1 });

module.exports = mongoose.model('ArchitectureVersion', architectureVersionSchema);
