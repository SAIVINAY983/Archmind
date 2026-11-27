const express = require('express');
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const Generation = require('../models/Generation');
const { analyzeRequirements } = require('../services/requirementAnalyzer');
const { generateArchitecture } = require('../services/architectureGenerator');
const { validateArchitecture } = require('../services/architectureValidator');
const { scoreArchitecture } = require('../services/architectureScorer');
const { generateAlternatives } = require('../services/architectureAlternatives');
const { getProvidersStatus } = require('../services/aiProviderManager');
const ArchitectureVersionService = require('../services/architectureVersionService');
const { improveComponent } = require('../services/componentImprover');

const router = express.Router();

function sendSafeError(res, err, fallbackMessage) {
  const status = err.statusCode || 500;
  const safeMessage =
    status < 500
      ? err.message
      : fallbackMessage || 'An error occurred while processing the architecture request.';
  return res.status(status).json({
    message: safeMessage,
    ...(err.providerAttempts ? { providerAttempts: err.providerAttempts } : {}),
  });
}

// POST /api/architecture/analyze-requirements
router.post('/analyze-requirements', auth, async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({ message: 'Prompt is required' });
    }
    const result = await analyzeRequirements(prompt);
    return res.json(result);
  } catch (err) {
    console.error('[ArchitectureRoute] analyze-requirements error:', err.message);
    return sendSafeError(res, err, 'Failed to analyze requirements.');
  }
});

// POST /api/architecture/generate
router.post('/generate', auth, async (req, res) => {
  try {
    const { prompt, analyzedRequirements } = req.body;
    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({ message: 'Prompt is required' });
    }

    let finalRequirements = analyzedRequirements || null;
    let analysisMeta = null;

    if (!finalRequirements) {
      const analysis = await analyzeRequirements(prompt);
      finalRequirements = analysis.analyzedRequirements;
      analysisMeta = analysis.aiMetadata;
    }

    const { architecture, aiMetadata } = await generateArchitecture(prompt, finalRequirements);
    const validation = validateArchitecture(architecture, finalRequirements);
    const scores = scoreArchitecture(architecture, validation, finalRequirements);

    const combinedAiMetadata = {
      generation: aiMetadata,
      analysis: analysisMeta,
    };

    const newGeneration = new Generation({
      userId: req.user.id,
      prompt: prompt.trim(),
      analyzedRequirements: finalRequirements,
      architecture,
      originalArchitecture: JSON.parse(JSON.stringify(architecture)),
      validation,
      scores,
      aiMetadata: combinedAiMetadata,
      version: '2.0',
    });

    await newGeneration.save();

    // Auto-create initial version 1 checkpoint
    await ArchitectureVersionService.createVersion({
      generationId: newGeneration._id,
      userId: req.user.id,
      name: 'v1.0 - Initial AI Generated Architecture',
      architecture,
      notes: 'Initial generation from requirements',
    });

    return res.json({
      _id: newGeneration._id,
      prompt: newGeneration.prompt,
      analyzedRequirements: finalRequirements,
      architecture,
      originalArchitecture: newGeneration.originalArchitecture,
      validation,
      scores,
      alternatives: null,
      aiMetadata: combinedAiMetadata,
      version: newGeneration.version,
      createdAt: newGeneration.createdAt,
    });
  } catch (err) {
    console.error('[ArchitectureRoute] generate error:', err.message);
    return sendSafeError(res, err, 'Failed to generate architecture.');
  }
});

// POST /api/architecture/validate
router.post('/validate', auth, async (req, res) => {
  try {
    const { architecture, analyzedRequirements } = req.body;
    if (!architecture || typeof architecture !== 'object') {
      return res.status(400).json({ message: 'Architecture object is required for validation' });
    }
    const validation = validateArchitecture(architecture, analyzedRequirements || null);
    return res.json(validation);
  } catch (err) {
    console.error('[ArchitectureRoute] validate error:', err.message);
    return sendSafeError(res, err, 'Failed to validate architecture.');
  }
});

// POST /api/architecture/score
router.post('/score', auth, async (req, res) => {
  try {
    const { architecture, validation, analyzedRequirements } = req.body;
    if (!architecture || typeof architecture !== 'object') {
      return res.status(400).json({ message: 'Architecture object is required for scoring' });
    }
    const effectiveValidation = validation || validateArchitecture(architecture, analyzedRequirements || null);
    const scores = scoreArchitecture(architecture, effectiveValidation, analyzedRequirements || null);
    return res.json(scores);
  } catch (err) {
    console.error('[ArchitectureRoute] score error:', err.message);
    return sendSafeError(res, err, 'Failed to score architecture.');
  }
});

