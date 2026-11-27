import React from 'react';
import { Clock, Eye, Layers, GitCompare, Workflow, CheckCircle2 } from 'lucide-react';

const ADVANTAGES = [
  {
    icon: Clock,
    title: 'Faster Architecture Exploration',
    description:
      'Evaluate multiple architectural patterns—monolithic, modular services, or event-driven—in minutes rather than spending days in static drawing tools.',
  },
  {
    icon: Eye,
    title: 'Visual Dependency Understanding',
    description:
      'Instantly see how frontend clients, gateways, microservices, databases, and third-party APIs connect and interact before writing production code.',
  },
  {
    icon: Layers,
    title: 'Clearer Technical Documentation',
    description:
      'Generate consistent, well-structured HLD, LLD, database schemas, and REST endpoint contracts that keep engineering teams aligned.',
  },
  {
    icon: GitCompare,
    title: 'Design Alternatives & Trade-offs',
    description:
      'Compare database engines, caching layers, and cloud infrastructure costs side-by-side with objective architectural scoring.',
  },
  {
    icon: Workflow,
    title: 'A Unified Engineering Workspace',
    description:
      'Eliminate disconnected diagramming tools, outdated wikis, and loose text documents. Model, refine, and export from a single platform.',
  },
];

const WhyArchMindSection = () => {
  return (
    <section className="py-24 bg-slate-950 border-t border-slate-800/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-primary-400">
            Developer Productivity
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-extrabold text-white mt-2">
            Less time drawing diagrams. More time designing systems.
          </h2>
          <p className="mt-4 text-slate-400 text-sm sm:text-base leading-relaxed">
            ArchMind automates the tedious parts of system design so engineers and technical leads
            can focus on critical trade-offs and implementation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ADVANTAGES.map((adv, idx) => {
            const Icon = adv.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 space-y-3 hover:border-slate-700 transition-all duration-200"
              >
                <div className="p-3 rounded-xl bg-slate-800 w-fit text-primary-400 border border-slate-700">
                  <Icon size={20} />
                </div>
                <h3 className="font-heading font-bold text-base text-white">{adv.title}</h3>
                <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                  {adv.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default WhyArchMindSection;
