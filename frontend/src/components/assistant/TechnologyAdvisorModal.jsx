import React, { useState } from 'react';
import {
  X,
  Compass,
  CheckCircle2,
  TrendingUp,
  DollarSign,
  Loader2,
  Search,
} from 'lucide-react';
import { assistantAPI } from '../../services/api';

const PRESET_TECH_QUESTIONS = [
  'Should I use MongoDB or PostgreSQL for my database?',
  'Should I use Kafka or RabbitMQ for messaging?',
  'Should I choose a Monolithic or Microservices architecture?',
  'Should I introduce Redis for caching?',
  'Which cloud provider and hosting tier is most cost-efficient?',
];

const TechnologyAdvisorModal = ({
  isOpen,
  onClose,
  generationId,
  currentArchitecture,
}) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [recommendation, setRecommendation] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleConsult = async (selectedQuery) => {
    const activeQuery = selectedQuery || query;
    if (!activeQuery.trim()) return;

    setLoading(true);
    setErrorMsg('');
    setRecommendation(null);
    setQuery(activeQuery);

    try {
      const { data } = await assistantAPI.recommendTechnology({
        generationId,
        query: activeQuery.trim(),
        architectureOverride: currentArchitecture,
      });
      setRecommendation(data.recommendation);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to generate technology recommendation.');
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
            <Compass size={18} className="text-primary-400" />
            <h3 className="font-heading font-bold text-slate-100 text-sm">
              Technology Advisor & Trade-off Analyzer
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
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Technology Comparison or Question:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. Should I replace Redis with Memcached? Or MongoDB vs DynamoDB?"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleConsult();
                }}
                className="flex-1 rounded-lg bg-dark-800 border border-slate-700 px-3 py-2 text-xs text-slate-200 outline-none focus:border-primary-500"
              />
              <button
                type="button"
                onClick={() => handleConsult()}
                disabled={loading || !query.trim()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-xs font-semibold text-white transition-colors disabled:opacity-50"
              >
                {loading ? <Loader2 size={13} className="animate-spin" /> : <Search size={13} />}
                <span>Evaluate</span>
              </button>
            </div>

            {/* Quick Prompt Chips */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {PRESET_TECH_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleConsult(q)}
                  className="px-2.5 py-1 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-[11px] border border-slate-700/60 transition-colors text-left"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-xs text-red-300">
              {errorMsg}
            </div>
          )}

          {/* Result */}
          {recommendation && (
            <div className="space-y-4 pt-2">
              <div className="rounded-xl border border-primary-500/40 bg-primary-500/10 p-4">
                <span className="text-[10px] uppercase font-bold tracking-wider text-primary-400 block mb-1">
                  Recommended Technology
                </span>
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-base font-bold text-slate-100">{recommendation.recommendedTechnology}</h4>
                  <span className="text-xs px-2 py-0.5 rounded bg-primary-500/20 text-primary-300 font-medium">
                    {recommendation.recommendedRole}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">{recommendation.rationale}</p>
              </div>

              {/* Trade-offs & Advantages */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 space-y-2">
                  <h5 className="font-semibold text-xs text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 size={14} />
                    Key Advantages
                  </h5>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {(recommendation.tradeOffs?.advantages || []).map((a, i) => (
                      <li key={i}>✓ {a}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 space-y-2">
                  <h5 className="font-semibold text-xs text-amber-300">Disadvantages & Trade-offs</h5>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {(recommendation.tradeOffs?.disadvantages || []).map((d, i) => (
                      <li key={i}>✗ {d}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Cost & Maintenance Indicators */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-dark-800/70 border border-slate-700/60 p-3">
                  <span className="text-slate-400 flex items-center gap-1.5 mb-1">
                    <DollarSign size={13} className="text-emerald-400" />
                    Cost Consideration
                  </span>
                  <p className="text-slate-200">{recommendation.tradeOffs?.costConsideration}</p>
                </div>
                <div className="rounded-lg bg-dark-800/70 border border-slate-700/60 p-3">
                  <span className="text-slate-400 flex items-center gap-1.5 mb-1">
                    <TrendingUp size={13} className="text-amber-400" />
                    Maintenance Overhead
                  </span>
                  <p className="text-slate-200 font-medium">
                    {recommendation.tradeOffs?.maintenanceOverhead}
                  </p>
                </div>
              </div>

              {/* Alternative Technologies */}
              {Array.isArray(recommendation.alternativeTechnologies) &&
                recommendation.alternativeTechnologies.length > 0 && (
                  <div className="rounded-xl border border-slate-700/60 bg-dark-800/60 p-3.5 space-y-2">
                    <h5 className="font-semibold text-xs text-slate-200">Alternative Options</h5>
                    <div className="space-y-1.5 text-xs">
                      {recommendation.alternativeTechnologies.map((alt, i) => (
                        <div key={i} className="p-2 rounded bg-dark-900/60 border border-slate-700/40">
                          <span className="font-medium text-slate-200">{alt.name}: </span>
                          <span className="text-slate-400">{alt.bestWhen}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* Implementation Guidance */}
              {recommendation.implementationGuidance && (
                <div className="rounded-xl border border-slate-700/60 bg-dark-800/60 p-3.5 text-xs text-slate-300">
                  <span className="font-semibold text-primary-300 block mb-1">Implementation Guidance:</span>
                  {recommendation.implementationGuidance}
                </div>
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

export default TechnologyAdvisorModal;
