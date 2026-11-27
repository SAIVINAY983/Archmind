import React from 'react';
import { GitCompare, CheckCircle2, Loader2, Sparkles } from 'lucide-react';

const AlternativesPanel = ({ alternativesData, onGenerateAlternatives, loading = false, hasPrompt = false }) => {
  if (loading) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-slate-300 py-12 gap-3">
        <Loader2 size={32} className="animate-spin text-primary-400" />
        <p className="text-sm">Comparing Monolithic, Microservices, and Serverless architectures...</p>
      </div>
    );
  }

  if (!alternativesData) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-slate-400 py-12 gap-4">
        <GitCompare size={48} className="opacity-50" />
        <div className="text-center max-w-md">
          <p className="text-sm text-slate-300 mb-1">Compare Architectural Approaches</p>
          <p className="text-xs text-slate-500">
            Evaluate Monolithic, Microservices, and Serverless trade-offs tailored to your requirements without modifying your primary architecture.
          </p>
        </div>
        <button
          type="button"
          disabled={!hasPrompt}
          onClick={onGenerateAlternatives}
          className="flex items-center gap-2 rounded-lg bg-primary-600 hover:bg-primary-500 px-4 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-50"
        >
          <Sparkles size={16} />
          Generate Alternatives Comparison
        </button>
      </div>
    );
  }

  const { recommendedStyle, recommendationReason, alternatives = [] } = alternativesData;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary-500/30 bg-primary-500/5 p-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-heading font-bold text-slate-100">
              Recommended Style:{' '}
              <span className="text-primary-400 capitalize">{recommendedStyle}</span>
            </h3>
          </div>
          <p className="text-xs text-slate-300 mt-1">{recommendationReason}</p>
        </div>
        {hasPrompt && (
          <button
            type="button"
            onClick={onGenerateAlternatives}
            className="rounded-lg border border-slate-700 bg-dark-800 hover:border-primary-500/50 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors"
          >
            Regenerate Comparison
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {alternatives.map((alt, idx) => {
          const isRecommended = (alt.style || '').toLowerCase() === (recommendedStyle || '').toLowerCase();
          return (
            <div
              key={idx}
              className={`rounded-xl border p-5 flex flex-col gap-4 ${
                isRecommended
                  ? 'border-primary-500/60 bg-primary-500/5'
                  : 'border-slate-700/50 bg-dark-800/80'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-heading font-bold text-base text-slate-100">{alt.title || alt.style}</h4>
                {isRecommended && (
                  <span className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded bg-primary-500/20 text-primary-300 border border-primary-500/40 shrink-0">
                    <CheckCircle2 size={12} />
                    Recommended
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{alt.overview}</p>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded bg-slate-900/70 p-2 border border-slate-800">
                  <span className="text-slate-400 block">Complexity</span>
                  <span className="text-slate-200 font-semibold">{alt.maintenanceComplexity}</span>
                </div>
                <div className="rounded bg-slate-900/70 p-2 border border-slate-800">
                  <span className="text-slate-400 block">Est. Cost</span>
                  <span className="text-slate-200 font-semibold">{alt.estimatedRelativeCost}</span>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-400 mb-1.5">Recommended Tech Stack</p>
                <div className="flex flex-wrap gap-1.5">
                  {(alt.recommendedTechStack || []).map((tech, i) => (
                    <span key={i} className="px-2 py-0.5 text-[11px] rounded bg-slate-800 text-slate-200 border border-slate-700">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-emerald-400 mb-1">Advantages</p>
                <ul className="space-y-1 text-xs text-slate-300">
                  {(alt.advantages || []).map((a, i) => (
                    <li key={i}>• {a}</li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-xs font-semibold text-amber-400 mb-1">Disadvantages</p>
                <ul className="space-y-1 text-xs text-slate-300">
                  {(alt.disadvantages || []).map((d, i) => (
                    <li key={i}>• {d}</li>
                  ))}
                </ul>
              </div>

              <div className="text-xs text-slate-400 pt-2 border-t border-slate-700/50 space-y-1">
                <p>
                  <span className="text-slate-300 font-medium">Scalability:</span> {alt.scalabilityCharacteristics}
                </p>
                <p>
                  <span className="text-slate-300 font-medium">Infrastructure:</span> {alt.infrastructureConsiderations}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AlternativesPanel;
