import React from 'react';
import { MessageSquare, Cpu, Layout, FileCheck } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    icon: MessageSquare,
    title: 'Describe Your Idea',
    description:
      'Enter your natural-language application requirements, user traffic estimates, functional scope, and security preferences.',
  },
  {
    step: '02',
    icon: Cpu,
    title: 'Generate Architecture',
    description:
      'ArchMind analyzes requirements and synthesizes complete HLD tiers, relational schemas, REST contracts, and component connections.',
  },
  {
    step: '03',
    icon: Layout,
    title: 'Visualize and Refine',
    description:
      'Explore the diagram on the React Flow canvas, drag components, auto-align layers, test failure impact, and customize services.',
  },
  {
    step: '04',
    icon: FileCheck,
    title: 'Review Engineering Outputs',
    description:
      'Download starter code templates, Docker Compose files, OpenAPI 3.1 specifications, Terraform IaC, and cost estimates.',
  },
];

const HowItWorksSection = () => {
  return (
    <section id="how-it-works" className="py-24 bg-slate-950 border-t border-slate-800/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-primary-400">
            Intuitive Workflow
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-extrabold text-white mt-2">
            From idea to system design in four steps.
          </h2>
          <p className="mt-4 text-slate-400 text-sm sm:text-base leading-relaxed">
            A frictionless bridge between conceptual product requirements and production-grade
            software architecture.
          </p>
        </div>

        {/* 4-Step Timeline */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
          {STEPS.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div
                key={s.step}
                className="relative rounded-2xl border border-slate-800 bg-slate-900/60 p-6 flex flex-col justify-between hover:border-slate-700 transition-all duration-300"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-heading font-extrabold text-2xl text-primary-400/80">
                      {s.step}
                    </span>
                    <div className="p-2.5 rounded-xl bg-slate-800 text-slate-300 border border-slate-700">
                      <Icon size={18} />
                    </div>
                  </div>

                  <h3 className="font-heading font-bold text-base text-white mb-2">{s.title}</h3>

                  <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                    {s.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
