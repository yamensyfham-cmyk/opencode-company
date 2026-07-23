import type { CompanyPluginContext, WorkflowConfig } from "../types.js"

export interface LoggerOptions {
  level: WorkflowConfig["logLevel"]
  progressReporting: boolean
  client?: CompanyPluginContext["client"]
}

export class Logger {
  constructor(private options: LoggerOptions) {}

  private levelWeight(level: WorkflowConfig["logLevel"]): number {
    switch (level) {
      case "silent":
        return 0
      case "error":
        return 1
      case "warn":
        return 2
      case "info":
        return 3
      case "debug":
        return 4
    }
  }

  private shouldLog(level: WorkflowConfig["logLevel"]): boolean {
    const levelWeight = this.levelWeight(level)
    const configWeight = this.levelWeight(this.options.level)
    return levelWeight > 0 && levelWeight <= configWeight
  }

  private async report(message: string, level: WorkflowConfig["logLevel"]) {
    if (level === "silent" || !this.shouldLog(level)) return
    const prefix = `[opencode-company][${level}] ${message}`
    console.log(prefix)
    if (this.options.progressReporting && this.options.client && level !== "debug") {
      try {
        await this.options.client.app.log({
          body: { service: "opencode-company", message: prefix, level: level as "error" | "warn" | "info" },
        })
      } catch {
        // App log is best-effort.
      }
    }
  }

  debug(message: string) {
    this.report(message, "debug")
  }

  info(message: string) {
    this.report(message, "info")
  }

  warn(message: string) {
    this.report(message, "warn")
  }

  error(message: string) {
    this.report(message, "error")
  }
}
