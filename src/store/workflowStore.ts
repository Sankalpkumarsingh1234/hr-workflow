import { create } from 'zustand';
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type Connection,
  type NodeChange,
  type EdgeChange,
} from '@xyflow/react';
import type {
  WorkflowNode,
  WorkflowEdge,
  NodeData,
  SimulateResponse,
} from '@/types/workflow';

interface WorkflowState {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selectedNodeId: string | null;
  simulationResult: SimulateResponse | null;
  isSimulating: boolean;
  isSandboxOpen: boolean;

  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (node: WorkflowNode) => void;
  updateNodeData: (id: string, data: Partial<NodeData>) => void;
  selectNode: (id: string | null) => void;
  deleteNode: (id: string) => void;

  setSimulationResult: (result: SimulateResponse | null) => void;
  setIsSimulating: (v: boolean) => void;
  setIsSandboxOpen: (v: boolean) => void;

  exportWorkflow: () => string;
  importWorkflow: (json: string) => void;
  clearWorkflow: () => void;
}

// ─── Default demo workflow ────────────────────────────────────────────────────

const defaultNodes: WorkflowNode[] = [
  {
    id: 'start-1',
    type: 'start',
    position: { x: 250, y: 50 },
    data: { type: 'start', title: 'New Employee Onboarding', metadata: [] },
  },
  {
    id: 'task-1',
    type: 'task',
    position: { x: 250, y: 180 },
    data: {
      type: 'task',
      title: 'Collect Documents',
      description: 'Gather ID, address proof, and educational certificates.',
      assignee: 'HR Coordinator',
      dueDate: '2025-08-01',
      customFields: [],
    },
  },
  {
    id: 'approval-1',
    type: 'approval',
    position: { x: 250, y: 320 },
    data: {
      type: 'approval',
      title: 'Manager Approval',
      approverRole: 'Manager',
      autoApproveThreshold: 3,
    },
  },
  {
    id: 'end-1',
    type: 'end',
    position: { x: 250, y: 460 },
    data: { type: 'end', endMessage: 'Onboarding complete!', summaryFlag: true },
  },
];

const defaultEdges: WorkflowEdge[] = [
  { id: 'e1', source: 'start-1', target: 'task-1', animated: true },
  { id: 'e2', source: 'task-1', target: 'approval-1', animated: true },
  { id: 'e3', source: 'approval-1', target: 'end-1', animated: true },
];

// ─── Store ────────────────────────────────────────────────────────────────────

export const useWorkflowStore = create<WorkflowState>()(
  (set, get) => ({
    nodes: defaultNodes,
    edges: defaultEdges,
    selectedNodeId: null,
    simulationResult: null,
    isSimulating: false,
    isSandboxOpen: false,

    onNodesChange: (changes: NodeChange[]) =>
      set((state) => ({
        nodes: applyNodeChanges(changes, state.nodes as never) as unknown as WorkflowNode[],
      })),

    onEdgesChange: (changes: EdgeChange[]) =>
      set((state) => ({
        edges: applyEdgeChanges(changes, state.edges as never) as unknown as WorkflowEdge[],
      })),

    onConnect: (connection: Connection) =>
      set((state) => ({
        edges: addEdge(
          { ...connection, animated: true },
          state.edges as never
        ) as unknown as WorkflowEdge[],
      })),

    addNode: (node: WorkflowNode) =>
      set((state) => ({ nodes: [...state.nodes, node] })),

    updateNodeData: (id: string, data: Partial<NodeData>) =>
      set((state) => ({
        nodes: state.nodes.map((n) =>
          n.id === id ? ({ ...n, data: { ...n.data, ...data } } as WorkflowNode) : n
        ),
      })),

    selectNode: (id: string | null) => set({ selectedNodeId: id }),

    deleteNode: (id: string) =>
      set((state) => ({
        nodes: state.nodes.filter((n) => n.id !== id),
        edges: state.edges.filter((e) => e.source !== id && e.target !== id),
        selectedNodeId: state.selectedNodeId === id ? null : state.selectedNodeId,
      })),

    setSimulationResult: (result: SimulateResponse | null) =>
      set({ simulationResult: result }),
    setIsSimulating: (v: boolean) => set({ isSimulating: v }),
    setIsSandboxOpen: (v: boolean) => set({ isSandboxOpen: v }),

    exportWorkflow: () => {
      const { nodes, edges } = get();
      return JSON.stringify({ nodes, edges }, null, 2);
    },

    importWorkflow: (json: string) => {
      try {
        const { nodes, edges } = JSON.parse(json) as {
          nodes: WorkflowNode[];
          edges: WorkflowEdge[];
        };
        set({ nodes, edges, selectedNodeId: null, simulationResult: null });
      } catch {
        console.error('Invalid workflow JSON');
      }
    },

    clearWorkflow: () =>
      set({ nodes: [], edges: [], selectedNodeId: null, simulationResult: null }),
  })
);
