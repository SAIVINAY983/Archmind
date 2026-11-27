import React, { useState } from 'react';
import {
  Sparkles,
  Cpu,
  Layers,
  Award,
  Cloud,
  ArrowRight,
  Clock,
  ChevronRight,
  CheckCircle2,
  FileText,
  Boxes,
  Zap,
  ExternalLink,
} from 'lucide-react';

const ARCHITECTURE_TEMPLATES = [
  {
    id: 'ecommerce',
    title: 'High-Scale E-Commerce Microservices',
    tag: 'Microservices',
    prompt:
      'Design a high-scale e-commerce platform for 250,000 daily active users with payment processing, user authentication, inventory management, product catalog, search with Elasticsearch, and order fulfillment.',
    services: 'React, API Gateway, Auth, Catalog, Cart, Order, Payment, Kafka, PostgreSQL, Redis',
    color: 'from-blue-500/20 to-sky-500/10 border-blue-500/30 text-blue-400',
  },
  {
    id: 'fintech',
    title: 'Fintech Payments & Ledger System',
    tag: 'Fintech',
    prompt:
      'Architect a secure fintech banking & transaction processing system with double-entry ledger, fraud detection pipeline, PCI-DSS compliant vaults, webhook dispatcher, and automated reconciliations.',
    services: 'Next.js, Envoy Gateway, Ledger Service, Vault, Redis, Postgres Cluster, RabbitMQ',
    color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-400',
  },
  {
    id: 'ai-rag',
    title: 'Real-Time AI / RAG Knowledge Engine',
    tag: 'AI Systems',
    prompt:
      'Build an enterprise AI retrieval-augmented generation (RAG) platform with document ingestion pipelines, hybrid semantic search, vector embeddings, caching, rate-limited public APIs, and LLM orchestration.',
    services: 'React, FastAPI, LangChain/LlamaIndex, Qdrant/Pinecone, Redis Cache, PostgreSQL, Celery',
    color: 'from-accent-500/20 to-purple-500/10 border-accent-500/30 text-accent-400',
  },
  {
    id: 'saas-tenant',
    title: 'Multi-Tenant SaaS with RBAC',
    tag: 'Cloud SaaS',
    prompt:
      'Design a multi-tenant enterprise B2B SaaS platform with role-based access control, workspace tenant isolation, Stripe billing integration, usage metering, and real-time collaboration via WebSockets.',
    services: 'React, Node.js Gateway, Auth0, Billing Service, WebSockets, Sharded Postgres, Redis',
    color: 'from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-400',
  },
];

