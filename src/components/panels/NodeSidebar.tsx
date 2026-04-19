import type { DragEvent, ReactNode } from 'react';
import { clsx } from 'clsx';
import type { WorkflowNodeType } from '@/types/workflow';

interface NodeTemplate {
  type: WorkflowNodeType;
  label: string;
  description: string;
  color: string;
  icon: ReactNode;
}

const PlayIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="5,3 19,12 5,21" />
  </svg>
);

const TaskIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="9" y="3" width="13" height="18" rx="2" />
    <path d="M5 6H2v14h7" />
    <path d="M13 8h4M13 12h4" />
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

const NODE_TEMPLATES: NodeTemplate[] = [
  {
    type: 'start',
    label: 'Start',
    description: 'Workflow entry point',
    color: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400',
    icon: <PlayIcon />,
  },
  {
    type: 'task',
    label: 'Task',
    description: 'Human task or action',
    color: 'border-blue-500/50 bg-blue-500/10 text-blue-400',
    icon: <TaskIcon />,
  },
  {
    type: 'approval',
    label: 'Approval',
    description: 'Manager / HR approval',
    color: 'border-amber-500/50 bg-amber-500/10 text-amber-400',
    icon: <ApprovalIcon />,
  },
  {
    type: 'automated',
    label: 'Automated Step',
    description: 'System-triggered action',
    color: 'border-violet-500/50 bg-violet-500/10 text-violet-400',
    icon: <AutoIcon />,
  },
  {
    type: 'end',
    label: 'End',
    description: 'Workflow completion',
    color: 'border-rose-500/50 bg-rose-500/10 text-rose-400',
    icon: <EndIcon />,
  },
];

function DraggableNodeCard({ template }: { template: NodeTemplate }) {
  const onDragStart = (e: DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData('application/reactflow-type', template.type);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      draggable
      onDragStart={onDragStart}
      className={clsx(
        'flex items-center gap-2.5 p-2.5 rounded-lg border cursor-grab',
        'active:cursor-grabbing hover:brightness-110 transition-all select-none',
        template.color
      )}
    >
      <span className="shrink-0">{template.icon}</span>
      <div className="min-w-0">
        <p className="text-xs font-semibold leading-tight">{template.label}</p>
        <p className="text-[10px] opacity-70 truncate">{template.description}</p>
      </div>
    </div>
  );
}

export function NodeSidebar() {
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-canvas-border">
        <p className="text-xs text-gray-500 uppercase tracking-wider font-mono">Nodes</p>
        <p className="text-sm font-semibold text-gray-100">Drag to Canvas</p>
      </div>
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
        {NODE_TEMPLATES.map((t) => (
          <div key={t.type}>
            <DraggableNodeCard template={t} />
          </div>
        ))}
      </div>
      <div className="px-4 py-3 border-t border-canvas-border">
        <p className="text-[10px] text-gray-600 leading-relaxed">
          Drag any node onto the canvas. Connect nodes by dragging from one handle to another.
        </p>
      </div>
    </div>
  );
}
