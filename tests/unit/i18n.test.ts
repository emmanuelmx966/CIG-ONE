/**
 * JUSTIFICATION: the system must be bilingual ES/EN from the first release.
 * A missing key in one language silently breaks the UI; parity is enforced
 * here, together with locale negotiation for the cookie/Accept-Language flow.
 */
import { describe, expect, it } from 'vitest'
import { es } from '../../packages/core/src/i18n/es.ts'
import { en } from '../../packages/core/src/i18n/en.ts'
import {
  localeFromAcceptLanguage,
  normalizeLocale,
  t,
  LOCALES,
} from '../../packages/core/src/i18n/index.ts'

describe('i18n dictionaries (ES/EN parity)', () => {
  it('both dictionaries expose exactly the same keys', () => {
    const esKeys = Object.keys(es).sort()
    const enKeys = Object.keys(en).sort()
    expect(enKeys).toEqual(esKeys)
  })

  it('every value is a non-empty string in both languages', () => {
    for (const [key, value] of Object.entries(es)) {
      expect(value.length, `es.${key}`).toBeGreaterThan(0)
    }
    for (const [key, value] of Object.entries(en)) {
      expect(value.length, `en.${key}`).toBeGreaterThan(0)
    }
  })

  it('t() returns the translation for the requested locale', () => {
    expect(t('es', 'auth.login')).toBe('Entrar')
    expect(t('en', 'auth.login')).toBe('Sign in')
    expect(t('en', 'common.save')).toBe('Save')
  })

  it('supports exactly the two required locales', () => {
    expect(LOCALES).toEqual(['es', 'en'])
    expect(normalizeLocale('en')).toBe('en')
    expect(normalizeLocale('es')).toBe('es')
    expect(normalizeLocale('fr')).toBe('es') // default fallback
    expect(normalizeLocale(undefined)).toBe('es')
  })

  it('negotiates Accept-Language headers preferring ES by default', () => {
    expect(localeFromAcceptLanguage('es-MX,es;q=0.9,en;q=0.8')).toBe('es')
    expect(localeFromAcceptLanguage('en-US,en;q=0.9')).toBe('en')
    expect(localeFromAcceptLanguage('fr-FR,de;q=0.8')).toBe('es')
    expect(localeFromAcceptLanguage(null)).toBe('es')
  })
})
