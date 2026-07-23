import type { AgentDefinition, AgentResult, ExecutionPlan } from "../types.js"

export function buildAgentPrompt(
  agent: AgentDefinition,
  request: string,
  priorResults: Record<string, AgentResult>,
  plan: ExecutionPlan,
): string {
  const priorValues = Object.entries(priorResults).map(([id, result]) => ({
    agent: id,
    summary: result.summary,
    recommendations: result.recommendations,
    risks: result.risks,
    confidence: result.confidence,
  }))

  return `
=== USER REQUEST ===
${request}

=== YOUR ROLE ===
${agent.role}

=== RESPONSIBILITIES ===
${agent.responsibilities.map((r) => `- ${r}`).join("\n")}

=== LIMITATIONS ===
${agent.limitations.map((l) => `- ${l}`).join("\n")}

=== SUCCESS CRITERIA ===
${agent.successCriteria.map((c) => `- ${c}`).join("\n")}

=== FAILURE CONDITIONS ===
${agent.failureConditions.map((f) => `- ${f}`).join("\n")}

=== CONTEXT FROM PRIOR AGENTS ===
${priorValues.length > 0 ? JSON.stringify(priorValues, null, 2) : "No prior agents have run yet."}

=== OVERALL PLAN ===
${plan.summary}
User language: ${plan.userLanguage}
Skip backend: ${plan.skipBackend}

=== INSTRUCTIONS ===
1. Perform your specific analysis based on the user request and prior context.
2. Keep all values (except the final summary returned to the CEO) in English.
3. Return ONLY valid JSON matching the schema.
4. Be concise but thorough.
`.trim()
}
