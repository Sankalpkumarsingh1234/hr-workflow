import { useCallback } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { simulateWorkflow } from '@/api/workflowApi';

export function useSimulation() {
  const {
    nodes,
    edges,
    isSimulating,
    simulationResult,
    setSimulationResult,
    setIsSimulating,
    setIsSandboxOpen,
  } = useWorkflowStore();

  const runSimulation = useCallback(async () => {
    setIsSimulating(true);
    setSimulationResult(null);
    try {
      const result = await simulateWorkflow({ nodes, edges });
      setSimulationResult(result);
    } catch (err) {
      console.error('Simulation error:', err);
      setSimulationResult({
        success: false,
        steps: [],
        errors: ['An unexpected error occurred during simulation.'],
      });
    } finally {
      setIsSimulating(false);
    }
  }, [nodes, edges, setIsSimulating, setSimulationResult]);

  const openSandbox = useCallback(() => {
    setIsSandboxOpen(true);
  }, [setIsSandboxOpen]);

  return { runSimulation, openSandbox, isSimulating, simulationResult };
}
