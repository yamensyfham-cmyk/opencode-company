import { setTimeout } from "node:timers/promises"

export interface RetryOptions {
  maxRetries: number
  delayMs: number
  backoff?: number
  shouldRetry?: (error: unknown, attempt: number) => boolean
}

export async function withRetry<T>(fn: () => Promise<T>, options: RetryOptions): Promise<T> {
  let attempt = 0
  let lastError: unknown
  let delay = options.delayMs

  while (attempt <= options.maxRetries) {
    try {
      return await fn()
    } catch (error) {
      lastError = error
      if (attempt === options.maxRetries) break
      if (options.shouldRetry && !options.shouldRetry(error, attempt)) throw error
      await setTimeout(delay)
      delay *= options.backoff ?? 2
      attempt++
    }
  }

  throw lastError
}
