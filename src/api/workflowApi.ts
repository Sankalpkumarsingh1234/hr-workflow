import type {
  AutomationAction,
  SimulateRequest,
  SimulateResponse,
  SimulationStep,
  WorkflowNode,
  WorkflowEdge,
} from '@/types/workflow';

// ─── Mock Data ────────────────────────────────────────────────────────────────

export const MOCK_AUTOMATIONS: AutomationAction[] = [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject'] },
  {
    id: 'generate_doc',
    label: 'Generate Document',
    params: ['template', 'recipient'],
  },
  {
    id: 'create_ticket',
    label: 'Create IT Ticket',
    params: ['system', 'priority', 'description'],
  },
  {
    id: 'slack_notify',
    label: 'Send Slack Notification',
    params: ['channel', 'message'],
  },
  {
    id: 'update_hris',
    label: 'Update HRIS Record',
    params: ['employeeId', 'field', 'value'],
  },
];

// ─── Validation Helpers ───────────────────────────────────────────────────────

function detectCycle(nodes: WorkflowNode[], edges: WorkflowEdge[]): boolean {
  const adj: Record<string, string[]> = {};
  nodes.forEach((n) => (adj[n.id] = []));
  edges.forEach((e) => adj[e.source]?.push(e.target));

  const visited = new Set<string>();
  const inStack = new Set<string>();

  function dfs(id: string): boolean {
    visited.add(id);
    inStack.add(id);
    for (const neighbor of adj[id] ?? []) {
      if (!visited.has(neighbor) && dfs(neighbor)) return true;
      if (inStack.has(neighbor)) return true;
    }
    inStack.delete(id);
    return false;
  }

  for (const node of nodes) {
    if (!visited.has(node.id) && dfs(node.id)) return true;
  }
  return false;
}

function topoSort(nodes: WorkflowNode[], edges: WorkflowEdge[]): string[] {
  const inDegree: Record<string, number> = {};
  const adj: Record<string, string[]> = {};

  nodes.forEach((n) => {
    inDegree[n.id] = 0;
    adj[n.id] = [];
  });
  edges.forEach((e) => {
    adj[e.source].push(e.target);
    inDegree[e.target] = (inDegree[e.target] ?? 0) + 1;
  });

  const queue = nodes.filter((n) => inDegree[n.id] === 0).map((n) => n.id);
  const order: string[] = [];

  while (queue.length > 0) {
    const id = queue.shift()!;
    order.push(id);
    for (const next of adj[id]) {
      inDegree[next]--;
      if (inDegree[next] === 0) queue.push(next);
    }
  }

  return order;
}

// ─── API Functions ────────────────────────────────────────────────────────────

export async function fetchAutomations(): Promise<AutomationAction[]> {
  await new Promise((r) => setTimeout(r, 300));
  return MOCK_AUTOMATIONS;
}

export async function simulateWorkflow(
  payload: SimulateRequest
): Promise<SimulateResponse> {
  await new Promise((r) => setTimeout(r, 600));

  const { nodes, edges } = payload;
  const errors: string[] = [];

  const startNodes = nodes.filter((n) => n.type === 'start');
  const endNodes = nodes.filter((n) => n.type === 'end');

  if (startNodes.length === 0) errors.push('Workflow must have a Start node.');
  if (startNodes.length > 1) errors.push('Workflow can only have one Start node.');
  if (endNodes.length === 0) errors.push('Workflow must have an End node.');

  const connectedNodeIds = new Set<string>();
  edges.forEach((e) => {
    connectedNodeIds.add(e.source);
    connectedNodeIds.add(e.target);
  });

  nodes.forEach((n) => {
    if (n.type !== 'start' && n.type !== 'end' && !connectedNodeIds.has(n.id)) {
      const nodeData = n.data as { title?: string };
      errors.push(`Node "${nodeData.title ?? n.id}" has no connections.`);
    }
  });

  if (detectCycle(nodes, edges)) {
    errors.push('Workflow contains a cycle. Remove circular connections.');
  }

  if (errors.length > 0) {
    return { success: false, steps: [], errors };
  }

  const order = topoSort(nodes, edges);
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const steps: SimulationStep[] = order.map((id) => {
    const node = nodeMap.get(id)!;
    const data = node.data as unknown as Record<string, unknown>;
    const title = typeof data.title === 'string' ? data.title : node.type.toUpperCase();

    const messages: Record<string, string> = {
      start: `Workflow initiated: "${typeof data.title === 'string' ? data.title : 'Untitled'}"`,
      task: `Task assigned to "${typeof data.assignee === 'string' ? data.assignee : 'Unassigned'}" — due ${typeof data.dueDate === 'string' ? data.dueDate : 'TBD'}`,
      approval: `Pending approval from "${typeof data.approverRole === 'string' ? data.approverRole : 'Manager'}"`,
      automated: `Executing automation: "${typeof data.actionId === 'string' ? data.actionId : 'unknown'}"`,
      end: `Workflow complete. ${data.summaryFlag === true ? 'Summary generated.' : ''}`,
    };

    return {
      nodeId: id,
      nodeType: node.type,
      title,
      status: 'success',
      message: messages[node.type] ?? 'Processed.',
      timestamp: new Date().toISOString(),
    } satisfies SimulationStep;
  });

  return { success: true, steps, errors: [] };
}
