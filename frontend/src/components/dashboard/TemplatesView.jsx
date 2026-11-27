import React, { useState } from 'react';
import {
  Boxes,
  ArrowRight,
  Cpu,
  Layers,
  Database,
  Shield,
  Zap,
} from 'lucide-react';

const TEMPLATES_CATALOG = [
  {
    id: 'ecommerce',
    title: 'High-Scale E-Commerce Microservices',
    category: 'Microservices',
    difficulty: 'Production Grade',
    prompt:
      'Design a high-scale e-commerce platform for 250,000 daily active users with payment processing, user authentication, inventory management, product catalog, search with Elasticsearch, and order fulfillment.',
    components: [
      'React Client',
      'API Gateway',
      'Auth Service',
      'Catalog Service',
      'Order Service',
      'Payment Gateway',
      'Kafka Event Bus',
      'PostgreSQL DB',
      'Redis Cache',
    ],
    features: ['High Throughput', 'Event-Driven', 'PCI-DSS Compliant'],
  },
  {
    id: 'fintech',
    title: 'Fintech Banking & Ledger Engine',
    category: 'Fintech',
    difficulty: 'Enterprise',
    prompt:
      'Architect a secure fintech banking & transaction processing system with double-entry ledger, fraud detection pipeline, PCI-DSS compliant vaults, webhook dispatcher, and automated reconciliations.',
    components: [
      'Next.js Portal',
      'Envoy Gateway',
      'Auth & KYC Service',
      'Double-Entry Ledger',
      'Fraud Detection Engine',
      'Encrypted Vault DB',
      'RabbitMQ Queue',
    ],
    features: ['mTLS Security', 'Zero Data Loss', 'Audit Logging'],
  },
  {
    id: 'rag-ai',
    title: 'Real-Time Enterprise AI / RAG Platform',
    category: 'AI Systems',
    difficulty: 'Advanced',
    prompt:
      'Build an enterprise AI retrieval-augmented generation (RAG) platform with document ingestion pipelines, hybrid semantic search, vector embeddings, caching, rate-limited public APIs, and LLM orchestration.',
    components: [
      'Web Dashboard',
      'FastAPI Ingestion',
      'Embedding Worker',
      'Vector Database (Qdrant)',
      'Document Cache',
      'LLM Router',
      'PostgreSQL Metadata',
    ],
    features: ['Semantic Search', 'Streaming Responses', 'Token Throttling'],
  },
  {
    id: 'saas-tenant',
    title: 'Multi-Tenant Cloud SaaS Platform',
    category: 'SaaS Platform',
    difficulty: 'Production Grade',
    prompt:
      'Design a multi-tenant enterprise B2B SaaS platform with role-based access control, workspace tenant isolation, Stripe billing integration, usage metering, and real-time collaboration via WebSockets.',
    components: [
      'React App',
      'Node.js Edge Gateway',
      'Tenant Provisioner',
      'Stripe Webhook Service',
      'WebSocket Collaboration Hub',
      'Sharded PostgreSQL',
      'Redis Pub/Sub',
    ],
    features: ['Tenant Isolation', 'Usage Metering', 'Real-time Sync'],
  },
  {
    id: 'iot-streaming',
    title: 'IoT Telemetry & Analytics Pipeline',
    category: 'Data & IoT',
    difficulty: 'Enterprise',
    prompt:
      'Architect a real-time IoT device telemetry ingestion pipeline capable of ingesting 100,000 sensor events per second with anomaly detection, hot time-series storage, cold data archiving, and dashboard alerting.',
    components: [
      'IoT Sensor Network',
      'MQTT / Kafka Broker',
      'Stream Processor (Flink)',
      'Time-Series DB (TimescaleDB)',
      'S3 Cold Storage',
      'Alerting Engine',
      'Monitoring Dashboard',
    ],
    features: ['Sub-second Ingestion', 'Time-Series Queries', 'S3 Cold Tier'],
  },
  {
    id: 'health-hipaa',
    title: 'Healthcare Platform (HIPAA Compliant)',
    category: 'Healthcare',
    difficulty: 'Strict Compliance',
    prompt:
      'Design a HIPAA-compliant telemedicine platform with encrypted video consultations, electronic health record (EHR) integrations, patient scheduling, and encrypted medical document storage.',
    components: [
      'Patient Mobile/Web App',
      'HIPAA API Gateway',
      'Scheduling Service',
      'WebRTC Video Server',
      'EHR Integration Engine',
      'Encrypted Storage DB',
      'Immutable Audit Log',
    ],
    features: ['HIPAA Certified', 'End-to-End Encryption', 'Immutable Audit'],
  },
];

const TemplatesView = ({ onUseTemplate }) => {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Microservices', 'Fintech', 'AI Systems', 'SaaS Platform', 'Data & IoT'];

  const filtered =
    selectedCategory === 'All'
      ? TEMPLATES_CATALOG
      : TEMPLATES_CATALOG.filter((t) => t.category === selectedCategory);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 font-sans max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold font-heading text-white">
          Architecture Templates Library
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Pre-engineered blueprints for common industry architectures. Load any template to customize components, schemas, and cloud specifications.
        </p>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
              selectedCategory === cat
                ? 'bg-primary-500/20 text-primary-300 border border-primary-500/40'
                : 'bg-dark-950 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((tmpl) => (
          <div
            key={tmpl.id}
            className="p-5 rounded-2xl bg-dark-950/80 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between group space-y-4 shadow-lg"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-primary-500/10 text-primary-400 border border-primary-500/20">
                  {tmpl.category}
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  {tmpl.difficulty}
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-100 group-hover:text-primary-300 transition-colors">
                {tmpl.title}
              </h3>

              <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                {tmpl.prompt}
              </p>

              {/* Key components */}
              <div className="pt-2">
                <p className="text-[11px] font-medium text-slate-400 mb-1.5">Architecture Nodes:</p>
                <div className="flex flex-wrap gap-1">
                  {tmpl.components.slice(0, 5).map((comp, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800"
                    >
                      {comp}
                    </span>
                  ))}
                  {tmpl.components.length > 5 && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-500 border border-slate-800">
                      +{tmpl.components.length - 5} more
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800/60 flex items-center justify-end">
              <button
                type="button"
                onClick={() => onUseTemplate(tmpl.prompt)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-primary-600 via-primary-500 to-accent-600 hover:from-primary-500 hover:to-accent-500 shadow-sm transition-all"
              >
                <span>Load into Architecture Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TemplatesView;
