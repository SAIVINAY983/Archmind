import React, { useState } from 'react';
import {
  TrendingUp,
  AlertTriangle,
  Server,
  Zap,
  Activity,
  Layers,
  Database,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

const CloudScalabilityPlanner = ({ scalabilityPlan }) => {
  const [selectedScenarioIdx, setSelectedScenarioIdx] = useState(0);

  if (!scalabilityPlan) {
    return <div className="p-8 text-center text-slate-500">Loading scalability analysis...</div>;
  }

  const { scenarios = [], architecturalStrategies = [], disclaimer } = scalabilityPlan;
  const currentScenario = scenarios[selectedScenarioIdx] || scenarios[0];

  return (
    <div className="space-y-6">
      {/* Top Scenario Switcher Pills */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-slate-300">
            Hypothetical Traffic Scenarios
          </h4>
          <span className="text-[11px] text-slate-500">Select scenario to simulate architectural changes</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {scenarios.map((sc, idx) => {
            const isSelected = selectedScenarioIdx === idx;
            return (
              <button
                key={sc.multiplier}
                onClick={() => setSelectedScenarioIdx(idx)}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'border-primary-500 bg-primary-500/15 ring-2 ring-primary-500/30'
                    : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-lg font-heading font-bold text-white">
                    {sc.multiplier}
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                      isSelected
                        ? 'bg-primary-500/20 text-primary-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    Traffic
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-200 truncate">{sc.title}</p>
                <p className="text-[10px] text-slate-400 mt-0.5 truncate">{sc.trafficVolume}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Scenario Details Card */}
      {currentScenario && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary-400">
                Active Scenario: {currentScenario.multiplier} Scale
              </span>
              <h3 className="font-heading font-bold text-base text-slate-100">
                {currentScenario.title}
              </h3>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="text-slate-400">
                Spend Delta: <strong className="text-amber-400">{currentScenario.costImpact}</strong>
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold text-[11px]">
                {currentScenario.reliabilityRating}
              </span>
            </div>
          </div>

          {/* Potential Bottlenecks */}
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 flex items-start gap-2.5 text-xs text-amber-200">
            <AlertTriangle size={16} className="text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-amber-300">Potential Bottlenecks & Hotspots: </strong>
              {currentScenario.potentialBottlenecks}
            </div>
          </div>

          {/* Infrastructure Topology Grid */}
          <div>
            <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-slate-300 mb-2.5">
              Required Infrastructure Topology
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 space-y-1">
                <span className="text-primary-400 font-semibold flex items-center gap-1.5">
                  <Server size={14} /> Compute Tier:
                </span>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  {currentScenario.infrastructureTopology?.compute}
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 space-y-1">
                <span className="text-amber-400 font-semibold flex items-center gap-1.5">
                  <Database size={14} /> Database Tier:
                </span>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  {currentScenario.infrastructureTopology?.database}
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 space-y-1">
                <span className="text-pink-400 font-semibold flex items-center gap-1.5">
                  <Layers size={14} /> Caching & Memory:
                </span>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  {currentScenario.infrastructureTopology?.caching}
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 space-y-1">
                <span className="text-sky-400 font-semibold flex items-center gap-1.5">
                  <Activity size={14} /> Ingress & Routing:
                </span>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  {currentScenario.infrastructureTopology?.loadBalancer ||
                    currentScenario.infrastructureTopology?.edge}
                </p>
              </div>
            </div>
          </div>

          {/* Recommended Operational Changes */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 text-xs text-slate-300">
            <span className="font-semibold text-slate-200 block mb-1">
              Recommended Engineering Actions:
            </span>
            <p className="leading-relaxed text-[11px]">{currentScenario.recommendedChanges}</p>
          </div>
        </div>
      )}

      {/* Architectural Scaling Strategies List */}
      <div className="space-y-3">
        <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-slate-300">
          Core Elasticity & Reliability Best Practices
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {architecturalStrategies.map((strat, i) => (
            <div key={i} className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h5 className="font-heading font-bold text-sm text-slate-100">{strat.name}</h5>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-primary-500/20 text-primary-300 border border-primary-500/30">
                  {strat.status}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed text-[11px]">{strat.description}</p>
              <div className="text-[11px] text-slate-400 pt-1.5 border-t border-slate-800/80">
                <strong className="text-slate-300">Scaling Trigger: </strong>
                {strat.trigger}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      {disclaimer && (
        <div className="text-[11px] text-slate-500 text-center italic">
          {disclaimer}
        </div>
      )}
    </div>
  );
};

export default CloudScalabilityPlanner;
