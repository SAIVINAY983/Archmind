const express = require('express');
const auth = require('../middleware/auth');
const Generation = require('../models/Generation');
const Conversation = require('../models/Conversation');
const { processAssistantMessage } = require('../services/engineeringAssistant');
const { analyzeImpact } = require('../services/impactAnalysisService');
const { proposeModification, applyApprovedModification } = require('../services/architectureModificationService');
const { recommendTechnology } = require('../services/technologyAdvisor');
const { analyzeBottlenecks } = require('../services/bottleneckAnalyzer');
const { reviewSecurity } = require('../services/securityAdvisor');

const router = express.Router();

function sendSafeError(res, err, fallbackMessage) {
  const status = err.statusCode || 500;
  const safeMessage =
    status < 500 ? err.message : fallbackMessage || 'An error occurred while processing your request.';
  return res.status(status).json({
    message: safeMessage,
    ...(err.providerAttempts ? { providerAttempts: err.providerAttempts } : {}),
  });
}

// Helper to verify user ownership of generation
async function getOwnedGeneration(generationId, userId) {
  const generation = await Generation.findOne({ _id: generationId, userId });
  if (!generation) {
    const err = new Error('Architecture generation not found or access denied');
    err.statusCode = 404;
    throw err;
  }
  return generation;
}

// -------------------------------------------------------------
// CONVERSATION PERSISTENCE (Module 9)
// -------------------------------------------------------------

// POST /api/assistant/conversations - Create or find conversation
router.post('/conversations', auth, async (req, res) => {
  try {
    const { generationId, title } = req.body;
    if (!generationId) {
      return res.status(400).json({ message: 'generationId is required' });
    }
    await getOwnedGeneration(generationId, req.user.id);

    let conversation = await Conversation.findOne({
      generationId,
      userId: req.user.id,
    }).sort({ updatedAt: -1 });

    if (!conversation) {
      conversation = new Conversation({
        userId: req.user.id,
        generationId,
        title: title || 'Architecture Discussion',
        messages: [],
      });
      await conversation.save();
    }

    return res.json(conversation);
  } catch (err) {
    console.error('[AssistantRoute] create conversation error:', err.message);
    return sendSafeError(res, err, 'Failed to create conversation');
  }
});

// GET /api/assistant/conversations - List conversations
router.get('/conversations', auth, async (req, res) => {
  try {
    const { generationId } = req.query;
    const filter = { userId: req.user.id };
    if (generationId) filter.generationId = generationId;

    const conversations = await Conversation.find(filter)
      .sort({ updatedAt: -1 })
      .select('-messages');

    return res.json(conversations);
  } catch (err) {
    console.error('[AssistantRoute] list conversations error:', err.message);
    return sendSafeError(res, err, 'Failed to list conversations');
  }
});

// GET /api/assistant/conversations/:conversationId - Get single conversation
router.get('/conversations/:conversationId', auth, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const conversation = await Conversation.findOne({
      _id: conversationId,
      userId: req.user.id,
    });

    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found or access denied' });
    }

    return res.json(conversation);
  } catch (err) {
    console.error('[AssistantRoute] get conversation error:', err.message);
    return sendSafeError(res, err, 'Failed to get conversation');
  }
});

// DELETE /api/assistant/conversations/:conversationId - Delete conversation
router.delete('/conversations/:conversationId', auth, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const deleted = await Conversation.findOneAndDelete({
      _id: conversationId,
      userId: req.user.id,
    });

    if (!deleted) {
      return res.status(404).json({ message: 'Conversation not found or access denied' });
    }

    return res.json({ message: 'Conversation deleted successfully' });
  } catch (err) {
    console.error('[AssistantRoute] delete conversation error:', err.message);
    return sendSafeError(res, err, 'Failed to delete conversation');
  }
});

// -------------------------------------------------------------
// CHAT & SPECIALIZED ADVISORY (Modules 1 - 8)
// -------------------------------------------------------------

