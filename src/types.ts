import type { PluginInput, ProviderContext } from "@opencode-ai/plugin"

export type CompanyPluginContext = PluginInput
export type OpencodeClient = PluginInput["client"]

export type WorkflowMode = "analyze" | "plan" | "full" | "static"

export type LanguageCode = "en" | "ar" | "other"

export type AgentStatus = "success" | "failure" | "skipped"

export type AgentID =
  | "ceo"
  | "manager"
  | "project-planner"
  | "market-validation"
  | "business-strategy"
  | "product-manager"
  | "ux-research"
  | "ui-designer"
  | "design-system"
  | "software-architect"
  | "frontend-lead"
  | "react"
  | "vue"
  | "html-css"
  | "tailwind"
  | "component"
  | "accessibility"
  | "animation"
  | "static-app"
  | "backend-lead"
  | "api"
  | "database"
  | "authentication"
  | "performance"
  | "qa-tester"
  | "bug-hunter"
  | "security-reviewer"
  | "performance-reviewer"
  | "devops"
  | "marketing-strategy"
  | "technical-reviewer"

export interface AgentDefinition {
  id: AgentID
  role: string
  responsibilities: string[]
  inputs: string[]
  outputs: string[]
  limitations: string[]
  successCriteria: string[]
  failureConditions: string[]
  prompt: string
  department?: string
  requiresBackend?: boolean
  canRunInParallel: boolean
  schema: object
}

export interface AgentResult {
  agent: AgentID
  summary: string
  recommendations: string[]
  risks?: string[]
  confidence: number
  nextAgents: AgentID[]
  status: AgentStatus
  error?: string
  raw?: unknown
}

export interface PlanStep {
  agent: AgentID
  reason: string
  dependsOn: AgentID[]
  parallel: boolean
  priority: number
}

export interface ExecutionPlan {
  summary: string
  userLanguage: LanguageCode
  steps: PlanStep[]
  skipBackend: boolean
  confidence: number
}

export interface WorkflowConfig {
  enabled: boolean
  maxRetries: number
  retryDelayMs: number
  maxParallelAgents: number
  defaultModel?: { providerID: string; modelID: string }
  useStructuredOutput: boolean
  logLevel: "silent" | "error" | "warn" | "info" | "debug"
  progressReporting: boolean
  autoRunOnMessage: boolean
  staticTriggers: string[]
  language: "user" | "en" | "ar"
}

export interface WorkflowOptions {
  request: string
  mode?: WorkflowMode
  explicitAgents?: AgentID[]
  sessionID?: string
  language?: LanguageCode
}

export interface WorkflowState {
  id: string
  request: string
  plan: ExecutionPlan
  results: Map<AgentID, AgentResult>
  errors: Map<AgentID, string>
  startedAt: number
  updatedAt: number
  completed: boolean
}

export interface Conflict {
  agents: AgentID[]
  topic: string
  contradiction: string
  resolution: string
}

export interface FinalResponse {
  summary: string
  finalResponse: string
  agentsUsed: AgentID[]
  conflicts: Conflict[]
  resolution: string
  confidence: number
  status: AgentStatus
  language: LanguageCode
}

export interface ProgressReport {
  state: WorkflowState
  message: string
  level: "info" | "warn" | "error"
}

export interface ToolRunContext {
  sessionID: string
  request: string
  directory: string
  worktree: string
  providerContext?: ProviderContext
}

export interface CompanyPluginOptions extends Record<string, unknown> {
  config?: Partial<WorkflowConfig>
}
