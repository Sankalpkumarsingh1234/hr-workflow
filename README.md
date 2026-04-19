# HR Workflow Designer

A functional prototype of a visual HR Workflow Designer built with React, TypeScript, and React Flow. HR admins can visually create, configure, and test internal workflows such as onboarding, leave approval, or document verification.

---

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## Features

- **Drag-and-drop canvas** — drag node types from the sidebar onto the React Flow canvas
- **5 custom node types** — Start, Task, Approval, Automated Step, End
- **Per-node config forms** — click any node to open its form panel on the right; all forms are controlled, typed, and dynamically rendered
- **Mock API layer** — `GET /automations` returns a list of actions; `POST /simulate` runs structural validation and returns a step-by-step execution log
- **Workflow sandbox** — click "Test Workflow" to open the simulation modal; errors (missing start, cycles, disconnected nodes) are surfaced clearly
- **Export / Import** — serialize the entire workflow graph as JSON and reload it
- **Delete** — select a node and press `Delete`, or use the trash button in the form panel

---

## Architecture

```
src/
├── types/
│   └── workflow.ts          # All TypeScript interfaces (NodeData, WorkflowNode, API types)
│
├── api/
│   └── workflowApi.ts       # Mock API: fetchAutomations(), simulateWorkflow()
│                            # Includes cycle detection (DFS) and topological sort
│
├── store/
│   └── workflowStore.ts     # Zustand store — single source of truth for canvas + UI state
│
├── hooks/
│   ├── useSimulation.ts     # Runs simulation, manages loading/result state
│   └── useAutomations.ts    # Fetches mock automation actions on mount
│
└── components/
    ├── WorkflowCanvas.tsx   # React Flow canvas, drag-drop, node registration
    ├── App.tsx              # Root layout: topbar + sidebar + canvas + config panel
    ├── ui/
    │   └── FormControls.tsx # Input, Textarea, Select, Toggle, Button, Field — reusable primitives
    ├── nodes/
    │   ├── BaseNode.tsx     # Shared node shell with handles, accent bar, selection state
    │   └── NodeComponents.tsx # 5 typed node components consuming BaseNode
    └── panels/
        ├── NodeSidebar.tsx  # Draggable node palette
        ├── NodeFormPanel.tsx# Dynamic form panel — renders the right form per node type
        └── SandboxPanel.tsx # Simulation modal with step log, error display, JSON viewer
```

### Key Design Decisions

**1. Zustand over Context**
Zustand was chosen for global state to avoid prop-drilling and context re-renders. The store owns both canvas state (nodes, edges) and UI state (selected node, simulation result, modal open). This keeps components thin and testable.

**2. Discriminated union for NodeData**
Each node type has its own `data` shape enforced via a discriminated union (`type` field as discriminant). This gives exhaustive type checking in form renders and makes adding new node types straightforward — just add a type to the union and a corresponding form component.

**3. Mock API is pure in-memory**
No MSW or JSON server dependency required to run. `workflowApi.ts` exports async functions that simulate network latency and run real graph algorithms (DFS cycle detection, Kahn's topological sort) so the simulation is meaningful, not just a stub.

**4. BaseNode abstraction**
All five node types share a `BaseNode` component that handles: handles placement, selection ring, accent color bar, and click-to-select. Individual node components only provide their icon, title, subtitle, and colors — zero duplication.

**5. Form panel is data-driven**
`NodeFormPanel` renders a `formMap` keyed on `node.type`. Adding a new node type only requires adding an entry to `formMap` and a corresponding typed form component — no if/else chains.

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| Vite | Build tool, dev server |
| React 18 | UI framework |
| TypeScript | Type safety throughout |
| `@xyflow/react` | React Flow v12 for canvas |
| Zustand | Lightweight global state |
| Tailwind CSS | Utility-first styling |
| Lucide React | Icons |

---

## What I'd Add With More Time

- **Backend persistence** — FastAPI + PostgreSQL to save/load workflows
- **Auth** — Azure OAuth/OIDC (as mentioned in the JD)
- **Real-time collaboration** — WebSocket-based multi-user canvas (React Flow supports this)
- **Node version history** — store previous data snapshots per node in Zustand
- **Undo/Redo** — `zustand/middleware` temporal middleware
- **Visual validation errors** — show red border + tooltip on nodes with missing required fields
- **Auto-layout** — Dagre or ELK layout algorithm on import
- **Unit tests** — `vitest` + React Testing Library for store actions and form components
- **E2E tests** — Playwright for drag-drop and simulation flows
- **Storybook** — document node components and form controls in isolation

---

## Assumptions

- No authentication or backend persistence required (per case study spec)
- `@xyflow/react` v12 API used (latest stable)
- The "mock API" is implemented as local async functions rather than MSW or JSON server to keep the dev setup dependency-free
- Workflow validation covers: missing start node, multiple start nodes, missing end node, cycle detection, and disconnected nodes
