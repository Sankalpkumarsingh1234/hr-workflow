import { useRef, type ChangeEvent } from 'react';
import { Play, Download, Upload, Trash2, GitBranch } from 'lucide-react';
import { WorkflowCanvas } from '@/components/WorkflowCanvas';
import { NodeSidebar } from '@/components/panels/NodeSidebar';
import { NodeFormPanel } from '@/components/panels/NodeFormPanel';
import { SandboxPanel } from '@/components/panels/SandboxPanel';
import { Button } from '@/components/ui/FormControls';
import { useWorkflowStore } from '@/store/workflowStore';
import { useSimulation } from '@/hooks/useSimulation';

function Topbar() {
  const { exportWorkflow, importWorkflow, clearWorkflow, setIsSandboxOpen } =
    useWorkflowStore();
  const { isSimulating } = useSimulation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const json = exportWorkflow();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workflow.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        importWorkflow(ev.target.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <header className="h-12 bg-canvas-surface border-b border-canvas-border flex items-center px-4 gap-3 shrink-0">
      <div className="flex items-center gap-2 mr-4">
        <div className="w-6 h-6 bg-brand-500 rounded flex items-center justify-center">
          <GitBranch size={13} className="text-white" />
        </div>
        <span className="text-sm font-semibold text-gray-100 font-mono tracking-tight">
          HR Workflow Designer
        </span>
      </div>

      <div className="h-4 w-px bg-canvas-border" />

      <div className="flex items-center gap-2">
        <Button
          variant="primary"
          size="sm"
          onClick={() => setIsSandboxOpen(true)}
          disabled={isSimulating}
          className="flex items-center gap-1.5"
        >
          <Play size={11} />
          Test Workflow
        </Button>

        <Button
          size="sm"
          variant="ghost"
          onClick={handleExport}
          className="flex items-center gap-1.5"
          title="Export workflow as JSON"
        >
          <Download size={11} />
          Export
        </Button>

        <Button
          size="sm"
          variant="ghost"
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5"
          title="Import workflow from JSON"
        >
          <Upload size={11} />
          Import
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={handleImport}
        />

        <Button
          size="sm"
          variant="danger"
          onClick={() => {
            if (confirm('Clear the entire workflow?')) clearWorkflow();
          }}
          className="flex items-center gap-1.5"
          title="Clear canvas"
        >
          <Trash2 size={11} />
          Clear
        </Button>
      </div>

      <div className="ml-auto text-[10px] text-gray-600 font-mono">
        Drag nodes from the sidebar · Click to configure · Delete key removes selected
      </div>
    </header>
  );
}

export default function App() {
  return (
    <div className="flex flex-col h-screen w-screen bg-canvas-bg text-gray-100 overflow-hidden font-sans">
      <Topbar />

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-52 shrink-0 bg-canvas-surface border-r border-canvas-border overflow-hidden flex flex-col">
          <NodeSidebar />
        </aside>

        <main className="flex-1 relative overflow-hidden">
          <WorkflowCanvas />
        </main>

        <aside className="w-64 shrink-0 bg-canvas-surface border-l border-canvas-border overflow-hidden flex flex-col">
          <NodeFormPanel />
        </aside>
      </div>

      <SandboxPanel />
    </div>
  );
}
