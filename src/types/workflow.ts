// ─── Node Types ──────────────────────────────────────────────────────────────

export type WorkflowNodeType =
  | 'start'
  | 'task'
  | 'approval'
  | 'automated'
  | 'end';

// ─── Node Data Shapes ─────────────────────────────────────────────────────────

export interface KeyValuePair {
  id: string;
  key: string;
  value: string;
}

export interface StartNodeData {
  type: 'start';
  title: string;
  metadata: KeyValuePair[];
}

export interface TaskNodeData {
  type: 'task';
  title: string;
  description: string;
  assignee: string;
  dueDate: string;
  customFields: KeyValuePair[];
}

export interface ApprovalNodeData {
  type: 'approval';
  title: string;
  approverRole: string;
  autoApproveThreshold: number;
}

export interface AutomatedNodeData {
  type: 'automated';
  title: string;
  actionId: string;
  actionParams: Record<string, string>;
}

export interface EndNodeData {
  type: 'end';
  endMessage: string;
  summaryFlag: boolean;
}

export type NodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedNodeData
  | EndNodeData;

// ─── React Flow Node ──────────────────────────────────────────────────────────

export interface WorkflowNode {
  id: string;
  type: WorkflowNodeType;
  position: { x: number; y: number };
  data: NodeData;
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  animated?: boolean;
}

// ─── API Types ────────────────────────────────────────────────────────────────

export interface AutomationAction {
  id: string;
  label: string;
  params: string[];
}

export interface SimulateRequest {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export interface SimulationStep {
  nodeId: string;
  nodeType: WorkflowNodeType;
  title: string;
  status: 'success' | 'skipped' | 'error';
  message: string;
  timestamp: string;
}

export interface SimulateResponse {
  success: boolean;
  steps: SimulationStep[];
  errors: string[];
}

// ─── Validation ───────────────────────────────────────────────────────────────

export interface ValidationError {
  nodeId?: string;
  message: string;
  severity: 'error' | 'warning';
}
