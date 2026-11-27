const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Generation = require('../models/Generation');
const CloudArchitecture = require('../models/CloudArchitecture');

const { CLOUD_PROVIDERS, getPricingMetadata } = require('../services/cloudProviderService');
const { mapArchitectureToCloud } = require('../services/cloudServiceMapper');
const { generateCloudDiagram } = require('../services/cloudDiagramService');
const { estimateCloudCost } = require('../services/cloudCostEstimator');
const { compareCloudProviders } = require('../services/cloudComparisonService');
const { generateTerraform } = require('../services/terraformGenerator');
const { generateDeploymentPlan } = require('../services/deploymentPlanner');
const { analyzeCloudSecurity } = require('../services/cloudSecurityAdvisor');
const { planScalabilityScenarios } = require('../services/cloudScalabilityPlanner');
const {
  exportTerraformZip,
  exportCostEstimateCsv,
  exportDeploymentPlanMarkdown,
  exportServiceMappingJson,
} = require('../services/cloudExportService');

/**
 * Helper to resolve architecture either from req.body or from Generation document
 */
async function resolveArchitecture(req) {
  if (req.body.architecture && typeof req.body.architecture === 'object') {
    return req.body.architecture;
  }
  const generationId = req.body.generationId || req.params.generationId;
  if (generationId) {
    const gen = await Generation.findOne({ _id: generationId, userId: req.user.id });
    if (gen && gen.architecture) {
      return gen.architecture;
    }
  }
  return null;
}

// 1. Map Architecture Components to Cloud Services
router.post('/map-services', auth, async (req, res) => {
  try {
    const architecture = await resolveArchitecture(req);
    if (!architecture) {
      return res.status(400).json({ message: 'Architecture data or valid generationId is required' });
    }

    const { provider = 'aws', overrides = [] } = req.body;
    const mappingResult = mapArchitectureToCloud(architecture, provider, overrides);

    res.json(mappingResult);
  } catch (err) {
    console.error('Error in /api/cloud/map-services:', err);
    res.status(500).json({ message: 'Failed to map cloud services', error: err.message });
  }
});

// 2. Generate Cloud Architecture Diagram (Nodes, Edges, Layers)
router.post('/generate-architecture', auth, async (req, res) => {
  try {
    const architecture = await resolveArchitecture(req);
    if (!architecture) {
      return res.status(400).json({ message: 'Architecture data or valid generationId is required' });
    }

    const { provider = 'aws', overrides = [] } = req.body;
    const diagram = generateCloudDiagram(architecture, provider, overrides);

    res.json(diagram);
  } catch (err) {
    console.error('Error in /api/cloud/generate-architecture:', err);
    res.status(500).json({ message: 'Failed to generate cloud architecture diagram', error: err.message });
  }
});

// 3. Infrastructure Cost Estimation
router.post('/estimate-cost', auth, async (req, res) => {
  try {
    const costEstimate = estimateCloudCost(req.body);
    res.json(costEstimate);
  } catch (err) {
    console.error('Error in /api/cloud/estimate-cost:', err);
    res.status(500).json({ message: 'Failed to estimate cloud infrastructure costs', error: err.message });
  }
});

// 4. Multi-Cloud Provider Comparison
router.post('/compare-providers', auth, async (req, res) => {
  try {
    const architecture = await resolveArchitecture(req);
    const comparison = compareCloudProviders(architecture, req.body);
    res.json(comparison);
  } catch (err) {
    console.error('Error in /api/cloud/compare-providers:', err);
    res.status(500).json({ message: 'Failed to compare cloud providers', error: err.message });
  }
});

// 5. Terraform Infrastructure Generator
router.post('/generate-terraform', auth, async (req, res) => {
  try {
    const architecture = await resolveArchitecture(req);
    const { provider = 'aws', projectName, region } = req.body;
    const files = generateTerraform(architecture, provider, { projectName, region });
    res.json({ provider, files, totalFiles: files.length });
  } catch (err) {
    console.error('Error in /api/cloud/generate-terraform:', err);
    res.status(500).json({ message: 'Failed to generate Terraform configurations', error: err.message });
  }
});

// 6. Cloud Deployment Planner
router.post('/deployment-plan', auth, async (req, res) => {
  try {
    const architecture = await resolveArchitecture(req);
    const { provider = 'aws' } = req.body;
    const plan = generateDeploymentPlan(architecture, provider);
    res.json(plan);
  } catch (err) {
    console.error('Error in /api/cloud/deployment-plan:', err);
    res.status(500).json({ message: 'Failed to generate deployment plan', error: err.message });
  }
});

// 7. Cloud Security Advisor
router.post('/security-analysis', auth, async (req, res) => {
  try {
    const architecture = await resolveArchitecture(req);
    const { provider = 'aws' } = req.body;
    const analysis = analyzeCloudSecurity(architecture, provider);
    res.json(analysis);
  } catch (err) {
    console.error('Error in /api/cloud/security-analysis:', err);
    res.status(500).json({ message: 'Failed to perform cloud security analysis', error: err.message });
  }
});

