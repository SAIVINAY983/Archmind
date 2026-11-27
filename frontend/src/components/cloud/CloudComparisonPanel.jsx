import React from 'react';
import { Award, CheckCircle2, XCircle, ArrowUpRight, Shield, Zap, Lock } from 'lucide-react';

const CloudComparisonPanel = ({ comparisonData, onSelectRecommendedProvider }) => {
  if (!comparisonData) {
    return (
      <div className="p-8 text-center text-slate-500">
        <p>Loading multi-cloud comparison data...</p>
      </div>
    );
  }

  const {
    costComparison,
    comparisonMatrix,
    recommendedProvider,
    recommendationRationale,
    providerSummaries,
  } = comparisonData;

  return (
    <div className="space-y-6">
      {/* Top Recommendation Banner */}
      <div className="rounded-xl border border-primary-500/40 bg-gradient-to-r from-primary-500/15 via-slate-900/80 to-slate-900/60 p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="p-2.5 rounded-xl bg-primary-500/20 text-primary-300 border border-primary-500/40">
            <Award size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary-300">
                Recommended Cloud Provider
              </span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-200 border border-primary-500/30">
                {recommendedProvider?.toUpperCase()}
              </span>
            </div>
            <h3 className="text-lg font-heading font-bold text-white mt-0.5">
              {providerSummaries?.[recommendedProvider]?.name || 'Recommended Provider'}
            </h3>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              {recommendationRationale}
            </p>
          </div>
        </div>

        {onSelectRecommendedProvider && (
          <button
            onClick={() => onSelectRecommendedProvider(recommendedProvider)}
            className="self-start md:self-center flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-primary-500 hover:bg-primary-600 text-white shadow-lg shadow-primary-500/25 transition-all"
          >
            Apply {recommendedProvider?.toUpperCase()} As Active <ArrowUpRight size={14} />
          </button>
        )}
      </div>

      {/* Cost Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Object.entries(costComparison || {}).map(([provId, cost]) => (
          <div
            key={provId}
            className={`rounded-xl border p-4 transition-all ${
              provId === recommendedProvider
                ? 'border-primary-500/50 bg-slate-900/90 ring-1 ring-primary-500/30'
                : 'border-slate-800 bg-slate-900/50'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                {provId.toUpperCase()}
              </span>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                  cost.varianceVsAverage <= 0
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                {cost.varianceVsAverage > 0 ? `+${cost.varianceVsAverage}%` : `${cost.varianceVsAverage}%`} vs avg
              </span>
            </div>
            <div className="text-xl font-bold font-heading text-slate-100">
              ${cost.monthly?.toFixed(2)}{' '}
              <span className="text-xs text-slate-500 font-normal">/ mo</span>
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Annual: <span className="text-slate-300 font-mono">${cost.annual?.toFixed(2)}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Comparison Matrix Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 overflow-hidden shadow-lg">
        <div className="px-5 py-3.5 border-b border-slate-800 bg-slate-900/80">
          <h4 className="font-heading font-bold text-sm text-slate-200">
            Multi-Cloud Architectural Comparison Matrix
          </h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4 font-semibold">Evaluation Dimension</th>
                <th className="py-3 px-4 font-semibold text-amber-400">AWS</th>
                <th className="py-3 px-4 font-semibold text-sky-400">Azure</th>
                <th className="py-3 px-4 font-semibold text-blue-400">Google Cloud</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {comparisonMatrix?.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-3 px-4 font-medium text-slate-200">{row.dimension}</td>
                  <td className="py-3 px-4">{row.aws}</td>
                  <td className="py-3 px-4">{row.azure}</td>
                  <td className="py-3 px-4">{row.gcp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Provider Summaries: Pros and Cons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Object.entries(providerSummaries || {}).map(([key, item]) => (
          <div key={key} className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 space-y-3">
            <h4 className="font-heading font-bold text-sm text-slate-200 flex items-center justify-between">
              <span>{item.name}</span>
              <span className="text-[10px] text-slate-400 font-normal">
                Lock-in: <strong className="text-slate-300">{item.lockInScore}</strong>
              </span>
            </h4>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400 mb-1.5 flex items-center gap-1">
                <CheckCircle2 size={12} /> Advantages
              </p>
              <ul className="space-y-1 text-xs text-slate-300">
                {item.advantages?.map((adv, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-emerald-400 shrink-0">•</span>
                    <span>{adv}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2 border-t border-slate-800/80">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-400 mb-1.5 flex items-center gap-1">
                <XCircle size={12} /> Disadvantages
              </p>
              <ul className="space-y-1 text-xs text-slate-400">
                {item.disadvantages?.map((dis, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-rose-400 shrink-0">•</span>
                    <span>{dis}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CloudComparisonPanel;
