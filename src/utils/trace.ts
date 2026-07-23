import { appendFileSync, mkdirSync } from "node:fs"
import { dirname, join } from "node:path"
import { tmpdir } from "node:os"

const TRACE_FILE = process.env.OPENCODE_COMPANY_TRACE_FILE || join(tmpdir(), "opencode-company-trace.log")

try {
  mkdirSync(dirname(TRACE_FILE), { recursive: true })
} catch {
  // ignore
}

export function trace(label: string, details?: string | object): void {
  const timestamp = new Date().toISOString()
  const detailText = details === undefined ? "" : typeof details === "string" ? ` ${details}` : ` ${JSON.stringify(details)}`
  try {
    appendFileSync(TRACE_FILE, `[${timestamp}] ${label}${detailText}\n`)
  } catch {
    // best-effort tracing
  }
}

export function traceError(label: string, error: unknown): void {
  const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error)
  trace(`ERROR:${label}`, message)
}
