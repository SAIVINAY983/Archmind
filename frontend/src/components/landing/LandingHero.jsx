import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  Server,
  Database,
  Cloud,
  ShieldCheck,
  Cpu,
  Layers,
  Code2,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

const LandingHero = () => {
  return (
    <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
      {/* Subtle Ambient Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[350px] bg-primary-500/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[400px] h-[300px] bg-accent-500/10 blur-[140px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        {/* Category Badge */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary-500/30 bg-primary-500/10 text-primary-300 text-xs font-semibold tracking-wider uppercase mb-8 shadow-sm backdrop-blur-md"
        >
          <Sparkles size={13} className="text-primary-400" />
          <span>AI-POWERED SOFTWARE ARCHITECTURE</span>
        </motion.div>

        {/* Main Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-6xl lg:text-7xl font-heading font-extrabold tracking-tight text-white max-w-5xl mx-auto leading-[1.12]"
        >
          From Requirements to Architecture.{' '}
          <span className="gradient-text">Powered by AI.</span>
        </motion.h1>

        {/* Supporting Description */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-base sm:text-lg lg:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed font-normal"
        >
          Transform your software ideas into structured system architectures, interactive
          diagrams, database schemas, API specifications, and engineering documentation—all in
          one intelligent workspace.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link
            to="/signup"
            className="group w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold rounded-xl bg-primary-500 hover:bg-primary-400 text-white shadow-xl shadow-primary-500/25 hover:shadow-primary-500/40 transition-all duration-200"
          >
            <span>Start Designing Free</span>
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
          <a
            href="#product"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 hover:border-slate-600 transition-all duration-200"
          >
            Explore the Platform
          </a>
        </motion.div>

        {/* Micro-Trust Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-6 flex items-center justify-center gap-6 text-xs text-slate-400"
        >
          <span className="flex items-center gap-1.5">
            <CheckCircle2 size={13} className="text-emerald-400" /> No credit card required
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 size={13} className="text-emerald-400" /> Interactive React Flow editor
          </span>
          <span className="hidden sm:flex items-center gap-1.5">
            <CheckCircle2 size={13} className="text-emerald-400" /> Instant developer exports
          </span>
        </motion.div>

        {/* Realistic Product Mock Preview */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-14 max-w-6xl mx-auto rounded-2xl border border-slate-800/80 bg-slate-950 shadow-[0_20px_70px_rgba(0,0,0,0.8)] overflow-hidden text-left relative group"
        >
          {/* Mock Window Title Bar */}
          <div className="flex items-center justify-between px-4 py-3 bg-slate-900/90 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-rose-500/80" />
                <span className="h-3 w-3 rounded-full bg-amber-500/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
              </div>
              <span className="text-xs font-mono text-slate-400 ml-2">
                archmind-workspace / e-commerce-platform.arch
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                <ShieldCheck size={12} /> Validated • Score: 96/100
              </span>
              <span className="text-xs text-slate-400 font-mono">v2.0</span>
            </div>
          </div>

          {/* Mock Workspace Split View */}
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[460px] bg-slate-950">
            {/* Left Mock Sidebar: Natural Language Prompt */}
            <div className="lg:col-span-4 border-r border-slate-800/80 bg-slate-900/40 p-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Input Requirements
                  </span>
                  <span className="text-[10px] text-primary-400 font-mono">AI Analyzer</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 leading-relaxed font-sans">
                  "Build an e-commerce platform supporting 100k daily users with Stripe payments,
                  JWT auth, PostgreSQL relational database, and Redis caching."
                </div>

                <div className="pt-2 space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Engineered Capabilities
                  </span>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800/60 text-xs text-slate-300">
                      <span>HLD Components</span>
                      <span className="font-mono text-primary-400 font-semibold">8 Services</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800/60 text-xs text-slate-300">
                      <span>Database Schema</span>
                      <span className="font-mono text-emerald-400 font-semibold">4 Tables (SQL)</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800/60 text-xs text-slate-300">
                      <span>REST API Specifications</span>
                      <span className="font-mono text-amber-400 font-semibold">6 Endpoints</span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800/60 text-xs text-slate-300">
                      <span>Cloud Architecture</span>
                      <span className="font-mono text-sky-400 font-semibold">AWS / Azure / GCP</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
                <span>Model: Gemini 2.5 Flash</span>
                <span className="text-emerald-400 font-medium">Ready</span>
              </div>
            </div>

            {/* Right Canvas: Connected Nodes Preview */}
            <div className="lg:col-span-8 p-5 relative overflow-hidden flex flex-col justify-between bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]">
              {/* Floating Tab Bar in Preview */}
              <div className="flex items-center gap-1.5 border-b border-slate-800/80 pb-2.5 overflow-x-auto text-xs">
                <span className="px-3 py-1 rounded-md bg-primary-500/20 text-primary-300 border border-primary-500/30 font-medium">
                  Architecture Diagram
                </span>
                <span className="px-3 py-1 text-slate-400 hover:text-slate-200">HLD & LLD</span>
                <span className="px-3 py-1 text-slate-400 hover:text-slate-200">Database Schema</span>
                <span className="px-3 py-1 text-slate-400 hover:text-slate-200">REST APIs</span>
                <span className="px-3 py-1 text-slate-400 hover:text-slate-200">Cloud Intelligence</span>
              </div>

              {/* Graphic Mock Diagram Grid */}
              <div className="py-6 grid grid-cols-3 gap-4 my-auto relative">
                {/* Node 1 */}
                <div className="rounded-xl border border-sky-500/40 bg-slate-900/90 p-3 shadow-lg">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="p-1.5 rounded-lg bg-sky-500/20 text-sky-300">
                      <Cloud size={14} />
                    </div>
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-sky-500/20 text-sky-300">
                      Frontend
                    </span>
                  </div>
                  <div className="font-bold text-xs text-white">React Web Client</div>
                  <div className="text-[10px] text-slate-400">Single Page Application</div>
                </div>

                {/* Node 2 */}
                <div className="rounded-xl border border-indigo-500/40 bg-slate-900/90 p-3 shadow-lg">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-300">
                      <Server size={14} />
                    </div>
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300">
                      Gateway
                    </span>
                  </div>
                  <div className="font-bold text-xs text-white">API Gateway</div>
                  <div className="text-[10px] text-slate-400">Rate Limiting & Routing</div>
                </div>

                {/* Node 3 */}
                <div className="rounded-xl border border-purple-500/40 bg-slate-900/90 p-3 shadow-lg">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="p-1.5 rounded-lg bg-purple-500/20 text-purple-300">
                      <ShieldCheck size={14} />
                    </div>
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300">
                      Auth
                    </span>
                  </div>
                  <div className="font-bold text-xs text-white">Auth Service</div>
                  <div className="text-[10px] text-slate-400">JWT & Role Verification</div>
                </div>

                {/* Node 4 */}
                <div className="rounded-xl border border-emerald-500/40 bg-slate-900/90 p-3 shadow-lg">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-300">
                      <Cpu size={14} />
                    </div>
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300">
                      Backend
                    </span>
                  </div>
                  <div className="font-bold text-xs text-white">Order & Inventory</div>
                  <div className="text-[10px] text-slate-400">Node.js REST Services</div>
                </div>

                {/* Node 5 */}
                <div className="rounded-xl border border-amber-500/40 bg-slate-900/90 p-3 shadow-lg">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-300">
                      <Database size={14} />
                    </div>
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300">
                      Database
                    </span>
                  </div>
                  <div className="font-bold text-xs text-white">PostgreSQL Multi-AZ</div>
                  <div className="text-[10px] text-slate-400">ACID Relational Core</div>
                </div>

                {/* Node 6 */}
                <div className="rounded-xl border border-rose-500/40 bg-slate-900/90 p-3 shadow-lg">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="p-1.5 rounded-lg bg-rose-500/20 text-rose-300">
                      <Layers size={14} />
                    </div>
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300">
                      Cache
                    </span>
                  </div>
                  <div className="font-bold text-xs text-white">Redis Cluster</div>
                  <div className="text-[10px] text-slate-400">Sub-ms Cache & Sessions</div>
                </div>
              </div>

              {/* Canvas Bottom Control Bar */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs text-slate-400">
                <span>Interactive React Flow Canvas • Drag & Zoom</span>
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  Live Architecture State
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default LandingHero;
