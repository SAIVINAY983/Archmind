import React from 'react';
import { Download, FileCode, FileSpreadsheet, FileText, FileJson, Image, Loader2 } from 'lucide-react';

const CloudExportPanel = ({
  provider = 'aws',
  onExportTerraformZip,
  onExportCostCsv,
  onExportDeploymentMarkdown,
  onExportServiceMappingJson,
  onExportDiagram,
  isExporting = false,
}) => {
  const exportCards = [
    {
      id: 'tf-zip',
      title: 'Terraform Infrastructure Project',
      format: 'ZIP Archive',
      ext: '.zip',
      icon: FileCode,
      color: 'text-primary-400 bg-primary-500/10 border-primary-500/30',
      description: `Complete ${provider.toUpperCase()} Infrastructure as Code package containing main.tf, variables.tf, outputs.tf, providers.tf, terraform.tfvars.example, and README.md.`,
      action: onExportTerraformZip,
    },
    {
      id: 'cost-csv',
      title: 'Infrastructure Cost Estimate',
      format: 'Spreadsheet CSV',
      ext: '.csv',
      icon: FileSpreadsheet,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
      description: 'Itemized monthly and annual cost breakdown by compute, database, storage, networking, and CDN categories with pricing metadata.',
      action: onExportCostCsv,
    },
    {
      id: 'deploy-md',
      title: 'Cloud Deployment Plan & Runbook',
      format: 'Markdown Document',
      ext: '.md',
      icon: FileText,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
      description: 'Comprehensive environment strategies (dev, test, stage, prod), 6-step deployment checklist, CI/CD stages, and disaster recovery RTO/RPO targets.',
      action: onExportDeploymentMarkdown,
    },
    {
      id: 'service-json',
      title: 'Cloud Service Mappings',
      format: 'JSON Structure',
      ext: '.json',
      icon: FileJson,
      color: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
      description: 'Machine-readable schema mapping architecture components to cloud services, configuration recommendations, and alternatives.',
      action: onExportServiceMappingJson,
    },
    {
      id: 'diag-png',
      title: 'Cloud Architecture Diagram (PNG)',
      format: 'High-Res Raster',
      ext: '.png',
      icon: Image,
      color: 'text-sky-400 bg-sky-500/10 border-sky-500/30',
      description: 'Crisp raster export of the layered cloud architecture diagram suitable for presentations and technical documentation.',
      action: () => onExportDiagram && onExportDiagram('png'),
    },
    {
      id: 'diag-svg',
      title: 'Cloud Architecture Diagram (SVG)',
      format: 'Vector Graphic',
      ext: '.svg',
      icon: Image,
      color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
      description: 'Infinite resolution vector graphic diagram export preserving typography and cloud node paths.',
      action: () => onExportDiagram && onExportDiagram('svg'),
    },
    {
      id: 'diag-pdf',
      title: 'Cloud Architecture Diagram (PDF)',
      format: 'Standalone PDF Document',
      ext: '.pdf',
      icon: FileText,
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
      description: 'Clean architectural executive PDF print export with project header, timestamp, and fitted diagram view.',
      action: () => onExportDiagram && onExportDiagram('pdf'),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/60">
        <h3 className="font-heading font-bold text-sm text-slate-100">
          Cloud Deliverables & Engineering Export Hub
        </h3>
        <p className="text-xs text-slate-400 mt-0.5">
          Download structured deliverables for {provider.toUpperCase()} deployment, stakeholder review, and automation.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {exportCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 flex flex-col justify-between space-y-3 hover:border-slate-700 transition-all shadow-md"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className={`p-2 rounded-lg border ${card.color}`}>
                    <Icon size={18} />
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                    {card.ext}
                  </span>
                </div>
                <h4 className="font-heading font-bold text-sm text-slate-200">{card.title}</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed text-[11px]">
                  {card.description}
                </p>
              </div>

              <button
                onClick={card.action}
                disabled={isExporting}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-primary-500 hover:text-white text-slate-200 border border-slate-700 hover:border-primary-500 transition-all disabled:opacity-50"
              >
                {isExporting ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Download size={13} />
                )}
                Export {card.format}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CloudExportPanel;
