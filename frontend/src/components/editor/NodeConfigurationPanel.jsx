import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  Trash2,
  Copy,
  Sparkles,
  Layers,
  Shield,
  TrendingUp,
  Cpu,
  Info,
} from 'lucide-react';

const TIERS = [
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'gateway', label: 'API Gateway' },
  { id: 'auth', label: 'Authentication' },
  { id: 'database', label: 'Database' },
  { id: 'cache', label: 'Cache Store' },
  { id: 'queue', label: 'Message Queue' },
  { id: 'infrastructure', label: 'Infrastructure' },
  { id: 'monitoring', label: 'Monitoring' },
];

const NodeConfigurationPanel = ({
  node,
  onSave,
  onClose,
  onDelete,
  onDuplicate,
  onImproveAI,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    technology: '',
    description: '',
    tier: 'backend',
    responsibilities: '',
    scalingStrategy: '',
    securityConsiderations: '',
    configMetadata: '',
  });

  useEffect(() => {
    if (node) {
      const data = node.data || {};
      setFormData({
        name: data.label || data.name || '',
        technology: data.technology || '',
        description: data.description || '',
        tier: data.tier || 'backend',
        responsibilities: Array.isArray(data.responsibilities)
          ? data.responsibilities.join('\n')
          : data.responsibilities || '',
        scalingStrategy: data.scalingStrategy || '',
        securityConsiderations: data.securityConsiderations || '',
        configMetadata:
          typeof data.configMetadata === 'object' && data.configMetadata !== null
            ? JSON.stringify(data.configMetadata, null, 2)
            : data.configMetadata || '',
      });
    }
  }, [node]);

  if (!node) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    let parsedMetadata = null;
    if (formData.configMetadata.trim()) {
      try {
        parsedMetadata = JSON.parse(formData.configMetadata);
      } catch (_) {
        parsedMetadata = formData.configMetadata;
      }
    }

    const updatedNode = {
      ...node,
      data: {
        ...node.data,
        label: formData.name.trim() || node.data?.label || 'Component',
        name: formData.name.trim() || node.data?.name || 'Component',
        technology: formData.technology.trim(),
        description: formData.description.trim(),
        tier: formData.tier,
        responsibilities: formData.responsibilities
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        scalingStrategy: formData.scalingStrategy.trim(),
        securityConsiderations: formData.securityConsiderations.trim(),
        configMetadata: parsedMetadata,
      },
    };

    onSave(updatedNode);
  };

  return (
    <div className="flex flex-col h-full bg-dark-900/95 border border-slate-700/70 rounded-xl overflow-hidden shadow-2xl backdrop-blur-md">
      {/* Header */}
      <div className="flex items-center justify-between p-3.5 border-b border-slate-700/60 bg-slate-900/80">
        <div className="flex items-center gap-2">
          <Layers size={17} className="text-primary-400" />
          <h3 className="text-sm font-heading font-bold text-slate-100">
            Configure Component
          </h3>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onImproveAI?.(node.id)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-accent-500/20 text-accent-300 border border-accent-500/40 text-xs font-semibold hover:bg-accent-500/30 transition-colors"
            title="Improve this component using AI"
          >
            <Sparkles size={13} />
            <span>Improve with AI</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Form Content */}
      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 space-y-3.5">
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Component Name *
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full rounded-md bg-dark-800 border border-slate-700 px-3 py-1.5 text-sm text-slate-200 outline-none focus:border-primary-500 transition-colors"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Category / Tier
            </label>
            <select
              value={formData.tier}
              onChange={(e) => setFormData({ ...formData, tier: e.target.value })}
              className="w-full rounded-md bg-dark-800 border border-slate-700 px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-primary-500 transition-colors"
            >
              {TIERS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Technology Stack
            </label>
            <input
              type="text"
              placeholder="e.g. Node.js, PostgreSQL"
              value={formData.technology}
              onChange={(e) => setFormData({ ...formData, technology: e.target.value })}
              className="w-full rounded-md bg-dark-800 border border-slate-700 px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-primary-500 transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Description
          </label>
          <textarea
            rows={2}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="High-level description of this component..."
            className="w-full rounded-md bg-dark-800 border border-slate-700 p-2.5 text-xs text-slate-200 outline-none focus:border-primary-500 transition-colors resize-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Service Responsibilities
          </label>
          <textarea
            rows={3}
            value={formData.responsibilities}
            onChange={(e) => setFormData({ ...formData, responsibilities: e.target.value })}
            placeholder="One responsibility per line..."
            className="w-full rounded-md bg-dark-800 border border-slate-700 p-2.5 text-xs text-slate-200 outline-none focus:border-primary-500 transition-colors resize-y"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              <TrendingUp size={13} className="text-emerald-400" />
              <span>Scaling Strategy</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Stateless horizontal auto-scaling"
              value={formData.scalingStrategy}
              onChange={(e) => setFormData({ ...formData, scalingStrategy: e.target.value })}
              className="w-full rounded-md bg-dark-800 border border-slate-700 px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-primary-500 transition-colors"
            />
          </div>
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              <Shield size={13} className="text-rose-400" />
              <span>Security Controls</span>
            </label>
            <input
              type="text"
              placeholder="e.g. JWT Auth + TLS in transit"
              value={formData.securityConsiderations}
              onChange={(e) => setFormData({ ...formData, securityConsiderations: e.target.value })}
              className="w-full rounded-md bg-dark-800 border border-slate-700 px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-primary-500 transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            <Cpu size={13} className="text-sky-400" />
            <span>Config Metadata (JSON or text)</span>
          </label>
          <textarea
            rows={2}
            value={formData.configMetadata}
            onChange={(e) => setFormData({ ...formData, configMetadata: e.target.value })}
            placeholder='e.g. { "port": 5000, "replicas": 3 }'
            className="w-full font-mono rounded-md bg-dark-800 border border-slate-700 p-2 text-xs text-slate-300 outline-none focus:border-primary-500 transition-colors resize-y"
          />
        </div>

        {/* Validation Issue if present */}
        {node.data?.validationIssue && (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-slate-300 space-y-1">
            <div className="flex items-center gap-1.5 text-amber-300 font-semibold">
              <Info size={14} />
              <span>Validation Warning: {node.data.validationIssue.title}</span>
            </div>
            <p className="text-slate-400">{node.data.validationIssue.description}</p>
            <p className="text-emerald-400">Fix: {node.data.validationIssue.recommendedSolution}</p>
          </div>
        )}

        {/* Actions Footer */}
        <div className="pt-3 border-t border-slate-700/50 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onDuplicate?.(node.id)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 transition-colors"
              title="Duplicate this component"
            >
              <Copy size={13} />
              <span>Duplicate</span>
            </button>
            <button
              type="button"
              onClick={() => onDelete?.(node.id)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-500/40 bg-red-500/10 hover:bg-red-500/20 text-xs font-medium text-red-300 transition-colors"
              title="Delete this component"
            >
              <Trash2 size={13} />
              <span>Delete</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-primary-600 hover:bg-primary-500 text-xs font-semibold text-white transition-colors shadow-md"
            >
              <Save size={13} />
              <span>Save Changes</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default NodeConfigurationPanel;
