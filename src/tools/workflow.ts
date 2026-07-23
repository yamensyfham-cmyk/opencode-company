import { tool } from "@opencode-ai/plugin"
import { trace, traceError } from "../utils/index.js"
import { WorkflowEngine } from "../workflow/index.js"
import type { CompanyPluginContext, WorkflowConfig } from "../types.js"

export function createWorkflowTool(ctx: CompanyPluginContext, config: Partial<WorkflowConfig> = {}) {
  return tool({
    description:
      "Run the OpenCode Company multi-agent workflow. The CEO Agent will select only the specialized agents required for the user's request, run them, resolve conflicts, and return a coherent answer.",
    args: {
      request: tool.schema.string().describe("The user's original request to the AI software company."),
      mode: tool.schema
        .enum(["analyze", "plan", "full", "static"])
        .optional()
        .describe("Workflow mode. Defaults to 'full'."),
      explicitAgents: tool.schema
        .array(tool.schema.string())
        .optional()
        .describe("Optional list of agent IDs to force-run."),
    },
    async execute(args, context) {
      try {
        trace("company_workflow:start", { request: args.request, mode: args.mode, explicitAgents: args.explicitAgents })
        const engine = new WorkflowEngine(ctx, config)
        const { finalResponse } = await engine.run({
          request: args.request,
          mode: args.mode ?? "full",
          explicitAgents: args.explicitAgents as any,
          sessionID: context.sessionID,
        })
        trace("company_workflow:result", finalResponse)

        const output = {
          title: "OpenCode Company Workflow",
          output: finalResponse.finalResponse,
          metadata: {
            agentsUsed: finalResponse.agentsUsed,
            confidence: finalResponse.confidence,
            conflicts: finalResponse.conflicts,
            resolution: finalResponse.resolution,
            language: finalResponse.language,
          },
        }
        trace("company_workflow:return", { status: finalResponse.status, agentsUsed: finalResponse.agentsUsed })
        return output
      } catch (error) {
        traceError("company_workflow:execute", error)
        throw error
      }
    }
  })
}
