import { createState, mergeConfig } from "../config.js"
import type {
  AgentID,
  AgentResult,
  CompanyPluginContext,
  PlanStep,
  WorkflowConfig,
  WorkflowOptions,
  WorkflowState,
  FinalResponse,
} from "../types.js"
import { Logger, traceError } from "../utils/index.js"
import { planWorkflow } from "./planner.js"
import { buildFinalResponse } from "./finalizer.js"
import { runManagerAgentChat } from "./manager.js"

export interface EngineRunResult {
  state: WorkflowState
  finalResponse: FinalResponse
}

export class WorkflowEngine {
  private config: WorkflowConfig
  private logger: Logger

  constructor(
    private ctx: CompanyPluginContext,
    rawConfig: Partial<WorkflowConfig> = {},
  ) {
    this.config = mergeConfig(rawConfig)
    this.logger = new Logger({
      level: this.config.logLevel,
      progressReporting: this.config.progressReporting,
      client: this.ctx.client,
    })
  }

  async run(options: WorkflowOptions): Promise<EngineRunResult> {
    try {
      this.logger.info(`Starting workflow for: ${options.request.slice(0, 80)}...`)

      const plan = await planWorkflow({
        ctx: this.ctx,
        request: options.request,
        config: this.config,
        explicitAgents: options.explicitAgents,
      })

      this.logger.info(`Plan: ${plan.summary}`)

      const state = createState(options, plan)

      await this.executePlan(state)

      const finalResponse = await buildFinalResponse({
        ctx: this.ctx,
        request: options.request,
        state,
        config: this.config,
      })

      state.completed = true
      state.updatedAt = Date.now()

      this.logger.info(`Workflow completed with status ${finalResponse.status}`)

      return { state, finalResponse }
    } catch (error) {
      traceError("engine:run", error)
      throw error
    }
  }

  private async executePlan(state: WorkflowState): Promise<void> {
    const pending = new Set(state.plan.steps.map((s) => s.agent))
    const completed = new Set<AgentID>()

    while (pending.size > 0) {
      const ready = state.plan.steps.filter(
        (step) => pending.has(step.agent) && step.dependsOn.every((dep) => completed.has(dep)),
      )

      if (ready.length === 0) {
        const remaining = Array.from(pending).join(", ")
        this.logger.error(`Deadlock detected among agents: ${remaining}`)
        throw new Error(`Workflow deadlock: unable to satisfy dependencies for ${remaining}`)
      }

      const parallelGroup = this.selectParallelGroup(ready, pending, completed)
      this.logger.info(`Executing agent group: ${parallelGroup.map((s) => s.agent).join(", ")}`)

      const results = await Promise.all(
        parallelGroup.map(async (step) => {
          try {
            const result = await this.executeAgent(step, state)
            state.results.set(step.agent, result)
            completed.add(step.agent)
            pending.delete(step.agent)
            return { step, result }
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error)
            state.errors.set(step.agent, message)
            this.logger.error(`Agent ${step.agent} failed: ${message}`)
            const failedResult: AgentResult = {
              agent: step.agent,
              summary: `Execution failed: ${message}`,
              recommendations: [],
              risks: [message],
              confidence: 0,
              nextAgents: [],
              status: "failure",
              error: message,
            }
            state.results.set(step.agent, failedResult)
            completed.add(step.agent)
            pending.delete(step.agent)
            return { step, result: failedResult }
          }
        }),
      )

      for (const { step, result } of results) {
        this.logger.info(`Agent ${step.agent} finished with status ${result.status} (confidence ${result.confidence})`)
      }

      state.updatedAt = Date.now()
    }
  }

  private selectParallelGroup(ready: PlanStep[], _pending: Set<AgentID>, completed: Set<AgentID>): PlanStep[] {
    const group: PlanStep[] = []
    for (const step of ready) {
      if (
        step.parallel &&
        group.length < this.config.maxParallelAgents &&
        step.dependsOn.every((dep) => completed.has(dep))
      ) {
        group.push(step)
      } else if (group.length === 0) {
        group.push(step)
        break
      }
    }
    return group
  }

  private async executeAgent(step: PlanStep, state: WorkflowState): Promise<AgentResult> {
    const priorResults: AgentResult[] = []
    step.dependsOn.forEach((dep) => {
      const result = state.results.get(dep)
      if (result) priorResults.push(result)
    })

    const { result } = await runManagerAgentChat({
      ctx: this.ctx,
      config: this.config,
      agentId: step.agent,
      request: state.request,
      priorResults,
    })

    return result
  }
}

export { normalizeAgentResult } from "./manager.js"
