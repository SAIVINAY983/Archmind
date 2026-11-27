import React, { useState } from 'react';
import {
  X,
  AlertTriangle,
  Activity,
  ArrowRight,
  Shield,
  Loader2,
  Play,
  RotateCcw,
} from 'lucide-react';
import { assistantAPI } from '../../services/api';

const SCENARIOS = [
  { key: 'database_outage', label: 'Database Outage / Primary Down' },
  { key: 'backend_failure', label: 'Backend Service Crash' },
  { key: 'api_gateway_failure', label: 'API Gateway Failure' },
  { key: 'redis_failure', label: 'Redis / Cache Outage' },
  { key: 'message_queue_failure', label: 'Message Queue Broker Crash' },
  { key: 'traffic_10x', label: '10x Sudden Traffic Surge' },
  { key: 'payment_provider_outage', label: 'External Payment Gateway Outage' },
  { key: 'network_partition', label: 'Network Partition / Latency Spike' },
];

const ImpactAnalysisModal = ({
  isOpen,
  onClose,
  generationId,
  currentArchitecture,
}) => {
  const [selectedScenario, setSelectedScenario] = useState('database_outage');
  const [customScenario, setCustomScenario] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleRunAnalysis = async () => {
    setLoading(true);
    setErrorMsg('');
    setReport(null);

    try {
      const { data } = await assistantAPI.analyzeImpact({
        generationId,
        scenarioKey: selectedScenario,
        customScenario: customScenario.trim() || null,
        architectureOverride: currentArchitecture,
      });
      setReport(data.impactReport);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to simulate failure impact.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="relative w-full max-w-3xl bg-dark-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-700/60 bg-slate-900/80">
          <div className="flex items-center gap-2">
            <Activity size={18} className="text-amber-400" />
            <h3 className="font-heading font-bold text-slate-100 text-sm">
              Failure & Impact Analysis Simulator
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
          {/* Scenario Selection */}
          <div className="rounded-xl border border-slate-700/60 bg-dark-800/60 p-4 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Select Failure or Stress Scenario
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SCENARIOS.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => {
                    setSelectedScenario(s.key);
                    setCustomScenario('');
                  }}
                  className={`p-2.5 rounded-lg border text-left text-xs font-medium transition-all ${
                    selectedScenario === s.key && !customScenario
                      ? 'border-amber-500/60 bg-amber-500/15 text-amber-300 shadow-md'
                      : 'border-slate-700/60 bg-dark-900/60 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="pt-2">
              <label className="block text-xs text-slate-400 mb-1">Or Describe a Custom Scenario:</label>
              <input
                type="text"
                placeholder="e.g. Primary cloud region outage, search cluster disk full..."
                value={customScenario}
                onChange={(e) => setCustomScenario(e.target.value)}
                className="w-full rounded-md bg-dark-900 border border-slate-700 px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="button"
              onClick={handleRunAnalysis}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-xs font-semibold text-white transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
              <span>{loading ? 'Simulating Impact...' : 'Simulate Failure Scenario'}</span>
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-xs text-red-300">
              {errorMsg}
            </div>
          )}

          {/* Results Display */}
          {report && (
            <div className="space-y-4 pt-2">
              {/* Application Impact Banner */}
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4">
                <span className="text-[10px] uppercase font-bold tracking-wider text-red-400 block mb-1">
                  Overall Application Impact
                </span>
                <p className="text-sm font-semibold text-slate-100">{report.applicationImpact}</p>
              </div>

              {/* Affected Components & Dependents */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-700/60 bg-dark-800/60 p-3.5 space-y-2">
                  <h5 className="font-semibold text-xs text-amber-300 flex items-center gap-1.5">
                    <AlertTriangle size={14} />
                    Directly Affected Components
                  </h5>
                  <div className="space-y-1.5">
                    {(report.affectedComponents || []).map((comp, idx) => (
                      <div key={idx} className="p-2 rounded bg-dark-900/60 border border-slate-700/40 text-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-slate-200">{comp.componentName}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded font-bold bg-amber-500/20 text-amber-300">
                            {comp.impactLevel}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400">{comp.impactDescription}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-700/60 bg-dark-800/60 p-3.5 space-y-2">
                  <h5 className="font-semibold text-xs text-sky-300 flex items-center gap-1.5">
                    <ArrowRight size={14} />
                    Dependent Services Impact
                  </h5>
                  <div className="space-y-1.5">
                    {(report.dependentServices || []).map((dep, idx) => (
                      <div key={idx} className="p-2 rounded bg-dark-900/60 border border-slate-700/40 text-xs">
                        <span className="font-medium text-slate-200 block">{dep.componentName}</span>
                        <span className="text-[11px] text-slate-400">{dep.consequence}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Failure Propagation Path */}
              {Array.isArray(report.failurePropagation) && report.failurePropagation.length > 0 && (
                <div className="rounded-xl border border-slate-700/60 bg-dark-800/60 p-3.5">
                  <h5 className="font-semibold text-xs text-slate-200 mb-2">Failure Propagation Path</h5>
                  <div className="space-y-1 text-xs text-slate-300">
                    {report.failurePropagation.map((step, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <span className="text-amber-400 font-mono text-[11px] mt-0.5">[{idx + 1}]</span>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Resilience & Recommended Mitigations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-700/60 bg-dark-800/60 p-3.5 space-y-2">
                  <h5 className="font-semibold text-xs text-emerald-400">Existing Resilience</h5>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {(report.existingResilience || []).map((item, i) => (
                      <li key={i}>✓ {item}</li>
                    ))}
                  </ul>
                  <h5 className="font-semibold text-xs text-amber-400 pt-2 border-t border-slate-700/50">
                    Missing Resilience Safeguards
                  </h5>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {(report.missingResilience || []).map((item, i) => (
                      <li key={i}>✗ {item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 space-y-2">
                  <h5 className="font-semibold text-xs text-emerald-300 flex items-center gap-1.5">
                    <Shield size={14} />
                    Recommended Architectural Mitigations
                  </h5>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {(report.recommendedSolutions || []).map((sol, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-emerald-400">•</span>
                        <span>{sol}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {report.disclaimer && (
                <p className="text-[11px] text-slate-500 italic text-center">{report.disclaimer}</p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-slate-700/60 bg-slate-900/80 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:text-white"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImpactAnalysisModal;
