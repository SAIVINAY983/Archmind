const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
  path: { type: String, required: true },
  name: { type: String, required: true },
  language: { type: String, default: 'plaintext' },
  category: {
    type: String,
    enum: ['backend', 'frontend', 'database', 'docker', 'docs', 'adr', 'config', 'openapi'],
    default: 'backend',
  },
  content: { type: String, required: true },
  size: { type: Number, default: 0 },
  updatedAt: { type: Date, default: Date.now },
});

const projectArtifactSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  generationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Generation',
    required: true,
    index: true,
  },
  versionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ArchitectureVersion',
    default: null,
  },
  targetStack: {
    backend: { type: String, default: 'node-express' },
    frontend: { type: String, default: 'react-vite' },
    database: { type: String, default: 'postgresql' },
  },
  files: [fileSchema],
  consistencyReport: {
    isConsistent: { type: Boolean, default: true },
    score: { type: Number, default: 100 },
    inconsistencies: { type: [Object], default: [] },
    suggestions: { type: [String], default: [] },
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

projectArtifactSchema.index({ generationId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('ProjectArtifact', projectArtifactSchema);
