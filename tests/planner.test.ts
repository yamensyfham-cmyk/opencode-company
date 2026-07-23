import { describe, expect, it } from "vitest"
import { isStaticRequest } from "../src/workflow/planner.js"

describe("isStaticRequest", () => {
  it("detects frontend-only request", () => {
    expect(isStaticRequest("I want a frontend only page", ["frontend only"])).toBe(true)
  })

  it("detects static website request", () => {
    expect(isStaticRequest("Build a static website", ["static website"])).toBe(true)
  })

  it("is case-insensitive", () => {
    expect(isStaticRequest("NO BACKEND needed", ["no backend"])).toBe(true)
  })

  it("returns false for unrelated requests", () => {
    expect(isStaticRequest("Build a SaaS backend", ["no backend", "static app"])).toBe(false)
  })
})