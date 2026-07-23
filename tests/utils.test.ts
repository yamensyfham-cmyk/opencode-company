import { describe, expect, it } from "vitest"
import { detectLanguage } from "../src/utils/language.js"
import { safeParseJson, extractJsonFromText } from "../src/utils/json.js"

describe("Language detection", () => {
  it("detects English", () => {
    expect(detectLanguage("Build a landing page")).toBe("en")
  })

  it("detects Arabic", () => {
    expect(detectLanguage("ابن موقع ثابت")).toBe("ar")
  })
})

describe("JSON parsing", () => {
  it("parses valid JSON", () => {
    const result = safeParseJson('{"foo":"bar"}')
    expect((result as any).foo).toBe("bar")
  })

  it("extracts JSON from markdown code block", () => {
    const text = "```json\n{\"foo\":\"bar\"}\n```"
    const result = extractJsonFromText(text)
    expect((result as any).foo).toBe("bar")
  })

  it("extracts JSON from surrounding text", () => {
    const text = "Here is the result: {\"foo\":\"bar\"} thanks."
    const result = extractJsonFromText(text)
    expect((result as any).foo).toBe("bar")
  })
})