import React from 'react';
import {
  Sparkles,
  Layout,
  FileText,
  ShieldCheck,
  TrendingUp,
  Cloud,
  ArrowRight,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Sparkles,
    color: 'text-primary-400 bg-primary-500/10 border-primary-500/30',
    title: 'AI Architecture Generation',
    tag: 'Requirements to HLD',
    description:
      'Convert natural-language product requirements into comprehensive, right-sized system architectures tailored to your expected user capacity and traffic.',
  },
  {
    icon: Layout,
    color: 'text-sky-400 bg-sky-500/10 border-sky-500/30',
    title: 'Interactive Architecture Editor',
    tag: 'Powered by React Flow',
    description:
      'Visualize services, databases, caches, queues, and gateways with draggable nodes, typed connection handles, auto-align layout, and export to PNG, SVG, or PDF.',
  },
  {
    icon: FileText,
    color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
    title: 'Engineering Documentation',
    tag: 'Developer-Ready',
    description:
      'Automatically generate structured High-Level Designs, Low-Level Designs, normalized database schemas (SQL & Mongoose), OpenAPI 3.1 specs, and MADR records.',
  },
  {
    icon: ShieldCheck,
    color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    title: 'Architecture Validation & Scoring',
    tag: 'Rule-Based Quality Audits',
    description:
      'Detect single points of failure, unauthenticated APIs, database bottlenecks, and architectural risks with an objective 0–100 quality score and actionable fixes.',
  },
  {
    icon: TrendingUp,
    color: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    title: 'Scalability & Failure Analysis',
    tag: 'AI Engineering Assistant',
    description:
      'Simulate 1x, 2x, 5x, and 10x traffic scenarios, test component failure impacts, identify performance bottlenecks, and ask context-aware system design questions.',
  },
  {
    icon: Cloud,
    color: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
    title: 'Cloud Architecture & Terraform',
    tag: 'AWS • Azure • GCP',
    description:
      'Intelligently map components to managed cloud services, estimate itemized monthly infrastructure costs from rate cards, and download valid Terraform IaC zip packages.',
  },
];

const FeaturesSection = () => {
  return (
    <section id="features" className="py-24 bg-dark-900 border-t border-slate-800/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-primary-400">
            Core Platform Capabilities
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-extrabold text-white mt-2">
            Everything you need to design better systems.
          </h2>
          <p className="mt-4 text-slate-400 text-sm sm:text-base leading-relaxed">
            Eliminate hours of manual diagramming and fragmented specs. ArchMind brings system
            modeling, technical documentation, and cloud planning into one workflow.
          </p>
        </div>

        {/* 6 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-800 bg-slate-950/70 p-6 flex flex-col justify-between hover:border-slate-700 hover:bg-slate-900/60 transition-all duration-300 shadow-lg hover:shadow-xl group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-xl border ${feat.color}`}>
                      <Icon size={20} />
                    </div>
                    <span className="text-[10px] font-semibold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      {feat.tag}
                    </span>
                  </div>

                  <h3 className="font-heading font-bold text-lg text-white mb-2 group-hover:text-primary-300 transition-colors">
                    {feat.title}
                  </h3>

                  <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                    {feat.description}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500 group-hover:text-primary-400 transition-colors">
                  <span className="font-medium">Explore capability</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
