import React from 'react';
import { Code, Server, Cpu, Database, Cloud, Layers, Terminal, Sparkles } from 'lucide-react';

const TECH_ITEMS = [
  {
    category: 'Frontend & Canvas',
    items: [
      { name: 'React 19', role: 'Component Framework' },
      { name: 'Vite', role: 'Ultra-fast Tooling' },
      { name: 'Tailwind CSS', role: 'Utility-first Styling' },
      { name: '@xyflow/react', role: 'Interactive Architecture Flow' },
      { name: 'Framer Motion', role: 'Polished Transitions' },
    ],
  },
  {
    category: 'Backend & Infrastructure',
    items: [
      { name: 'Node.js', role: 'High-throughput Runtime' },
      { name: 'Express.js', role: 'Modular REST API' },
      { name: 'MongoDB & Mongoose', role: 'Document Persistence' },
      { name: 'JWT & Bcrypt', role: 'Secure Authentication' },
      { name: 'Terraform Engine', role: 'Infrastructure as Code' },
    ],
  },
  {
    category: 'AI & Inference Engines',
    items: [
      { name: 'Google Gemini 2.5 Flash', role: 'Primary Architecture Reasoning' },
      { name: 'OpenAI GPT-4o-mini', role: 'Secondary Fallback Provider' },
      { name: 'Zero-Dependency Packager', role: 'Native ZIP Deliverables' },
      { name: 'Cloud Pricing Engine', role: 'AWS, Azure, GCP Rate Cards' },
    ],
  },
];

const TechStackSection = () => {
  return (
    <section id="tech-stack" className="py-24 bg-dark-900 border-t border-slate-800/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-primary-400">
            Open & Modern Toolchain
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-extrabold text-white mt-2">
            Built with modern technologies.
          </h2>
          <p className="mt-4 text-slate-400 text-sm sm:text-base leading-relaxed">
            Engineered using industry-standard open-source libraries and leading AI foundation
            models to guarantee speed, reliability, and precision.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TECH_ITEMS.map((group, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-800 bg-slate-950 p-6 space-y-4 shadow-lg"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="font-heading font-bold text-sm text-slate-200 uppercase tracking-wider">
                  {group.category}
                </h3>
              </div>

              <div className="space-y-2.5">
                {group.items.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/60 text-xs hover:border-slate-700 transition-colors"
                  >
                    <span className="font-semibold text-white">{item.name}</span>
                    <span className="text-slate-400 font-mono text-[11px]">{item.role}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TechStackSection;
