import React from 'react';
import { Shield, ShieldAlert, ShieldCheck, AlertCircle, AlertTriangle, Info } from 'lucide-react';

const SEVERITY_CONFIG = {
  critical: {
    bg: 'bg-rose-500/15',
    border: 'border-rose-500/30',
    text: 'text-rose-400',
    badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  },
  high: {
    bg: 'bg-amber-500/15',
    border: 'border-amber-500/30',
    text: 'text-amber-400',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  },
  medium: {
    bg: 'bg-sky-500/15',
    border: 'border-sky-500/30',
    text: 'text-sky-400',
    badge: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  },
  low: {
    bg: 'bg-emerald-500/15',
    border: 'border-emerald-500/30',
    text: 'text-emerald-400',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  },
};

const CloudSecurityAdvisor = ({ securityAnalysis }) => {
  if (!securityAnalysis) {
    return <div className="p-8 text-center text-slate-500">Loading security analysis...</div>;
  }

  const { securityScore = 75, summary = {}, findings = [], disclaimer } = securityAnalysis;

  return (
    <div className="space-y-6">
      {/* Top Security Score Banner */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-800 border border-slate-700">
            <Shield
              size={32}
              className={
                securityScore >= 80
                  ? 'text-emerald-400'
                  : securityScore >= 60
                  ? 'text-amber-400'
                  : 'text-rose-400'
              }
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold font-heading text-white">
                {securityScore} / 100
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                Architectural Posture
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Evaluated against CIS Cloud Benchmarks & Well-Architected Security Pillar
            </p>
          </div>
        </div>

        {/* Severity Count Pills */}
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold">
            {summary.critical || 0} Critical
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold">
            {summary.high || 0} High
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/20 text-sky-300 border border-sky-500/30 text-xs font-semibold">
            {summary.medium || 0} Medium
          </span>
        </div>
      </div>

      {/* Findings List */}
      <div className="space-y-3.5">
        <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-slate-300">
          Identified Architectural Security Findings ({findings.length})
        </h4>

        {findings.map((f) => {
          const cfg = SEVERITY_CONFIG[f.severity] || SEVERITY_CONFIG.medium;
          return (
            <div
              key={f.id}
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 hover:border-slate-700 transition-all space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${cfg.badge}`}>
                    {f.severity}
                  </span>
                  <span className="text-xs font-mono text-slate-500">{f.id}</span>
                  <h5 className="font-heading font-bold text-sm text-slate-100">{f.title}</h5>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">Target:</span>
                  <span className="font-mono text-primary-400 font-medium">{f.affectedService}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-slate-950/60 border border-slate-800/80 p-3 space-y-1">
                  <span className="text-slate-400 font-semibold block">Explanation & Vulnerability:</span>
                  <p className="text-slate-300 leading-relaxed text-[11px]">{f.explanation}</p>
                </div>

                <div className="rounded-lg bg-slate-950/60 border border-slate-800/80 p-3 space-y-1">
                  <span className="text-rose-400 font-semibold block">Potential Impact:</span>
                  <p className="text-slate-300 leading-relaxed text-[11px]">{f.potentialImpact}</p>
                </div>
              </div>

              <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/20 p-3 text-xs">
                <span className="text-emerald-400 font-semibold block mb-0.5">
                  Recommended Architecture Mitigation:
                </span>
                <p className="text-slate-200 leading-relaxed text-[11px]">{f.recommendedMitigation}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Security Disclaimer */}
      {disclaimer && (
        <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-3.5 flex items-start gap-2.5 text-xs text-slate-400">
          <Info size={16} className="text-primary-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed text-[11px]">{disclaimer}</p>
        </div>
      )}
    </div>
  );
};

export default CloudSecurityAdvisor;
