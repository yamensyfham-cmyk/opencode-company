import { describe, expect, it } from "vitest"
import { WorkflowEngine, normalizeAgentResult } from "../src/workflow/engine.js"

describe("normalizeAgentResult", () => {
  it("normalizes a valid agent output", () => {
    const result = normalizeAgentResult("market-validation", {
      summary: "Strong demand",
      recommendations: ["Focus on SMBs"],
      risks: ["Competition"],
      confidence: 0.85,
      nextAgents: ["business-strategy"],
      status: "success",
    })
    expect(result.agent).toBe("market-validation")
    expect(result.confidence).toBe(0.85)
    expect(result.status).toBe("success")
  })

  it("caps confidence outside the range", () => {
    const result = normalizeAgentResult("market-validation", {
      summary: "test",
      confidence: 1.5,
      nextAgents: [],
      status: "success",
    } as any)
    expect(result.confidence).toBe(1)
  })

  it("fails on invalid JSON", () => {
    const result = normalizeAgentResult("market-validation", "not json")
    expect(result.status).toBe("failure")
    expect(result.confidence).toBe(0)
  })
})

describe("WorkflowEngine constructor", () => {
  it("creates an engine with default config", () => {
    const fakeClient = {} as any
    const engine = new WorkflowEngine({ client: fakeClient, directory: "/tmp", worktree: "/tmp" } as any)
    expect(engine).toBeDefined()
  })
})