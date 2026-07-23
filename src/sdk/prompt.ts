import type { OpencodeClient } from "../types.js"

export interface PromptOptions {
  client: OpencodeClient
  directory: string
  system?: string
  user: string
  schema?: object
  model?: { providerID: string; modelID: string }
  sessionId?: string
}

export async function promptForText(options: PromptOptions): Promise<string> {
  let sessionId = options.sessionId

  if (!sessionId) {
    const created = await options.client.session.create({ query: { directory: options.directory } })
    if (!created.data?.id) {
      throw new Error("Failed to create OpenCode session")
    }
    sessionId = created.data.id
  }

  const body: Record<string, unknown> = {
    parts: [{ type: "text", text: options.user }],
    agent: "title",
    tools: {
      company_workflow: false,
      company_list_agents: false,
      company_agent_info: false,
    },
  }
  if (options.system) {
    body.system = options.system
  }
  if (options.model) {
    body.model = options.model
  }

  const result = await options.client.session.prompt({
    path: { id: sessionId },
    query: { directory: options.directory },
    body: body as any,
  })

  if (result.error) {
    throw new Error(String(result.error))
  }

  const textParts: string[] = []
  const data = result.data as any

  if (Array.isArray(data?.parts)) {
    for (const part of data.parts) {
      if (part?.type === "text" && typeof part.text === "string") {
        textParts.push(part.text)
      }
      if (part?.type === "tool" && typeof part.state?.output === "string") {
        textParts.push(part.state.output)
      }
    }
  }

  if (typeof data?.text === "string") {
    textParts.push(data.text)
  }

  return textParts.join("\n").trim()
}

export async function promptWithSchema(options: PromptOptions): Promise<unknown> {
  let sessionId = options.sessionId

  if (!sessionId) {
    const created = await options.client.session.create({ query: { directory: options.directory } })
    if (!created.data?.id) {
      throw new Error("Failed to create OpenCode session")
    }
    sessionId = created.data.id
  }

  const body: Record<string, unknown> = {
    parts: [{ type: "text", text: options.user }],
    agent: "title",
    tools: {
      company_workflow: false,
      company_list_agents: false,
      company_agent_info: false,
    },
  }
  if (options.system) {
    body.system = options.system
  }
  if (options.model) {
    body.model = options.model
  }
  if (options.schema) {
    ;(body as any).format = {
      type: "json_schema",
      schema: options.schema,
      retryCount: 2,
    }
  }

  const result = await options.client.session.prompt({
    path: { id: sessionId },
    query: { directory: options.directory },
    body: body as any,
  })

  if (result.error) {
    throw new Error(String(result.error))
  }

  return extractStructuredOutput(result.data as any)
}

function extractStructuredOutput(data: any): unknown {
  if (!data) return undefined

  if (data.info && "structured_output" in data.info && data.info.structured_output !== undefined) {
    return data.info.structured_output
  }

  if (Array.isArray(data.parts)) {
    for (const part of data.parts) {
      if (part?.type === "tool" && part?.state?.status === "completed" && part?.state?.output) {
        try {
          return JSON.parse(part.state.output)
        } catch {
          // ignore
        }
      }
      if (part?.type === "text" && typeof part.text === "string") {
        try {
          return JSON.parse(part.text)
        } catch {
          // ignore
        }
      }
    }
  }

  return undefined
}
