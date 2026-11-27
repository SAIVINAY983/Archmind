import React, { useState, useEffect } from 'react';
import { Cpu, CheckCircle2, XCircle, ChevronDown } from 'lucide-react';
import { architectureAPI } from '../../services/api';

const ProviderStatusBadge = ({ aiMetadata }) => {
  const [open, setOpen] = useState(false);
  const [providers, setProviders] = useState([]);

  useEffect(() => {
    if (!open || providers.length > 0) return;
    architectureAPI
      .getProvidersStatus()
      .then((res) => setProviders(res.data?.providers || []))
      .catch(() => {});
  }, [open, providers.length]);

  const activeMeta = aiMetadata?.generation || aiMetadata?.analysis || null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-lg border border-slate-700/60 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-300 hover:border-primary-500/50 transition-colors"
      >
        <Cpu size={14} className="text-primary-400" />
        <span>
          {activeMeta
            ? `${activeMeta.displayName || activeMeta.providerUsed}${activeMeta.fallbackUsed ? ' (Fallback)' : ''}`
            : 'AI Providers'}
        </span>
        <ChevronDown size={12} className="text-slate-400" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-700 bg-dark-900/95 backdrop-blur-md p-4 shadow-2xl z-50">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            AI Provider Failover Pipeline
          </h4>
          {activeMeta && (
            <div className="mb-3 rounded-lg bg-primary-500/10 border border-primary-500/30 p-2.5 text-xs">
              <p className="text-primary-300 font-semibold">
                Last Used: {activeMeta.displayName || activeMeta.providerUsed}
              </p>
              <p className="text-slate-400 mt-0.5">
                Latency: {activeMeta.totalLatencyMs}ms • Fallback: {activeMeta.fallbackUsed ? 'Yes' : 'No'}
              </p>
            </div>
          )}
          <div className="space-y-2">
            {providers.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-lg bg-slate-800/60 px-3 py-2 text-xs border border-slate-700/50"
              >
                <div>
                  <span className="font-medium text-slate-200">
                    {p.priority}. {p.displayName}
                  </span>
                  <span className="block text-[11px] text-slate-400">
                    Timeout: {p.timeoutMs / 1000}s • Retries: {p.maxRetries}
                  </span>
                </div>
                {p.configured ? (
                  <span className="flex items-center gap-1 text-emerald-400">
                    <CheckCircle2 size={14} /> Ready
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-slate-500">
                    <XCircle size={14} /> Unconfigured
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProviderStatusBadge;
