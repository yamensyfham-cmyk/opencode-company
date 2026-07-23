# OpenCode Company

A production-ready OpenCode CLI plugin that transforms OpenCode into a multi-agent AI software company.

The user communicates only with the **CEO Agent**. The CEO analyzes each request, selects only the required specialist agents, runs them in the correct order, merges their outputs, resolves conflicts, and returns a single coherent answer.

## Features

- **CEO Agent orchestration** — only the agents that are truly needed are invoked.
- **Built-in specialist agents** covering market validation, business strategy, product management, UX/UI research, design system, software architecture, frontend (Lead, React, Vue, HTML/CSS, Tailwind, Component, Accessibility, Animation), static app, backend (Lead, API, Database, Authentication, Performance), QA (Tester, Bug Hunter, Security/Performance Reviewers), DevOps, marketing strategy, and technical review.
- **Project Planner** — breaks the request into tasks and prevents unnecessary execution.
- **Workflow engine** — parallel execution when safe, sequential when required, with retries, error handling, and progress reporting.
- **Static app detection** — automatically avoids backend agents when the user asks for a static or frontend-only project.
- **Structured JSON outputs** from every agent.
- **Conflict resolution** and final synthesis by the CEO Agent.
- **Arabic/English language support** — internal agent communication is always in English; the final response is written in the user's language.
- **Extensible registry** — adding a new agent requires only a definition and a schema.
- **TypeScript** end-to-end with full type definitions.

## Installation

### From npm

```bash
# Global
npm install -g opencode-company

# Local to a project
npm install -D opencode-company
```

### From source (one-command setup)

```bash
git clone https://github.com/yamenfhamsy-member/opencode-company.git
cd opencode-company
./setup.sh
```

`setup.sh` installs dependencies, builds `dist/`, links the plugin into `~/.config/opencode/node_modules/opencode-company`, writes the global wrapper `~/.config/opencode/plugins/opencode-company.ts`, and registers the plugin in `~/.config/opencode/package.json`.

Then configure it in your OpenCode configuration.

### Global configuration

Edit `~/.config/opencode/opencode.json`:

```json
{
  "plugin": [
    ["opencode-company", {
      "config": {
        "logLevel": "info",
        "maxParallelAgents": 6,
        "useStructuredOutput": true
      }
    }]
  ]
}
```

### Project configuration

Edit `opencode.json` or `.opencode/opencode.json` in your project:

```json
{
  "plugin": [
    ["opencode-company", {
      "config": {
        "enabled": true,
        "maxRetries": 3,
        "maxParallelAgents": 4,
        "useStructuredOutput": true,
        "language": "user"
      }
    }]
  ]
}
```

## Usage

Start OpenCode in a project directory:

```bash
opencode
```

The CEO Agent system prompt is injected automatically. Ask anything:

```text
Build a static landing page for a SaaS product with pricing and contact sections.
```

OpenCode will invoke the `company_workflow` tool, which runs the planner, the relevant agents, and returns a coherent plan/design/spec.

You can also query the plugin directly using the registered tools:

| Tool | Purpose |
|------|---------|
| `company_workflow` | Run the full CEO-orchestrated workflow for a request. |
| `company_list_agents` | List all available agents. |
| `company_agent_info` | Get details about a specific agent. |

## Architecture

```text
CEO Agent
    ↓
Project Planner
    ↓
[ Market Validation  →  Business Strategy  →  Product Manager  →  UX Research ]
    ↓
[ UI Designer + Design System + Software Architect ]
    ↓
[ Frontend Lead + Specialists ]  OR  [ Static App Agent ]
    ↓
[ Backend Lead + API/Database/Auth/Performance ]  (only if needed)
    ↓
[ QA Department ]
    ↓
[ DevOps + Marketing Strategy ]
    ↓
Technical Reviewer
    ↓
CEO final response
```

Only required branches run. If the request contains phrases like `no backend`, `frontend only`, `static website`, or `static app`, the backend branch is skipped and the Static App Agent is used instead.

## Configuration options

```ts
interface WorkflowConfig {
  enabled: boolean
  maxRetries: number
  retryDelayMs: number
  maxParallelAgents: number
  useStructuredOutput: boolean
  logLevel: "silent" | "error" | "warn" | "info" | "debug"
  progressReporting: boolean
  autoRunOnMessage: boolean
  staticTriggers: string[]
  language: "user" | "en" | "ar"
  defaultModel?: { providerID: string; modelID: string }
}
```

## Project structure

```text
src/
  agents/        # Agent definitions, schemas, and registry
  config/        # Default configuration and merging
  sdk/           # OpenCode SDK prompt helpers
  tools/         # Registered OpenCode tools
  utils/         # Logger, retry, JSON parsing, language detection
  workflow/      # Planner, engine, finalizer, prompt builder
  constants.ts
  index.ts       # Plugin entrypoint
```

## Platform support

OpenCode Company is a pure TypeScript/JavaScript plugin with no native binaries, so it runs on **any 32‑bit or 64‑bit architecture** (x86, x64, ARM, ARM64/AArch64) as long as OpenCode CLI and Node/Bun are available.

- **Ubuntu / Debian / WSL**: install OpenCode CLI and run `opencode` from any project directory.
- **Termux (Android)**: install the OpenCode CLI build for Android/AArch64, then run `opencode run ...`.

See [`docs/INSTALLATION.md`](docs/INSTALLATION.md) for step‑by‑step platform instructions.

## Development

```bash
npm install
npm run typecheck
npm run build
npm test
```

## License

MIT
