import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowLeft } from 'lucide-react';
import AuthBrandPanel from './AuthBrandPanel';

const AuthLayout = ({ children, mode = 'login' }) => {
  return (
    <div className="min-h-screen bg-dark-900 text-slate-100 flex flex-col font-sans selection:bg-primary-500/30 selection:text-primary-200">
      {/* Top Bar with Home Link & Mobile Logo */}
      <header className="w-full px-4 sm:px-8 py-5 border-b border-slate-800/60 bg-dark-950/40 backdrop-blur-md flex items-center justify-between z-20">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-400 hover:text-white transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:-translate-x-1 transition-transform" />
          <span>Back to ArchMind Home</span>
        </Link>

        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-primary-600 to-accent-600 flex items-center justify-center shadow-md shadow-primary-500/20">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-base font-bold font-heading text-white tracking-tight">ArchMind</span>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-stretch justify-center p-0 lg:p-6">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 rounded-none lg:rounded-3xl border-0 lg:border border-slate-800/80 overflow-hidden shadow-2xl bg-dark-900">
          {/* Left Panel: Brand & Architecture Showcase (Desktop only) */}
          <div className="hidden lg:block lg:col-span-5 bg-dark-950">
            <AuthBrandPanel mode={mode} />
          </div>

          {/* Right Panel: Authentication Form Container */}
          <div className="lg:col-span-7 flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-12 bg-dark-900 relative">
            {/* Background radial accent */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-primary-600/5 rounded-full blur-3xl pointer-events-none" />

            <div className="w-full max-w-md mx-auto relative z-10">
              {children}
            </div>
          </div>
        </div>
      </main>

      {/* Footer copyright */}
      <footer className="py-4 text-center text-xs text-slate-400 border-t border-slate-800/40">
        © {new Date().getFullYear()} ArchMind. AI-Powered Software Architecture Platform.
      </footer>
    </div>
  );
};

export default AuthLayout;
