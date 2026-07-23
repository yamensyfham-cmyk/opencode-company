import { AGENTS } from "../agents/index.js"
import { promptForText } from "../sdk/index.js"
import type { AgentDefinition, AgentID, AgentResult, CompanyPluginContext, WorkflowConfig } from "../types.js"
import { AgentExecutionError, Logger, extractJsonFromText, safeParseJson, trace, traceError, withRetry } from "../utils/index.js"

export interface ManagerChatInput {
  ctx: CompanyPluginContext
  config: WorkflowConfig
  agentId: AgentID
  request: string
  priorResults: AgentResult[]
  sessionId?: string
}

export interface DiscussionTurn {
  speaker: "MANAGER" | "AGENT"
  message: string
}

const MANAGER_SYSTEM_PROMPT = `
You are the Manager Agent in the OpenCode Company.
- You are the only link between one specialist agent and the rest of the company.
- Brief the agent using only the user request and high-level summaries from prior agents.
- Never share another agent's raw JSON.
- Have a short Manager↔Agent discussion (2-3 concise turns).
- Then produce the agent's final JSON output.
- The final JSON must include a "dialogue" array recording the discussion.
- All reasoning is in English.
- Write only a single JSON object, no markdown outside it.
`.trim()

function buildManagerUserPrompt(agent: AgentDefinition, request: string, priorResults: AgentResult[]): string {
  const priorContext = priorResults.length === 0
    ? "No prior agents have completed yet."
    : priorResults
        .map(
          (result) =>
            `- ${result.agent} (${AGENTS[result.agent]?.role ?? result.agent}): ${result.summary} (confidence ${result.confidence})`,
        )
        .join("\n")

  return `
USER REQUEST: ${request}

PRIOR CONTEXT: ${priorContext}

AGENT ID: ${agent.id}
AGENT ROLE: ${agent.role}
RESPONSIBILITIES:
${agent.responsibilities.map((r) => `- ${r}`).join("\n")}

LIMITATIONS:
${agent.limitations.map((l) => `- ${l}`).join("\n")}

SUCCESS CRITERIA:
${agent.successCriteria.map((c) => `- ${c}`).join("\n")}

INSTRUCTIONS:
1. Start as MANAGER: brief the agent and ask one clarifying question.
2. Continue as AGENT: answer briefly.
3. Continue as MANAGER: guide the agent and request the final JSON.
4. End as AGENT: output a single valid JSON object with:
   - summary (string)
   - recommendations (array of strings)
   - risks (array of strings)
   - confidence (number 0-1)
   - nextAgents (array of agent IDs)
   - status ("success" | "failure" | "skipped")
   - dialogue (array of { "speaker": "MANAGER" | "AGENT", "message": string })

Keep the discussion concise. Do not wrap the JSON in markdown.
`.trim()
}

export async function runManagerAgentChat(input: ManagerChatInput): Promise<{ result: AgentResult; transcript: string }> {
  const agent = AGENTS[input.agentId]
  trace("manager:start", { agentId: input.agentId })
  if (!agent) {
    throw new AgentExecutionError(input.agentId, "Unknown agent")
  }

  const logger = new Logger({
    level: input.config.logLevel,
    progressReporting: input.config.progressReporting,
    client: input.ctx.client,
  })

  return withRetry(
    async () => {
      const user = buildManagerUserPrompt(agent, input.request, input.priorResults)

      const text = await promptForText({
        client: input.ctx.client,
        directory: input.ctx.directory,
        system: MANAGER_SYSTEM_PROMPT,
        user,
        sessionId: input.sessionId,
        model: input.config.defaultModel,
      })

      const parsed = extractJsonFromText(text) as Record<string, unknown> | undefined
      if (!parsed || typeof parsed !== "object") {
        traceError("manager:parse", { agent: input.agentId, text })
        throw new AgentExecutionError(input.agentId, "No valid JSON found in agent discussion")
      }

      const result = normalizeAgentResult(input.agentId, parsed)

      if (result.status === "failure") {
        throw new AgentExecutionError(input.agentId, result.error || "Agent returned failure status")
      }

      const discussion = extractDiscussion(parsed)
      const transcript = renderDiscussion(agent.role, discussion)

      logger.info(`┌── Manager ↔ ${agent.role} private chat ──────────────────────────────────────┐`)
      for (const line of transcript.split("\n")) {
        logger.info(`│ ${line}`)
      }
      logger.info(`└── Manager ↔ ${agent.role} private chat ──────────────────────────────────────┘`)

      trace("manager:done", { agentId: input.agentId, status: result.status, confidence: result.confidence })

      return { result, transcript }
    },
    {
      maxRetries: input.config.maxRetries,
      delayMs: input.config.retryDelayMs,
      backoff: 2,
      shouldRetry: (error) => error instanceof AgentExecutionError,
    },
  )
}

function extractDiscussion(parsed: unknown): DiscussionTurn[] {
  if (typeof parsed !== "object" || parsed === null) return []
  const record = parsed as Record<string, unknown>
  const dialogue = record.dialogue
  if (!Array.isArray(dialogue)) return []

  return dialogue
    .filter((turn) => typeof turn === "object" && turn !== null)
    .map((turn) => ({
      speaker: String((turn as Record<string, unknown>).speaker ?? "UNKNOWN"),
      message: String((turn as Record<string, unknown>).message ?? ""),
    })) as DiscussionTurn[]
}

function renderDiscussion(_agentRole: string, discussion: DiscussionTurn[]): string {
  if (discussion.length === 0) return "(no discussion logged)"
  return discussion.map((turn) => `[${turn.speaker}]: ${turn.message}`).join("\n")
}

export function normalizeAgentResult(agentId: AgentID, parsed: unknown): AgentResult {
  const record =
    typeof parsed === "string" ? (safeParseJson(parsed) as Record<string, unknown> | undefined) : (parsed as Record<string, unknown> | undefined)

  if (!record || typeof record !== "object") {
    return {
      agent: agentId,
      summary: "Invalid or empty agent output",
      recommendations: [],
      risks: ["Agent output was not valid JSON"],
      confidence: 0,
      nextAgents: [],
      status: "failure",
      error: "Invalid or empty agent output",
      raw: parsed,
    }
  }

  const toStringArray = (value: unknown): string[] =>
    Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []

  const normalizeConfidence = (value: unknown): number => {
    if (typeof value === "number" && Number.isFinite(value)) {
      return Math.max(0, Math.min(1, value))
    }
    return 0
  }

  const status = record.status === "success" || record.status === "skipped" ? record.status : "failure"

  return {
    agent: agentId,
    summary: typeof record.summary === "string" ? record.summary : "",
    recommendations: toStringArray(record.recommendations),
    risks: toStringArray(record.risks),
    confidence: normalizeConfidence(record.confidence),
    nextAgents: toStringArray(record.nextAgents) as AgentID[],
    status,
    error: typeof record.error === "string" ? record.error : undefined,
    raw: parsed,
  }
}
