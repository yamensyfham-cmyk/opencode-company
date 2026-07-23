# Example Usage

## Ask for a full product plan

```text
I want to build a team task management SaaS for remote teams.
```

The CEO will invoke: Market Validation → Business Strategy → Product Manager → UX Research → UI Designer → Design System → Software Architect → Frontend Lead → Backend Lead → QA → DevOps → Marketing Strategy → Technical Reviewer.

## Request a static app

```text
Build a static portfolio website with no backend.
```

The planner detects `no backend` and skips all backend agents. The Static App Agent runs with HTML, CSS, JavaScript, LocalStorage, and static JSON.

## Request only specific agents

If you are an advanced user, you can call the tool directly:

```text
Call company_workflow with request "Recommend a design system for a fintech dashboard".
```

## Query agent details

```text
What does the business-strategy agent do?
```

OpenCode will call `company_agent_info` with `agentId: "business-strategy"`.
