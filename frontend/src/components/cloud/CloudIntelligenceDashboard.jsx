import React, { useState, useEffect, useCallback } from 'react';
import {
  Cloud,
  Layers,
  Layout,
  DollarSign,
  GitCompare,
  FileCode,
  ListOrdered,
  Shield,
  TrendingUp,
  Download,
  Save,
  Check,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { cloudAPI } from '../../services/api';
import CloudProviderSelector from './CloudProviderSelector';
import CloudServiceMapper from './CloudServiceMapper';
import CloudArchitectureCanvas from './CloudArchitectureCanvas';
import CloudCostEstimator from './CloudCostEstimator';
import CloudComparisonPanel from './CloudComparisonPanel';
import TerraformGenerator from './TerraformGenerator';
import DeploymentPlanner from './DeploymentPlanner';
import CloudSecurityAdvisor from './CloudSecurityAdvisor';
import CloudScalabilityPlanner from './CloudScalabilityPlanner';
import CloudExportPanel from './CloudExportPanel';
import { exportDiagram } from '../editor/exportUtils';

const CLOUD_SUBTABS = [
  { id: 'overview', label: 'Cloud Overview', icon: Cloud },
  { id: 'mapping', label: 'Service Mapping', icon: Layers },
  { id: 'canvas', label: 'Cloud Architecture', icon: Layout },
  { id: 'cost', label: 'Cost Estimation', icon: DollarSign },
  { id: 'comparison', label: 'Provider Comparison', icon: GitCompare },
  { id: 'terraform', label: 'Terraform IaC', icon: FileCode },
  { id: 'deployment', label: 'Deployment Plan', icon: ListOrdered },
  { id: 'security', label: 'Cloud Security', icon: Shield },
  { id: 'scalability', label: 'Scalability', icon: TrendingUp },
  { id: 'export', label: 'Export Center', icon: Download },
];

const CloudIntelligenceDashboard = ({ generationId, architecture }) => {
  const [activeSubTab, setActiveSubTab] = useState('overview');
  const [provider, setProvider] = useState('aws');
  const [region, setRegion] = useState('us-east-1');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Cloud Intelligence State
  const [serviceMappings, setServiceMappings] = useState([]);
  const [diagramData, setDiagramData] = useState({ nodes: [], edges: [], layers: [] });
  const [costEstimate, setCostEstimate] = useState(null);
  const [comparisonData, setComparisonData] = useState(null);
  const [terraformFiles, setTerraformFiles] = useState([]);
  const [deploymentPlan, setDeploymentPlan] = useState(null);
  const [securityAnalysis, setSecurityAnalysis] = useState(null);
  const [scalabilityPlan, setScalabilityPlan] = useState(null);

  const projectName = architecture?.hld?.title || 'ArchMind System';

  // Load Cloud Data for current provider
  const loadCloudIntelligence = useCallback(
    async (targetProvider, targetRegion, customOverrides = []) => {
      if (!architecture) return;
      setLoading(true);
      setErrorMsg('');

      try {
        // Parallel requests for all cloud modules
        const [
          mappingRes,
          diagramRes,
          costRes,
          compRes,
          tfRes,
          deployRes,
          secRes,
          scaleRes,
        ] = await Promise.all([
          cloudAPI.mapServices({
            architecture,
            generationId,
            provider: targetProvider,
            overrides: customOverrides,
          }),
          cloudAPI.generateArchitecture({
            architecture,
            generationId,
            provider: targetProvider,
            overrides: customOverrides,
          }),
          cloudAPI.estimateCost({
            architecture,
            generationId,
            provider: targetProvider,
            region: targetRegion,
          }),
          cloudAPI.compareProviders({
            architecture,
            generationId,
          }),
          cloudAPI.generateTerraform({
            architecture,
            generationId,
            provider: targetProvider,
            region: targetRegion,
            projectName,
          }),
          cloudAPI.getDeploymentPlan({
            architecture,
            generationId,
            provider: targetProvider,
          }),
          cloudAPI.getSecurityAnalysis({
            architecture,
            generationId,
            provider: targetProvider,
          }),
          cloudAPI.getScalabilityAnalysis({
            architecture,
            generationId,
            provider: targetProvider,
          }),
        ]);

        setServiceMappings(mappingRes.data.serviceMappings || []);
        setDiagramData(diagramRes.data || { nodes: [], edges: [], layers: [] });
        setCostEstimate(costRes.data || null);
        setComparisonData(compRes.data || null);
        setTerraformFiles(tfRes.data.files || []);
        setDeploymentPlan(deployRes.data || null);
        setSecurityAnalysis(secRes.data || null);
        setScalabilityPlan(scaleRes.data || null);
      } catch (err) {
        console.error('Failed to load cloud intelligence:', err);
        setErrorMsg(err.response?.data?.message || 'Failed to generate cloud deployment designs.');
      } finally {
        setLoading(false);
      }
    },
    [architecture, generationId, projectName]
  );

  useEffect(() => {
    loadCloudIntelligence(provider, region);
  }, [provider, region, loadCloudIntelligence]);

  // Handle Mapping Override
  const handleUpdateMapping = async (updatedMapping) => {
    const updatedList = serviceMappings.map((m) =>
      m.componentId === updatedMapping.componentId ? updatedMapping : m
    );
    setServiceMappings(updatedList);

    // Re-generate diagram and Terraform with updated mappings
    try {
      const diagramRes = await cloudAPI.generateArchitecture({
        architecture,
        generationId,
        provider,
        overrides: updatedList,
      });
      setDiagramData(diagramRes.data || { nodes: [], edges: [], layers: [] });
    } catch (err) {
      console.error('Failed to update diagram:', err);
    }
  };

  // Save to MongoDB
  const handleSaveCloudArchitecture = async () => {
    if (!generationId) {
      setErrorMsg('No active generation ID to persist cloud architecture.');
      return;
    }
    setSaving(true);
    setErrorMsg('');
    try {
      await cloudAPI.saveArchitecture(generationId, {
        provider,
        region,
        serviceMappings,
        cloudDiagramData: diagramData,
        costEstimate,
        terraformArtifacts: terraformFiles,
        deploymentPlan,
        securityAnalysis: securityAnalysis?.findings || [],
        scalabilityPlan,
        comparisonData,
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to save cloud architecture:', err);
      setErrorMsg(err.response?.data?.message || 'Failed to save cloud architecture to database.');
    } finally {
      setSaving(false);
    }
  };

  // Exports
  const handleExportTerraformZip = async () => {
    try {
      const response = await cloudAPI.export(
        {
          format: 'terraform-zip',
          provider,
          architecture,
          generationId,
          projectName,
        },
        'blob'
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${projectName.toLowerCase()}-${provider}-terraform.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Export zip failed:', err);
    }
  };

  const handleExportCostCsv = async (customCost) => {
    try {
      const response = await cloudAPI.export(
        {
          format: 'cost-csv',
          provider,
          costEstimate: customCost || costEstimate,
          projectName,
        },
        'blob'
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${projectName.toLowerCase()}-${provider}-cost-estimate.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Export cost CSV failed:', err);
    }
  };

  const handleExportDeploymentMarkdown = async () => {
    try {
      const response = await cloudAPI.export(
        {
          format: 'deployment-markdown',
          provider,
          deploymentPlan,
          projectName,
        },
        'blob'
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${projectName.toLowerCase()}-${provider}-deployment-plan.md`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Export deployment markdown failed:', err);
    }
  };

  const handleExportServiceMappingJson = async () => {
    try {
      const response = await cloudAPI.export(
        {
          format: 'mapping-json',
          provider,
          serviceMappings,
          projectName,
        },
        'blob'
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${projectName.toLowerCase()}-${provider}-service-mappings.json`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Export JSON failed:', err);
    }
  };

  const handleExportDiagram = useCallback(
    async (format) => {
      await exportDiagram({
        containerSelector: '.cloud-flow-container',
        format,
        filename: `${projectName.toLowerCase()}-${provider}-cloud-architecture`,
        title: `${projectName} - ${provider.toUpperCase()} Cloud Architecture`,
      });
    },
    [projectName, provider]
  );

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-800 bg-slate-900/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary-500/20 to-sky-500/20 text-primary-400 border border-primary-500/30">
            <Cloud size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-heading font-bold text-white tracking-wide">
                Cloud Architecture Intelligence
              </h2>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-300 border border-primary-500/40">
                Phase 5
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Multi-cloud service mapping, cost modeling, Terraform generation, security audit & deployment design.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 self-start sm:self-center">
          <button
            onClick={handleSaveCloudArchitecture}
            disabled={saving || loading}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 transition-all disabled:opacity-50"
          >
            {saving ? (
              <Loader2 size={13} className="animate-spin" />
            ) : saveSuccess ? (
              <Check size={13} />
            ) : (
              <Save size={13} />
            )}
            {saveSuccess ? 'Saved to DB' : 'Save Cloud Plan'}
          </button>
        </div>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 flex items-center gap-2.5 text-xs text-rose-300">
          <AlertCircle size={16} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Sub-navigation Tabs */}
      <div className="flex overflow-x-auto border-b border-slate-800 bg-slate-900/60 rounded-xl p-1 gap-1">
        {CLOUD_SUBTABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-medium whitespace-nowrap rounded-lg transition-all ${
                isActive
                  ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Loading Indicator */}
      {loading && (
        <div className="flex items-center justify-center p-8 text-xs text-slate-400 gap-2">
          <Loader2 size={16} className="animate-spin text-primary-400" />
          Generating {provider.toUpperCase()} cloud deployment designs...
        </div>
      )}

      {/* Tab Panels */}
      {!loading && (
        <div className="flex-1 overflow-auto">
          {activeSubTab === 'overview' && (
            <div className="space-y-6">
              <CloudProviderSelector
                selectedProvider={provider}
                onSelectProvider={(p) => setProvider(p)}
                selectedRegion={region}
                onSelectRegion={(r) => setRegion(r)}
              />

              {/* Quick Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    Mapped Services
                  </span>
                  <span className="text-xl font-bold font-heading text-slate-100">
                    {serviceMappings.length} Components
                  </span>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    Est. Monthly Cost
                  </span>
                  <span className="text-xl font-bold font-heading text-emerald-400">
                    ${costEstimate?.totalMonthly?.toFixed(2) || '0.00'}
                  </span>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    Security Score
                  </span>
                  <span className="text-xl font-bold font-heading text-primary-400">
                    {securityAnalysis?.securityScore || 85} / 100
                  </span>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    Terraform Files
                  </span>
                  <span className="text-xl font-bold font-heading text-amber-400">
                    {terraformFiles.length} Templates
                  </span>
                </div>
              </div>

              {/* Service Mapping Quick Preview */}
              <CloudServiceMapper
                mappings={serviceMappings}
                provider={provider}
                onUpdateMapping={handleUpdateMapping}
              />
            </div>
          )}

          {activeSubTab === 'mapping' && (
            <CloudServiceMapper
              mappings={serviceMappings}
              provider={provider}
              onUpdateMapping={handleUpdateMapping}
            />
          )}

          {activeSubTab === 'canvas' && (
            <CloudArchitectureCanvas
              initialNodes={diagramData.nodes}
              initialEdges={diagramData.edges}
              provider={provider}
              projectName={projectName}
            />
          )}

          {activeSubTab === 'cost' && (
            <CloudCostEstimator
              provider={provider}
              region={region}
              initialCostEstimate={costEstimate}
              onExportCsv={handleExportCostCsv}
            />
          )}

          {activeSubTab === 'comparison' && (
            <CloudComparisonPanel
              comparisonData={comparisonData}
              onSelectRecommendedProvider={(p) => {
                setProvider(p);
                setActiveSubTab('overview');
              }}
            />
          )}

          {activeSubTab === 'terraform' && (
            <TerraformGenerator
              terraformFiles={terraformFiles}
              provider={provider}
              onExportZip={handleExportTerraformZip}
            />
          )}

          {activeSubTab === 'deployment' && (
            <DeploymentPlanner
              deploymentPlan={deploymentPlan}
              onExportMarkdown={handleExportDeploymentMarkdown}
            />
          )}

          {activeSubTab === 'security' && (
            <CloudSecurityAdvisor securityAnalysis={securityAnalysis} />
          )}

          {activeSubTab === 'scalability' && (
            <CloudScalabilityPlanner scalabilityPlan={scalabilityPlan} />
          )}

          {activeSubTab === 'export' && (
            <CloudExportPanel
              provider={provider}
              onExportTerraformZip={handleExportTerraformZip}
              onExportCostCsv={handleExportCostCsv}
              onExportDeploymentMarkdown={handleExportDeploymentMarkdown}
              onExportServiceMappingJson={handleExportServiceMappingJson}
              onExportDiagram={handleExportDiagram}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default CloudIntelligenceDashboard;
