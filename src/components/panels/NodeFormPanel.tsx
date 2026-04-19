import { useId, type ReactNode, type ChangeEvent } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { useWorkflowStore } from '@/store/workflowStore';
import { useAutomations } from '@/hooks/useAutomations';
import { Field, Input, Textarea, Select, Toggle, Button } from '@/components/ui/FormControls';
import type {
  StartNodeData,
  TaskNodeData,
  ApprovalNodeData,
  AutomatedNodeData,
  EndNodeData,
  KeyValuePair,
} from '@/types/workflow';

// ─── Key-Value editor ─────────────────────────────────────────────────────────

function KVEditor({
  pairs,
  onChange,
  label,
}: {
  pairs: KeyValuePair[];
  onChange: (pairs: KeyValuePair[]) => void;
  label: string;
}) {
  const uid = useId();

  const addPair = () =>
    onChange([...pairs, { id: `${uid}-${Date.now()}`, key: '', value: '' }]);

  const removePair = (id: string) =>
    onChange(pairs.filter((p) => p.id !== id));

  const updatePair = (id: string, field: 'key' | 'value', val: string) =>
    onChange(pairs.map((p) => (p.id === id ? { ...p, [field]: val } : p)));

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-gray-400 tracking-wide uppercase">
          {label}
        </label>
        <Button size="sm" variant="ghost" onClick={addPair}>
          <Plus size={11} className="mr-1 inline" />
          Add
        </Button>
      </div>
      {pairs.map((p) => (
        <div key={p.id} className="flex gap-1.5">
          <Input
            placeholder="key"
            value={p.key}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              updatePair(p.id, 'key', e.target.value)
            }
          />
          <Input
            placeholder="value"
            value={p.value}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              updatePair(p.id, 'value', e.target.value)
            }
          />
          <button
            onClick={() => removePair(p.id)}
            className="text-gray-600 hover:text-red-400 transition-colors p-1"
          >
            <Trash2 size={13} />
          </button>
        </div>
      ))}
    </div>
  );
}

// ─── Individual Form Panels ───────────────────────────────────────────────────

function StartForm({ id, data }: { id: string; data: StartNodeData }) {
  const { updateNodeData } = useWorkflowStore();
  const up = (patch: Partial<StartNodeData>) => updateNodeData(id, patch);
  return (
    <>
      <Field label="Start Title" required>
        <Input
          value={data.title}
          onChange={(e: ChangeEvent<HTMLInputElement>) => up({ title: e.target.value })}
        />
      </Field>
      <KVEditor
        label="Metadata"
        pairs={data.metadata}
        onChange={(metadata) => up({ metadata })}
      />
    </>
  );
}

function TaskForm({ id, data }: { id: string; data: TaskNodeData }) {
  const { updateNodeData } = useWorkflowStore();
  const up = (patch: Partial<TaskNodeData>) => updateNodeData(id, patch);
  return (
    <>
      <Field label="Title" required>
        <Input
          value={data.title}
          onChange={(e: ChangeEvent<HTMLInputElement>) => up({ title: e.target.value })}
        />
      </Field>
      <Field label="Description">
        <Textarea
          value={data.description}
          onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
            up({ description: e.target.value })
          }
        />
      </Field>
      <Field label="Assignee">
        <Input
          value={data.assignee}
          placeholder="e.g. HR Coordinator"
          onChange={(e: ChangeEvent<HTMLInputElement>) => up({ assignee: e.target.value })}
        />
      </Field>
      <Field label="Due Date">
        <Input
          type="date"
          value={data.dueDate}
          onChange={(e: ChangeEvent<HTMLInputElement>) => up({ dueDate: e.target.value })}
        />
      </Field>
      <KVEditor
        label="Custom Fields"
        pairs={data.customFields}
        onChange={(customFields) => up({ customFields })}
      />
    </>
  );
}

