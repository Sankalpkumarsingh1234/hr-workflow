import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type {
  StartNodeData,
  TaskNodeData,
  ApprovalNodeData,
  AutomatedNodeData,
  EndNodeData,
} from '@/types/workflow';

const PlayIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="5,3 19,12 5,21" />
  </svg>
);

const TaskIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="9" y="3" width="13" height="18" rx="2" />
    <path d="M5 6H2v14h7" />
    <path d="M13 8h4M13 12h4M13 16h4" />
  </svg>
);

const ApprovalIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M9 11l3 3L22 4" />
    <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
  </svg>
);

const AutoIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polygon points="13,2 3,14 12,14 11,22 21,10 12,10" />
  </svg>
);

const EndIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <circle cx="12" cy="12" r="10" />
    <rect x="9" y="9" width="6" height="6" fill="white" />
  </svg>
);

export function StartNode({ id, data }: NodeProps) {
  const d = data as unknown as StartNodeData;
  return (
    <BaseNode
      id={id}
      type="start"
      title={d.title || 'Start'}
      subtitle={`${d.metadata.length} metadata fields`}
      icon={<PlayIcon />}
      accentColor="bg-emerald-500"
      hasTop={false}
    />
  );
}

export function TaskNode({ id, data }: NodeProps) {
  const d = data as unknown as TaskNodeData;
  return (
    <BaseNode
      id={id}
      type="task"
      title={d.title || 'Task'}
      subtitle={d.assignee || 'Unassigned'}
      icon={<TaskIcon />}
      accentColor="bg-blue-500"
    />
  );
}

export function ApprovalNode({ id, data }: NodeProps) {
  const d = data as unknown as ApprovalNodeData;
  return (
    <BaseNode
      id={id}
      type="approval"
      title={d.title || 'Approval'}
      subtitle={d.approverRole || 'Manager'}
      icon={<ApprovalIcon />}
      accentColor="bg-amber-500"
    />
  );
}

export function AutomatedNode({ id, data }: NodeProps) {
  const d = data as unknown as AutomatedNodeData;
  return (
    <BaseNode
      id={id}
      type="automated"
      title={d.title || 'Automated Step'}
      subtitle={d.actionId || 'No action'}
      icon={<AutoIcon />}
      accentColor="bg-violet-500"
    />
  );
}

export function EndNode({ id, data }: NodeProps) {
  const d = data as unknown as EndNodeData;
  return (
    <BaseNode
      id={id}
      type="end"
      title="End"
      subtitle={d.endMessage || 'Workflow complete'}
      icon={<EndIcon />}
      accentColor="bg-rose-500"
      hasBottom={false}
    />
  );
}
