import React, { useState } from 'react';
import {
  Settings,
  User,
  Shield,
  Zap,
  Database,
  Trash2,
  CheckCircle2,
  Lock,
} from 'lucide-react';

const SettingsView = ({ user, onLogout }) => {
  const [clearedNotice, setClearedNotice] = useState(false);

  const handleClearCache = () => {
    // Clear only saved filters/drafts while preserving authentication token
    localStorage.removeItem('archmind_remembered_email');
    setClearedNotice(true);
    setTimeout(() => setClearedNotice(false), 3000);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 font-sans max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold font-heading text-white">Workspace Settings</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Manage your account profile, AI engine preferences, and workspace storage.
        </p>
      </div>

      {clearedNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Local workspace cache cleared successfully.</span>
        </div>
      )}

      {/* Account Profile Card */}
      <div className="p-6 rounded-2xl bg-dark-950/80 border border-slate-800 space-y-4">
        <h2 className="text-base font-bold text-slate-200 font-heading flex items-center gap-2">
          <User className="w-4 h-4 text-primary-400" />
          User Profile
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-slate-500 uppercase tracking-wider font-semibold">Full Name</span>
            <p className="text-sm font-semibold text-slate-100">{user?.name || 'Engineer'}</p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-slate-500 uppercase tracking-wider font-semibold">Email Address</span>
            <p className="text-sm font-semibold text-slate-100">{user?.email || 'user@archmind.local'}</p>
          </div>
        </div>
      </div>

      {/* AI & Infrastructure Engine */}
      <div className="p-6 rounded-2xl bg-dark-950/80 border border-slate-800 space-y-4">
        <h2 className="text-base font-bold text-slate-200 font-heading flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-400" />
          AI & Cloud Synthesis Engine
        </h2>

        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <div>
              <p className="font-semibold text-slate-200">Primary AI Model</p>
              <p className="text-slate-500 text-[11px]">Google Gemini 2.5 Flash (Concise Architecture Protocol)</p>
            </div>
            <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-semibold">
              Active
            </span>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <div>
              <p className="font-semibold text-slate-200">Failover AI Provider</p>
              <p className="text-slate-500 text-[11px]">OpenAI GPT-4o-mini (Automatic Fallback)</p>
            </div>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700 text-[10px] font-semibold">
              Standby
            </span>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <div>
              <p className="font-semibold text-slate-200">Database Engine</p>
              <p className="text-slate-500 text-[11px]">MongoDB Atlas (Standard Replica Set with DNS Fallback)</p>
            </div>
            <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-semibold">
              Connected
            </span>
          </div>
        </div>
      </div>

      {/* Data & Session Management */}
      <div className="p-6 rounded-2xl bg-dark-950/80 border border-slate-800 space-y-4">
        <h2 className="text-base font-bold text-slate-200 font-heading flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-400" />
          Security & Session Management
        </h2>

        <div className="space-y-3">
          <p className="text-xs text-slate-400">
            Your session is secured using JSON Web Tokens (JWT) with HTTP Authorization headers.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleClearCache}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Clear Local Storage Cache</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Sign Out of ArchMind</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
