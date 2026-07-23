import { AGENTS } from "../agents/index.js"
import { promptForText } from "../sdk/index.js"
import type { CompanyPluginContext, FinalResponse, WorkflowConfig, WorkflowState } from "../types.js"
import { extractJsonFromText, withRetry } from "../utils/index.js"

export interface FinalizerInput {
  ctx: CompanyPluginContext
  request: string
  state: WorkflowState
  config: WorkflowConfig
}

export async function buildFinalResponse(input: FinalizerInput): Promise<FinalResponse> {
  const results = Array.from(input.state.results.entries()).map(([agent, result]) => ({
    agent,
    role: AGENTS[agent]?.role ?? agent,
    summary: result.summary,
    recommendations: result.recommendations,
    risks: result.risks,
    confidence: result.confidence,
    status: result.status,
  }))

  const language = input.state.plan.userLanguage

  const system = `
You are the CEO Agent. Synthesize all agent outputs into one coherent answer for the user.
- Write finalResponse in the user's language (${language}).
- Internal reasoning and all other fields in English.
- Resolve contradictions in the conflicts/resolution fields.
- List every contributing agent in agentsUsed.
- Return only a single JSON object, no markdown outside it.
`.trim()

  const user = `
USER REQUEST: ${input.request}
USER LANGUAGE: ${language}

AGENT OUTPUTS:
${JSON.stringify(results, null, 2)}

Return valid JSON only:
{
  "summary": "one-sentence summary in English",
  "finalResponse": "full answer for the user",
  "agentsUsed": ["agent-id"],
  "conflicts": ["any contradiction"],
  "resolution": "how contradictions were resolved",
  "confidence": 0.0-1.0,
  "status": "success" | "failure",
  "language": "${language}"
}
`.trim()

  return withRetry(
    async () => {
      const text = await promptForText({
        client: input.ctx.client,
        directory: input.ctx.directory,
        system,
        user,
        model: input.config.defaultModel,
      })

      const parsed = extractJsonFromText(text) as Record<string, unknown> | undefined
      return normalizeFinalResponse(parsed, language, results.map((r) => r.agent as AgentId))
    },
    {
      maxRetries: input.config.maxRetries,
      delayMs: input.config.retryDelayMs,
      backoff: 2,
    },
  )
}

type AgentId = string

function normalizeFinalResponse(
  parsed: unknown,
  language: string,
  agentsUsed: AgentId[],
): FinalResponse {
  if (!parsed || typeof parsed !== "object") {
    return {
      summary: "Could not generate a structured final response.",
      finalResponse: "The Company workflow completed, but the final synthesis could not be parsed.",
      agentsUsed: agentsUsed as any,
      conflicts: [],
      resolution: "No resolution available due to parse failure.",
      confidence: 0,
      status: "failure",
      language: language as any,
    }
  }

  const record = parsed as Record<string, unknown>

  return {
    summary: typeof record.summary === "string" ? record.summary : "",
    finalResponse: typeof record.finalResponse === "string" ? record.finalResponse : "",
    agentsUsed: (Array.isArray(record.agentsUsed) ? record.agentsUsed : agentsUsed) as any,
    conflicts: Array.isArray(record.conflicts) ? record.conflicts : [],
    resolution: typeof record.resolution === "string" ? record.resolution : "",
    confidence: normalizeConfidence(record.confidence),
    status: ["success", "failure", "skipped"].includes(record.status as string) ? (record.status as any) : "success",
    language: ["en", "ar", "other"].includes(record.language as string) ? (record.language as any) : language,
  }
}

function normalizeConfidence(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.max(0, Math.min(1, value))
  }
  return 0
}
