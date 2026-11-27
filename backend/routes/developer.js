const express = require('express');
const auth = require('../middleware/auth');
const Generation = require('../models/Generation');
const ProjectArtifact = require('../models/ProjectArtifact');

const { generateBackendCode } = require('../services/backendCodeGenerator');
const { generateFrontendScaffold } = require('../services/frontendScaffolder');
const { generateOpenApiSpec } = require('../services/openApiGenerator');
const { generateSqlSchema, generateMongooseModels } = require('../services/databaseCodeGenerator');
const { generateDockerFiles } = require('../services/dockerGenerator');
const { generateProjectReadme } = require('../services/readmeGenerator');
const { generateADRs } = require('../services/adrGenerator');
const { createZipArchive } = require('../services/projectPackagingService');
const { validateArtifactConsistency } = require('../services/generatedArtifactValidator');

const router = express.Router();

function sendSafeError(res, err, fallbackMessage) {
  const status = err.statusCode || 500;
  const safeMessage =
    status < 500 ? err.message : fallbackMessage || 'An error occurred while generating development artifacts.';
  return res.status(status).json({
    message: safeMessage,
  });
}

async function getOwnedGeneration(generationId, userId) {
  const generation = await Generation.findOne({ _id: generationId, userId });
  if (!generation) {
    const err = new Error('Architecture generation not found or unauthorized');
    err.statusCode = 404;
    throw err;
  }
  return generation;
}

/**
 * Compiles all project files from architecture specs.
 */
function compileAllProjectFiles(architecture, prompt = '') {
  const allFiles = [];

  // 1. Backend Code
  const backendFiles = generateBackendCode(architecture);
  allFiles.push(...backendFiles);

  // 2. Frontend Scaffolding
  const frontendFiles = generateFrontendScaffold(architecture);
  allFiles.push(...frontendFiles);

  // 3. OpenAPI Specifications (JSON & YAML)
  const openApi = generateOpenApiSpec(architecture, {
    name: 'ArchMind Generated API',
    description: prompt || 'Production API generated from software architecture specifications',
  });
  allFiles.push({
    path: 'docs/openapi.json',
    name: 'openapi.json',
    language: 'json',
    category: 'openapi',
    content: openApi.json,
  });
  allFiles.push({
    path: 'docs/openapi.yaml',
    name: 'openapi.yaml',
    language: 'yaml',
    category: 'openapi',
    content: openApi.yaml,
  });

  // 4. Database Code (SQL & Mongoose)
  const tables = architecture?.dbSchema?.tables || [];
  const sqlPostgres = generateSqlSchema(tables, 'postgresql');
  allFiles.push({
    path: 'database/schema.sql',
    name: 'schema.sql',
    language: 'sql',
    category: 'database',
    content: sqlPostgres,
  });

  const mongooseModels = generateMongooseModels(tables);
  allFiles.push(...mongooseModels.map((m) => ({ ...m, category: 'database', language: 'javascript' })));

  // 5. Docker Configurations
  const dockerFiles = generateDockerFiles(architecture);
  allFiles.push(...dockerFiles);

  // 6. README.md
  const readme = generateProjectReadme(architecture, {
    name: 'ArchMind Project',
    description: prompt,
  });
  allFiles.push({
    path: 'README.md',
    name: 'README.md',
    language: 'markdown',
    category: 'docs',
    content: readme,
  });

  // 7. Architecture Decision Records (ADRs)
  const adrs = generateADRs(architecture);
  adrs.forEach((adr) => {
    allFiles.push({
      path: adr.filename,
      name: adr.filename.split('/').pop(),
      language: 'markdown',
      category: 'adr',
      content: adr.content,
    });
  });

  // Calculate sizes
  return allFiles.map((f) => ({
    ...f,
    size: Buffer.byteLength(f.content, 'utf8'),
    updatedAt: new Date(),
  }));
}

// POST /api/developer/backend-code
router.post('/backend-code', auth, async (req, res) => {
  try {
    const { generationId } = req.body;
    const generation = await getOwnedGeneration(generationId, req.user.id);
    const files = generateBackendCode(generation.architecture);
    return res.json({ files });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to generate backend code');
  }
});

// POST /api/developer/frontend-scaffold
router.post('/frontend-scaffold', auth, async (req, res) => {
  try {
    const { generationId } = req.body;
    const generation = await getOwnedGeneration(generationId, req.user.id);
    const files = generateFrontendScaffold(generation.architecture);
    return res.json({ files });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to generate frontend scaffold');
  }
});

// POST /api/developer/openapi
router.post('/openapi', auth, async (req, res) => {
  try {
    const { generationId } = req.body;
    const generation = await getOwnedGeneration(generationId, req.user.id);
    const spec = generateOpenApiSpec(generation.architecture, {
      name: 'ArchMind Generated API',
      description: generation.prompt,
    });
    return res.json(spec);
  } catch (err) {
    return sendSafeError(res, err, 'Failed to generate OpenAPI specification');
  }
});