// POST /api/architecture/alternatives
router.post('/alternatives', auth, async (req, res) => {
  try {
    const { prompt, analyzedRequirements, generationId } = req.body;
    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({ message: 'Prompt is required to generate alternatives' });
    }

    const { alternativesResult, aiMetadata } = await generateAlternatives(prompt, analyzedRequirements || null);

    if (generationId && mongoose.Types.ObjectId.isValid(String(generationId))) {
      try {
        await Generation.findOneAndUpdate(
          { _id: generationId, userId: req.user.id },
          {
            $set: {
              alternatives: alternativesResult,
              'aiMetadata.alternatives': aiMetadata,
            },
          }
        );
      } catch (dbErr) {
        console.warn('[ArchitectureRoute] Optional alternatives persistence skipped:', dbErr.message);
      }
    }

    return res.json({
      alternatives: alternativesResult,
      aiMetadata,
    });
  } catch (err) {
    console.error('[ArchitectureRoute] alternatives error:', err.message);
    return sendSafeError(res, err, 'Failed to generate architecture alternatives.');
  }
});

// GET /api/architecture/providers/status
router.get('/providers/status', auth, (req, res) => {
  try {
    const providers = getProvidersStatus();
    return res.json({ providers });
  } catch (err) {
    console.error('[ArchitectureRoute] providers/status error:', err.message);
    return sendSafeError(res, err, 'Failed to retrieve provider status.');
  }
});

// -------------------------------------------------------------
// PHASE 2: VISUAL EDITOR & VERSIONING ROUTES
// -------------------------------------------------------------

// PUT /api/architecture/:generationId/canvas
// Saves canvas modifications (nodes & edges)
router.put('/:generationId/canvas', auth, async (req, res) => {
  try {
    const { generationId } = req.params;
    const { nodes, edges, hldComponents } = req.body;

    const result = await ArchitectureVersionService.updateCanvas(generationId, req.user.id, {
      nodes,
      edges,
      hldComponents,
    });

    return res.json(result);
  } catch (err) {
    console.error('[ArchitectureRoute] canvas update error:', err.message);
    return sendSafeError(res, err, 'Failed to update canvas.');
  }
});

// POST /api/architecture/:generationId/versions
// Saves a new named architecture version
router.post('/:generationId/versions', auth, async (req, res) => {
  try {
    const { generationId } = req.params;
    const { name, architecture, notes } = req.body;

    if (!architecture) {
      return res.status(400).json({ message: 'Architecture data is required to create a version' });
    }

    const versionDoc = await ArchitectureVersionService.createVersion({
      generationId,
      userId: req.user.id,
      name,
      architecture,
      notes,
    });

    return res.json(versionDoc);
  } catch (err) {
    console.error('[ArchitectureRoute] create version error:', err.message);
    return sendSafeError(res, err, 'Failed to create architecture version.');
  }
});

// GET /api/architecture/:generationId/versions
// List all versions for a generation
router.get('/:generationId/versions', auth, async (req, res) => {
  try {
    const { generationId } = req.params;
    const versions = await ArchitectureVersionService.listVersions(generationId, req.user.id);
    return res.json(versions);
  } catch (err) {
    console.error('[ArchitectureRoute] list versions error:', err.message);
    return sendSafeError(res, err, 'Failed to list architecture versions.');
  }
});

// GET /api/architecture/:generationId/versions/:versionId
// Get a specific version details
router.get('/:generationId/versions/:versionId', auth, async (req, res) => {
  try {
    const { generationId, versionId } = req.params;
    const version = await ArchitectureVersionService.getVersion(generationId, versionId, req.user.id);
    return res.json(version);
  } catch (err) {
    console.error('[ArchitectureRoute] get version error:', err.message);
    return sendSafeError(res, err, 'Failed to get architecture version.');
  }
});

// POST /api/architecture/:generationId/restore/:versionId
// Restore an earlier version
router.post('/:generationId/restore/:versionId', auth, async (req, res) => {
  try {
    const { generationId, versionId } = req.params;
    const restored = await ArchitectureVersionService.restoreVersion(generationId, versionId, req.user.id);
    return res.json(restored);
  } catch (err) {
    console.error('[ArchitectureRoute] restore version error:', err.message);
    return sendSafeError(res, err, 'Failed to restore architecture version.');
  }
});

// POST /api/architecture/:generationId/improve-component
// Partial AI component improvement
router.post('/:generationId/improve-component', auth, async (req, res) => {
  try {
    const { generationId } = req.params;
    const { component, connectedNodes, requirements, currentTechStack, architectureContext } = req.body;

    const generation = await Generation.findOne({ _id: generationId, userId: req.user.id });
    if (!generation) {
      return res.status(404).json({ message: 'Generation not found or unauthorized' });
    }

    const effectiveRequirements = requirements || generation.analyzedRequirements || generation.prompt;
    const result = await improveComponent({
      component,
      connectedNodes,
      requirements: effectiveRequirements,
      currentTechStack,
      architectureContext,
    });

    return res.json(result);
  } catch (err) {
    console.error('[ArchitectureRoute] improve-component error:', err.message);
    return sendSafeError(res, err, 'Failed to improve component with AI.');
  }
});

module.exports = router;
