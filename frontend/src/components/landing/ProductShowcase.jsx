import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Layout,
  Server,
  Code2,
  Database,
  Cpu,
  Cloud,
  CheckCircle2,
  ArrowRight,
  ShieldAlert,
  FileCode,
  DollarSign,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const TABS = [
  { id: 'canvas', label: 'Interactive Canvas', icon: Layout },
  { id: 'hld-lld', label: 'HLD & LLD Specs', icon: Server },
  { id: 'database', label: 'Database Schema', icon: Database },
  { id: 'apis', label: 'REST APIs', icon: Cpu },
  { id: 'cloud', label: 'Cloud Intelligence', icon: Cloud },
];

const ProductShowcase = () => {
  const [activeTab, setActiveTab] = useState('canvas');

  return (
    <section id="product" className="py-24 bg-dark-900 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-primary-400">
            Unified Engineering Suite
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-extrabold text-white mt-2">
            Your entire architecture workflow, in one place.
          </h2>
          <p className="mt-4 text-slate-400 text-sm sm:text-base leading-relaxed">
            Move seamlessly from natural-language requirements to interactive diagrams, database
            schemas, API endpoints, and cloud infrastructure designs without switching tools.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center justify-center gap-1 sm:gap-2 overflow-x-auto pb-4 mb-8">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25 ring-1 ring-primary-400'
                    : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Showcase Display Window */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl overflow-hidden min-h-[480px]">
          {/* Mock Window Top Bar */}
          <div className="flex items-center justify-between px-5 py-3 bg-slate-900/90 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
              <span className="text-xs font-mono text-slate-400 ml-2">
                ArchMind View // {TABS.find((t) => t.id === activeTab)?.label}
              </span>
            </div>
            <Link
              to="/signup"
              className="text-xs text-primary-400 hover:text-primary-300 font-medium flex items-center gap-1 transition-colors"
            >
              <span>Try Live in Workspace</span>
              <ArrowRight size={12} />
            </Link>
          </div>

          {/* Tab Content Display */}
          <div className="p-6">
            {activeTab === 'canvas' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                  <div>
                    <h3 className="font-heading font-bold text-lg text-white">
                      Interactive React Flow Canvas
                    </h3>
                    <p className="text-xs text-slate-400">
                      Drag, connect, configure, and auto-align system components with custom handles.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                      PNG • SVG • PDF Export
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-primary-500/10 text-primary-400 border border-primary-500/20 font-medium">
                      Zoom & MiniMap
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 py-4">
                  <div className="rounded-xl border border-sky-500/30 bg-slate-900/80 p-4">
                    <span className="text-[10px] font-bold uppercase text-sky-400 px-2 py-0.5 rounded bg-sky-500/10">
                      Frontend
                    </span>
                    <h4 className="font-bold text-sm text-white mt-2">Next.js Client</h4>
                    <p className="text-xs text-slate-400 mt-1">SSR & Edge Cache Rendering</p>
                  </div>

                  <div className="rounded-xl border border-indigo-500/30 bg-slate-900/80 p-4">
                    <span className="text-[10px] font-bold uppercase text-indigo-400 px-2 py-0.5 rounded bg-indigo-500/10">
                      Gateway
                    </span>
                    <h4 className="font-bold text-sm text-white mt-2">API Gateway</h4>
                    <p className="text-xs text-slate-400 mt-1">Rate Limiter & Ingress</p>
                  </div>

                  <div className="rounded-xl border border-emerald-500/30 bg-slate-900/80 p-4">
                    <span className="text-[10px] font-bold uppercase text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10">
                      Backend
                    </span>
                    <h4 className="font-bold text-sm text-white mt-2">Payment Service</h4>
                    <p className="text-xs text-slate-400 mt-1">FastAPI / Node.js Engine</p>
                  </div>

                  <div className="rounded-xl border border-amber-500/30 bg-slate-900/80 p-4">
                    <span className="text-[10px] font-bold uppercase text-amber-400 px-2 py-0.5 rounded bg-amber-500/10">
                      Database
                    </span>
                    <h4 className="font-bold text-sm text-white mt-2">PostgreSQL</h4>
                    <p className="text-xs text-slate-400 mt-1">Transactional Storage</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'hld-lld' && (
              <div className="space-y-4">
                <div className="pb-4 border-b border-slate-800">
                  <h3 className="font-heading font-bold text-lg text-white">
                    High-Level & Low-Level Design Specifications
                  </h3>
                  <p className="text-xs text-slate-400">
                    Structured component boundaries, service contracts, design patterns, and protocols.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 space-y-2">
                    <span className="text-[10px] font-bold uppercase text-primary-400">
                      HLD Tier Structure
                    </span>
                    <div className="space-y-1.5 text-slate-300">
                      <div className="p-2 rounded bg-slate-950 border border-slate-800/80 flex justify-between">
                        <span>Presentation Tier:</span>
                        <strong className="text-slate-200">React SPA + CDN Edge</strong>
                      </div>
                      <div className="p-2 rounded bg-slate-950 border border-slate-800/80 flex justify-between">
                        <span>Application Tier:</span>
                        <strong className="text-slate-200">Modular Express / FastAPI Services</strong>
                      </div>
                      <div className="p-2 rounded bg-slate-950 border border-slate-800/80 flex justify-between">
                        <span>Data Tier:</span>
                        <strong className="text-slate-200">PostgreSQL Multi-AZ + Redis Cluster</strong>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 space-y-2">
                    <span className="text-[10px] font-bold uppercase text-accent-400">
                      LLD Design Patterns
                    </span>
                    <ul className="space-y-1.5 text-slate-300">
                      <li className="flex items-center gap-2 p-2 rounded bg-slate-950 border border-slate-800/80">
                        <CheckCircle2 size={13} className="text-primary-400 shrink-0" />
                        <span><strong>Repository Pattern:</strong> Decoupled data access logic</span>
                      </li>
                      <li className="flex items-center gap-2 p-2 rounded bg-slate-950 border border-slate-800/80">
                        <CheckCircle2 size={13} className="text-primary-400 shrink-0" />
                        <span><strong>Circuit Breaker:</strong> Resilient external payment retries</span>
                      </li>
                      <li className="flex items-center gap-2 p-2 rounded bg-slate-950 border border-slate-800/80">
                        <CheckCircle2 size={13} className="text-primary-400 shrink-0" />
                        <span><strong>Event-Driven Pub/Sub:</strong> Asynchronous order confirmations</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'database' && (
              <div className="space-y-4 font-mono text-xs">
                <div className="pb-3 border-b border-slate-800 flex justify-between items-center font-sans">
                  <div>
                    <h3 className="font-heading font-bold text-lg text-white">
                      Relational Schemas & Mongoose Models
                    </h3>
                    <p className="text-xs text-slate-400">
                      Normalized tables, constraints, indexes, and downloadable SQL DDL scripts.
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 text-xs">
                    PostgreSQL / MySQL / MongoDB
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/70 space-y-2">
                    <div className="text-primary-400 font-bold">TABLE: users</div>
                    <div className="text-slate-300 space-y-1">
                      <div>id: UUID [PRIMARY KEY]</div>
                      <div>email: VARCHAR(255) [UNIQUE, INDEX]</div>
                      <div>password_hash: VARCHAR(255) [NOT NULL]</div>
                      <div>role: VARCHAR(50) [DEFAULT 'customer']</div>
                      <div>created_at: TIMESTAMP WITH TIME ZONE</div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/70 space-y-2">
                    <div className="text-emerald-400 font-bold">TABLE: orders</div>
                    <div className="text-slate-300 space-y-1">
                      <div>id: UUID [PRIMARY KEY]</div>
                      <div>user_id: UUID [FOREIGN KEY -&gt; users.id]</div>
                      <div>total_amount: DECIMAL(10,2) [NOT NULL]</div>
                      <div>status: VARCHAR(50) [INDEX]</div>
                      <div>updated_at: TIMESTAMP WITH TIME ZONE</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'apis' && (
              <div className="space-y-3 font-mono text-xs">
                <div className="pb-3 border-b border-slate-800 font-sans">
                  <h3 className="font-heading font-bold text-lg text-white">
                    REST API Specifications & OpenAPI 3.1
                  </h3>
                  <p className="text-xs text-slate-400">
                    Comprehensive endpoint contracts with request schemas, auth guards, and status codes.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/70 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold text-[10px]">
                        POST
                      </span>
                      <code className="text-slate-200">/api/v1/auth/register</code>
                    </div>
                    <span className="text-slate-400 text-[11px] font-sans">Public • 201 Created</span>
                  </div>

                  <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/70 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-400 font-bold text-[10px]">
                        GET
                      </span>
                      <code className="text-slate-200">/api/v1/orders</code>
                    </div>
                    <span className="text-slate-400 text-[11px] font-sans">
                      Bearer JWT Required • 200 OK
                    </span>
                  </div>

                  <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/70 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 font-bold text-[10px]">
                        POST
                      </span>
                      <code className="text-slate-200">/api/v1/checkout/process</code>
                    </div>
                    <span className="text-slate-400 text-[11px] font-sans">
                      Stripe Gateway Idempotency • 200 OK
                    </span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'cloud' && (
              <div className="space-y-4">
                <div className="pb-3 border-b border-slate-800 flex justify-between items-center">
                  <div>
                    <h3 className="font-heading font-bold text-lg text-white">
                      Cloud Architecture Intelligence & Terraform IaC
                    </h3>
                    <p className="text-xs text-slate-400">
                      Multi-cloud service mapping across AWS, Azure, and GCP with automated cost modeling.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                      AWS
                    </span>
                    <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 text-[10px] font-bold">
                      Azure
                    </span>
                    <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[10px] font-bold">
                      GCP
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 space-y-1.5">
                    <span className="text-slate-400">Monthly Cost Modeling:</span>
                    <div className="text-xl font-bold font-heading text-emerald-400">
                      $214.50 <span className="text-xs text-slate-500 font-normal">/ mo</span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Computed from AWS on-demand rate cards with Multi-AZ HA.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 space-y-1.5">
                    <span className="text-slate-400">Infrastructure as Code:</span>
                    <div className="text-xl font-bold font-heading text-primary-400">
                      6 Terraform Files
                    </div>
                    <p className="text-[11px] text-slate-400">
                      main.tf, variables.tf, outputs.tf with zero hardcoded credentials.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 space-y-1.5">
                    <span className="text-slate-400">Security Posture Audit:</span>
                    <div className="text-xl font-bold font-heading text-sky-400">92 / 100 Score</div>
                    <p className="text-[11px] text-slate-400">
                      Private database subnets & encryption at rest verified.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductShowcase;
