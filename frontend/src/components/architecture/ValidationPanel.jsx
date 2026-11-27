import React from 'react';
import { ShieldAlert, AlertTriangle, Lightbulb, CheckCircle2, Info, RefreshCw } from 'lucide-react';

const IssueCard = ({ issue, variant }) => {
  const styles = {
    critical: {
      border: 'border-red-500/40 bg-red-500/5',
      badge: 'bg-red-500/20 text-red-300 border-red-500/40',
      icon: ShieldAlert,
      iconColor: 'text-red-400',
    },
    warning: {
      border: 'border-amber-500/40 bg-amber-500/5',
      badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      icon: AlertTriangle,
      iconColor: 'text-amber-400',
    },
    suggestion: {
      border: 'border-sky-500/40 bg-sky-500/5',
      badge: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
      icon: Lightbulb,
      iconColor: 'text-sky-400',
    },
  }[variant];

  const Icon = styles.icon;

  return (
    <div className={`rounded-lg border p-4 ${styles.border}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Icon size={18} className={`${styles.iconColor} mt-0.5 shrink-0`} />
          <div>
            <h4 className="font-semibold text-sm text-slate-100">{issue.title}</h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Affected: <span className="text-slate-300 font-medium">{issue.affectedComponent}</span>
            </p>
          </div>
        </div>
        <span className={`text-[11px] uppercase font-bold px-2 py-0.5 rounded border ${styles.badge}`}>
          {issue.severity}
        </span>
      </div>
      <p className="text-sm text-slate-300 mt-2.5">{issue.description}</p>
      <div className="mt-2.5 pt-2.5 border-t border-slate-700/50 text-xs text-slate-300">
        <span className="font-semibold text-emerald-400">Recommended Solution: </span>
        {issue.recommendedSolution}
      </div>
    </div>
  );
};

const ValidationPanel = ({ validation, onRevalidate, loading = false }) => {
  if (!validation) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-slate-500 py-12">
        <ShieldAlert size={48} className="mb-3 opacity-50" />
        <p className="text-sm">Generate an architecture to run structural and heuristic validation checks.</p>
      </div>
    );
  }

  const { criticalIssues = [], warnings = [], suggestions = [], passedChecks = [], disclaimer } = validation;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-heading font-bold text-slate-100">Architecture Validation Report</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Rule-based checks across connectivity, security, reliability, and complexity.
          </p>
        </div>
        {onRevalidate && (
          <button
            type="button"
            onClick={onRevalidate}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-700 bg-dark-800 hover:border-primary-500/50 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Re-run Validation
          </button>
        )}
      </div>

      {/* Summary Counts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-3">
          <p className="text-xs text-slate-400">Critical Issues</p>
          <p className="text-2xl font-bold text-red-400">{criticalIssues.length}</p>
        </div>
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
          <p className="text-xs text-slate-400">Warnings</p>
          <p className="text-2xl font-bold text-amber-400">{warnings.length}</p>
        </div>
        <div className="rounded-lg border border-sky-500/30 bg-sky-500/5 p-3">
          <p className="text-xs text-slate-400">Suggestions</p>
          <p className="text-2xl font-bold text-sky-400">{suggestions.length}</p>
        </div>
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3">
          <p className="text-xs text-slate-400">Passed Checks</p>
          <p className="text-2xl font-bold text-emerald-400">{passedChecks.length}</p>
        </div>
      </div>

      {criticalIssues.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-red-300">Critical Issues</h4>
          {criticalIssues.map((issue, idx) => (
            <IssueCard key={idx} issue={issue} variant="critical" />
          ))}
        </div>
      )}

      {warnings.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-amber-300">Warnings</h4>
          {warnings.map((issue, idx) => (
            <IssueCard key={idx} issue={issue} variant="warning" />
          ))}
        </div>
      )}

      {suggestions.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-sky-300">Suggestions</h4>
          {suggestions.map((issue, idx) => (
            <IssueCard key={idx} issue={issue} variant="suggestion" />
          ))}
        </div>
      )}

      {passedChecks.length > 0 && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4">
          <h4 className="text-sm font-semibold text-emerald-300 flex items-center gap-2 mb-2.5">
            <CheckCircle2 size={16} />
            Passed Checks
          </h4>
          <ul className="space-y-1.5 text-sm text-slate-300">
            {passedChecks.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 size={14} className="text-emerald-400 mt-1 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {disclaimer && (
        <div className="flex items-start gap-2 rounded-lg border border-slate-700/60 bg-slate-900/60 p-3 text-xs text-slate-400">
          <Info size={15} className="text-slate-400 shrink-0 mt-0.5" />
          <span>{disclaimer}</span>
        </div>
      )}
    </div>
  );
};

export default ValidationPanel;
