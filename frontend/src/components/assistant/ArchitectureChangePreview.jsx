import React, { useState } from 'react';
import {
  Check,
  X,
  AlertTriangle,
  PlusCircle,
  RefreshCw,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Loader2,
  Sparkles,
} from 'lucide-react';

const ArchitectureChangePreview = ({
  proposal,
  onApply,
  onReject,
  isApplying = false,
}) => {
  const [activeTab, setActiveTab] = useState('diff'); // 'diff' | 'risks'

  if (!proposal) return null;

  const changes = proposal.changes || {};
  const nodesToAdd = changes.nodesToAdd || [];
  const nodesToUpdate = changes.nodesToUpdate || [];
  const nodesToRemove = changes.nodesToRemove || [];
  const edgesToAdd = changes.edgesToAdd || [];
  const edgesToUpdate = changes.edgesToUpdate || [];
  const edgesToRemove = changes.edgesToRemove || [];

  const totalChangesCount =
    nodesToAdd.length +
    nodesToUpdate.length +
    nodesToRemove.length +
    edgesToAdd.length +
    edgesToUpdate.length +
    edgesToRemove.length;

  return (
    <div className="rounded-xl border border-primary-500/40 bg-dark-900/95 shadow-2xl overflow-hidden my-2 text-left">
      {/* Header */}
      <div className="flex items-center justify-between p-3.5 border-b border-slate-700/60 bg-primary-500/10">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-primary-400" />
          <h4 className="font-heading font-bold text-xs text-slate-100">
            Proposed Architecture Change: <span className="text-primary-300">{proposal.summary}</span>
          </h4>
        </div>
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-primary-500/20 text-primary-300 border border-primary-500/30">
          {totalChangesCount} modification(s)
        </span>
      </div>

      {proposal.rationale && (
        <div className="px-4 py-2.5 bg-dark-800/40 border-b border-slate-700/40 text-xs text-slate-300">
          <span className="text-slate-400 font-medium">Rationale: </span>
          {proposal.rationale}
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-700/40 bg-slate-900/50 text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('diff')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'diff'
              ? 'text-primary-400 border-b-2 border-primary-400 bg-primary-500/5'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Change Diff
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('risks')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'risks'
              ? 'text-primary-400 border-b-2 border-primary-400 bg-primary-500/5'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Risks & Recommendations ({proposal.risks?.length || 0})
        </button>
      </div>

      {/* Body */}
      <div className="p-4 max-h-64 overflow-y-auto space-y-3 text-xs">
        {activeTab === 'diff' ? (
          <div className="space-y-3">
            {/* Added Nodes */}
            {nodesToAdd.length > 0 && (
              <div className="space-y-1.5">
                <p className="font-semibold text-emerald-400 flex items-center gap-1.5">
                  <PlusCircle size={13} />
                  Components to Add ({nodesToAdd.length})
                </p>
                <div className="space-y-1">
                  {nodesToAdd.map((node, i) => (
                    <div
                      key={i}
                      className="p-2 rounded bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between"
                    >
                      <div>
                        <span className="font-medium text-slate-100">{node.label || node.name}</span>
                        {node.technology && (
                          <span className="text-emerald-300 text-[11px] ml-2">({node.technology})</span>
                        )}
                      </div>
                      <span className="text-[10px] uppercase font-semibold text-emerald-400">{node.tier}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Updated Nodes */}
            {nodesToUpdate.length > 0 && (
              <div className="space-y-1.5">
                <p className="font-semibold text-amber-400 flex items-center gap-1.5">
                  <RefreshCw size={13} />
                  Components to Update ({nodesToUpdate.length})
                </p>
                <div className="space-y-1">
                  {nodesToUpdate.map((node, i) => (
                    <div
                      key={i}
                      className="p-2 rounded bg-amber-500/10 border border-amber-500/30 text-slate-300"
                    >
                      <span className="font-medium text-slate-100">{node.label || node.name}</span>
                      {node.technology && (
                        <span className="text-amber-300 text-[11px] ml-2">Tech: {node.technology}</span>
                      )}
                      {node.description && <p className="text-[11px] text-slate-400 mt-0.5">{node.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Removed Nodes */}
            {nodesToRemove.length > 0 && (
              <div className="space-y-1.5">
                <p className="font-semibold text-red-400 flex items-center gap-1.5">
                  <Trash2 size={13} />
                  Components to Remove ({nodesToRemove.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {nodesToRemove.map((id, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded bg-red-500/15 border border-red-500/30 text-red-300 text-[11px]"
                    >
                      {id}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Added Connections */}
            {edgesToAdd.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <p className="font-semibold text-sky-400 flex items-center gap-1.5">
                  <PlusCircle size={13} />
                  Connections to Add ({edgesToAdd.length})
                </p>
                <div className="space-y-1">
                  {edgesToAdd.map((edge, i) => (
                    <div
                      key={i}
                      className="p-1.5 rounded bg-sky-500/10 border border-sky-500/30 text-slate-300 flex items-center gap-1.5 text-[11px]"
                    >
                      <span>{edge.source}</span>
                      <ArrowRight size={11} className="text-sky-400" />
                      <span>{edge.target}</span>
                      <span className="text-slate-400 ml-auto">({edge.label || edge.relationshipType})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Removed Connections */}
            {edgesToRemove.length > 0 && (
              <div className="space-y-1.5">
                <p className="font-semibold text-red-400 flex items-center gap-1.5">
                  <Trash2 size={13} />
                  Connections to Remove ({edgesToRemove.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {edgesToRemove.map((id, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded bg-red-500/15 border border-red-500/30 text-red-300 text-[11px]"
                    >
                      {id}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {proposal.risks?.length > 0 && (
              <div>
                <p className="font-semibold text-amber-400 flex items-center gap-1.5 mb-1">
                  <AlertTriangle size={13} />
                  Potential Risks & Migration Considerations
                </p>
                <ul className="space-y-1 text-slate-300">
                  {proposal.risks.map((risk, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-amber-400">•</span>
                      <span>{risk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {proposal.recommendations?.length > 0 && (
              <div>
                <p className="font-semibold text-emerald-400 flex items-center gap-1.5 mb-1">
                  <ShieldCheck size={13} />
                  Engineering Recommendations
                </p>
                <ul className="space-y-1 text-slate-300">
                  {proposal.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-emerald-400">•</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="p-3 border-t border-slate-700/60 bg-dark-800/80 flex items-center justify-between gap-2">
        <p className="text-[11px] text-slate-400 italic">
          Applying creates a safety version checkpoint automatically.
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReject}
            disabled={isApplying}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-700 text-xs font-medium text-slate-300 transition-colors disabled:opacity-50"
          >
            <X size={13} />
            <span>Reject</span>
          </button>
          <button
            type="button"
            onClick={onApply}
            disabled={isApplying}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition-colors shadow-md disabled:opacity-50"
          >
            {isApplying ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
            <span>Apply Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ArchitectureChangePreview;
