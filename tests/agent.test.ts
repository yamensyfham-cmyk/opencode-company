import { describe, expect, it } from "vitest"
import { AGENTS, ALL_AGENT_IDS, BACKEND_AGENT_IDS, FRONTEND_AGENT_IDS, QA_AGENT_IDS } from "../src/agents/index.js"

describe("Agent registry", () => {
  it("contains all required agents", () => {
    const required = [
      "ceo",
      "project-planner",
      "market-validation",
      "business-strategy",
      "product-manager",
      "ux-research",
      "ui-designer",
      "design-system",
      "software-architect",
      "frontend-lead",
      "react",
      "vue",
      "html-css",
      "tailwind",
      "component",
      "accessibility",
      "animation",
      "static-app",
      "backend-lead",
      "api",
      "database",
      "authentication",
      "performance",
      "qa-tester",
      "bug-hunter",
      "security-reviewer",
      "performance-reviewer",
      "devops",
      "marketing-strategy",
      "technical-reviewer",
    ]
    for (const id of required) {
      expect(AGENTS[id as keyof typeof AGENTS]).toBeDefined()
    }
  })

  it("has every agent in ALL_AGENT_IDS", () => {
    expect(ALL_AGENT_IDS.length).toBe(Object.keys(AGENTS).length)
    for (const id of ALL_AGENT_IDS) {
      expect(AGENTS[id]).toBeDefined()
    }
  })

  it("groups frontend, backend, and qa agents", () => {
    for (const id of FRONTEND_AGENT_IDS) {
      expect(AGENTS[id].department).toBe("frontend")
    }
    for (const id of BACKEND_AGENT_IDS) {
      expect(AGENTS[id].department).toBe("backend")
    }
    for (const id of QA_AGENT_IDS) {
      expect(AGENTS[id].department).toBe("qa")
    }
  })

  it("defines required fields for every agent", () => {
    for (const agent of Object.values(AGENTS)) {
      expect(agent.id).toBeDefined()
      expect(agent.role).toBeDefined()
      expect(agent.responsibilities.length).toBeGreaterThan(0)
      expect(agent.inputs.length).toBeGreaterThan(0)
      expect(agent.outputs.length).toBeGreaterThan(0)
      expect(agent.limitations.length).toBeGreaterThan(0)
      expect(agent.successCriteria.length).toBeGreaterThan(0)
      expect(agent.failureConditions.length).toBeGreaterThan(0)
      expect(agent.prompt).toBeDefined()
      expect(agent.schema).toBeDefined()
    }
  })
})
