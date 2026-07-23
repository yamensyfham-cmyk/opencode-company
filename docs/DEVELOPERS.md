# Developer Documentation

## Adding a new agent

1. Open `src/agents/definitions.ts`.
2. Add a new entry to `AGENTS` with `id`, `role`, `responsibilities`, `inputs`, `outputs`, `limitations`, `successCriteria`, `failureConditions`, `prompt`, `canRunInParallel`, and `schema`.
3. If the agent belongs to a group, update `FRONTEND_AGENT_IDS`, `BACKEND_AGENT_IDS`, or `QA_AGENT_IDS`.
4. Rebuild with `npm run build`.

## Agent schema

All agent results follow `baseAgentSchema`:

```json
{
  "summary": "string",
  "recommendations": ["string"],
  "risks": ["string"],
  "confidence": 0.0,
  "nextAgents": ["string"],
  "status": "success" | "failure" | "skipped"
}
```

Use `createAgentSchema(extraFields)` to extend the base schema for a specific agent.

## Workflow engine

- `WorkflowEngine.run()` invokes the planner, executes the plan, then synthesizes the final response.
- `planWorkflow()` produces an `ExecutionPlan` with `steps`, `skipBackend`, and `userLanguage`.
- `selectParallelGroup()` groups independent steps up to `maxParallelAgents`.
- `executeAgent()` prompts the OpenCode SDK with the agent's system prompt and JSON schema.
- `buildFinalResponse()` calls the CEO Agent to merge all outputs and respond in the user's language.

## Testing

```bash
npm test
```

Tests use Vitest and cover planner normalization, JSON parsing, retry behavior, and agent registry integrity.
