import React from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Layers,
  Database,
  Cloud,
  Server,
  FileCode2,
  Workflow,
  ArrowRight,
  ShieldCheck,
  Cpu,
} from 'lucide-react';

const AuthBrandPanel = ({ mode = 'login' }) => {
  const isLogin = mode === 'login';

  return (
    <div className="relative h-full flex flex-col justify-between p-8 lg:p-12 overflow-hidden bg-dark-950 border-r border-slate-800/80 font-sans">
      {/* Background ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-primary-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent-600/10 rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-30" />
      </div>

      {/* Header / Brand identity */}
      <div className="relative z-10">
        <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 mb-8 backdrop-blur-sm">
          <div className="w-5 h-5 rounded-md bg-gradient-to-tr from-primary-500 to-accent-500 flex items-center justify-center text-white">
            <Sparkles className="w-3 h-3" />
          </div>
          <span className="text-xs font-semibold tracking-wider text-slate-300 font-heading">
            ARCHMIND SYSTEM PLATFORM
          </span>
        </div>

        <motion.h2
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white font-heading tracking-tight leading-tight"
        >
          {isLogin ? (
            <>
              Welcome back to{' '}
              <span className="bg-gradient-to-r from-primary-400 via-sky-300 to-accent-400 bg-clip-text text-transparent">
                smarter system design.
              </span>
            </>
          ) : (
            <>
              Turn your ideas into{' '}
              <span className="bg-gradient-to-r from-primary-400 via-sky-300 to-accent-400 bg-clip-text text-transparent">
                intelligent architectures.
              </span>
            </>
          )}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-4 text-sm sm:text-base text-slate-400 max-w-md leading-relaxed"
        >
          {isLogin
            ? 'Continue transforming your software ideas into structured architectures and engineering insights.'
            : 'Create your ArchMind account and start exploring a smarter approach to software architecture design.'}
        </motion.p>
      </div>

      {/* Center illustration graphic */}
      <div className="relative z-10 my-8 py-4">
        {isLogin ? (
          /* Architecture Diagram Visual (Connected Topology) */
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="w-full max-w-md mx-auto p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl relative"
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800 text-xs text-slate-400">
              <span className="font-mono text-primary-400">topology.graph.v2</span>
              <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Architecture
              </span>
            </div>

            <div className="space-y-3 font-mono text-xs">
              {/* Node 1: Client & Gateway */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-950 border border-cyan-500/30 flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-slate-200">Frontend App</div>
                    <div className="text-[9px] text-slate-400">React Client</div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-blue-500/30 flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
                    <Workflow className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-slate-200">API Gateway</div>
                    <div className="text-[9px] text-slate-400">Rate Limiting</div>
                  </div>
                </div>
              </div>

              {/* Connecting line */}
              <div className="flex justify-center items-center py-0.5 text-slate-600">
                <div className="w-px h-3 bg-slate-800" />
              </div>

              {/* Node 2: Backend Services */}
              <div className="p-3 rounded-xl bg-slate-950 border border-primary-500/30 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-primary-500/10 text-primary-400">
                    <Server className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-slate-200">Backend Services</div>
                    <div className="text-[9px] text-slate-400">Node.js Microservices • REST / gRPC</div>
                  </div>
                </div>
                <span className="text-[10px] text-primary-400 bg-primary-500/10 px-2 py-0.5 rounded border border-primary-500/20">
                  Healthy
                </span>
              </div>

              {/* Connecting line */}
              <div className="flex justify-center items-center py-0.5 text-slate-600">
                <div className="w-px h-3 bg-slate-800" />
              </div>

              {/* Node 3: Database & Cloud */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-950 border border-emerald-500/30 flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                    <Database className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-slate-200">Database</div>
                    <div className="text-[9px] text-slate-400">PostgreSQL + Cache</div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-purple-500/30 flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400">
                    <Cloud className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-slate-200">Cloud Infra</div>
                    <div className="text-[9px] text-slate-400">AWS / GCP / Azure</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          /* Workflow Visual for Signup */
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="w-full max-w-md mx-auto space-y-2.5"
          >
            {[
              {
                step: '01',
                title: 'Requirements',
                desc: 'Describe product needs in plain English',
                icon: FileCode2,
                color: 'text-sky-400 border-sky-500/30 bg-sky-500/10',
              },
              {
                step: '02',
                title: 'AI Generation',
                desc: 'Architecture synthesis via Gemini & OpenAI',
                icon: Cpu,
                color: 'text-primary-400 border-primary-500/30 bg-primary-500/10',
              },
              {
                step: '03',
                title: 'Architecture Diagram',
                desc: 'Interactive visual canvas with live nodes',
                icon: Layers,
                color: 'text-accent-400 border-accent-500/30 bg-accent-500/10',
              },
              {
                step: '04',
                title: 'Engineering Outputs',
                desc: 'HLD, LLD, schemas, OpenAPI & Terraform',
                icon: ShieldCheck,
                color: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-900/80 border border-slate-800 shadow-md backdrop-blur-sm"
              >
                <div className={`p-2 rounded-lg border ${item.color}`}>
                  <item.icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200">{item.title}</span>
                    <span className="text-[10px] font-mono text-slate-400">{item.step}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">{item.desc}</p>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Brand statement footer */}
      <div className="relative z-10 pt-4 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
        <span className="font-heading font-medium tracking-wide text-slate-400">
          Design. Visualize. Build.
        </span>
        <span className="font-mono text-[11px] text-slate-400">v2.0 • Production Ready</span>
      </div>
    </div>
  );
};

export default AuthBrandPanel;
