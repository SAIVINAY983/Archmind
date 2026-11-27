const mongoose = require('mongoose');

const cloudArchitectureSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  generationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Generation',
    required: true,
  },
  architectureVersionId: {
    type: String,
    default: null,
  },
  provider: {
    type: String,
    enum: ['aws', 'azure', 'gcp'],
    default: 'aws',
  },
  region: {
    type: String,
    default: 'us-east-1',
  },
  serviceMappings: [
    {
      componentId: String,
      componentName: String,
      originalTechnology: String,
      category: String,
      mappedServiceId: String,
      mappedServiceName: String,
      provider: String,
      tier: String,
      rationale: String,
      alternatives: [String],
      dependencies: [String],
      isSelfHosted: Boolean,
      configurationRecommendation: String,
    },
  ],
  cloudDiagramData: {
    nodes: { type: Array, default: [] },
    edges: { type: Array, default: [] },
    layers: { type: Array, default: [] },
  },
  costEstimate: {
    type: Object,
    default: null,
  },
  terraformArtifacts: [
    {
      path: String,
      name: String,
      content: String,
      language: { type: String, default: 'hcl' },
    },
  ],
  deploymentPlan: {
    type: Object,
    default: null,
  },
  securityAnalysis: {
    type: Array,
    default: [],
  },
  scalabilityPlan: {
    type: Object,
    default: null,
  },
  comparisonData: {
    type: Object,
    default: null,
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

cloudArchitectureSchema.index({ generationId: 1, userId: 1, provider: 1 });

module.exports = mongoose.model('CloudArchitecture', cloudArchitectureSchema);
