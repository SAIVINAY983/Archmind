import React, { useState } from 'react';
import {
  Sparkles,
  X,
  Loader2,
  Check,
  ArrowRight,
  Shield,
  TrendingUp,
  Link,
  AlertCircle,
} from 'lucide-react';
import { architectureAPI } from '../../services/api';

const ComponentImproverModal = ({
  isOpen,
  onClose,
  component,
  nodes = [],
  edges = [],
  generationId,
  requirements,
  onApplyImprovements,
}) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedConnections, setSelectedConnections] = useState({});

  if (!isOpen || !component) return null;

  const handleFetchImprovements = async () => {
    setLoading(true);
    setErrorMsg('');
    setResult(null);

    // Identify directly connected nodes
    const connectedEdges = edges.filter(
      (e) => String(e.source) === String(component.id) || String(e.target) === String(component.id)
    );
    const connectedNodeIds = new Set(
      connectedEdges.map((e) => (String(e.source) === String(component.id) ? String(e.target) : String(e.source)))
    );
    const connectedNodes = nodes
      .filter((n) => connectedNodeIds.has(String(n.id)))
      .map((n) => ({
        id: n.id,
        name: n.data?.label || n.data?.name,
        tier: n.data?.tier,
        technology: n.data?.technology,
      }));

    const architectureContext = {
      components: nodes.map((n) => ({
        id: n.id,
        name: n.data?.label || n.data?.name,
        tier: n.data?.tier,
      })),
    };

    try {
      const { data } = await architectureAPI.improveComponent(generationId, {
        component: {
          id: component.id,
          name: component.data?.label || component.data?.name,
          technology: component.data?.technology,
          description: component.data?.description,
          tier: component.data?.tier,
          responsibilities: component.data?.responsibilities,
          scalingStrategy: component.data?.scalingStrategy,
          securityConsiderations: component.data?.securityConsiderations,
        },
        connectedNodes,
        requirements,
        currentTechStack: nodes.map((n) => n.data?.technology).filter(Boolean),
        architectureContext,
      });

      const improvements = data?.improvements || {};
      setResult(improvements);

      // Default select all proposed new connections
      const initialConns = {};
      (improvements.recommendedConnections || []).forEach((c, idx) => {
        initialConns[idx] = true;
      });
      setSelectedConnections(initialConns);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to generate AI improvements.');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (!result) return;
    const improvedComp = result.improvedComponent || {};
    const newEdges = [];

    (result.recommendedConnections || []).forEach((conn, idx) => {
      if (selectedConnections[idx] && conn.targetComponentId) {
        newEdges.push({
          id: `edge-ai-${component.id}-${conn.targetComponentId}-${Date.now()}`,
          source: String(component.id),
          target: String(conn.targetComponentId),
          label: conn.label || conn.relationshipType || 'Connected',
          animated: true,
          data: {
            relationshipType: conn.relationshipType || 'REST API',
            label: conn.label || conn.relationshipType || 'Connected',
          },
        });
      }
    });

    onApplyImprovements({
      componentId: component.id,
      improvedData: improvedComp,
      newEdges,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-dark-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-700/60 bg-slate-900/80">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-accent-400" />
            <h3 className="font-heading font-bold text-slate-100 text-sm">
              AI Component Improver:{' '}
              <span className="text-primary-400">
                {component.data?.label || component.data?.name}
              </span>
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {!result && !loading && (
            <div className="text-center py-8 space-y-3">
              <Sparkles size={40} className="mx-auto text-accent-400 opacity-60" />
              <h4 className="font-semibold text-slate-200 text-sm">
                Analyze and Optimize this Component
              </h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                AI will inspect this component’s role, connections, tech stack, and scalability constraints within your broader architecture to suggest refined technologies, security measures, and missing dependencies.
              </p>
              <button
                type="button"
                onClick={handleFetchImprovements}
                className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 font-semibold text-xs text-white transition-colors shadow-lg"
              >
                <Sparkles size={15} />
                Generate AI Improvements
              </button>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-300">
              <Loader2 size={32} className="animate-spin text-primary-400" />
              <p className="text-xs">Analyzing component context and proposing cloud best practices...</p>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300 flex items-start gap-2">
              <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {result && !loading && (
            <div className="space-y-4">
              {result.rationale && (
                <div className="rounded-lg border border-accent-500/30 bg-accent-500/5 p-3 text-xs text-slate-200">
                  <span className="font-semibold text-accent-300 block mb-1">Architect Rationale:</span>
                  {result.rationale}
                </div>
              )}

              {/* Side-by-side comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-700/60 bg-dark-800/60 p-3 space-y-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                    Current Component
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-200">
                      {component.data?.label || component.data?.name}
                    </p>
                    <p className="text-[11px] text-slate-400">{component.data?.technology || 'No tech specified'}</p>
                  </div>
                  <p className="text-xs text-slate-400">{component.data?.description || 'No description'}</p>
                </div>

                <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/5 p-3 space-y-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-400 block">
                    Proposed Improvement
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-100">
                      {result.improvedComponent?.name || component.data?.label}
                    </p>
                    <p className="text-[11px] text-emerald-300 font-medium">
                      {result.improvedComponent?.technology}
                    </p>
                  </div>
                  <p className="text-xs text-slate-300">{result.improvedComponent?.description}</p>
                </div>
              </div>

              {/* Scalability & Security Additions */}
              {(result.improvedComponent?.scalingStrategy || result.improvedComponent?.securityConsiderations) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {result.improvedComponent?.scalingStrategy && (
                    <div className="rounded-lg border border-slate-700/50 bg-dark-800/60 p-3 text-xs">
                      <div className="flex items-center gap-1.5 text-emerald-400 font-semibold mb-1">
                        <TrendingUp size={13} />
                        <span>Scaling Strategy</span>
                      </div>
                      <p className="text-slate-300">{result.improvedComponent.scalingStrategy}</p>
                    </div>
                  )}
                  {result.improvedComponent?.securityConsiderations && (
                    <div className="rounded-lg border border-slate-700/50 bg-dark-800/60 p-3 text-xs">
                      <div className="flex items-center gap-1.5 text-rose-400 font-semibold mb-1">
                        <Shield size={13} />
                        <span>Security Controls</span>
                      </div>
                      <p className="text-slate-300">{result.improvedComponent.securityConsiderations}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Proposed New Connections */}
              {Array.isArray(result.recommendedConnections) && result.recommendedConnections.length > 0 && (
                <div className="rounded-lg border border-primary-500/30 bg-primary-500/5 p-3 space-y-2">
                  <div className="flex items-center gap-1.5 text-primary-400 font-semibold text-xs">
                    <Link size={13} />
                    <span>Recommended New Connections</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Select connections to automatically wire into the architecture diagram:
                  </p>
                  <div className="space-y-1.5">
                    {result.recommendedConnections.map((conn, idx) => (
                      <label
                        key={idx}
                        className="flex items-start gap-2 p-2 rounded bg-dark-900/60 border border-slate-700/50 text-xs text-slate-300 cursor-pointer hover:bg-slate-800/60 transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(selectedConnections[idx])}
                          onChange={(e) =>
                            setSelectedConnections({
                              ...selectedConnections,
                              [idx]: e.target.checked,
                            })
                          }
                          className="mt-0.5 rounded bg-dark-800 border-slate-700 text-primary-500"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 font-medium text-slate-200">
                            <span>{component.data?.label || component.data?.name}</span>
                            <ArrowRight size={12} className="text-primary-400" />
                            <span className="text-primary-300">{conn.targetComponentName || conn.targetComponentId}</span>
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700">
                              {conn.relationshipType}
                            </span>
                          </div>
                          {conn.reason && <p className="text-[11px] text-slate-400 mt-0.5">{conn.reason}</p>}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-700/60 bg-slate-900/80 flex items-center justify-between gap-3">
          {result && (
            <button
              type="button"
              onClick={handleFetchImprovements}
              disabled={loading}
              className="text-xs text-slate-400 hover:text-slate-200 transition-colors"
            >
              Re-run AI Analysis
            </button>
          )}
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            {result && (
              <button
                type="button"
                onClick={handleApply}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition-colors shadow-md"
              >
                <Check size={14} />
                <span>Apply Improvements</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComponentImproverModal;
