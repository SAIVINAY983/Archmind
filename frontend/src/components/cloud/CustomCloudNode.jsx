import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import {
  Server,
  Database,
  Cloud,
  HardDrive,
  Cpu,
  Layers,
  Network,
  Activity,
  Shield,
  Radio,
  FileCode,
} from 'lucide-react';

const CATEGORY_ICONS = {
  frontend: Cloud,
  compute: Server,
  database: Database,
  storage: HardDrive,
  caching: Layers,
  networking: Network,
  messaging: Radio,
  monitoring: Activity,
  security: Shield,
};

const PROVIDER_COLORS = {
  aws: {
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/40',
    text: 'text-amber-400',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  },
  azure: {
    bg: 'bg-sky-500/10',
    border: 'border-sky-500/40',
    text: 'text-sky-400',
    badge: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
  },
  gcp: {
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/40',
    text: 'text-blue-400',
    badge: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  },
  'self-hosted': {
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/40',
    text: 'text-emerald-400',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  },
};

const CustomCloudNode = ({ data, selected }) => {
  const provider = data?.provider || 'aws';
  const colors = PROVIDER_COLORS[provider] || PROVIDER_COLORS.aws;
  const CategoryIcon = CATEGORY_ICONS[data?.category] || Cpu;

  return (
    <div
      className={`relative min-w-[240px] max-w-[280px] rounded-xl border p-3.5 shadow-xl transition-all ${
        selected ? 'ring-2 ring-primary-400 border-primary-400' : colors.border
      } bg-slate-900/90 backdrop-blur-md`}
    >
      {/* Handles */}
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-slate-800 !bg-primary-400"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-slate-800 !bg-primary-400"
      />

      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg ${colors.bg} ${colors.text}`}>
            <CategoryIcon size={16} />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {data?.category || 'Service'}
          </span>
        </div>
        <span
          className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border ${colors.badge}`}
        >
          {data?.isSelfHosted ? 'Self-Hosted' : provider.toUpperCase()}
        </span>
      </div>

      {/* Cloud Service Title */}
      <h4 className="font-heading font-bold text-sm text-slate-100 line-clamp-1">
        {data?.serviceName || data?.label}
      </h4>

      {/* Original Component Reference */}
      <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
        <span className="truncate">{data?.componentName}</span>
        {data?.originalTechnology && (
          <span className="shrink-0 text-[10px] px-1 py-0.2 rounded bg-slate-800 text-slate-300">
            {data.originalTechnology}
          </span>
        )}
      </div>

      {/* Tier Badge */}
      {data?.tier && (
        <div className="mt-2.5 pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
          <span>Tier</span>
          <span className="text-slate-300 font-medium">{data.tier}</span>
        </div>
      )}

      {/* Right and Bottom Handles */}
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-slate-800 !bg-primary-400"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-slate-800 !bg-primary-400"
      />
    </div>
  );
};

export default memo(CustomCloudNode);
