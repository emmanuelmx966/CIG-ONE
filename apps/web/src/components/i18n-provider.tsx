'use client'

/** Client-side i18n context: locale + dictionary, switchable without reload. */
import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { Locale } from '@cig/core'
import { dictEn, dictEs, type DictionaryKey } from '@cig/core/client'

interface I18nValue {
  locale: Locale
  t: (key: DictionaryKey) => string
}

const I18nContext = createContext<I18nValue>({ locale: 'es', t: (key) => key })

export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const value = useMemo<I18nValue>(() => {
    const dict = locale === 'en' ? dictEn : dictEs
    return { locale, t: (key: DictionaryKey) => dict[key] ?? key }
  }, [locale])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nValue {
  return useContext(I18nContext)
}
