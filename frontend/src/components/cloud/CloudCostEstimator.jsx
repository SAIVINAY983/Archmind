import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  TrendingUp,
  Download,
  AlertCircle,
  Sparkles,
  Info,
  Calendar,
  Layers,
} from 'lucide-react';
import { cloudAPI } from '../../services/api';

const CloudCostEstimator = ({
  provider = 'aws',
  region = 'us-east-1',
  initialCostEstimate = null,
  onExportCsv,
}) => {
  const [params, setParams] = useState({
    monthlyUsers: 50000,
    requestsPerUser: 40,
    computeInstances: 2,
    dbStorageGB: 100,
    objectStorageGB: 250,
    bandwidthGB: 500,
    cacheMemoryGB: 8,
    multiAZ: true,
  });

  const [costData, setCostData] = useState(initialCostEstimate);
  const [loading, setLoading] = useState(false);

  const fetchEstimate = async (updatedParams) => {
    setLoading(true);
    try {
      const { data } = await cloudAPI.estimateCost({
        ...updatedParams,
        provider,
        region,
      });
      setCostData(data);
    } catch (err) {
      console.error('Failed to update cost estimate:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEstimate(params);
  }, [provider, region]);

  const handleChange = (key, val) => {
    const updated = { ...params, [key]: val };
    setParams(updated);
    fetchEstimate(updated);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: Total Spend Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Estimated Monthly Spend</span>
            <DollarSign size={16} className="text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-100 flex items-baseline gap-1">
            <span>${costData?.totalMonthly?.toFixed(2) || '0.00'}</span>
            <span className="text-xs text-slate-500 font-normal">/ month</span>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-400">
            Based on on-demand baseline rates in {region}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Estimated Annual Spend</span>
            <Calendar size={16} className="text-primary-400" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-100 flex items-baseline gap-1">
            <span>${costData?.totalAnnual?.toFixed(2) || '0.00'}</span>
            <span className="text-xs text-slate-500 font-normal">/ year</span>
          </div>
          <p className="mt-1.5 text-[11px] text-emerald-400 font-medium">
            Save up to 35% with 1-Yr / 3-Yr Reserved Instances
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Pricing Estimate Status</span>
            <Info size={16} className="text-amber-400" />
          </div>
          <div>
            <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
              {costData?.pricingMetadata?.status || 'Indicative Estimate'}
            </span>
          </div>
          {onExportCsv && (
            <button
              onClick={() => onExportCsv(costData)}
              className="mt-2 flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 py-1.5 text-xs font-medium text-slate-200 transition-colors"
            >
              <Download size={13} /> Export Cost CSV
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Parameters on Left, Category Breakdown on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Interactive Assumptions & Sliders */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
          <h3 className="font-heading font-bold text-sm text-slate-200 flex items-center gap-2">
            <Layers size={16} className="text-primary-400" />
            Infrastructure Sizing Inputs
          </h3>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400">Active Monthly Users</span>
              <span className="font-mono text-slate-200">{params.monthlyUsers.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="5000"
              max="500000"
              step="5000"
              value={params.monthlyUsers}
              onChange={(e) => handleChange('monthlyUsers', Number(e.target.value))}
              className="w-full accent-primary-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400">Requests per User / Month</span>
              <span className="font-mono text-slate-200">{params.requestsPerUser} reqs</span>
            </div>
            <input
              type="range"
              min="10"
              max="200"
              step="5"
              value={params.requestsPerUser}
              onChange={(e) => handleChange('requestsPerUser', Number(e.target.value))}
              className="w-full accent-primary-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400">Compute Tasks / Containers</span>
              <span className="font-mono text-slate-200">{params.computeInstances} units</span>
            </div>
            <input
              type="range"
              min="1"
              max="16"
              step="1"
              value={params.computeInstances}
              onChange={(e) => handleChange('computeInstances', Number(e.target.value))}
              className="w-full accent-primary-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400">Database Storage</span>
              <span className="font-mono text-slate-200">{params.dbStorageGB} GB</span>
            </div>
            <input
              type="range"
              min="20"
              max="1000"
              step="20"
              value={params.dbStorageGB}
              onChange={(e) => handleChange('dbStorageGB', Number(e.target.value))}
              className="w-full accent-primary-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400">Object Storage (S3 / Blob)</span>
              <span className="font-mono text-slate-200">{params.objectStorageGB} GB</span>
            </div>
            <input
              type="range"
              min="50"
              max="2000"
              step="50"
              value={params.objectStorageGB}
              onChange={(e) => handleChange('objectStorageGB', Number(e.target.value))}
              className="w-full accent-primary-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400">Network Egress Bandwidth</span>
              <span className="font-mono text-slate-200">{params.bandwidthGB} GB</span>
            </div>
            <input
              type="range"
              min="100"
              max="5000"
              step="100"
              value={params.bandwidthGB}
              onChange={(e) => handleChange('bandwidthGB', Number(e.target.value))}
              className="w-full accent-primary-500"
            />
          </div>

          <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-300 font-medium">Multi-AZ High Availability</span>
            <input
              type="checkbox"
              checked={params.multiAZ}
              onChange={(e) => handleChange('multiAZ', e.target.checked)}
              className="h-4 w-4 rounded accent-primary-500"
            />
          </div>
        </div>

        {/* Right: Category Breakdown & Contributors */}
        <div className="lg:col-span-2 space-y-5">
          {/* Itemized Categories */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-3.5">
            <h3 className="font-heading font-bold text-sm text-slate-200">
              Cost Breakdown by Service Category
            </h3>
            <div className="space-y-3">
              {costData?.breakdown?.map((item) => (
                <div key={item.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">
                      {item.category}{' '}
                      <span className="text-[11px] font-normal text-slate-400">({item.service})</span>
                    </span>
                    <span className="font-mono text-slate-100 font-semibold">
                      ${item.monthlyCost.toFixed(2)}{' '}
                      <span className="text-[10px] text-slate-500 font-normal">({item.percentage}%)</span>
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary-500 to-sky-400"
                      style={{ width: `${Math.max(item.percentage, 2)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Major Contributors & Optimizations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
              <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-slate-300 mb-2.5">
                Top Cost Drivers
              </h4>
              <ul className="space-y-2 text-xs">
                {costData?.majorContributors?.map((c, i) => (
                  <li key={i} className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                    <span className="text-slate-300">{c.category}</span>
                    <span className="font-mono font-medium text-amber-400">${c.monthlyCost.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
              <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-emerald-400 mb-2.5 flex items-center gap-1.5">
                <Sparkles size={14} /> Cost Reduction Opportunities
              </h4>
              <ul className="space-y-2 text-xs text-slate-300">
                {costData?.costOptimizations?.slice(0, 2).map((opt, i) => (
                  <li key={i} className="border-b border-slate-800 pb-1.5">
                    <span className="font-semibold text-slate-200">{opt.title}</span>: {opt.action}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Pricing Disclaimer */}
          <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3.5 flex items-start gap-2.5 text-xs text-slate-400">
            <AlertCircle size={16} className="text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-medium text-slate-300">Pricing Transparency Notice:</p>
              <p className="leading-relaxed text-[11px]">{costData?.pricingMetadata?.disclaimer}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CloudCostEstimator;
