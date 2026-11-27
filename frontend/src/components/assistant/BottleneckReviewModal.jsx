import React, { useState } from 'react';
import {
  X,
  Gauge,
  AlertTriangle,
  ShieldAlert,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { assistantAPI } from '../../services/api';

const BottleneckReviewModal = ({
  isOpen,
  onClose,
  generationId,
  currentArchitecture,
}) => {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleAnalyze = async () => {
    setLoading(true);
    setErrorMsg('');
    setReport(null);

    try {
      const { data } = await assistantAPI.analyzeBottlenecks({
        generationId,
        architectureOverride: currentArchitecture,
      });
      setReport(data.bottleneckReport);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to analyze bottlenecks.');
    } finally {
      setLoading(false);
    }
  };

  const riskBadge = {
    LOW: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    MODERATE: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    HIGH: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    CRITICAL: 'bg-red-500/25 text-red-300 border-red-500/50',
  }[report?.overallRiskLevel || 'MODERATE'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="relative w-full max-w-3xl bg-dark-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-700/60 bg-slate-900/80">
          <div className="flex items-center gap-2">
            <Gauge size={18} className="text-amber-400" />
            <h3 className="font-heading font-bold text-slate-100 text-sm">
              Architectural Bottleneck & Scalability Review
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
              <Gauge size={40} className="mx-auto text-amber-400 opacity-60" />
              <h4 className="font-semibold text-slate-200 text-sm">
                Identify Throughput & Scalability Bottlenecks
              </h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Evaluates fan-in dependencies, single database concentration, synchronous blocking calls, missing rate limits, and un-cached hot paths across your architecture topology.
              </p>
              <button
                type="button"
                onClick={handleAnalyze}
                className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 font-semibold text-xs text-white transition-colors shadow-lg"
              >
                <Gauge size={14} />
                Run Bottleneck Detection
              </button>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-300">
              <Loader2 size={32} className="animate-spin text-amber-400" />
              <p className="text-xs">Analyzing architecture topology and dependency concentrations...</p>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-xs text-red-300">
              {errorMsg}
            </div>
          )}

          {report && (
            <div className="space-y-4 pt-1">
              <div className="rounded-xl border border-slate-700/60 bg-dark-800/60 p-4 flex items-center justify-between gap-3">
                <div>
                  <h4 className="font-semibold text-xs text-slate-200">Overall Architectural Risk</h4>
                  <p className="text-xs text-slate-400 mt-1">{report.summary}</p>
                </div>
                <span className={`px-3 py-1.5 rounded-lg border text-xs font-bold ${riskBadge}`}>
                  {report.overallRiskLevel} RISK
                </span>
              </div>

              {/* Bottleneck Items */}
              <div className="space-y-3">
                {(report.bottlenecks || []).map((b, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-700/60 bg-dark-800/60 p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {b.severity === 'CRITICAL' ? (
                          <ShieldAlert size={16} className="text-red-400 shrink-0" />
                        ) : (
                          <AlertTriangle size={16} className="text-amber-400 shrink-0" />
                        )}
                        <h5 className="font-semibold text-xs text-slate-100">{b.title}</h5>
                      </div>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {b.severity}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{b.description}</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                      <div className="p-2 rounded bg-dark-900/60 border border-slate-700/40">
                        <span className="text-slate-400 block text-[11px]">Potential Impact</span>
                        <span className="text-rose-300">{b.potentialImpact}</span>
                      </div>
                      <div className="p-2 rounded bg-dark-900/60 border border-slate-700/40">
                        <span className="text-slate-400 block text-[11px]">Recommended Improvement</span>
                        <span className="text-emerald-300">{b.recommendedImprovement}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Graph Insights */}
              {Array.isArray(report.graphInsights) && report.graphInsights.length > 0 && (
                <div className="rounded-xl border border-slate-700/60 bg-dark-800/60 p-4 text-xs">
                  <h5 className="font-semibold text-slate-200 mb-2">Graph Topology Insights</h5>
                  <ul className="space-y-1 text-slate-400">
                    {report.graphInsights.map((g, i) => (
                      <li key={i}>• {g}</li>
                    ))}
                  </ul>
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
              onClick={handleAnalyze}
              disabled={loading}
              className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1.5"
            >
              <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
              <span>Re-run Analysis</span>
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

export default BottleneckReviewModal;
