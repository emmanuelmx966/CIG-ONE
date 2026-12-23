/** CIG ONE — client-safe entry point: i18n, money, types, version. */
export { t, translator, isLocale, normalizeLocale, localeFromAcceptLanguage, LOCALES, DEFAULT_LOCALE, LOCALE_COOKIE } from '../i18n/index.ts'
export type { DictionaryKey } from '../i18n/es.ts'
export { es as dictEs, en as dictEn } from '../i18n/index.ts'

export { Decimal, SCALES, toDecimal, quantize, fitsNumeric, formatDecimal, formatMoney, sum } from '../money.ts'

export type {
  Bilingual,
  BrandingSettings,
  EntityDef,
  EntityRow,
  FieldDef,
  ListResult,
  Locale,
  ModuleAction,
  ModuleDef,
  ModuleGroup,
  SessionUser,
} from '../types.ts'
export { DEFAULT_BRANDING } from '../types.ts'

export { APP_NAME, APP_VERSION, VERSION_INFO } from '../version.ts'
