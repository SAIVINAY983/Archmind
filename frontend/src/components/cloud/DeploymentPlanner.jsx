import React from 'react';
import {
  GitCommit,
  CheckCircle,
  Clock,
  ShieldAlert,
  Server,
  Download,
  Terminal,
  Activity,
} from 'lucide-react';

const DeploymentPlanner = ({ deploymentPlan, onExportMarkdown }) => {
  if (!deploymentPlan) {
    return <div className="p-8 text-center text-slate-500">Loading deployment plan...</div>;
  }

  const { environments, deploymentSteps, cicdStrategy, disasterRecovery } = deploymentPlan;

  return (
    <div className="space-y-6">
      {/* Header Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-800 bg-slate-900/60">
        <div>
          <h3 className="font-heading font-bold text-sm text-slate-100">
            Cloud Deployment Strategy & Runbook ({deploymentPlan.cloudName})
          </h3>
          <p className="text-xs text-slate-400">
            Ordered operational execution sequence across environments with automated CI/CD gating.
          </p>
        </div>
        {onExportMarkdown && (
          <button
            onClick={onExportMarkdown}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
          >
            <Download size={13} /> Export Plan (.MD)
          </button>
        )}
      </div>

      {/* Environments Matrix */}
      <div>
        <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-slate-300 mb-3">
          1. Environment Sizing & Separation
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {environments?.map((env, i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 space-y-2 hover:border-slate-700 transition-colors"
            >
              <div className="flex items-center justify-between">
                <h5 className="font-heading font-bold text-sm text-primary-400">{env.name}</h5>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{env.purpose}</p>
              <div className="pt-2 border-t border-slate-800 space-y-1 text-[11px] text-slate-400">
                <div>
                  <strong className="text-slate-300">Compute: </strong>
                  {env.sizing}
                </div>
                <div>
                  <strong className="text-slate-300">Database: </strong>
                  {env.dbTier}
                </div>
                <div className="text-emerald-400 font-medium">
                  {env.costProfile}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Ordered Step-by-Step Execution Sequence */}
      <div>
        <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-slate-300 mb-3">
          2. Recommended Deployment Execution Order
        </h4>
        <div className="space-y-3">
          {deploymentSteps?.map((s) => (
            <div
              key={s.step}
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 hover:border-slate-700 transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-500/20 text-xs font-bold text-primary-300 border border-primary-500/30">
                    {s.step}
                  </span>
                  <h5 className="font-heading font-bold text-sm text-slate-100">{s.title}</h5>
                </div>
                <span className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                  <Clock size={12} className="text-primary-400" /> {s.estimatedDuration}
                </span>
              </div>
              <ul className="pl-8 space-y-1 text-xs text-slate-300">
                {s.actions?.map((act, idx) => (
                  <li key={idx} className="list-disc list-outside leading-relaxed">
                    {act}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* CI/CD & Disaster Recovery Two-Column Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* CI/CD Stages */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-3">
          <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <GitCommit size={14} className="text-primary-400" />
            CI/CD Pipeline Stages ({cicdStrategy?.framework})
          </h4>
          <div className="space-y-2">
            {cicdStrategy?.pipelineStages?.map((stage, idx) => (
              <div key={idx} className="rounded-lg border border-slate-800/80 bg-slate-900/70 p-2.5 text-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-slate-200">{stage.name}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{stage.trigger}</span>
                </div>
                <div className="flex flex-wrap gap-1 mt-1">
                  {stage.checks?.map((chk, i) => (
                    <span key={i} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {chk}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Disaster Recovery Posture */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-3">
          <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Activity size={14} className="text-emerald-400" />
            Disaster Recovery & SLA Targets
          </h4>
          <div className="space-y-2.5 text-xs">
            <div className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400 font-medium">Recovery Point Objective (RPO)</span>
              <span className="font-mono text-emerald-400 font-semibold">{disasterRecovery?.rpo}</span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400 font-medium">Recovery Time Objective (RTO)</span>
              <span className="font-mono text-primary-400 font-semibold">{disasterRecovery?.rto}</span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 space-y-1">
              <span className="text-slate-400 font-medium block">Snapshot & Backup Policy:</span>
              <span className="text-slate-300 text-[11px] block">{disasterRecovery?.backupPolicy}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeploymentPlanner;
