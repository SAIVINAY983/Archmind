import React, { useState } from 'react';
import { Layers, ArrowRight, ToggleLeft, ToggleRight, Sparkles, Server, Check } from 'lucide-react';

const CloudServiceMapper = ({ mappings = [], provider = 'aws', onUpdateMapping }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = ['all', ...new Set(mappings.map((m) => m.category).filter(Boolean))];

  const filteredMappings = mappings.filter((m) => {
    const matchesSearch =
      (m.componentName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (m.mappedServiceName || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || m.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleToggleSelfHosted = (componentId, currentSelfHosted) => {
    if (!onUpdateMapping) return;
    const target = mappings.find((m) => m.componentId === componentId);
    if (!target) return;

    onUpdateMapping({
      ...target,
      isSelfHosted: !currentSelfHosted,
      provider: !currentSelfHosted ? 'self-hosted' : provider,
      mappedServiceName: !currentSelfHosted
        ? `Self-Hosted ${target.originalTechnology || target.componentName} (VM / Container)`
        : target.mappedServiceName,
    });
  };

  const handleSelectAlternative = (componentId, altName) => {
    if (!onUpdateMapping) return;
    const target = mappings.find((m) => m.componentId === componentId);
    if (!target) return;

    onUpdateMapping({
      ...target,
      mappedServiceName: altName,
      rationale: `User selected alternative: ${altName}`,
    });
  };

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <input
          type="text"
          placeholder="Filter components or cloud services..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="rounded-lg bg-slate-900 border border-slate-700 px-3.5 py-2 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-primary-500 w-full sm:w-64"
        />

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Mappings List */}
      <div className="space-y-3">
        {filteredMappings.map((m) => (
          <div
            key={m.componentId}
            className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 hover:border-slate-700 transition-all"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* Left: Original Component */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                    {m.category || 'Service'}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">ID: {m.componentId}</span>
                </div>
                <h4 className="font-heading font-bold text-slate-200 text-sm flex items-center gap-2">
                  {m.componentName}
                  {m.originalTechnology && (
                    <span className="text-xs font-normal text-emerald-400 font-mono">
                      ({m.originalTechnology})
                    </span>
                  )}
                </h4>
              </div>

              {/* Arrow */}
              <div className="hidden lg:flex items-center justify-center text-slate-500 px-2">
                <ArrowRight size={18} />
              </div>

              {/* Right: Cloud Service Mapping */}
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold uppercase text-primary-400">
                    Mapped {m.isSelfHosted ? 'Self-Hosted' : provider.toUpperCase()} Service
                  </span>
                  <button
                    onClick={() => handleToggleSelfHosted(m.componentId, m.isSelfHosted)}
                    className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
                    title="Toggle between Managed Cloud and Self-Hosted"
                  >
                    {m.isSelfHosted ? (
                      <>
                        <ToggleRight size={18} className="text-emerald-400" />
                        <span className="text-emerald-400 text-[11px]">Self-Hosted</span>
                      </>
                    ) : (
                      <>
                        <ToggleLeft size={18} className="text-slate-500" />
                        <span className="text-slate-400 text-[11px]">Managed</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <Server size={16} className="text-primary-400 shrink-0" />
                  <span className="font-heading font-semibold text-sm text-slate-100">
                    {m.mappedServiceName}
                  </span>
                </div>
              </div>
            </div>

            {/* Rationale and Configuration */}
            <div className="mt-3 pt-3 border-t border-slate-800/80 text-xs text-slate-300 space-y-1.5">
              <p className="leading-relaxed">
                <strong className="text-slate-400 font-medium">Rationale: </strong>
                {m.rationale}
              </p>
              {m.configurationRecommendation && (
                <p className="text-slate-400 text-[11px]">
                  <strong className="text-slate-300 font-medium">Recommendation: </strong>
                  {m.configurationRecommendation}
                </p>
              )}
            </div>

            {/* Alternatives */}
            {m.alternatives?.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-slate-500 flex items-center gap-1">
                  <Sparkles size={12} className="text-amber-400" /> Alternatives:
                </span>
                {m.alternatives.map((alt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectAlternative(m.componentId, alt)}
                    className="px-2 py-0.5 rounded bg-slate-800/80 hover:bg-primary-500/20 hover:text-primary-300 text-slate-300 border border-slate-700 transition-colors"
                  >
                    {alt}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CloudServiceMapper;
