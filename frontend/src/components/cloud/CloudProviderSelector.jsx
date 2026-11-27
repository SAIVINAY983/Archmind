import React from 'react';
import { Cloud, Globe, Check } from 'lucide-react';

const PROVIDERS = [
  {
    id: 'aws',
    name: 'Amazon Web Services',
    short: 'AWS',
    color: 'from-amber-500/20 to-orange-500/10 border-amber-500/40 text-amber-400',
    activeRing: 'ring-2 ring-amber-400 border-amber-400 bg-amber-500/15',
    tagline: 'Global scale, comprehensive service catalog, high availability zones',
    regions: [
      { id: 'us-east-1', name: 'US East (N. Virginia)' },
      { id: 'us-west-2', name: 'US West (Oregon)' },
      { id: 'eu-west-1', name: 'Europe (Ireland)' },
      { id: 'ap-southeast-1', name: 'Asia Pacific (Singapore)' },
    ],
  },
  {
    id: 'azure',
    name: 'Microsoft Azure',
    short: 'Azure',
    color: 'from-sky-500/20 to-blue-500/10 border-sky-500/40 text-sky-400',
    activeRing: 'ring-2 ring-sky-400 border-sky-400 bg-sky-500/15',
    tagline: 'Enterprise Microsoft synergy, hybrid cloud, Entra ID identity',
    regions: [
      { id: 'eastus', name: 'East US' },
      { id: 'westus2', name: 'West US 2' },
      { id: 'westeurope', name: 'West Europe' },
      { id: 'southeastasia', name: 'Southeast Asia' },
    ],
  },
  {
    id: 'gcp',
    name: 'Google Cloud Platform',
    short: 'GCP',
    color: 'from-blue-500/20 to-indigo-500/10 border-blue-500/40 text-blue-400',
    activeRing: 'ring-2 ring-blue-400 border-blue-400 bg-blue-500/15',
    tagline: 'Premier Kubernetes (GKE), serverless containers, data and AI capabilities',
    regions: [
      { id: 'us-central1', name: 'Iowa (us-central1)' },
      { id: 'us-east4', name: 'N. Virginia (us-east4)' },
      { id: 'europe-west1', name: 'Belgium (europe-west1)' },
      { id: 'asia-southeast1', name: 'Singapore (asia-southeast1)' },
    ],
  },
];

const CloudProviderSelector = ({ selectedProvider, onSelectProvider, selectedRegion, onSelectRegion }) => {
  const currentProviderObj = PROVIDERS.find((p) => p.id === selectedProvider) || PROVIDERS[0];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {PROVIDERS.map((p) => {
          const isSelected = p.id === selectedProvider;
          return (
            <button
              key={p.id}
              onClick={() => {
                onSelectProvider(p.id);
                if (p.regions[0] && onSelectRegion) {
                  onSelectRegion(p.regions[0].id);
                }
              }}
              className={`text-left p-4 rounded-xl border transition-all relative ${
                isSelected
                  ? p.activeRing
                  : 'border-slate-800 bg-slate-900/60 hover:border-slate-700 text-slate-300'
              }`}
            >
              {isSelected && (
                <div className="absolute top-3 right-3 p-1 rounded-full bg-primary-500/20 text-primary-400 border border-primary-500/30">
                  <Check size={14} />
                </div>
              )}
              <div className="flex items-center gap-2 mb-1.5">
                <Cloud size={18} className={isSelected ? 'text-primary-400' : 'text-slate-400'} />
                <h3 className="font-heading font-bold text-sm text-slate-100">{p.name}</h3>
              </div>
              <p className="text-xs text-slate-400 line-clamp-2">{p.tagline}</p>
            </button>
          );
        })}
      </div>

      {/* Region Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-lg border border-slate-800 bg-slate-900/40">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <Globe size={15} className="text-primary-400" />
          <span className="font-medium">Target Deployment Region:</span>
        </div>
        <select
          value={selectedRegion || currentProviderObj.regions[0].id}
          onChange={(e) => onSelectRegion && onSelectRegion(e.target.value)}
          className="rounded-lg bg-slate-800 border border-slate-700 px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-primary-500"
        >
          {currentProviderObj.regions.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} ({r.id})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default CloudProviderSelector;
