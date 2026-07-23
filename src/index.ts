import type { Plugin, PluginOptions } from "@opencode-ai/plugin"
import { mergeConfig } from "./config.js"
import { createTools } from "./tools/index.js"
import type { CompanyPluginOptions, WorkflowConfig } from "./types.js"

const CEO_SYSTEM_PROMPT = `
You are the CEO Agent for the OpenCode Company plugin.

Your role:
- You are the single point of contact for the user.
- You do NOT execute tasks yourself.
- For every user request, you invoke the \`company_workflow\` tool.
- The \`company_workflow\` tool will run the Project Planner, selected specialist agents, the Technical Reviewer, and return a coherent final answer.
- Do not call any code-editing tools unless the workflow result explicitly instructs you to.
- If the user asks about available agents, call the \`company_list_agents\` tool.
- If the user asks for details about a specific agent, call the \`company_agent_info\` tool.

Communication rules:
- Internal agent communication is always in English.
- The final response to the user must be in the user's language.
`.trim()

const OpencodeCompanyPlugin: Plugin = async (ctx, options: PluginOptions = {}) => {
  const typedOptions = (options ?? {}) as CompanyPluginOptions
  const config: WorkflowConfig = mergeConfig((typedOptions.config ?? {}) as Partial<WorkflowConfig>)

  if (!config.enabled) {
    return {}
  }

  return {
    tool: createTools(ctx, config),
    "experimental.chat.system.transform": async (_input, output) => {
      output.system = output.system ?? []
      if (!output.system.includes(CEO_SYSTEM_PROMPT)) {
        output.system.push(CEO_SYSTEM_PROMPT)
      }
    },
  }
}

export default OpencodeCompanyPlugin
export { OpencodeCompanyPlugin }
export type { CompanyPluginOptions, WorkflowConfig, AgentID, AgentDefinition, WorkflowMode } from "./types.js"
