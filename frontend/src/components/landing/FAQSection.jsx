import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'What is ArchMind?',
    a: 'ArchMind is an AI-powered software architecture platform. It translates natural-language product requirements into comprehensive engineering specifications, interactive React Flow architecture diagrams, normalized database schemas, REST APIs, and multi-cloud deployment plans.',
  },
  {
    q: 'How does AI architecture generation work?',
    a: 'ArchMind analyzes your prompt to extract functional requirements, non-functional constraints, and traffic expectations. It prompts Google Gemini (with OpenAI fallback) with strict schema constraints to generate right-sized architectures, then runs a deterministic validation engine to audit quality and ensure connectivity.',
  },
  {
    q: 'What outputs can ArchMind generate?',
    a: 'ArchMind produces High-Level Designs (HLD), Low-Level Designs (LLD), interactive diagram nodes and edges, SQL schemas (PostgreSQL/MySQL), Mongoose models, OpenAPI 3.1 specifications, multi-stage Dockerfiles, Docker Compose, Architecture Decision Records (ADRs), Terraform templates, and ZIP project exports.',
  },
  {
    q: 'Can I visualize and edit architecture diagrams?',
    a: 'Yes. The built-in React Flow canvas allows you to drag, duplicate, delete, and configure custom nodes, edit relationship labels, test AI component improvements, and auto-align your layout into clean architectural tiers. You can export the canvas as PNG, SVG, or standalone PDF.',
  },
  {
    q: 'Does ArchMind support database and API design?',
    a: 'Yes. Every generated architecture includes normalized database tables with primary keys, foreign keys, indexes, and column constraints, as well as REST API specifications with HTTP methods, paths, status codes, and request/response payloads.',
  },
  {
    q: 'Can I map architectures to AWS, Azure, or GCP?',
    a: 'Yes. ArchMind includes a Cloud Intelligence Engine that maps your architecture components to AWS, Microsoft Azure, or Google Cloud services (or retains self-hosted containers), models itemized monthly infrastructure costs from rate cards, and generates production-ready Terraform templates.',
  },
  {
    q: 'Is ArchMind suitable for students and professional developers?',
    a: 'ArchMind is built for software engineers, solution architects, tech leads, and students preparing for system design interviews. It accelerates exploration, provides clear documentation, and produces developer-ready starter code.',
  },
];

const FAQSection = () => {
  const [openIdx, setOpenIdx] = useState(0);

  const toggle = (idx) => {
    setOpenIdx(openIdx === idx ? -1 : idx);
  };

  return (
    <section id="faq" className="py-24 bg-slate-950 border-t border-slate-800/60 relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-primary-400">
            Frequently Asked Questions
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-extrabold text-white mt-2">
            Answers to common questions.
          </h2>
          <p className="mt-4 text-slate-400 text-sm sm:text-base leading-relaxed">
            Everything you need to know about ArchMind's architecture engine and capabilities.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden transition-colors hover:border-slate-700"
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="w-full flex items-center justify-between p-5 text-left text-sm sm:text-base font-heading font-semibold text-white focus:outline-none"
                  aria-expanded={isOpen}
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={18}
                    className={`text-slate-400 transition-transform duration-200 shrink-0 ml-4 ${
                      isOpen ? 'rotate-180 text-primary-400' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/60">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
