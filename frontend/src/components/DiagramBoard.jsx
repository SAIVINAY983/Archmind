import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  useReactFlow,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import CustomArchitectureNode from './editor/CustomArchitectureNode';
import ComponentLibrary from './editor/ComponentLibrary';
import NodeConfigurationPanel from './editor/NodeConfigurationPanel';
import EdgeConfigurationPanel, { RELATIONSHIP_TYPES } from './editor/EdgeConfigurationPanel';
import ComponentImproverModal from './editor/ComponentImproverModal';
import ArchitectureVersionHistory from './editor/ArchitectureVersionHistory';
import ArchitectureToolbar from './editor/ArchitectureToolbar';
import EngineeringAssistantPanel from './assistant/EngineeringAssistantPanel';
import { exportDiagram } from './editor/exportUtils';
import { architectureAPI } from '../services/api';

const MAX_HISTORY_STEPS = 30;

const DiagramBoardContent = ({
  data,
  generationId,
  validation,
  requirements,
  onSaveArchitecture,
  onOpenValidation,
  onRerunValidation,
  isValidating = false,
}) => {
  const reactFlowInstance = useReactFlow();
  const containerRef = useRef(null);

  // Map incoming validation issues to component names/ids
  const validationMap = useMemo(() => {
    const map = {};
    if (!validation) return map;
    const allIssues = [
      ...(validation.criticalIssues || []).map((i) => ({ ...i, severity: 'critical' })),
      ...(validation.warnings || []).map((i) => ({ ...i, severity: 'warning' })),
    ];

    allIssues.forEach((issue) => {
      const compTarget = (issue.affectedComponent || '').toLowerCase();
      map[compTarget] = issue;
    });
    return map;
  }, [validation]);

  // Initial nodes with custom node type & positioned coordinates
  const initialNodes = useMemo(() => {
    return (data?.nodes || []).map((node, index) => {
      const nodeName = (node.data?.label || node.data?.name || node.id || '').toLowerCase();
      const nodeTier = (node.data?.tier || '').toLowerCase();
      const matchedIssue = validationMap[nodeName] || validationMap[nodeTier] || null;

      return {
        ...node,
        type: 'customArchitecture',
        position: node.position || {
          x: (index % 3) * 280 + 60,
          y: Math.floor(index / 3) * 180 + 60,
        },
        data: {
          ...node.data,
          tier: node.data?.tier || 'backend',
          label: node.data?.label || node.data?.name || `Component ${index + 1}`,
          validationIssue: matchedIssue,
        },
      };
    });
  }, [data?.nodes, validationMap]);

  const initialEdges = useMemo(() => {
    return (data?.edges || []).map((edge, idx) => ({
      ...edge,
      id: String(edge.id || `edge-${idx + 1}`),
      animated: edge.animated !== undefined ? edge.animated : true,
      style: edge.style || { stroke: '#7dd3fc', strokeWidth: 2 },
      data: {
        ...(edge.data || {}),
        relationshipType: edge.data?.relationshipType || edge.label || 'REST API',
        label: edge.label || edge.data?.label || 'REST API',
      },
    }));
  }, [data?.edges]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Undo / Redo history stacks
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const isUndoRedoAction = useRef(false);

  // UI state
  const [showLibrary, setShowLibrary] = useState(false);
  const [selectedNode, setSelectedNode] = useState(null);
  const [selectedEdge, setSelectedEdge] = useState(null);
  const [improvingNode, setImprovingNode] = useState(null);
  const [showVersions, setShowVersions] = useState(false);
  const [showAssistant, setShowAssistant] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Helper to push history snapshot
  const pushHistorySnapshot = useCallback(
    (newNodes = nodes, newEdges = edges) => {
      if (isUndoRedoAction.current) return;
      setUndoStack((prev) => {
        const next = [...prev, { nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) }];
        return next.length > MAX_HISTORY_STEPS ? next.slice(next.length - MAX_HISTORY_STEPS) : next;
      });
      setRedoStack([]);
      setHasUnsavedChanges(true);
    },
    [nodes, edges]
  );

  // Sync when data prop changes
  useEffect(() => {
    if (data?.nodes) {
      const formattedNodes = data.nodes.map((node, index) => {
        const nodeName = (node.data?.label || node.data?.name || node.id || '').toLowerCase();
        const nodeTier = (node.data?.tier || '').toLowerCase();
        const matchedIssue = validationMap[nodeName] || validationMap[nodeTier] || null;

        return {
          ...node,
          type: 'customArchitecture',
          position: node.position || {
            x: (index % 3) * 280 + 60,
            y: Math.floor(index / 3) * 180 + 60,
          },
          data: {
            ...node.data,
            tier: node.data?.tier || 'backend',
            label: node.data?.label || node.data?.name || `Component ${index + 1}`,
            validationIssue: matchedIssue,
          },
        };
      });
      setNodes(formattedNodes);
    }
    if (data?.edges) {
      setEdges(
        data.edges.map((edge, idx) => ({
          ...edge,
          id: String(edge.id || `edge-${idx + 1}`),
          animated: edge.animated !== undefined ? edge.animated : true,
          style: edge.style || { stroke: '#7dd3fc', strokeWidth: 2 },
          data: {
            ...(edge.data || {}),
            relationshipType: edge.data?.relationshipType || edge.label || 'REST API',
            label: edge.label || edge.data?.label || 'REST API',
          },
        }))
      );
    }
    setUndoStack([]);
    setRedoStack([]);
    setHasUnsavedChanges(false);
  }, [data, validationMap, setNodes, setEdges]);

  // Connect edge with validation (prevent self-connections & duplicates)
  const onConnect = useCallback(
    (params) => {
      if (params.source === params.target) {
        return; // Reject self connections
      }
      pushHistorySnapshot();
      const defaultRel = 'REST API';
      const matched = RELATIONSHIP_TYPES.find((r) => r.id === defaultRel);
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            animated: true,
            label: defaultRel,
            style: { stroke: matched?.stroke || '#7dd3fc', strokeWidth: 2 },
            data: { relationshipType: defaultRel, label: defaultRel },
          },
          eds
        )
      );
    },
    [pushHistorySnapshot, setEdges]
  );

  // Undo Action
  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    isUndoRedoAction.current = true;

    setRedoStack((prev) => [
      ...prev,
      { nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) },
    ]);
    setUndoStack((prev) => prev.slice(0, prev.length - 1));

    setNodes(previous.nodes);
    setEdges(previous.edges);
    setHasUnsavedChanges(true);

    setTimeout(() => {
      isUndoRedoAction.current = false;
    }, 50);
  }, [undoStack, nodes, edges, setNodes, setEdges]);

  // Redo Action
  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    isUndoRedoAction.current = true;

    setUndoStack((prev) => [
      ...prev,
      { nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) },
    ]);
    setRedoStack((prev) => prev.slice(0, prev.length - 1));

    setNodes(next.nodes);
    setEdges(next.edges);
    setHasUnsavedChanges(true);

    setTimeout(() => {
      isUndoRedoAction.current = false;
    }, 50);
  }, [redoStack, nodes, edges, setNodes, setEdges]);

  // Keyboard Shortcuts (Ctrl+Z, Ctrl+Shift+Z, Ctrl+Y)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea') return;

      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      } else if (
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z') ||
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y')
      ) {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  // Add Component (Click-to-Add or Drag-to-Add)
  const handleAddComponent = useCallback(
    (item, customPos = null) => {
      pushHistorySnapshot();
      const uniqueId = `node-${item.tier}-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
      const position =
        customPos || {
          x: 150 + Math.random() * 200,
          y: 120 + Math.random() * 150,
        };

      const newNode = {
        id: uniqueId,
        type: 'customArchitecture',
        position,
        data: {
          label: item.name,
          name: item.name,
          technology: item.technology,
          tier: item.tier,
          description: item.description,
          responsibilities: [item.description],
          scalingStrategy: 'Stateless scale on demand',
          securityConsiderations: 'TLS encryption & access control',
        },
      };

      setNodes((nds) => [...nds, newNode]);
    },
    [pushHistorySnapshot, setNodes]
  );

  // Drag and drop onto canvas
  const onDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      const rawData = e.dataTransfer.getData('application/archmind-node');
      if (!rawData) return;
      try {
        const item = JSON.parse(rawData);
        const position = reactFlowInstance.screenToFlowPosition({
          x: e.clientX,
          y: e.clientY,
        });
        handleAddComponent(item, position);
      } catch (err) {
        console.error('Failed to drop component onto canvas', err);
      }
    },
    [reactFlowInstance, handleAddComponent]
  );

  // Duplicate Node
  const handleDuplicateNode = useCallback(
    (nodeId) => {
      const target = nodes.find((n) => n.id === nodeId);
      if (!target) return;
      pushHistorySnapshot();

      const dupId = `${target.id}-copy-${Date.now().toString(36)}`;
      const dupNode = {
        ...target,
        id: dupId,
        position: {
          x: target.position.x + 40,
          y: target.position.y + 40,
        },
        data: {
          ...target.data,
          label: `${target.data?.label || 'Component'} (Copy)`,
          name: `${target.data?.name || 'Component'} (Copy)`,
        },
      };

      setNodes((nds) => [...nds, dupNode]);
    },
    [nodes, pushHistorySnapshot, setNodes]
  );

  // Delete Node
  const handleDeleteNode = useCallback(
    (nodeId) => {
      pushHistorySnapshot();
      setNodes((nds) => nds.filter((n) => n.id !== nodeId));
      setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
      if (selectedNode?.id === nodeId) setSelectedNode(null);
    },
    [pushHistorySnapshot, setNodes, setEdges, selectedNode]
  );

  // Save Node Configuration
  const handleSaveNodeConfig = useCallback(
    (updatedNode) => {
      pushHistorySnapshot();
      setNodes((nds) => nds.map((n) => (n.id === updatedNode.id ? updatedNode : n)));
      setSelectedNode(null);
    },
    [pushHistorySnapshot, setNodes]
  );

  // Save Edge Configuration
  const handleSaveEdgeConfig = useCallback(
    (updatedEdge) => {
      pushHistorySnapshot();
      setEdges((eds) => eds.map((e) => (e.id === updatedEdge.id ? updatedEdge : e)));
      setSelectedEdge(null);
    },
    [pushHistorySnapshot, setEdges]
  );

  // Delete Edge
  const handleDeleteEdge = useCallback(
    (edgeId) => {
      pushHistorySnapshot();
      setEdges((eds) => eds.filter((e) => e.id !== edgeId));
      if (selectedEdge?.id === edgeId) setSelectedEdge(null);
    },
    [pushHistorySnapshot, setEdges, selectedEdge]
  );

  // Apply AI Improvements for single component
  const handleApplyAIImprovements = useCallback(
    ({ componentId, improvedData, newEdges = [] }) => {
      pushHistorySnapshot();
      setNodes((nds) =>
        nds.map((n) => {
          if (n.id !== componentId) return n;
          return {
            ...n,
            data: {
              ...n.data,
              ...improvedData,
              label: improvedData.name || n.data.label,
              name: improvedData.name || n.data.name,
            },
          };
        })
      );

      if (newEdges.length > 0) {
        setEdges((eds) => {
          const existingPairKeys = new Set(eds.map((e) => `${e.source}->${e.target}`));
          const filteredNew = newEdges.filter((e) => !existingPairKeys.has(`${e.source}->${e.target}`));
          return [...eds, ...filteredNew];
        });
      }
    },
    [pushHistorySnapshot, setNodes, setEdges]
  );

  // Save canvas modifications to backend
  const handleSaveCanvas = async () => {
    if (!generationId) {
      alert('Save is available once an initial architecture is generated.');
      return;
    }
    setIsSaving(true);
    try {
      const hldComponents = nodes.map((n) => ({
        id: n.id,
        name: n.data?.label || n.data?.name || n.id,
        description: n.data?.description || '',
        technology: n.data?.technology || '',
        tier: n.data?.tier || 'backend',
      }));

      const { data: updatedData } = await architectureAPI.updateCanvas(generationId, {
        nodes,
        edges,
        hldComponents,
      });

      setHasUnsavedChanges(false);
      onSaveArchitecture?.(updatedData);
    } catch (err) {
      console.error(err);
      alert('Failed to save canvas modifications.');
    } finally {
      setIsSaving(false);
    }
  };

  // Export Diagram (PNG, SVG, PDF)
  const handleExport = async (format) => {
    setIsExporting(true);
    try {
      await exportDiagram({
        format,
        elementQuery: '.react-flow',
        title: 'ArchMind System Architecture',
        filename: 'archmind-architecture',
      });
    } catch (err) {
      console.error('Export failed', err);
      alert(`Export as ${format.toUpperCase()} failed: ${err.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  // Toggle Fullscreen
  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Auto-Layout Nodes Cleanly by Architectural Tiers
  const handleAutoLayout = useCallback(() => {
    pushHistorySnapshot();

    const tierOrder = {
      frontend: 0, client: 0, cdn: 0,
      gateway: 1, ingress: 1, auth: 1,
      backend: 2, service: 2, api: 2,
      database: 3, db: 3, cache: 3, storage: 3,
      queue: 4, messaging: 4, external: 4, infrastructure: 4, monitoring: 4,
    };

    const tierY = { 0: 60, 1: 240, 2: 420, 3: 600, 4: 780 };
    const tierCounts = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };

    const updatedNodes = nodes.map((n) => {
      const tierKey = (n.data?.tier || n.data?.category || n.data?.type || 'backend').toLowerCase();
      const rank = tierOrder[tierKey] !== undefined ? tierOrder[tierKey] : 2;
      const col = tierCounts[rank]++;
      const x = 60 + col * 330;
      const y = tierY[rank] || 420;

      return {
        ...n,
        position: { x, y },
      };
    });

    setNodes(updatedNodes);
    setHasUnsavedChanges(true);
    setTimeout(() => {
      reactFlowInstance.fitView({ padding: 0.2 });
    }, 60);
  }, [nodes, pushHistorySnapshot, setNodes, reactFlowInstance]);

  // Attach callbacks into node data so node hover buttons trigger actions
  const nodesWithCallbacks = useMemo(() => {
    return nodes.map((node) => ({
      ...node,
      data: {
        ...node.data,
        onEdit: (id) => setSelectedNode(nodes.find((n) => n.id === id) || null),
        onDuplicate: handleDuplicateNode,
        onDelete: handleDeleteNode,
        onImproveAI: (id) => setImprovingNode(nodes.find((n) => n.id === id) || null),
      },
    }));
  }, [nodes, handleDuplicateNode, handleDeleteNode]);

  const nodeTypes = useMemo(() => ({ customArchitecture: CustomArchitectureNode }), []);

  const totalValidationIssues = (validation?.criticalIssues?.length || 0) + (validation?.warnings?.length || 0);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full rounded-xl overflow-hidden border border-slate-700/50 bg-dark-800/80 shadow-inner flex"
    >
      {/* Collapsible Component Library Drawer */}
      {showLibrary && (
        <div className="canvas-ui-exclude absolute top-16 left-3 bottom-3 z-40 w-64 md:w-72 shadow-2xl">
          <ComponentLibrary onAddComponent={(item) => handleAddComponent(item)} />
        </div>
      )}

      {/* Node Configuration Drawer */}
      {selectedNode && (
        <div className="canvas-ui-exclude absolute top-16 right-3 bottom-3 z-40 w-80 md:w-96 shadow-2xl">
          <NodeConfigurationPanel
            node={selectedNode}
            onSave={handleSaveNodeConfig}
            onClose={() => setSelectedNode(null)}
            onDelete={handleDeleteNode}
            onDuplicate={handleDuplicateNode}
            onImproveAI={(id) => {
              setSelectedNode(null);
              setImprovingNode(nodes.find((n) => n.id === id) || null);
            }}
          />
        </div>
      )}

      {/* Edge Configuration Drawer */}
      {selectedEdge && (
        <div className="canvas-ui-exclude absolute top-16 right-3 z-40 shadow-2xl">
          <EdgeConfigurationPanel
            edge={selectedEdge}
            onSave={handleSaveEdgeConfig}
            onClose={() => setSelectedEdge(null)}
            onDelete={handleDeleteEdge}
          />
        </div>
      )}

      {/* Partial AI Component Improver Modal */}
      {improvingNode && (
        <ComponentImproverModal
          isOpen={Boolean(improvingNode)}
          onClose={() => setImprovingNode(null)}
          component={improvingNode}
          nodes={nodes}
          edges={edges}
          generationId={generationId}
          requirements={requirements}
          onApplyImprovements={handleApplyAIImprovements}
        />
      )}

      {/* Version Management Drawer */}
      <ArchitectureVersionHistory
        isOpen={showVersions}
        onClose={() => setShowVersions(false)}
        generationId={generationId}
        currentArchitecture={{
          ...(data || {}),
          diagramData: { nodes, edges },
        }}
        onRestoreVersion={(restoredPayload) => {
          if (restoredPayload?.currentArchitecture) {
            onSaveArchitecture?.(restoredPayload);
          }
        }}
      />

      {/* AI Engineering Assistant Drawer */}
      {showAssistant && (
        <div className="canvas-ui-exclude absolute top-16 right-3 bottom-3 z-40 w-80 md:w-96 shadow-2xl">
          <EngineeringAssistantPanel
            generationId={generationId}
            currentArchitecture={{
              ...(data || {}),
              diagramData: { nodes, edges },
            }}
            onArchitectureModified={(payload) => {
              if (payload.architecture) {
                onSaveArchitecture?.(payload);
              }
            }}
          />
        </div>
      )}

      {/* Top Architecture Toolbar */}
      <ArchitectureToolbar
        canUndo={undoStack.length > 0}
        canRedo={redoStack.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onZoomIn={() => reactFlowInstance.zoomIn()}
        onZoomOut={() => reactFlowInstance.zoomOut()}
        onFitView={() => reactFlowInstance.fitView({ padding: 0.2 })}
        onAutoLayout={handleAutoLayout}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        onExport={handleExport}
        isExporting={isExporting}
        showLibrary={showLibrary}
        onToggleLibrary={() => setShowLibrary((prev) => !prev)}
        onToggleVersions={() => setShowVersions(true)}
        onToggleAssistant={() => setShowAssistant((prev) => !prev)}
        showAssistant={showAssistant}
        onSaveCanvas={handleSaveCanvas}
        isSaving={isSaving}
        hasUnsavedChanges={hasUnsavedChanges}
        validationIssueCount={totalValidationIssues}
        onOpenValidation={onOpenValidation}
        onRerunValidation={onRerunValidation}
        isValidating={isValidating}
      />

      {/* React Flow Canvas */}
      <div className="flex-1 h-full w-full relative" onDragOver={onDragOver} onDrop={onDrop}>
        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 via-transparent to-accent-500/5 pointer-events-none z-0" />
        <ReactFlow
          nodes={nodesWithCallbacks}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={(_, node) => {
            setSelectedEdge(null);
            setSelectedNode(node);
          }}
          onEdgeClick={(_, edge) => {
            setSelectedNode(null);
            setSelectedEdge(edge);
          }}
          onPaneClick={() => {
            setSelectedNode(null);
            setSelectedEdge(null);
          }}
          fitView
          className="z-10 relative"
        >
          <Background color="#1f2937" gap={22} size={1.5} />
          <Controls className="filter drop-shadow-[0_0_5px_rgba(56,189,248,0.2)] !bottom-4 !left-4" />
          <MiniMap
            nodeColor={(n) => {
              const tier = (n.data?.tier || '').toLowerCase();
              if (tier === 'frontend') return '#38bdf8';
              if (tier === 'database') return '#34d399';
              if (tier === 'cache') return '#fbbf24';
              if (tier === 'queue') return '#c084fc';
              if (tier === 'monitoring') return '#fb7185';
              return '#818cf8';
            }}
            maskColor="rgba(8, 12, 20, 0.85)"
            style={{
              background: '#111827',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '8px',
              bottom: 16,
              right: 16,
            }}
          />
        </ReactFlow>
      </div>
    </div>
  );
};

const DiagramBoard = (props) => (
  <ReactFlowProvider>
    <DiagramBoardContent {...props} />
  </ReactFlowProvider>
);

export default DiagramBoard;
