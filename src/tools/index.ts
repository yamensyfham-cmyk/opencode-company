import type { CompanyPluginContext } from "../types.js"
import type { WorkflowConfig } from "../types.js"
import { createAgentInfoTool, createListAgentsTool } from "./agents.js"
import { createWorkflowTool } from "./workflow.js"

export function createTools(ctx: CompanyPluginContext, config: Partial<WorkflowConfig> = {}) {
  return {
    company_workflow: createWorkflowTool(ctx, config),
    company_list_agents: createListAgentsTool(ctx),
    company_agent_info: createAgentInfoTool(ctx),
  }
}
