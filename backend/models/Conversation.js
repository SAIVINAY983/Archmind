const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['user', 'assistant', 'system'],
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  actionType: {
    type: String,
    enum: [
      'general_chat',
      'architecture_qa',
      'impact_analysis',
      'modification_proposal',
      'technology_recommendation',
      'bottleneck_detection',
      'security_advisory',
    ],
    default: 'general_chat',
  },
  relatedComponentIds: {
    type: [String],
    default: [],
  },
  proposalData: {
    type: Object,
    default: null,
  },
});

const conversationSchema = new mongoose.Schema({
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
  title: {
    type: String,
    default: 'Architecture Discussion',
    trim: true,
  },
  messages: [messageSchema],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

conversationSchema.index({ generationId: 1, userId: 1, updatedAt: -1 });

module.exports = mongoose.model('Conversation', conversationSchema);
