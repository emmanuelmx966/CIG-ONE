/**
 * CIG ONE — i18n: typed dictionaries, `t()` lookup and locale negotiation.
 * ES and EN ship in the first release; switching locale never reloads the
 * session (the session cookie is independent of language).
 */
import type { Locale } from '../types.ts'
import { es } from './es.ts'
import type { DictionaryKey } from './es.ts'
import { en } from './en.ts'

export const LOCALES: readonly Locale[] = ['es', 'en']
export const DEFAULT_LOCALE: Locale = 'es'
export const LOCALE_COOKIE = 'cig_locale'

const DICTIONARIES: Record<Locale, Record<DictionaryKey, string>> = { es, en }

export function isLocale(value: string | undefined | null): value is Locale {
  return value === 'es' || value === 'en'
}

export function normalizeLocale(value: string | undefined | null): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE
}

export function t(locale: Locale, key: DictionaryKey): string {
  return DICTIONARIES[locale][key] ?? key
}

/** Translator bound to a locale. */
export function translator(locale: Locale): (key: DictionaryKey) => string {
  return (key) => t(locale, key)
}

export { es, en }
export type { DictionaryKey }

/** Parse an Accept-Language header into our two supported locales. */
export function localeFromAcceptLanguage(header: string | null): Locale {
  if (header === null) return DEFAULT_LOCALE
  const lower = header.toLowerCase()
  if (lower.startsWith('es') || lower.includes(',es')) return 'es'
  if (lower.startsWith('en') || lower.includes(',en')) return 'en'
  return DEFAULT_LOCALE
}
