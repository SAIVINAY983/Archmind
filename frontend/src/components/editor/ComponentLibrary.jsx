import React, { useState } from 'react';
import {
  Layers,
  Globe,
  Server,
  Database,
  Cloud,
  MessageSquare,
  Activity,
  Plus,
  Search,
  ChevronDown,
  ChevronRight,
  GripVertical,
} from 'lucide-react';

export const COMPONENT_CATALOG = [
  {
    category: 'Frontend',
    icon: Globe,
    color: 'text-sky-400',
    borderColor: 'border-sky-500/40',
    items: [
      { name: 'React Application', technology: 'React / Vite', tier: 'frontend', description: 'Client-side SPA with reactive user interface' },
      { name: 'Next.js Application', technology: 'Next.js / SSR', tier: 'frontend', description: 'Server-rendered full-stack web application' },
      { name: 'Mobile Application', technology: 'React Native / Flutter', tier: 'frontend', description: 'Native mobile client for iOS and Android' },
      { name: 'Admin Dashboard', technology: 'React / Tailwind', tier: 'frontend', description: 'Internal back-office management console' },
    ],
  },
  {
    category: 'Backend',
    icon: Server,
    color: 'text-indigo-400',
    borderColor: 'border-indigo-500/40',
    items: [
      { name: 'Node.js Service', technology: 'Node.js', tier: 'backend', description: 'Event-driven asynchronous microservice' },
      { name: 'Express API', technology: 'Express.js', tier: 'backend', description: 'RESTful API gateway and router' },
      { name: 'Python Service', technology: 'FastAPI / Python', tier: 'backend', description: 'High-performance API and data processing service' },
      { name: 'Authentication Service', technology: 'OAuth2 / JWT', tier: 'auth', description: 'Identity provider, tokens, and access control' },
      { name: 'API Gateway', technology: 'Kong / Envoy', tier: 'gateway', description: 'Routing, SSL termination, and rate limiting gateway' },
    ],
  },
  {
    category: 'Database & Cache',
    icon: Database,
    color: 'text-emerald-400',
    borderColor: 'border-emerald-500/40',
    items: [
      { name: 'PostgreSQL', technology: 'PostgreSQL (ACID)', tier: 'database', description: 'Relational database with schema enforcement' },
      { name: 'MongoDB', technology: 'MongoDB (NoSQL)', tier: 'database', description: 'Document database for flexible unstructured data' },
      { name: 'MySQL', technology: 'MySQL', tier: 'database', description: 'High-reliability relational database' },
      { name: 'Redis', technology: 'Redis Cache', tier: 'cache', description: 'In-memory key-value cache and session store' },
      { name: 'Elasticsearch', technology: 'Elasticsearch', tier: 'database', description: 'Distributed full-text search and analytics engine' },
    ],
  },
  {
    category: 'Infrastructure',
    icon: Cloud,
    color: 'text-amber-400',
    borderColor: 'border-amber-500/40',
    items: [
      { name: 'AWS EC2', technology: 'Virtual Compute (EC2)', tier: 'infrastructure', description: 'Scalable cloud virtual compute instances' },
      { name: 'AWS S3', technology: 'Object Storage (S3)', tier: 'infrastructure', description: 'Durable cloud object storage for assets and media' },
      { name: 'AWS Lambda', technology: 'Serverless Functions', tier: 'infrastructure', description: 'Event-driven on-demand serverless execution' },
      { name: 'CloudFront', technology: 'AWS CloudFront CDN', tier: 'infrastructure', description: 'Global content delivery network edge cache' },
      { name: 'Load Balancer', technology: 'ALB / NGINX', tier: 'infrastructure', description: 'Traffic distribution and health-checked proxy' },
      { name: 'CDN', technology: 'Edge CDN', tier: 'infrastructure', description: 'Distributed asset caching and latency optimization' },
    ],
  },
  {
    category: 'Messaging & Queues',
    icon: MessageSquare,
    color: 'text-purple-400',
    borderColor: 'border-purple-500/40',
    items: [
      { name: 'RabbitMQ', technology: 'RabbitMQ (AMQP)', tier: 'queue', description: 'Message broker for asynchronous task distribution' },
      { name: 'Kafka', technology: 'Apache Kafka', tier: 'queue', description: 'Distributed streaming platform for high-throughput events' },
      { name: 'Message Queue', technology: 'SQS / Celery', tier: 'queue', description: 'Decoupled asynchronous worker queue' },
    ],
  },
  {
    category: 'Monitoring & Observability',
    icon: Activity,
    color: 'text-rose-400',
    borderColor: 'border-rose-500/40',
    items: [
      { name: 'Logging Service', technology: 'Elastic / Loki', tier: 'monitoring', description: 'Centralized log aggregation and structured search' },
      { name: 'Monitoring Service', technology: 'Prometheus / Grafana', tier: 'monitoring', description: 'System telemetry, metrics, and health dashboards' },
      { name: 'Alerting Service', technology: 'PagerDuty / Opsgenie', tier: 'monitoring', description: 'Real-time incident response and automated alert dispatch' },
    ],
  },
];

