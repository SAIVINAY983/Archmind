import React, { useState } from 'react';
import {
  X,
  Shield,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Loader2,
  RefreshCw,
  Info,
} from 'lucide-react';
import { assistantAPI } from '../../services/api';

const SecurityReviewModal = ({
  isOpen,
  onClose,
  generationId,
  currentArchitecture,
}) => {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleReview = async () => {
    setLoading(true);
    setErrorMsg('');
    setReport(null);

    try {
      const { data } = await assistantAPI.reviewSecurity({
        generationId,
        architectureOverride: currentArchitecture,
      });
      setReport(data.securityReport);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to perform security review.');
    } finally {
      setLoading(false);
    }
  };

  const postureBadge = {
    STRONG: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    ADEQUATE: 'bg-primary-500/20 text-primary-300 border-primary-500/40',
    NEEDS_ATTENTION: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    CRITICAL_DEFICIENCIES: 'bg-red-500/25 text-red-300 border-red-500/50',
  }[report?.securityPosture || 'NEEDS_ATTENTION'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="relative w-full max-w-3xl bg-dark-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-700/60 bg-slate-900/80">
          <div className="flex items-center gap-2">
            <Shield size={18} className="text-rose-400" />
            <h3 className="font-heading font-bold text-slate-100 text-sm">
              Architecture Security & Threat Advisory
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {!report && !loading && (
            <div className="text-center py-8 space-y-3">
              <Shield size={40} className="mx-auto text-rose-400 opacity-60" />
              <h4 className="font-semibold text-slate-200 text-sm">
                Perform Architecture-Level Threat Review
              </h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Evaluates authentication boundaries, API gateway defenses, data encryption in transit & rest, secret management, audit logging, and external integration exposure.
              </p>
              <button
                type="button"
                onClick={handleReview}
                className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 font-semibold text-xs text-white transition-colors shadow-lg"
              >
                <ShieldCheck size={14} />
                Run Security Review
              </button>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-300">
              <Loader2 size={32} className="animate-spin text-rose-400" />
              <p className="text-xs">Evaluating authentication coverage, boundary controls, and threat vectors...</p>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-xs text-red-300">
              {errorMsg}
            </div>
          )}

          {report && (
            <div className="space-y-4 pt-1">
              {/* Executive Summary */}
              <div className="rounded-xl border border-slate-700/60 bg-dark-800/60 p-4 flex items-center justify-between gap-3">
                <div>
                  <h4 className="font-semibold text-xs text-slate-200">Security Posture Assessment</h4>
                  <p className="text-xs text-slate-400 mt-1">{report.summary}</p>
                </div>
                <span className={`px-3 py-1.5 rounded-lg border text-xs font-bold whitespace-nowrap ${postureBadge}`}>
                  {report.securityPosture?.replace(/_/g, ' ')}
                </span>
              </div>

              {/* Strengths */}
              {Array.isArray(report.strengths) && report.strengths.length > 0 && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5">
                  <h5 className="font-semibold text-xs text-emerald-300 mb-1.5 flex items-center gap-1.5">
                    <ShieldCheck size={14} />
                    Architectural Security Strengths
                  </h5>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {report.strengths.map((s, idx) => (
                      <li key={idx}>✓ {s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Findings */}
              <div className="space-y-3">
                <h5 className="font-semibold text-xs text-slate-300">Security Findings & Recommendations</h5>
                {(report.findings || []).map((f, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-700/60 bg-dark-800/60 p-4 space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {f.severity === 'CRITICAL' || f.severity === 'HIGH' ? (
                          <ShieldAlert size={16} className="text-rose-400 shrink-0" />
                        ) : (
                          <AlertTriangle size={16} className="text-amber-400 shrink-0" />
                        )}
                        <div>
                          <span className="font-semibold text-slate-100">{f.title}</span>
                          <span className="text-[10px] text-slate-400 block font-normal">
                            Category: {f.category}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {f.severity}
                      </span>
                    </div>

                    <p className="text-slate-300 leading-relaxed">{f.description}</p>

                    <div className="p-2 rounded bg-dark-900/60 border border-slate-700/40 text-emerald-300">
                      <span className="font-semibold text-slate-200">Recommended Mitigation: </span>
                      {f.recommendedMitigation}
                    </div>
                  </div>
                ))}
              </div>

              {/* Compliance Observations */}
              {Array.isArray(report.complianceObservations) && report.complianceObservations.length > 0 && (
                <div className="rounded-xl border border-slate-700/60 bg-dark-800/60 p-3.5 text-xs">
                  <h5 className="font-semibold text-slate-200 mb-1.5">Compliance & Regulatory Observations</h5>
                  <ul className="space-y-1 text-slate-400">
                    {report.complianceObservations.map((c, i) => (
                      <li key={i}>• {c}</li>
                    ))}
                  </ul>
                </div>
              )}

              {report.disclaimer && (
                <div className="flex items-start gap-2 p-3 rounded-lg border border-slate-700/60 bg-slate-900/50 text-[11px] text-slate-400">
                  <Info size={14} className="shrink-0 mt-0.5 text-slate-400" />
                  <span>{report.disclaimer}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-slate-700/60 bg-slate-900/80 flex items-center justify-between">
          {report && (
            <button
              type="button"
              onClick={handleReview}
              disabled={loading}
              className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1.5"
            >
              <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
              <span>Re-run Security Review</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:text-white ml-auto"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SecurityReviewModal;
