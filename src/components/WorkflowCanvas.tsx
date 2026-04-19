import { useCallback, useRef, type DragEvent } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  type ReactFlowInstance,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useWorkflowStore } from '@/store/workflowStore';
import {
  StartNode,
  TaskNode,
  ApprovalNode,
  AutomatedNode,
  EndNode,
} from '@/components/nodes/NodeComponents';
import type { WorkflowNodeType, NodeData } from '@/types/workflow';

// ─── Register custom node types ───────────────────────────────────────────────

const nodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  automated: AutomatedNode,
  end: EndNode,
};

// ─── Default data for each node type ─────────────────────────────────────────

function getDefaultData(type: WorkflowNodeType): NodeData {
  switch (type) {
    case 'start':
      return { type: 'start', title: 'Start', metadata: [] };
    case 'task':
      return {
        type: 'task',
        title: 'New Task',
        description: '',
        assignee: '',
        dueDate: '',
        customFields: [],
      };
    case 'approval':
      return {
        type: 'approval',
        title: 'Approval',
        approverRole: 'Manager',
        autoApproveThreshold: 3,
      };
    case 'automated':
      return {
        type: 'automated',
        title: 'Automated Step',
        actionId: '',
        actionParams: {},
      };
    case 'end':
      return { type: 'end', endMessage: 'Workflow complete!', summaryFlag: false };
  }
}

// ─── Canvas ───────────────────────────────────────────────────────────────────

export function WorkflowCanvas() {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    selectNode,
  } = useWorkflowStore();

  const rfInstance = useRef<ReactFlowInstance | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const onDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      const type = e.dataTransfer.getData(
        'application/reactflow-type'
      ) as WorkflowNodeType;
      if (!type || !rfInstance.current) return;

      const bounds = canvasRef.current?.getBoundingClientRect();
      if (!bounds) return;

      const position = rfInstance.current.screenToFlowPosition({
        x: e.clientX - bounds.left,
        y: e.clientY - bounds.top,
      });

      addNode({
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: getDefaultData(type),
      });
    },
    [addNode]
  );

  const onPaneClick = useCallback(() => selectNode(null), [selectNode]);

  return (
    <div ref={canvasRef} className="w-full h-full">
      <ReactFlow
        nodes={nodes as never}
        edges={edges as never}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange as never}
        onEdgesChange={onEdgesChange as never}
        onConnect={onConnect}
        onInit={(instance: ReactFlowInstance) => {
          rfInstance.current = instance;
        }}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onPaneClick={onPaneClick}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        deleteKeyCode="Delete"
        proOptions={{ hideAttribution: true }}
        defaultEdgeOptions={{
          animated: true,
          style: { stroke: '#4a4d5e', strokeWidth: 1.5 },
        }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="#2a2d3a"
        />
        <Controls
          className="!bg-canvas-surface !border-canvas-border !rounded-lg overflow-hidden"
          showInteractive={false}
        />
        <MiniMap
          className="!bg-canvas-surface !border-canvas-border !rounded-lg"
          nodeColor="#2a2d3a"
          maskColor="rgba(15,17,23,0.7)"
        />
      </ReactFlow>
    </div>
  );
}
