/**
 * CIG ONE — public, client-safe entry point.
 * Types, module metadata, money helpers and i18n. No Node/pg code here.
 */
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
  WorkflowTransition,
  EntityWorkflow,
  JsonValue,
  SessionUser,
} from './types.ts'
export { DEFAULT_BRANDING } from './types.ts'

export {
  MODULES,
  ALL_ENTITIES,
  GROUP_LABELS,
  getModule,
  getEntity,
  moduleEntities,
  allPermissionCodes,
} from './modules/index.ts'

export {
  Decimal,
  SCALES,
  toDecimal,
  quantize,
  fitsNumeric,
  formatDecimal,
  formatMoney,
  sum,
} from './money.ts'

export {
  t,
  translator,
  isLocale,
  normalizeLocale,
  localeFromAcceptLanguage,
  LOCALES,
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
} from './i18n/index.ts'
export type { DictionaryKey } from './i18n/es.ts'

export { APP_NAME, APP_VERSION, VERSION_INFO } from './version.ts'
