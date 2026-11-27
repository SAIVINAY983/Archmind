/**
 * Cloud Diagram Service
 * Transforms architecture components into layered cloud architecture diagrams
 * compatible with @xyflow/react canvas.
 */
const { mapArchitectureToCloud } = require('./cloudServiceMapper');

const LAYERS = [
  { id: 'layer-cdn', name: 'Internet & CDN Layer', y: 40, color: '#38bdf8' },
  { id: 'layer-network', name: 'Networking & Ingress Layer', y: 190, color: '#818cf8' },
  { id: 'layer-compute', name: 'Application & Compute Layer', y: 340, color: '#34d399' },
  { id: 'layer-data', name: 'Database & Storage Layer', y: 490, color: '#f59e0b' },
  { id: 'layer-messaging', name: 'Messaging & In-Memory Layer', y: 640, color: '#ec4899' },
  { id: 'layer-observability', name: 'Security & Observability Layer', y: 790, color: '#a855f7' },
];

function assignNodeToLayer(category) {
  switch (category) {
    case 'frontend':
      return { layerIndex: 0, y: 40 };
    case 'networking':
      return { layerIndex: 1, y: 190 };
    case 'compute':
      return { layerIndex: 2, y: 340 };
    case 'database':
    case 'storage':
      return { layerIndex: 3, y: 490 };
    case 'messaging':
    case 'caching':
      return { layerIndex: 4, y: 640 };
    case 'monitoring':
    case 'security':
      return { layerIndex: 5, y: 790 };
    default:
      return { layerIndex: 2, y: 340 };
  }
}

/**
 * Generates layered cloud diagram nodes and edges
 */
function generateCloudDiagram(architecture, provider = 'aws', overrides = []) {
  const { serviceMappings } = mapArchitectureToCloud(architecture, provider, overrides);

  // Group nodes by layer
  const layerBuckets = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [] };

  serviceMappings.forEach((mapping) => {
    const { layerIndex } = assignNodeToLayer(mapping.category);
    layerBuckets[layerIndex].push(mapping);
  });

  // Always inject Observability / Secrets in layer 5 if not explicitly mapped
  if (layerBuckets[5].length === 0) {
    const monitoringService =
      provider === 'aws'
        ? { id: 'obs-cw', mappedServiceName: 'Amazon CloudWatch & Secrets Manager', category: 'monitoring' }
        : provider === 'azure'
        ? { id: 'obs-mon', mappedServiceName: 'Azure Monitor & Key Vault', category: 'monitoring' }
        : { id: 'obs-gcp', mappedServiceName: 'Cloud Monitoring & Secret Manager', category: 'monitoring' };

    layerBuckets[5].push({
      componentId: monitoringService.id,
      componentName: 'Observability & Secrets',
      originalTechnology: 'Cloud Native',
      category: 'monitoring',
      mappedServiceId: 'monitoring',
      mappedServiceName: monitoringService.mappedServiceName,
      provider,
      tier: 'Management',
      rationale: 'Unified infrastructure metrics, centralized logging, and encrypted secret storage',
    });
  }

  // Construct React Flow nodes
  const nodes = [];
  const startX = 100;
  const nodeWidth = 260;
  const gapX = 60;

  Object.entries(layerBuckets).forEach(([layerIdxStr, items]) => {
    const layerIdx = parseInt(layerIdxStr, 10);
    const layerConfig = LAYERS[layerIdx];

    items.forEach((item, itemIdx) => {
      const x = startX + itemIdx * (nodeWidth + gapX);
      const y = layerConfig.y;

      nodes.push({
        id: `cloud-${item.componentId}`,
        type: 'customCloud',
        position: { x, y },
        data: {
          label: item.mappedServiceName,
          componentName: item.componentName,
          originalTechnology: item.originalTechnology,
          serviceName: item.mappedServiceName,
          serviceId: item.mappedServiceId,
          category: item.category,
          tier: item.tier,
          provider: item.provider || provider,
          isSelfHosted: item.isSelfHosted,
          rationale: item.rationale,
          description: `${item.componentName} → ${item.mappedServiceName}`,
          layerName: layerConfig.name,
        },
      });
    });
  });

  // Build edges based on layer flow & dependencies
  const edges = [];
  let edgeIdCount = 1;

  // Connect frontend/CDN to networking
  layerBuckets[0].forEach((src) => {
    layerBuckets[1].forEach((tgt) => {
      edges.push({
        id: `ce-${edgeIdCount++}`,
        source: `cloud-${src.componentId}`,
        target: `cloud-${tgt.componentId}`,
        animated: true,
        label: 'HTTPS / TLS 1.3',
        style: { stroke: '#38bdf8', strokeWidth: 2 },
      });
    });
  });

  // If no networking layer, connect frontend directly to compute
  if (layerBuckets[1].length === 0) {
    layerBuckets[0].forEach((src) => {
      layerBuckets[2].forEach((tgt) => {
        edges.push({
          id: `ce-${edgeIdCount++}`,
          source: `cloud-${src.componentId}`,
          target: `cloud-${tgt.componentId}`,
          animated: true,
          label: 'API Requests',
          style: { stroke: '#38bdf8', strokeWidth: 2 },
        });
      });
    });
  } else {
    // Networking to compute
    layerBuckets[1].forEach((src) => {
      layerBuckets[2].forEach((tgt) => {
        edges.push({
          id: `ce-${edgeIdCount++}`,
          source: `cloud-${src.componentId}`,
          target: `cloud-${tgt.componentId}`,
          animated: false,
          label: 'Forward Traffic',
          style: { stroke: '#818cf8', strokeWidth: 2 },
        });
      });
    });
  }

  // Compute to data / storage
  layerBuckets[2].forEach((src) => {
    layerBuckets[3].forEach((tgt) => {
      edges.push({
        id: `ce-${edgeIdCount++}`,
        source: `cloud-${src.componentId}`,
        target: `cloud-${tgt.componentId}`,
        animated: false,
        label: 'Read/Write SQL/NoSQL',
        style: { stroke: '#f59e0b', strokeWidth: 2 },
      });
    });

    // Compute to messaging / caching
    layerBuckets[4].forEach((tgt) => {
      edges.push({
        id: `ce-${edgeIdCount++}`,
        source: `cloud-${src.componentId}`,
        target: `cloud-${tgt.componentId}`,
        animated: false,
        label: 'PubSub / Cache',
        style: { stroke: '#ec4899', strokeWidth: 2 },
      });
    });

    // Compute to Observability
    layerBuckets[5].forEach((tgt) => {
      edges.push({
        id: `ce-${edgeIdCount++}`,
        source: `cloud-${src.componentId}`,
        target: `cloud-${tgt.componentId}`,
        animated: false,
        style: { stroke: '#a855f7', strokeWidth: 1.5, strokeDasharray: '5,5' },
        label: 'Telemetry',
      });
    });
  });

  return {
    provider,
    nodes,
    edges,
    layers: LAYERS,
    totalNodes: nodes.length,
    totalEdges: edges.length,
  };
}

module.exports = {
  generateCloudDiagram,
  LAYERS,
};
