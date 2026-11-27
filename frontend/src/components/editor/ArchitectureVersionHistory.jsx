import React, { useState, useEffect } from 'react';
import {
  History,
  X,
  RotateCcw,
  Plus,
  Save,
  Loader2,
  Calendar,
  CheckCircle2,
  GitCommit,
  GitCompare,
  AlertCircle,
} from 'lucide-react';
import { architectureAPI } from '../../services/api';

const ArchitectureVersionHistory = ({
  isOpen,
  onClose,
  generationId,
  currentArchitecture,
  onRestoreVersion,
}) => {
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [restoringId, setRestoringId] = useState(null);
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [newVersionName, setNewVersionName] = useState('');
  const [newVersionNotes, setNewVersionNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [comparedVersion, setComparedVersion] = useState(null);

  const fetchVersions = async () => {
    if (!generationId) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const { data } = await architectureAPI.listVersions(generationId);
      setVersions(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to fetch version history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && generationId) {
      fetchVersions();
    }
  }, [isOpen, generationId]);

  if (!isOpen) return null;

  const handleSaveVersion = async (e) => {
    e.preventDefault();
    if (!newVersionName.trim()) return;
    setSaving(true);
    setErrorMsg('');
    try {
      await architectureAPI.createVersion(generationId, {
        name: newVersionName.trim(),
        architecture: currentArchitecture,
        notes: newVersionNotes.trim(),
      });
      setNewVersionName('');
      setNewVersionNotes('');
      setShowSaveForm(false);
      await fetchVersions();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to save version checkpoint.');
    } finally {
      setSaving(false);
    }
  };

  const handleRestore = async (version) => {
    if (!window.confirm(`Restore architecture to "${version.name}"? A rollback checkpoint will be saved.`)) {
      return;
    }
    setRestoringId(version._id);
    setErrorMsg('');
    try {
      const { data } = await architectureAPI.restoreVersion(generationId, version._id);
      onRestoreVersion(data);
      onClose();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to restore architecture version.');
    } finally {
      setRestoringId(null);
    }
  };

  const currentNodesCount = currentArchitecture?.diagramData?.nodes?.length || 0;
  const currentEdgesCount = currentArchitecture?.diagramData?.edges?.length || 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-md h-full bg-dark-900 border-l border-slate-700/80 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-700/60 bg-slate-900/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History size={18} className="text-primary-400" />
            <h3 className="font-heading font-bold text-slate-100 text-sm">Version History</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSaveForm((prev) => !prev)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-primary-600/30 hover:bg-primary-600/50 text-primary-300 border border-primary-500/40 text-xs font-semibold transition-colors"
            >
              <Plus size={13} />
              <span>Checkpoint</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Save Version Form Drawer */}
        {showSaveForm && (
          <form onSubmit={handleSaveVersion} className="p-4 border-b border-slate-700/60 bg-dark-800/80 space-y-3">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Save New Version Checkpoint</h4>
            <input
              type="text"
              required
              placeholder="Version name (e.g., v2.0 - Microservices Split)"
              value={newVersionName}
              onChange={(e) => setNewVersionName(e.target.value)}
              className="w-full rounded-md bg-dark-900 border border-slate-700 px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-primary-500"
            />
            <textarea
              rows={2}
              placeholder="Notes on architectural changes made in this version..."
              value={newVersionNotes}
              onChange={(e) => setNewVersionNotes(e.target.value)}
              className="w-full rounded-md bg-dark-900 border border-slate-700 p-2 text-xs text-slate-200 outline-none focus:border-primary-500 resize-none"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSaveForm(false)}
                className="px-3 py-1 rounded text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || !newVersionName.trim()}
                className="flex items-center gap-1.5 px-3 py-1 rounded bg-primary-600 hover:bg-primary-500 text-xs font-semibold text-white transition-colors disabled:opacity-50"
              >
                {saving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
                <span>Save Checkpoint</span>
              </button>
            </div>
          </form>
        )}

        {/* Error message */}
        {errorMsg && (
          <div className="m-4 p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-xs text-red-300 flex items-start gap-2">
            <AlertCircle size={14} className="shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Version List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-primary-400" size={24} />
            </div>
          ) : versions.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs space-y-2">
              <GitCommit size={32} className="mx-auto opacity-50" />
              <p>No saved versions found for this generation.</p>
              <p>Create a checkpoint to track and restore changes over time.</p>
            </div>
          ) : (
            versions.map((ver) => {
              const nodesCount = ver.architecture?.diagramData?.nodes?.length || 0;
              const edgesCount = ver.architecture?.diagramData?.edges?.length || 0;
              const isComparing = comparedVersion?._id === ver._id;

              return (
                <div
                  key={ver._id}
                  className={`rounded-xl border p-3.5 space-y-2.5 transition-colors ${
                    isComparing
                      ? 'border-primary-500 bg-primary-500/10'
                      : 'border-slate-700/60 bg-dark-800/60 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-200">{ver.name}</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700">
                          v{ver.versionNumber}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                        <span className="flex items-center gap-1">
                          <Calendar size={10} />
                          {new Date(ver.createdAt).toLocaleString()}
                        </span>
                        {ver.scores?.overallScore !== undefined && (
                          <span className="text-emerald-400 font-semibold">• Score: {ver.scores.overallScore}</span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={restoringId === ver._id}
                      onClick={() => handleRestore(ver)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-emerald-600/30 text-slate-300 hover:text-emerald-300 border border-slate-700 text-xs font-medium transition-colors shrink-0 disabled:opacity-50"
                      title="Restore architecture to this version"
                    >
                      {restoringId === ver._id ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <RotateCcw size={12} />
                      )}
                      <span>Restore</span>
                    </button>
                  </div>

                  {ver.notes && <p className="text-[11px] text-slate-400 leading-relaxed italic">{ver.notes}</p>}

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-700/40">
                    <span>
                      {nodesCount} Components • {edgesCount} Connections
                    </span>
                    <button
                      type="button"
                      onClick={() => setComparedVersion(isComparing ? null : ver)}
                      className="text-primary-400 hover:text-primary-300 flex items-center gap-1"
                    >
                      <GitCompare size={12} />
                      <span>{isComparing ? 'Hide Diff' : 'Compare'}</span>
                    </button>
                  </div>

                  {/* Version Comparison Card */}
                  {isComparing && (
                    <div className="mt-2 rounded-lg bg-dark-900/80 border border-primary-500/30 p-2.5 text-xs space-y-1.5">
                      <p className="font-semibold text-primary-300 text-[11px]">Diff Against Current Architecture:</p>
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div className="bg-slate-800/60 p-1.5 rounded">
                          <span className="text-slate-400 block">This Version (v{ver.versionNumber})</span>
                          <span className="text-slate-200 font-medium">
                            {nodesCount} Nodes | {edgesCount} Edges
                          </span>
                        </div>
                        <div className="bg-slate-800/60 p-1.5 rounded">
                          <span className="text-slate-400 block">Current Canvas</span>
                          <span className="text-slate-200 font-medium">
                            {currentNodesCount} Nodes | {currentEdgesCount} Edges
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default ArchitectureVersionHistory;
