export function safeParseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return extractJsonFromText(text)
  }
}

export function extractJsonFromText(text: string): unknown {
  const codeBlock = text.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (codeBlock?.[1]) {
    try {
      return JSON.parse(codeBlock[1].trim())
    } catch {
      // fall through
    }
  }

  const firstBrace = text.indexOf("{")
  const lastBrace = text.lastIndexOf("}")
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    try {
      return JSON.parse(text.slice(firstBrace, lastBrace + 1))
    } catch {
      // fall through
    }
  }

  const firstBracket = text.indexOf("[")
  const lastBracket = text.lastIndexOf("]")
  if (firstBracket !== -1 && lastBracket > firstBracket) {
    try {
      return JSON.parse(text.slice(firstBracket, lastBracket + 1))
    } catch {
      // fall through
    }
  }

  return undefined
}

export function validateHasFields(obj: unknown, fields: string[]): boolean {
  if (typeof obj !== "object" || obj === null) return false
  const record = obj as Record<string, unknown>
  return fields.every((field) => field in record)
}
