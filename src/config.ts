import { randomUUID } from "node:crypto"
import type { ExecutionPlan, WorkflowConfig, WorkflowOptions, WorkflowState } from "./types.js"

export const DEFAULT_CONFIG: WorkflowConfig = {
  enabled: true,
  maxRetries: 2,
  retryDelayMs: 250,
  maxParallelAgents: 1,
  defaultModel: { providerID: "opencode", modelID: "north-mini-code-free" },
  useStructuredOutput: true,
  logLevel: "info",
  progressReporting: true,
  autoRunOnMessage: false,
  staticTriggers: ["no backend", "frontend only", "static website", "static app"],
  language: "user",
}

export function mergeConfig(options: Partial<WorkflowConfig> = {}): WorkflowConfig {
  return {
    ...DEFAULT_CONFIG,
    ...options,
    staticTriggers: options.staticTriggers ?? DEFAULT_CONFIG.staticTriggers,
  }
}

export function createState(options: WorkflowOptions, plan: ExecutionPlan): WorkflowState {
  return {
    id: randomUUID(),
    request: options.request,
    plan,
    results: new Map(),
    errors: new Map(),
    startedAt: Date.now(),
    updatedAt: Date.now(),
    completed: false,
  }
}
