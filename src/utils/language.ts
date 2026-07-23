import type { LanguageCode } from "../types.js"

export function detectLanguage(text: string): LanguageCode {
  const arabicRange = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/
  return arabicRange.test(text) ? "ar" : "en"
}
