import { clsx } from 'clsx';
import { X, Play, CheckCircle, XCircle, AlertTriangle, Clock } from 'lucide-react';
import { useWorkflowStore } from '@/store/workflowStore';
import { useSimulation } from '@/hooks/useSimulation';
import { Button } from '@/components/ui/FormControls';
import type { SimulationStep } from '@/types/workflow';

const NODE_TYPE_COLOR: Record<string, string> = {
  start: 'text-emerald-400',
  task: 'text-blue-400',
  approval: 'text-amber-400',
  automated: 'text-violet-400',
  end: 'text-rose-400',
};

function StepRow({ step, index }: { step: SimulationStep; index: number }) {
  return (
    <div className="flex gap-3 items-start">
      <div className="flex flex-col items-center shrink-0">
        <div className="w-6 h-6 rounded-full bg-canvas-hover border border-canvas-border flex items-center justify-center">
          <span className="text-[9px] font-mono text-gray-400">{index + 1}</span>
        </div>
        <div className="w-px flex-1 bg-canvas-border mt-1" />
      </div>

      <div className="flex-1 pb-4">
        <div className="flex items-center gap-2 mb-0.5">
          <span className={clsx('text-xs font-semibold', NODE_TYPE_COLOR[step.nodeType])}>
            {step.title}
          </span>
          <span className="text-[9px] px-1.5 py-0.5 rounded font-mono bg-canvas-hover border border-canvas-border text-gray-500">
            {step.nodeType}
          </span>
          {step.status === 'success' ? (
            <CheckCircle size={11} className="text-emerald-400 ml-auto" />
          ) : (
            <XCircle size={11} className="text-red-400 ml-auto" />
          )}
        </div>
        <p className="text-xs text-gray-400">{step.message}</p>
        <p className="text-[10px] text-gray-600 mt-0.5 font-mono">
          {new Date(step.timestamp).toLocaleTimeString()}
        </p>
      </div>
    </div>
  );
}

export function SandboxPanel() {
  const { isSandboxOpen, setIsSandboxOpen, exportWorkflow } = useWorkflowStore();
  const { runSimulation, isSimulating, simulationResult } = useSimulation();

  if (!isSandboxOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-[560px] max-h-[80vh] bg-canvas-surface border border-canvas-border rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-canvas-border">
          <div>
            <p className="text-xs text-gray-500 font-mono uppercase tracking-wider">Sandbox</p>
            <p className="text-sm font-semibold text-gray-100">Workflow Simulation</p>
          </div>
          <button
            onClick={() => setIsSandboxOpen(false)}
            className="text-gray-500 hover:text-gray-300 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
          <Button
            variant="primary"
            onClick={runSimulation}
            disabled={isSimulating}
            className="w-full flex items-center justify-center gap-2"
          >
            {isSimulating ? (
              <>
                <Clock size={13} className="animate-spin" />
                Simulating…
              </>
            ) : (
              <>
                <Play size={13} />
                Run Simulation
              </>
            )}
          </Button>

          {simulationResult && simulationResult.errors.length > 0 && (
            <div className="bg-red-900/20 border border-red-800/50 rounded-lg p-3 flex flex-col gap-1.5">
              <div className="flex items-center gap-2 text-red-400">
                <AlertTriangle size={13} />
                <span className="text-xs font-semibold">Validation Errors</span>
              </div>
              {simulationResult.errors.map((e: string, i: number) => (
                <p key={i} className="text-xs text-red-300 pl-5">
                  {e}
                </p>
              ))}
            </div>
          )}

          {simulationResult && simulationResult.steps.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle size={13} className="text-emerald-400" />
                <span className="text-xs font-semibold text-gray-300">
                  Execution Log — {simulationResult.steps.length} steps
                </span>
              </div>
              <div className="flex flex-col">
                {simulationResult.steps.map((step: SimulationStep, i: number) => (
                  <StepRow key={step.nodeId} step={step} index={i} />
                ))}
              </div>
            </div>
          )}

          <details className="group">
            <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-300 transition-colors select-none">
              View workflow JSON payload
            </summary>
            <pre className="mt-2 text-[10px] bg-canvas-bg border border-canvas-border rounded-lg p-3 overflow-x-auto text-gray-400 font-mono max-h-40">
              {exportWorkflow()}
            </pre>
          </details>
        </div>
      </div>
    </div>
  );
}