// POST /api/assistant/chat - Main conversational interaction
router.post('/chat', auth, async (req, res) => {
  try {
    const {
      generationId,
      conversationId,
      message,
      architectureOverride,
      selectedComponentId,
    } = req.body;

    if (!generationId || !message || !message.trim()) {
      return res.status(400).json({ message: 'generationId and message are required' });
    }

    const generation = await getOwnedGeneration(generationId, req.user.id);

    // Get or create conversation record
    let conversation;
    if (conversationId) {
      conversation = await Conversation.findOne({ _id: conversationId, userId: req.user.id });
    }
    if (!conversation) {
      conversation = new Conversation({
        userId: req.user.id,
        generationId,
        title: message.slice(0, 35) + '...',
        messages: [],
      });
    }

    // Append user message
    conversation.messages.push({
      role: 'user',
      content: message.trim(),
      timestamp: new Date(),
    });

    // Run conversational assistant with architecture context
    const assistantReply = await processAssistantMessage({
      generation,
      architectureOverride,
      message: message.trim(),
      history: conversation.messages,
      selectedComponentId,
    });

    // Append assistant response
    conversation.messages.push({
      role: 'assistant',
      content: assistantReply.content,
      actionType: assistantReply.actionType,
      relatedComponentIds: assistantReply.relatedComponentIds,
      proposalData: assistantReply.proposalData,
      timestamp: new Date(),
    });

    conversation.updatedAt = new Date();
    await conversation.save();

    return res.json({
      conversationId: conversation._id,
      reply: assistantReply,
    });
  } catch (err) {
    console.error('[AssistantRoute] chat error:', err.message);
    return sendSafeError(res, err, 'Failed to process assistant message');
  }
});

// POST /api/assistant/analyze-impact
router.post('/analyze-impact', auth, async (req, res) => {
  try {
    const { generationId, scenarioKey, customScenario, architectureOverride, targetComponentId } = req.body;
    const generation = await getOwnedGeneration(generationId, req.user.id);

    const result = await analyzeImpact({
      generation,
      architectureOverride,
      scenarioKey,
      customScenario,
      targetComponentId,
    });

    return res.json(result);
  } catch (err) {
    console.error('[AssistantRoute] analyze-impact error:', err.message);
    return sendSafeError(res, err, 'Failed to run failure impact analysis');
  }
});

// POST /api/assistant/propose-modification
router.post('/propose-modification', auth, async (req, res) => {
  try {
    const { generationId, modificationRequest, architectureOverride, selectedComponentId } = req.body;
    if (!modificationRequest || !modificationRequest.trim()) {
      return res.status(400).json({ message: 'modificationRequest is required' });
    }
    const generation = await getOwnedGeneration(generationId, req.user.id);

    const result = await proposeModification({
      generation,
      architectureOverride,
      modificationRequest: modificationRequest.trim(),
      selectedComponentId,
    });

    return res.json(result);
  } catch (err) {
    console.error('[AssistantRoute] propose-modification error:', err.message);
    return sendSafeError(res, err, 'Failed to propose architecture modification');
  }
});

// POST /api/assistant/apply-modification
router.post('/apply-modification', auth, async (req, res) => {
  try {
    const { generationId, proposal, currentArchitecture } = req.body;
    if (!proposal || !currentArchitecture) {
      return res.status(400).json({ message: 'proposal and currentArchitecture are required' });
    }
    await getOwnedGeneration(generationId, req.user.id);

    const result = await applyApprovedModification({
      generationId,
      userId: req.user.id,
      proposal,
      currentArchitecture,
    });

    return res.json(result);
  } catch (err) {
    console.error('[AssistantRoute] apply-modification error:', err.message);
    return sendSafeError(res, err, 'Failed to apply architecture modification');
  }
});

// POST /api/assistant/recommend-technology
router.post('/recommend-technology', auth, async (req, res) => {
  try {
    const { generationId, query, architectureOverride, targetComponentId } = req.body;
    if (!query || !query.trim()) {
      return res.status(400).json({ message: 'query is required' });
    }
    const generation = await getOwnedGeneration(generationId, req.user.id);

    const result = await recommendTechnology({
      generation,
      architectureOverride,
      query: query.trim(),
      targetComponentId,
    });

    return res.json(result);
  } catch (err) {
    console.error('[AssistantRoute] recommend-technology error:', err.message);
    return sendSafeError(res, err, 'Failed to get technology recommendation');
  }
});

// POST /api/assistant/analyze-bottlenecks
router.post('/analyze-bottlenecks', auth, async (req, res) => {
  try {
    const { generationId, architectureOverride } = req.body;
    const generation = await getOwnedGeneration(generationId, req.user.id);

    const result = await analyzeBottlenecks({
      generation,
      architectureOverride,
    });

    return res.json(result);
  } catch (err) {
    console.error('[AssistantRoute] analyze-bottlenecks error:', err.message);
    return sendSafeError(res, err, 'Failed to analyze bottlenecks');
  }
});

// POST /api/assistant/security-review
router.post('/security-review', auth, async (req, res) => {
  try {
    const { generationId, architectureOverride } = req.body;
    const generation = await getOwnedGeneration(generationId, req.user.id);

    const result = await reviewSecurity({
      generation,
      architectureOverride,
    });

    return res.json(result);
  } catch (err) {
    console.error('[AssistantRoute] security-review error:', err.message);
    return sendSafeError(res, err, 'Failed to perform security review');
  }
});

module.exports = router;
