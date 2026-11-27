import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import {
  Globe,
  Server,
  Database,
  Cloud,
  MessageSquare,
  Activity,
  Cpu,
  ShieldCheck,
  AlertTriangle,
  ShieldAlert,
  Sparkles,
  Copy,
  Trash2,
  Settings,
} from 'lucide-react';

const TIER_STYLES = {
  frontend: {
    border: 'border-sky-500/60 hover:border-sky-400',
    headerBg: 'bg-sky-500/15 text-sky-300',
    icon: Globe,
    iconColor: 'text-sky-400',
    badge: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
  },
  backend: {
    border: 'border-indigo-500/60 hover:border-indigo-400',
    headerBg: 'bg-indigo-500/15 text-indigo-300',
    icon: Server,
    iconColor: 'text-indigo-400',
    badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
  },
  gateway: {
    border: 'border-blue-500/60 hover:border-blue-400',
    headerBg: 'bg-blue-500/15 text-blue-300',
    icon: Server,
    iconColor: 'text-blue-400',
    badge: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  },
  auth: {
    border: 'border-violet-500/60 hover:border-violet-400',
    headerBg: 'bg-violet-500/15 text-violet-300',
    icon: ShieldCheck,
    iconColor: 'text-violet-400',
    badge: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
  },
  database: {
    border: 'border-emerald-500/60 hover:border-emerald-400',
    headerBg: 'bg-emerald-500/15 text-emerald-300',
    icon: Database,
    iconColor: 'text-emerald-400',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  },
  cache: {
    border: 'border-amber-500/60 hover:border-amber-400',
    headerBg: 'bg-amber-500/15 text-amber-300',
    icon: Cpu,
    iconColor: 'text-amber-400',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  },
  queue: {
    border: 'border-purple-500/60 hover:border-purple-400',
    headerBg: 'bg-purple-500/15 text-purple-300',
    icon: MessageSquare,
    iconColor: 'text-purple-400',
    badge: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  },
  infrastructure: {
    border: 'border-cyan-500/60 hover:border-cyan-400',
    headerBg: 'bg-cyan-500/15 text-cyan-300',
    icon: Cloud,
    iconColor: 'text-cyan-400',
    badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  },
  monitoring: {
    border: 'border-rose-500/60 hover:border-rose-400',
    headerBg: 'bg-rose-500/15 text-rose-300',
    icon: Activity,
    iconColor: 'text-rose-400',
    badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
  },
};

const CustomArchitectureNode = ({ id, data, selected }) => {
  const tierKey = (data?.tier || 'backend').toLowerCase();
  const theme = TIER_STYLES[tierKey] || TIER_STYLES.backend;
  const Icon = theme.icon;

  const label = data?.label || data?.name || 'Architecture Component';
  const technology = data?.technology || '';
  const description = data?.description || '';
  const validationIssue = data?.validationIssue || null;

  return (
    <div
      className={`relative min-w-[210px] max-w-[240px] rounded-xl border bg-dark-900/90 text-left backdrop-blur-md shadow-xl transition-all duration-200 group ${
        theme.border
      } ${selected ? 'ring-2 ring-primary-400 shadow-[0_0_20px_rgba(56,189,248,0.35)]' : ''}`}
    >
      {/* 4 Multi-Directional Handles (Top, Bottom, Left, Right) */}
      <Handle
        type="target"
        position={Position.Top}
        id="t-tgt"
        className="!w-3 !h-3 !bg-slate-400 hover:!bg-primary-400 !border-2 !border-dark-900 transition-colors"
      />
      <Handle
        type="source"
        position={Position.Top}
        id="t-src"
        className="!w-3 !h-3 !bg-transparent !border-none !pointer-events-none"
      />

      <Handle
        type="target"
        position={Position.Right}
        id="r-tgt"
        className="!w-3 !h-3 !bg-slate-400 hover:!bg-primary-400 !border-2 !border-dark-900 transition-colors"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="r-src"
        className="!w-3 !h-3 !bg-transparent !border-none !pointer-events-none"
      />

      <Handle
        type="target"
        position={Position.Bottom}
        id="b-tgt"
        className="!w-3 !h-3 !bg-slate-400 hover:!bg-primary-400 !border-2 !border-dark-900 transition-colors"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="b-src"
        className="!w-3 !h-3 !bg-transparent !border-none !pointer-events-none"
      />

      <Handle
        type="target"
        position={Position.Left}
        id="l-tgt"
        className="!w-3 !h-3 !bg-slate-400 hover:!bg-primary-400 !border-2 !border-dark-900 transition-colors"
      />
      <Handle
        type="source"
        position={Position.Left}
        id="l-src"
        className="!w-3 !h-3 !bg-transparent !border-none !pointer-events-none"
      />

      {/* Header */}
      <div className={`flex items-center justify-between px-3 py-2 rounded-t-xl border-b border-slate-700/50 ${theme.headerBg}`}>
        <div className="flex items-center gap-1.5 min-w-0 pr-1">
          <Icon size={14} className={`${theme.iconColor} shrink-0`} />
          <span className="text-xs font-bold text-slate-100 truncate">{label}</span>
        </div>
        <span className={`text-[9px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded border ${theme.badge} shrink-0`}>
          {data?.tier || 'service'}
        </span>
      </div>

      {/* Body */}
      <div className="p-3 space-y-1.5">
        {technology && (
          <p className="text-[11px] font-semibold text-emerald-400 truncate">
            {technology}
          </p>
        )}
        {description && (
          <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
            {description}
          </p>
        )}

        {/* Validation Warning Badge if flagged */}
        {validationIssue && (
          <div
            className={`mt-2 flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-medium border ${
              validationIssue.severity === 'critical'
                ? 'bg-red-500/15 text-red-300 border-red-500/30'
                : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
            }`}
            title={validationIssue.description}
          >
            {validationIssue.severity === 'critical' ? (
              <ShieldAlert size={12} className="shrink-0 text-red-400" />
            ) : (
              <AlertTriangle size={12} className="shrink-0 text-amber-400" />
            )}
            <span className="truncate">{validationIssue.title}</span>
          </div>
        )}
      </div>

      {/* Hover Action Toolbar */}
      <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 right-0 flex items-center gap-1 bg-dark-900 border border-slate-700/80 rounded-lg p-1 shadow-lg z-50">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            data?.onImproveAI?.(id);
          }}
          className="p-1 rounded hover:bg-primary-600/30 text-accent-400 hover:text-white transition-colors"
          title="Improve with AI"
        >
          <Sparkles size={12} />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            data?.onEdit?.(id);
          }}
          className="p-1 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          title="Configure Node"
        >
          <Settings size={12} />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            data?.onDuplicate?.(id);
          }}
          className="p-1 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          title="Duplicate Node"
        >
          <Copy size={12} />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            data?.onDelete?.(id);
          }}
          className="p-1 rounded hover:bg-red-600/30 text-red-400 hover:text-red-200 transition-colors"
          title="Delete Node"
        >
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  );
};

export default memo(CustomArchitectureNode);
