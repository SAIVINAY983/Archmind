const ArchitectureVersion = require('../models/ArchitectureVersion');
const Generation = require('../models/Generation');
const { validateArchitecture } = require('./architectureValidator');
const { scoreArchitecture } = require('./architectureScorer');

/**
 * Service to manage architecture version checkpoints, restore points, and comparisons.
 */
class ArchitectureVersionService {
  /**
   * Save a new named or numbered version of an architecture for a generation.
   */
  static async createVersion({ generationId, userId, name, architecture, notes = '' }) {
    const generation = await Generation.findOne({ _id: generationId, userId });
    if (!generation) {
      const err = new Error('Architecture generation not found or unauthorized');
      err.statusCode = 404;
      throw err;
    }

    // Get current highest version number
    const lastVersion = await ArchitectureVersion.findOne({ generationId })
      .sort({ versionNumber: -1 })
      .select('versionNumber');

    const nextVersionNumber = (lastVersion?.versionNumber || 0) + 1;
    const versionName = name && name.trim() ? name.trim() : `v${nextVersionNumber} - Checkpoint`;

    // Calculate validation and scores for this version
    const validation = validateArchitecture(architecture, generation.analyzedRequirements);
    const scores = scoreArchitecture(architecture, validation, generation.analyzedRequirements);

    const versionDoc = new ArchitectureVersion({
      generationId,
      userId,
      name: versionName,
      versionNumber: nextVersionNumber,
      architecture,
      validation,
      scores,
      notes,
    });

    await versionDoc.save();

    // Ensure originalArchitecture is preserved in Generation if not set
    if (!generation.originalArchitecture) {
      generation.originalArchitecture = generation.architecture;
    }
    generation.architecture = architecture;
    generation.validation = validation;
    generation.scores = scores;
    generation.updatedAt = new Date();
    await generation.save();

    return versionDoc;
  }

  /**
   * List all saved versions for a generation.
   */
  static async listVersions(generationId, userId) {
    const generation = await Generation.findOne({ _id: generationId, userId }).select('_id prompt');
    if (!generation) {
      const err = new Error('Architecture generation not found or unauthorized');
      err.statusCode = 404;
      throw err;
    }

    const versions = await ArchitectureVersion.find({ generationId, userId })
      .sort({ versionNumber: -1 })
      .select('-__v');

    return versions;
  }

  /**
   * Get a specific version details.
   */
  static async getVersion(generationId, versionId, userId) {
    const version = await ArchitectureVersion.findOne({
      _id: versionId,
      generationId,
      userId,
    });

    if (!version) {
      const err = new Error('Version not found or unauthorized');
      err.statusCode = 404;
      throw err;
    }

    return version;
  }

  /**
   * Restore an earlier version as the current active architecture of the generation.
   * Creates a restoration checkpoint to guarantee history is never lost or overwritten.
   */
  static async restoreVersion(generationId, versionId, userId) {
    const version = await ArchitectureVersion.findOne({
      _id: versionId,
      generationId,
      userId,
    });

    if (!version) {
      const err = new Error('Target version not found or unauthorized');
      err.statusCode = 404;
      throw err;
    }

    const generation = await Generation.findOne({ _id: generationId, userId });
    if (!generation) {
      const err = new Error('Architecture generation not found or unauthorized');
      err.statusCode = 404;
      throw err;
    }

    // Save current active state before restoring so no work is lost
    const lastVersion = await ArchitectureVersion.findOne({ generationId })
      .sort({ versionNumber: -1 })
      .select('versionNumber');
    const restoreVersionNumber = (lastVersion?.versionNumber || 0) + 1;

    const restoredCheckpoint = new ArchitectureVersion({
      generationId,
      userId,
      name: `Restored from ${version.name}`,
      versionNumber: restoreVersionNumber,
      architecture: version.architecture,
      validation: version.validation,
      scores: version.scores,
      notes: `Rollback to version ${version.versionNumber} (${version.name})`,
    });
    await restoredCheckpoint.save();

    // Update current generation document
    generation.architecture = version.architecture;
    generation.validation = version.validation;
    generation.scores = version.scores;
    generation.updatedAt = new Date();
    await generation.save();

    return {
      restoredFrom: version,
      newCheckpoint: restoredCheckpoint,
      currentArchitecture: generation.architecture,
      currentValidation: generation.validation,
      currentScores: generation.scores,
    };
  }

  /**
   * Update active canvas architecture (nodes & edges) for a generation.
   */
  static async updateCanvas(generationId, userId, { nodes, edges, hldComponents = null }) {
    const generation = await Generation.findOne({ _id: generationId, userId });
    if (!generation) {
      const err = new Error('Architecture generation not found or unauthorized');
      err.statusCode = 404;
      throw err;
    }

    if (!generation.originalArchitecture) {
      generation.originalArchitecture = JSON.parse(JSON.stringify(generation.architecture || {}));
    }

    const updatedArchitecture = {
      ...(generation.architecture || {}),
      diagramData: {
        nodes: nodes || generation.architecture?.diagramData?.nodes || [],
        edges: edges || generation.architecture?.diagramData?.edges || [],
      },
    };

    if (hldComponents) {
      updatedArchitecture.hld = {
        ...(updatedArchitecture.hld || {}),
        components: hldComponents,
      };
    }

    const validation = validateArchitecture(updatedArchitecture, generation.analyzedRequirements);
    const scores = scoreArchitecture(updatedArchitecture, validation, generation.analyzedRequirements);

    generation.architecture = updatedArchitecture;
    generation.validation = validation;
    generation.scores = scores;
    generation.markModified('architecture');
    generation.markModified('validation');
    generation.markModified('scores');
    await generation.save();

    return {
      architecture: generation.architecture,
      validation,
      scores,
    };
  }
}

module.exports = ArchitectureVersionService;
