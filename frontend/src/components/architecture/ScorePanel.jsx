import React from 'react';
import { Award, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';

const ScorePanel = ({ scores }) => {
  if (!scores) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-slate-500 py-12">
        <Award size={48} className="mb-3 opacity-50" />
        <p className="text-sm">Generate an architecture to view its deterministic quality score.</p>
      </div>
    );
  }

  const { overallScore = 0, maxScore = 100, categories = [], weaknesses = [], recommendations = [], scoringMethod } = scores;

  const scoreColor =
    overallScore >= 80
      ? 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10'
      : overallScore >= 60
      ? 'text-amber-400 border-amber-500/40 bg-amber-500/10'
      : 'text-red-400 border-red-500/40 bg-red-500/10';

  return (
    <div className="space-y-6">
      {/* Overall Score Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-700/60 bg-dark-800/80 p-5">
        <div>
          <h3 className="text-lg font-heading font-bold text-slate-100 flex items-center gap-2">
            <Award size={20} className="text-primary-400" />
            Architecture Quality Score
          </h3>
          <p className="text-xs text-slate-400 mt-1">{scoringMethod || 'Deterministic rule-based evaluation'}</p>
        </div>
        <div className={`flex items-baseline gap-1 rounded-xl border px-5 py-3 ${scoreColor}`}>
          <span className="text-3xl font-bold font-heading">{overallScore}</span>
          <span className="text-sm opacity-75">/ {maxScore}</span>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categories.map((cat) => {
          const pct = cat.maxScore > 0 ? Math.round((cat.score / cat.maxScore) * 100) : 0;
          const barColor =
            pct >= 80 ? 'bg-emerald-400' : pct >= 60 ? 'bg-primary-400' : 'bg-amber-400';

          return (
            <div key={cat.key} className="rounded-lg border border-slate-700/50 bg-dark-800/80 p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="font-semibold text-sm text-slate-100">{cat.label}</h4>
                  <span className="text-xs text-slate-400">Weight: {cat.weight}</span>
                </div>
                <span className="text-sm font-bold text-slate-200">
                  {cat.score} / {cat.maxScore}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden mb-2.5">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{cat.explanation}</p>
            </div>
          );
        })}
      </div>

      {/* Weaknesses & Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
          <h4 className="text-sm font-semibold text-amber-300 flex items-center gap-2 mb-2.5">
            <AlertTriangle size={16} />
            Identified Weaknesses
          </h4>
          <ul className="space-y-1.5 text-sm text-slate-300">
            {weaknesses.map((w, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-amber-400 mt-1">•</span>
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4">
          <h4 className="text-sm font-semibold text-emerald-300 flex items-center gap-2 mb-2.5">
            <TrendingUp size={16} />
            Improvement Recommendations
          </h4>
          <ul className="space-y-1.5 text-sm text-slate-300">
            {recommendations.map((rec, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 size={14} className="text-emerald-400 mt-1 shrink-0" />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ScorePanel;