// 8. Scalability & Reliability Planner
router.post('/scalability-analysis', auth, async (req, res) => {
  try {
    const architecture = await resolveArchitecture(req);
    const { provider = 'aws' } = req.body;
    const plan = planScalabilityScenarios(architecture, provider);
    res.json(plan);
  } catch (err) {
    console.error('Error in /api/cloud/scalability-analysis:', err);
    res.status(500).json({ message: 'Failed to analyze cloud scalability scenarios', error: err.message });
  }
});

// 9. Pricing Metadata & Catalogs
router.get('/pricing/metadata', auth, (req, res) => {
  try {
    const { provider = 'aws', region } = req.query;
    const metadata = getPricingMetadata(provider, region);
    const providersList = Object.values(CLOUD_PROVIDERS).map((p) => ({
      id: p.id,
      name: p.name,
      shortName: p.shortName,
      badgeColor: p.badgeColor,
      defaultRegion: p.defaultRegion,
      regions: p.regions,
    }));

    res.json({
      metadata,
      providers: providersList,
    });
  } catch (err) {
    console.error('Error in /api/cloud/pricing/metadata:', err);
    res.status(500).json({ message: 'Failed to retrieve pricing metadata', error: err.message });
  }
});

// 10. Multi-Format Cloud Architecture Export
router.post('/export', auth, async (req, res) => {
  try {
    const { format = 'terraform-zip', provider = 'aws', architecture, costEstimate, deploymentPlan, serviceMappings, projectName } = req.body;

    if (format === 'terraform-zip') {
      const arch = architecture || (await resolveArchitecture(req));
      const zipBuffer = exportTerraformZip(arch, provider, { projectName });

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${(projectName || 'archmind')}-${provider}-terraform.zip"`
      );
      return res.send(zipBuffer);
    }

    if (format === 'cost-csv') {
      const csv = exportCostEstimateCsv(costEstimate);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${(projectName || 'archmind')}-cloud-cost.csv"`);
      return res.send(csv);
    }

    if (format === 'deployment-markdown') {
      const md = exportDeploymentPlanMarkdown(deploymentPlan, projectName);
      res.setHeader('Content-Type', 'text/markdown');
      res.setHeader('Content-Disposition', `attachment; filename="${(projectName || 'archmind')}-deployment-plan.md"`);
      return res.send(md);
    }

    if (format === 'mapping-json') {
      const json = exportServiceMappingJson(serviceMappings);
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="${(projectName || 'archmind')}-service-mapping.json"`);
      return res.send(json);
    }

    res.status(400).json({ message: `Unsupported export format: ${format}` });
  } catch (err) {
    console.error('Error in /api/cloud/export:', err);
    res.status(500).json({ message: 'Failed to export cloud deliverable', error: err.message });
  }
});

// 11. Retrieve Saved Cloud Architecture for a Generation
router.get('/:generationId', auth, async (req, res) => {
  try {
    const { generationId } = req.params;
    const { provider } = req.query;

    const query = { generationId, userId: req.user.id };
    if (provider) query.provider = provider;

    const cloudDoc = await CloudArchitecture.findOne(query).sort({ updatedAt: -1 });
    if (!cloudDoc) {
      return res.status(404).json({ message: 'No saved cloud architecture found for this generation' });
    }

    res.json(cloudDoc);
  } catch (err) {
    console.error('Error fetching cloud architecture:', err);
    res.status(500).json({ message: 'Failed to retrieve cloud architecture', error: err.message });
  }
});

// 12. Persist / Save Cloud Architecture
router.post('/:generationId/save', auth, async (req, res) => {
  try {
    const { generationId } = req.params;
    const {
      architectureVersionId,
      provider = 'aws',
      region,
      serviceMappings,
      cloudDiagramData,
      costEstimate,
      terraformArtifacts,
      deploymentPlan,
      securityAnalysis,
      scalabilityPlan,
      comparisonData,
    } = req.body;

    const cloudDoc = await CloudArchitecture.findOneAndUpdate(
      { generationId, userId: req.user.id, provider },
      {
        $set: {
          architectureVersionId: architectureVersionId || null,
          provider,
          region: region || 'us-east-1',
          serviceMappings: serviceMappings || [],
          cloudDiagramData: cloudDiagramData || { nodes: [], edges: [], layers: [] },
          costEstimate: costEstimate || null,
          terraformArtifacts: terraformArtifacts || [],
          deploymentPlan: deploymentPlan || null,
          securityAnalysis: securityAnalysis || [],
          scalabilityPlan: scalabilityPlan || null,
          comparisonData: comparisonData || null,
          updatedAt: new Date(),
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json({ message: 'Cloud architecture saved successfully', cloudArchitecture: cloudDoc });
  } catch (err) {
    console.error('Error saving cloud architecture:', err);
    res.status(500).json({ message: 'Failed to persist cloud architecture', error: err.message });
  }
});

module.exports = router;
