export class CompanyPluginError extends Error {
  constructor(message: string, public cause?: unknown) {
    super(message)
    this.name = "CompanyPluginError"
  }
}

export class AgentExecutionError extends CompanyPluginError {
  constructor(public agentId: string, message: string, cause?: unknown) {
    super(`Agent ${agentId} failed: ${message}`, cause)
    this.name = "AgentExecutionError"
  }
}

export class WorkflowCancelledError extends CompanyPluginError {
  constructor(message = "Workflow cancelled") {
    super(message)
    this.name = "WorkflowCancelledError"
  }
}
