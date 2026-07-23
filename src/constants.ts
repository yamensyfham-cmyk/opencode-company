export const PLUGIN_ID = "opencode-company"
export const PLUGIN_NAME = "OpenCode Company"
export const PLUGIN_VERSION = "1.0.0"
export const PLUGIN_DESCRIPTION =
  "Transform OpenCode into a multi-agent AI software company. The CEO Agent orchestrates only the specialized agents required for each task."

export const TOOL_NAMES = {
  WORKFLOW: "company_workflow",
  LIST_AGENTS: "company_list_agents",
  AGENT_INFO: "company_agent_info",
  STATUS: "company_status",
} as const

export const CEO_AGENT_ID = "ceo"
export const TECHNICAL_REVIEWER_ID = "technical-reviewer"
export const PROJECT_PLANNER_ID = "project-planner"

export const STATIC_APP_ID = "static-app"
