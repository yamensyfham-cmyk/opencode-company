export const baseAgentSchema = {
  type: "object",
  additionalProperties: true,
  required: ["summary", "recommendations", "confidence", "nextAgents", "status"],
  properties: {
    summary: {
      type: "string",
      description: "Concise synthesis of your analysis and conclusions.",
    },
    recommendations: {
      type: "array",
      items: { type: "string" },
      description: "Actionable, prioritized recommendations.",
    },
    risks: {
      type: "array",
      items: { type: "string" },
      description: "Risks, caveats, or unknowns.",
    },
    confidence: {
      type: "number",
      minimum: 0,
      maximum: 1,
      description: "Confidence score between 0 and 1.",
    },
    nextAgents: {
      type: "array",
      items: { type: "string" },
      description: "IDs of agents that should run after you.",
    },
    status: {
      type: "string",
      enum: ["success", "failure", "skipped"],
      description: "Status of this agent run.",
    },
  },
}

export const finalResponseSchema = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "finalResponse", "agentsUsed", "conflicts", "resolution", "confidence", "status", "language"],
  properties: {
    summary: {
      type: "string",
      description: "Short summary of the workflow and final decision.",
    },
    finalResponse: {
      type: "string",
      description: "The coherent final answer to the user, in the user's language.",
    },
    agentsUsed: {
      type: "array",
      items: { type: "string" },
      description: "Agent IDs that were invoked.",
    },
    conflicts: {
      type: "array",
      items: {
        type: "object",
        properties: {
          agents: { type: "array", items: { type: "string" } },
          topic: { type: "string" },
          contradiction: { type: "string" },
          resolution: { type: "string" },
        },
        required: ["agents", "topic", "contradiction", "resolution"],
      },
    },
    resolution: {
      type: "string",
      description: "How conflicts were resolved and why.",
    },
    confidence: { type: "number", minimum: 0, maximum: 1 },
    status: { type: "string", enum: ["success", "failure", "skipped"] },
    language: { type: "string", enum: ["en", "ar", "other"] },
  },
}

export function createAgentSchema(extra: Record<string, object> = {}): object {
  return {
    ...baseAgentSchema,
    properties: {
      ...baseAgentSchema.properties,
      ...extra,
    },
    required: [...baseAgentSchema.required, ...Object.keys(extra)],
  }
}