// POST /api/developer/database-scripts
router.post('/database-scripts', auth, async (req, res) => {
  try {
    const { generationId, dialect } = req.body;
    const generation = await getOwnedGeneration(generationId, req.user.id);
    const tables = generation.architecture?.dbSchema?.tables || [];
    const sql = generateSqlSchema(tables, dialect || 'postgresql');
    const mongooseModels = generateMongooseModels(tables);
    return res.json({ sql, mongooseModels });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to generate database scripts');
  }
});

// POST /api/developer/docker
router.post('/docker', auth, async (req, res) => {
  try {
    const { generationId } = req.body;
    const generation = await getOwnedGeneration(generationId, req.user.id);
    const files = generateDockerFiles(generation.architecture);
    return res.json({ files });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to generate Docker configuration');
  }
});

// POST /api/developer/readme
router.post('/readme', auth, async (req, res) => {
  try {
    const { generationId } = req.body;
    const generation = await getOwnedGeneration(generationId, req.user.id);
    const readme = generateProjectReadme(generation.architecture, {
      name: 'ArchMind Project',
      description: generation.prompt,
    });
    return res.json({ readme });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to generate README');
  }
});

// POST /api/developer/adr
router.post('/adr', auth, async (req, res) => {
  try {
    const { generationId } = req.body;
    const generation = await getOwnedGeneration(generationId, req.user.id);
    const adrs = generateADRs(generation.architecture);
    return res.json({ adrs });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to generate ADRs');
  }
});

// GET /api/developer/artifacts/:generationId - Load or auto-assemble project artifacts
router.get('/artifacts/:generationId', auth, async (req, res) => {
  try {
    const { generationId } = req.params;
    const generation = await getOwnedGeneration(generationId, req.user.id);

    let artifact = await ProjectArtifact.findOne({ generationId, userId: req.user.id });

    if (!artifact) {
      const files = compileAllProjectFiles(generation.architecture, generation.prompt);
      const consistency = validateArtifactConsistency(generation.architecture, files);

      artifact = new ProjectArtifact({
        userId: req.user.id,
        generationId,
        files,
        consistencyReport: consistency,
      });
      await artifact.save();
    }

    return res.json(artifact);
  } catch (err) {
    return sendSafeError(res, err, 'Failed to retrieve project artifacts');
  }
});

// POST /api/developer/artifacts/:generationId/generate-all - Regenerate all artifacts
router.post('/artifacts/:generationId/generate-all', auth, async (req, res) => {
  try {
    const { generationId } = req.params;
    const generation = await getOwnedGeneration(generationId, req.user.id);

    const files = compileAllProjectFiles(generation.architecture, generation.prompt);
    const consistency = validateArtifactConsistency(generation.architecture, files);

    let artifact = await ProjectArtifact.findOne({ generationId, userId: req.user.id });
    if (!artifact) {
      artifact = new ProjectArtifact({
        userId: req.user.id,
        generationId,
        files,
        consistencyReport: consistency,
      });
    } else {
      artifact.files = files;
      artifact.consistencyReport = consistency;
      artifact.updatedAt = new Date();
    }
    await artifact.save();

    return res.json(artifact);
  } catch (err) {
    return sendSafeError(res, err, 'Failed to regenerate all project artifacts');
  }
});

// POST /api/developer/artifacts/:generationId/regenerate-file
router.post('/artifacts/:generationId/regenerate-file', auth, async (req, res) => {
  try {
    const { generationId } = req.params;
    const { filePath } = req.body;
    const generation = await getOwnedGeneration(generationId, req.user.id);

    const allFreshFiles = compileAllProjectFiles(generation.architecture, generation.prompt);
    const freshTarget = allFreshFiles.find((f) => f.path === filePath);

    if (!freshTarget) {
      return res.status(404).json({ message: 'Target file not recognized in project schema' });
    }

    const artifact = await ProjectArtifact.findOne({ generationId, userId: req.user.id });
    if (artifact) {
      const idx = artifact.files.findIndex((f) => f.path === filePath);
      if (idx !== -1) {
        artifact.files[idx] = freshTarget;
      } else {
        artifact.files.push(freshTarget);
      }
      artifact.updatedAt = new Date();
      await artifact.save();
    }

    return res.json({ file: freshTarget });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to regenerate single file');
  }
});

// POST /api/developer/artifacts/:generationId/export - Download full ZIP archive
router.post('/artifacts/:generationId/export', auth, async (req, res) => {
  try {
    const { generationId } = req.params;
    const generation = await getOwnedGeneration(generationId, req.user.id);

    let artifact = await ProjectArtifact.findOne({ generationId, userId: req.user.id });
    let files = artifact?.files || [];

    if (files.length === 0) {
      files = compileAllProjectFiles(generation.architecture, generation.prompt);
    }

    const zipBuffer = createZipArchive(files);

    res.set({
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="archmind-project-${generationId}.zip"`,
      'Content-Length': zipBuffer.length,
    });

    return res.send(zipBuffer);
  } catch (err) {
    return sendSafeError(res, err, 'Failed to export project archive');
  }
});

module.exports = router;