const ComponentLibrary = ({ onAddComponent }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCategories, setExpandedCategories] = useState({
    Frontend: true,
    Backend: true,
    'Database & Cache': true,
    Infrastructure: false,
    'Messaging & Queues': false,
    'Monitoring & Observability': false,
  });

  const toggleCategory = (cat) => {
    setExpandedCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const onDragStart = (e, item) => {
    e.dataTransfer.setData('application/archmind-node', JSON.stringify(item));
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="flex flex-col h-full bg-dark-900/90 border border-slate-700/60 rounded-xl overflow-hidden shadow-xl">
      {/* Header */}
      <div className="p-3.5 border-b border-slate-700/60 bg-slate-900/70">
        <div className="flex items-center gap-2 mb-2.5">
          <Layers size={18} className="text-primary-400" />
          <h3 className="text-sm font-heading font-bold text-slate-100">Component Library</h3>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search components..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-md bg-dark-800/80 border border-slate-700/70 pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-primary-500 transition-colors"
          />
        </div>
      </div>

      {/* Catalog List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {COMPONENT_CATALOG.map((group) => {
          const filteredItems = group.items.filter(
            (item) =>
              item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
              item.technology.toLowerCase().includes(searchTerm.toLowerCase())
          );

          if (searchTerm && filteredItems.length === 0) return null;

          const isExpanded = searchTerm ? true : expandedCategories[group.category];
          const CategoryIcon = group.icon;

          return (
            <div key={group.category} className="rounded-lg border border-slate-700/40 bg-dark-800/40 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleCategory(group.category)}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800/60 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <CategoryIcon size={15} className={group.color} />
                  <span>{group.category}</span>
                  <span className="text-[10px] text-slate-400 font-normal">({filteredItems.length})</span>
                </div>
                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>

              {isExpanded && (
                <div className="p-2 space-y-1.5 border-t border-slate-700/30">
                  {filteredItems.map((item) => (
                    <div
                      key={item.name}
                      draggable
                      onDragStart={(e) => onDragStart(e, item)}
                      className="group flex items-center justify-between p-2 rounded-md bg-dark-900/60 border border-slate-700/50 hover:border-primary-500/50 hover:bg-slate-800/60 cursor-grab active:cursor-grabbing transition-all"
                      title="Drag onto canvas or click + to add"
                    >
                      <div className="flex items-center gap-2 min-w-0 pr-1">
                        <GripVertical size={13} className="text-slate-400 group-hover:text-primary-400 shrink-0" />
                        <div className="truncate">
                          <p className="text-xs font-medium text-slate-200 group-hover:text-white truncate">
                            {item.name}
                          </p>
                          <p className="text-[10px] text-slate-400 truncate">{item.technology}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onAddComponent(item)}
                        className="p-1 rounded bg-slate-800 hover:bg-primary-600 text-slate-400 hover:text-white transition-colors shrink-0"
                        title="Click to add to canvas"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="p-2 text-center text-[11px] text-slate-400 border-t border-slate-700/50 bg-slate-900/40">
        Tip: Drag components onto the canvas or click <Plus size={10} className="inline" />
      </div>
    </div>
  );
};

export default ComponentLibrary;
