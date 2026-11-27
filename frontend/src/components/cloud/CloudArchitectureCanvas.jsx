import React, { useCallback, useMemo, useRef } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import CustomCloudNode from './CustomCloudNode';
import { exportDiagram } from '../editor/exportUtils';
import { Download, Image as ImageIcon, FileText, ZoomIn } from 'lucide-react';

const nodeTypes = {
  customCloud: CustomCloudNode,
};

const CloudArchitectureCanvasContent = ({ initialNodes = [], initialEdges = [], provider = 'aws', projectName = 'ArchMind' }) => {
  const containerRef = useRef(null);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  React.useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  const handleExport = useCallback(
    async (format) => {
      await exportDiagram({
        containerSelector: '.cloud-flow-container',
        format,
        filename: `${projectName.toLowerCase()}-${provider}-cloud-architecture`,
        title: `${projectName} - ${provider.toUpperCase()} Cloud Architecture`,
      });
    },
    [projectName, provider]
  );

  return (
    <div className="relative h-[650px] w-full rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-2xl">
      {/* Top Floating Action Bar */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-2 rounded-lg bg-slate-900/90 p-1.5 border border-slate-700/60 backdrop-blur-md shadow-lg">
        <span className="text-[11px] font-semibold text-slate-300 px-2 flex items-center gap-1.5">
          <Download size={13} className="text-primary-400" />
          Export Canvas:
        </span>
        <button
          onClick={() => handleExport('png')}
          className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          title="Export as PNG"
        >
          <ImageIcon size={13} /> PNG
        </button>
        <button
          onClick={() => handleExport('svg')}
          className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          title="Export as SVG"
        >
          SVG
        </button>
        <button
          onClick={() => handleExport('pdf')}
          className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          title="Export as PDF"
        >
          <FileText size={13} /> PDF
        </button>
      </div>

      {/* React Flow Viewport */}
      <div ref={containerRef} className="cloud-flow-container h-full w-full">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.2}
          maxZoom={1.5}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#1e293b" gap={24} size={1} />
          <Controls className="!bg-slate-900 !border-slate-700 !fill-slate-300" />
          <MiniMap
            className="!bg-slate-950 !border-slate-800"
            nodeColor={(n) => {
              if (n.data?.category === 'frontend') return '#38bdf8';
              if (n.data?.category === 'compute') return '#34d399';
              if (n.data?.category === 'database') return '#f59e0b';
              if (n.data?.category === 'caching' || n.data?.category === 'messaging') return '#ec4899';
              return '#818cf8';
            }}
          />
        </ReactFlow>
      </div>
    </div>
  );
};

const CloudArchitectureCanvas = (props) => (
  <ReactFlowProvider>
    <CloudArchitectureCanvasContent {...props} />
  </ReactFlowProvider>
);

export default CloudArchitectureCanvas;
