import React, { useState, useEffect } from 'react';
import { X, Trash2, Save, Link2 } from 'lucide-react';

export const RELATIONSHIP_TYPES = [
  { id: 'REST API', label: 'REST API', stroke: '#38bdf8', animated: true },
  { id: 'HTTP Request', label: 'HTTP Request', stroke: '#60a5fa', animated: true },
  { id: 'Database Connection', label: 'Database Connection', stroke: '#34d399', animated: false },
  { id: 'Event Communication', label: 'Event Communication', stroke: '#c084fc', animated: true },
  { id: 'Message Queue', label: 'Message Queue', stroke: '#a855f7', animated: true },
  { id: 'Authentication', label: 'Authentication', stroke: '#f43f5e', animated: true },
  { id: 'Data Flow', label: 'Data Flow', stroke: '#38bdf8', animated: false },
  { id: 'Internal Service Communication', label: 'Internal Service Communication', stroke: '#818cf8', animated: false },
];

const EdgeConfigurationPanel = ({ edge, onSave, onClose, onDelete }) => {
  const [label, setLabel] = useState('');
  const [relationshipType, setRelationshipType] = useState('REST API');
  const [animated, setAnimated] = useState(true);

  useEffect(() => {
    if (edge) {
      setLabel(edge.label || edge.data?.label || '');
      setRelationshipType(edge.data?.relationshipType || edge.label || 'REST API');
      setAnimated(edge.animated !== undefined ? edge.animated : true);
    }
  }, [edge]);

  if (!edge) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const matched = RELATIONSHIP_TYPES.find((r) => r.id === relationshipType);
    const updatedEdge = {
      ...edge,
      label: label.trim() || relationshipType,
      animated,
      style: {
        ...(edge.style || {}),
        stroke: matched?.stroke || '#7dd3fc',
        strokeWidth: 2,
      },
      data: {
        ...(edge.data || {}),
        relationshipType,
        label: label.trim() || relationshipType,
      },
    };
    onSave(updatedEdge);
  };

  return (
    <div className="flex flex-col bg-dark-900/95 border border-slate-700/70 rounded-xl overflow-hidden shadow-2xl backdrop-blur-md w-80">
      <div className="flex items-center justify-between p-3.5 border-b border-slate-700/60 bg-slate-900/80">
        <div className="flex items-center gap-2">
          <Link2 size={16} className="text-primary-400" />
          <h3 className="text-sm font-heading font-bold text-slate-100">
            Edit Connection
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X size={15} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-4 space-y-3.5">
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Relationship Type
          </label>
          <select
            value={relationshipType}
            onChange={(e) => {
              setRelationshipType(e.target.value);
              if (!label || RELATIONSHIP_TYPES.some((r) => r.id === label)) {
                setLabel(e.target.value);
              }
            }}
            className="w-full rounded-md bg-dark-800 border border-slate-700 px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-primary-500 transition-colors"
          >
            {RELATIONSHIP_TYPES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Connection Label
          </label>
          <input
            type="text"
            placeholder="e.g. Query, Publish Event, gRPC"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="w-full rounded-md bg-dark-800 border border-slate-700 px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-primary-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 pt-1">
          <input
            type="checkbox"
            id="animEdge"
            checked={animated}
            onChange={(e) => setAnimated(e.target.checked)}
            className="rounded bg-dark-800 border-slate-700 text-primary-500 focus:ring-0"
          />
          <label htmlFor="animEdge" className="text-xs text-slate-300 select-none">
            Animated data flow line
          </label>
        </div>

        <div className="pt-3 border-t border-slate-700/50 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onDelete?.(edge.id)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-500/40 bg-red-500/10 hover:bg-red-500/20 text-xs font-medium text-red-300 transition-colors"
          >
            <Trash2 size={13} />
            <span>Delete</span>
          </button>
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
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-600 hover:bg-primary-500 text-xs font-semibold text-white transition-colors"
            >
              <Save size={13} />
              <span>Apply</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EdgeConfigurationPanel;
