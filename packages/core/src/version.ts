/** CIG ONE — application identity, sourced from package.json metadata kept in sync by scripts. */
import type { Bilingual } from './types.ts'

export const APP_NAME = 'CIG ONE'

/** SemVer of the system; the single place the version is defined. */
export const APP_VERSION = '1.0.0'

export const VERSION_INFO: {
  version: string
  name: string
  releaseNotes: Bilingual
} = {
  version: APP_VERSION,
  name: APP_NAME,
  releaseNotes: {
    es: 'Primera versión estable: 45 módulos, bilingüe ES/EN, PostgreSQL 19, Argon2id.',
    en: 'First stable release: 45 modules, bilingual ES/EN, PostgreSQL 19, Argon2id.',
  },
}