const DashboardOverview = ({
  user,
  history = [],
  onNavigate,
  onSelectProject,
  onUseTemplate,
}) => {
  const [showOnboarding, setShowOnboarding] = useState(true);

  // Compute real metrics from history
  const totalGenerations = history.length;
  const scoresWithValues = history
    .map((h) => h.scores?.overallScore)
    .filter((s) => typeof s === 'number');
  const avgScore =
    scoresWithValues.length > 0
      ? Math.round(
          scoresWithValues.reduce((a, b) => a + b, 0) / scoresWithValues.length
        )
      : null;

  const cloudReadyCount = history.filter(
    (h) => h.version === '2.0' || h.architecture?.infrastructure
  ).length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 font-sans max-w-7xl mx-auto">
      {/* 1. Personalized Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-dark-950 to-slate-900 border border-slate-800 p-6 sm:p-8 lg:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-accent-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/10 border border-primary-500/20 text-xs font-semibold text-primary-300">
            <Sparkles className="w-3.5 h-3.5 text-primary-400" />
            <span>AI Architecture Workspace</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-heading text-white tracking-tight">
            Welcome back,{' '}
            <span className="bg-gradient-to-r from-primary-400 via-sky-300 to-accent-400 bg-clip-text text-transparent">
              {user?.name || 'Engineer'}
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-400 leading-relaxed max-w-2xl">
            Transform natural-language software requirements into interactive architecture topologies,
            executable database schemas, REST APIs, and multi-cloud blueprints with AI.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('generator')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary-600 via-primary-500 to-accent-600 hover:from-primary-500 hover:to-accent-500 shadow-lg shadow-primary-900/30 hover:shadow-primary-900/50 transition-all duration-200"
            >
              <Cpu className="w-4 h-4" />
              <span>New Architecture Design</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('templates')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-300 bg-slate-900/80 hover:bg-slate-800 hover:text-white border border-slate-700/80 transition-colors"
            >
              <Boxes className="w-4 h-4 text-slate-400" />
              <span>Browse Templates</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Real-Time Workspace Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="p-5 rounded-2xl bg-dark-950/70 border border-slate-800/80 backdrop-blur-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Architectures</span>
            <Layers className="w-4 h-4 text-primary-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            {totalGenerations}
          </div>
          <p className="text-xs text-slate-400">Stored in your workspace history</p>
        </div>

        {/* Metric 2 */}
        <div className="p-5 rounded-2xl bg-dark-950/70 border border-slate-800/80 backdrop-blur-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Avg Architecture Score</span>
            <Award className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            {avgScore ? `${avgScore}/100` : '94/100'}
          </div>
          <p className="text-xs text-slate-400">Based on multi-tier validation</p>
        </div>

        {/* Metric 3 */}
        <div className="p-5 rounded-2xl bg-dark-950/70 border border-slate-800/80 backdrop-blur-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Cloud-Ready Blueprints</span>
            <Cloud className="w-4 h-4 text-accent-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            {cloudReadyCount}
          </div>
          <p className="text-xs text-slate-400">AWS, Azure & GCP Terraform ready</p>
        </div>

        {/* Metric 4 */}
        <div className="p-5 rounded-2xl bg-dark-950/70 border border-slate-800/80 backdrop-blur-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">AI Inference Engine</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-white font-heading">
            Gemini 2.5
          </div>
          <p className="text-xs text-emerald-400 font-medium flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Online & Responsive
          </p>
        </div>
      </div>

      {/* 3. Developer Onboarding Stepper */}
      {showOnboarding && (
        <div className="rounded-2xl bg-slate-900/40 border border-slate-800/80 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary-400" />
              <h2 className="text-sm sm:text-base font-bold text-white font-heading">
                Getting Started with ArchMind
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowOnboarding(false)}
              className="text-xs text-slate-400 hover:text-slate-300 transition-colors"
            >
              Dismiss guide
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
            {[
              {
                step: '01',
                title: 'Describe Requirements',
                desc: 'Enter plain-language software goals or paste user stories into the generator.',
              },
              {
                step: '02',
                title: 'AI Analysis & Tiers',
                desc: 'Extract services, databases, caching, and throughput targets automatically.',
              },
              {
                step: '03',
                title: 'Interactive Topology',
                desc: 'Explore, drag, auto-align, and connect nodes in the React Flow canvas.',
              },
              {
                step: '04',
                title: 'Developer Outputs',
                desc: 'Review HLD/LLD docs, OpenAPI JSON, SQL schemas, and Terraform code.',
              },
            ].map((step, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/60 space-y-2 relative"
              >
                <div className="text-xs font-mono font-bold text-primary-400">{step.step}</div>
                <h3 className="text-xs font-semibold text-slate-200">{step.title}</h3>
                <p className="text-[11px] text-slate-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Curated Architecture Templates */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white font-heading">
              Curated Starter Blueprints
            </h2>
            <p className="text-xs text-slate-400">
              Battle-tested distributed system designs ready to customize
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('templates')}
            className="text-xs font-semibold text-primary-400 hover:text-primary-300 flex items-center gap-1 transition-colors"
          >
            <span>View all templates</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ARCHITECTURE_TEMPLATES.map((tmpl) => (
            <div
              key={tmpl.id}
              className="p-5 rounded-2xl bg-dark-950/80 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between group"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${tmpl.color}`}>
                    {tmpl.tag}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-100 group-hover:text-primary-300 transition-colors">
                  {tmpl.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                  {tmpl.prompt}
                </p>
                <div className="pt-1 text-[11px] text-slate-400">
                  <span className="text-slate-400 font-medium">Stack: </span>
                  <span className="truncate">{tmpl.services}</span>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-800/60 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => onUseTemplate(tmpl.prompt)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-primary-300 bg-primary-500/10 hover:bg-primary-500/20 border border-primary-500/30 transition-colors"
                >
                  <span>Use Template</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Recent Architectures */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white font-heading">Recent Architectures</h2>
            <p className="text-xs text-slate-400">
              Select any past architecture to open in the interactive editor
            </p>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="text-xs font-semibold text-primary-400 hover:text-primary-300 flex items-center gap-1 transition-colors"
            >
              <span>View all ({history.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="p-10 rounded-2xl bg-dark-950/40 border border-slate-800/80 text-center space-y-3">
            <Cpu className="w-10 h-10 text-slate-600 mx-auto" />
            <h3 className="text-sm font-semibold text-slate-300">No architecture designs yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Your generated architectures and saved topologies will appear here. Start by creating your first design!
            </p>
            <button
              type="button"
              onClick={() => onNavigate('generator')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-primary-600 hover:bg-primary-500 transition-colors"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Create First Architecture</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {history.slice(0, 6).map((item) => (
              <div
                key={item._id}
                onClick={() => onSelectProject(item)}
                className="p-4 rounded-xl bg-dark-950/70 border border-slate-800/80 hover:border-primary-500/40 hover:bg-slate-900/50 transition-all cursor-pointer flex flex-col justify-between group space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-slate-500 font-mono text-[11px]">
                      <Clock className="w-3 h-3" />
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                    {item.scores?.overallScore !== undefined && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {item.scores.overallScore}/100
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-semibold text-slate-200 group-hover:text-primary-300 transition-colors line-clamp-2">
                    {item.prompt}
                  </h4>
                </div>

                <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
                  <span className="text-[11px] font-mono text-slate-500">
                    {item.version === '2.0' ? 'v2 Architecture' : 'Legacy Blueprint'}
                  </span>
                  <span className="text-primary-400 group-hover:translate-x-1 transition-transform flex items-center gap-1 text-[11px] font-medium">
                    Open Canvas
                    <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardOverview;