function ApprovalForm({ id, data }: { id: string; data: ApprovalNodeData }) {
  const { updateNodeData } = useWorkflowStore();
  const up = (patch: Partial<ApprovalNodeData>) => updateNodeData(id, patch);
  return (
    <>
      <Field label="Title" required>
        <Input
          value={data.title}
          onChange={(e: ChangeEvent<HTMLInputElement>) => up({ title: e.target.value })}
        />
      </Field>
      <Field label="Approver Role">
        <Select
          value={data.approverRole}
          onChange={(e: ChangeEvent<HTMLSelectElement>) =>
            up({ approverRole: e.target.value })
          }
          options={[
            { value: 'Manager', label: 'Manager' },
            { value: 'HRBP', label: 'HRBP' },
            { value: 'Director', label: 'Director' },
            { value: 'C-Suite', label: 'C-Suite' },
          ]}
        />
      </Field>
      <Field label="Auto-approve Threshold (days)">
        <Input
          type="number"
          min={0}
          value={data.autoApproveThreshold}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            up({ autoApproveThreshold: Number(e.target.value) })
          }
        />
      </Field>
    </>
  );
}

function AutomatedForm({ id, data }: { id: string; data: AutomatedNodeData }) {
  const { updateNodeData } = useWorkflowStore();
  const { automations, loading } = useAutomations();
  const up = (patch: Partial<AutomatedNodeData>) => updateNodeData(id, patch);

  const selectedAction = automations.find((a) => a.id === data.actionId);

  return (
    <>
      <Field label="Title" required>
        <Input
          value={data.title}
          onChange={(e: ChangeEvent<HTMLInputElement>) => up({ title: e.target.value })}
        />
      </Field>
      <Field label="Action">
        <Select
          value={data.actionId}
          onChange={(e: ChangeEvent<HTMLSelectElement>) => {
            up({ actionId: e.target.value, actionParams: {} });
          }}
          options={
            loading
              ? [{ value: '', label: 'Loading...' }]
              : automations.map((a) => ({ value: a.id, label: a.label }))
          }
          placeholder="Select an action"
        />
      </Field>
      {selectedAction &&
        selectedAction.params.map((param: string) => (
          <Field key={param} label={param}>
            <Input
              placeholder={param}
              value={data.actionParams[param] ?? ''}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                up({
                  actionParams: { ...data.actionParams, [param]: e.target.value },
                })
              }
            />
          </Field>
        ))}
    </>
  );
}

function EndForm({ id, data }: { id: string; data: EndNodeData }) {
  const { updateNodeData } = useWorkflowStore();
  const up = (patch: Partial<EndNodeData>) => updateNodeData(id, patch);
  return (
    <>
      <Field label="End Message">
        <Textarea
          value={data.endMessage}
          onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
            up({ endMessage: e.target.value })
          }
        />
      </Field>
      <Toggle
        checked={data.summaryFlag}
        onChange={(summaryFlag) => up({ summaryFlag })}
        label="Generate summary report"
      />
    </>
  );
}

// ─── Main Panel ───────────────────────────────────────────────────────────────

export function NodeFormPanel() {
  const { nodes, selectedNodeId, selectNode, deleteNode } = useWorkflowStore();
  const node = nodes.find((n) => n.id === selectedNodeId);

  if (!node) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-2 text-gray-600 p-6 text-center">
        <svg
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="opacity-40"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v3M12 19v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M2 12h3M19 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12" />
        </svg>
        <p className="text-xs">Click a node on the canvas to configure it</p>
      </div>
    );
  }

  const formMap: Record<string, ReactNode> = {
    start: <StartForm id={node.id} data={node.data as StartNodeData} />,
    task: <TaskForm id={node.id} data={node.data as TaskNodeData} />,
    approval: <ApprovalForm id={node.id} data={node.data as ApprovalNodeData} />,
    automated: <AutomatedForm id={node.id} data={node.data as AutomatedNodeData} />,
    end: <EndForm id={node.id} data={node.data as EndNodeData} />,
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-canvas-border">
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wider font-mono">
            {node.type}
          </p>
          <p className="text-sm font-semibold text-gray-100">Configure Node</p>
        </div>
        <div className="flex gap-1.5">
          <Button
            size="sm"
            variant="danger"
            onClick={() => deleteNode(node.id)}
            title="Delete node"
          >
            <Trash2 size={12} />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => selectNode(null)}>
            <X size={12} />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
        {formMap[node.type]}
      </div>
    </div>
  );
}
