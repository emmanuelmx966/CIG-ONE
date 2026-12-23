/**
 * CIG ONE — shared type system (client-safe).
 * No `enum`, no `namespace`, no decorators: forward-compatible TypeScript only.
 */

export type Locale = 'es' | 'en'

export interface Bilingual {
  readonly es: string
  readonly en: string
}

export type FieldType =
  | 'string'
  | 'text'
  | 'integer'
  | 'decimal'
  | 'boolean'
  | 'date'
  | 'datetime'
  | 'enum'
  | 'fk'
  | 'email'

/** Column-level metadata. Mirrors the PostgreSQL column exactly. */
export interface FieldDef {
  readonly name: string
  readonly type: FieldType
  readonly label: Bilingual
  readonly required?: boolean | undefined
  readonly maxLength?: number | undefined
  /** For `decimal` fields: [precision, scale] — always NUMERIC(p,s) in PostgreSQL. */
  readonly precision?: readonly [number, number] | undefined
  readonly enumValues?: readonly string[] | undefined
  /** For `fk` fields: target entity slug, the column used for display and the
   * target key column the local column references (defaults to `id`). */
  readonly fk?: { readonly entity: string; readonly display: string; readonly key?: string | undefined } | undefined
  readonly readOnly?: boolean | undefined
  /** Visible by default in list views. */
  readonly listVisible?: boolean | undefined
  readonly defaultValue?: string | number | boolean | undefined
  readonly min?: number | undefined
  readonly max?: number | undefined
}

export interface WorkflowTransition {
  readonly from: string
  readonly to: string
  readonly permission?: 'write' | 'approve' | undefined
  readonly label: Bilingual
}

export interface EntityWorkflow {
  readonly initial: string
  readonly transitions: readonly WorkflowTransition[]
}

export interface EntityDef {
  /** URL and API segment, kebab-case, unique across the system. */
  readonly slug: string
  /** PostgreSQL table name, snake_case. */
  readonly table: string
  readonly label: Bilingual
  readonly moduleId: string
  readonly plantScoped: boolean
  readonly companyScoped: boolean
  readonly fields: readonly FieldDef[]
  readonly defaultSort: { readonly field: string; readonly dir: 'asc' | 'desc' }
  readonly workflow?: EntityWorkflow | undefined
  /** Read-only entities expose no mutation endpoints (e.g. audit log). */
  readonly readOnly?: boolean | undefined
}

export type ModuleGroup =
  | 'manufacturing'
  | 'supply'
  | 'finance'
  | 'sales'
  | 'hr'
  | 'quality'
  | 'maintenance'
  | 'platform'

export type ModuleAction = 'read' | 'write' | 'approve'

export interface ModuleDef {
  readonly id: string
  readonly name: Bilingual
  readonly description: Bilingual
  readonly group: ModuleGroup
  /** Lucide icon key used by the shell navigation. */
  readonly icon: string
  readonly entities: readonly EntityDef[]
  readonly actions: readonly ModuleAction[]
}

/** JSON contract: decimals always travel as strings to preserve NUMERIC precision. */
export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue }

export interface EntityRow {
  [column: string]: JsonValue
}

export interface ListResult {
  readonly rows: readonly EntityRow[]
  readonly total: number
  readonly page: number
  readonly pageSize: number
}

export interface BrandingSettings {
  readonly appName: string
  readonly primaryColor: string
  readonly secondaryColor: string
  readonly accentColor: string
  readonly backgroundColor: string
  readonly surfaceColor: string
  readonly foregroundColor: string
  readonly themeMode: 'light' | 'dark' | 'system'
  readonly hasLogo: boolean
  readonly hasFavicon: boolean
}

export const DEFAULT_BRANDING: BrandingSettings = {
  appName: 'CIG ONE',
  primaryColor: '#1d4ed8',
  secondaryColor: '#0ea5e9',
  accentColor: '#f59e0b',
  backgroundColor: '#f8fafc',
  surfaceColor: '#ffffff',
  foregroundColor: '#0f172a',
  themeMode: 'light',
  hasLogo: false,
  hasFavicon: false,
}

export interface SessionUser {
  readonly id: string
  readonly email: string
  readonly fullName: string
  readonly locale: Locale
  readonly isAdmin: boolean
  readonly roles: readonly string[]
  readonly permissions: readonly string[]
  readonly plants: readonly { id: string; code: string; name: string }[]
}
