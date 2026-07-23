import { tool } from "@opencode-ai/plugin"
import { AGENTS, ALL_AGENT_IDS } from "../agents/index.js"
import type { CompanyPluginContext } from "../types.js"

export function createListAgentsTool(_ctx: CompanyPluginContext) {
  return tool({
    description: "List all agents available in the OpenCode Company plugin.",
    args: {},
    async execute() {
      const agents = ALL_AGENT_IDS.map((id) => ({
        id,
        role: AGENTS[id].role,
        department: AGENTS[id].department,
        responsibilities: AGENTS[id].responsibilities,
      }))
      return JSON.stringify(agents, null, 2)
    },
  })
}

export function createAgentInfoTool(_ctx: CompanyPluginContext) {
  return tool({
    description: "Get detailed information about a specific agent.",
    args: {
      agentId: tool.schema.string().describe("The ID of the agent to look up."),
    },
    async execute(args) {
      const id = args.agentId as keyof typeof AGENTS
      const agent = AGENTS[id]
      if (!agent) {
        return `Unknown agent: ${args.agentId}. Use company_list_agents to see available agents.`
      }
      return JSON.stringify(
        {
          id: agent.id,
          role: agent.role,
          department: agent.department,
          responsibilities: agent.responsibilities,
          inputs: agent.inputs,
          outputs: agent.outputs,
          limitations: agent.limitations,
          successCriteria: agent.successCriteria,
          failureConditions: agent.failureConditions,
          canRunInParallel: agent.canRunInParallel,
          requiresBackend: agent.requiresBackend,
        },
        null,
        2,
      )
    },
  })
}
