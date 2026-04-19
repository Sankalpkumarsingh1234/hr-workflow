import type { ReactNode } from 'react';
import { Handle, Position } from '@xyflow/react';
import { clsx } from 'clsx';
import { useWorkflowStore } from '@/store/workflowStore';
import type { WorkflowNodeType } from '@/types/workflow';

interface BaseNodeProps {
  id: string;
  type: WorkflowNodeType;
  title: string;
  subtitle?: string;
  icon: ReactNode;
  accentColor: string;
  hasTop?: boolean;
  hasBottom?: boolean;
}

export function BaseNode({
  id,
  type,
  title,
  subtitle,
  icon,
  accentColor,
  hasTop = true,
  hasBottom = true,
}: BaseNodeProps) {
  const { selectedNodeId, selectNode } = useWorkflowStore();
  const isSelected = selectedNodeId === id;

  return (
    <div
      onClick={() => selectNode(id)}
      className={clsx(
        'relative min-w-[180px] rounded-xl border transition-all cursor-pointer select-none',
        'bg-canvas-surface shadow-lg',
        isSelected
          ? 'border-brand-500 shadow-brand-500/20 shadow-lg'
          : 'border-canvas-border hover:border-gray-500'
      )}
    >
      <div className={clsx('h-1 rounded-t-xl', accentColor)} />

      <div className="px-3 py-2.5 flex items-center gap-2.5">
        <div className={clsx('text-base', accentColor.replace('bg-', 'text-'))}>
          {icon}
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-xs font-semibold text-gray-100 truncate">{title}</span>
          {subtitle && (
            <span className="text-[10px] text-gray-500 truncate">{subtitle}</span>
          )}
        </div>
        <div className="ml-auto">
          <span
            className={clsx(
              'text-[9px] px-1.5 py-0.5 rounded font-mono uppercase tracking-wider',
              'bg-canvas-bg border border-canvas-border text-gray-500'
            )}
          >
            {type}
          </span>
        </div>
      </div>

      {hasTop && (
        <Handle
          type="target"
          position={Position.Top}
          className="!w-2.5 !h-2.5 !bg-gray-600 !border-canvas-bg !border-2 hover:!bg-brand-500 transition-colors"
        />
      )}
      {hasBottom && (
        <Handle
          type="source"
          position={Position.Bottom}
          className="!w-2.5 !h-2.5 !bg-gray-600 !border-canvas-bg !border-2 hover:!bg-brand-500 transition-colors"
        />
      )}
    </div>
  );
}
