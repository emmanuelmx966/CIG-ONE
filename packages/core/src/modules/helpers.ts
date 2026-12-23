/**
 * CIG ONE — compact builders for module/entity metadata.
 * Keep the definitions declarative and bilingual (ES/EN).
 */
import type { Bilingual, EntityDef, FieldDef, ModuleAction, ModuleDef } from '../types.ts'

export const L = (es: string, en: string): Bilingual => ({ es, en })

type FieldOpts = Partial<FieldDef>

export const str = (name: string, label: Bilingual, opts: FieldOpts = {}): FieldDef => ({
  name,
  type: 'string',
  label,
  maxLength: 200,
  ...opts,
})

export const text = (name: string, label: Bilingual, opts: FieldOpts = {}): FieldDef => ({
  name,
  type: 'text',
  label,
  ...opts,
})

export const emailF = (name: string, label: Bilingual, opts: FieldOpts = {}): FieldDef => ({
  name,
  type: 'email',
  label,
  maxLength: 255,
  ...opts,
})

export const intF = (name: string, label: Bilingual, opts: FieldOpts = {}): FieldDef => ({
  name,
  type: 'integer',
  label,
  ...opts,
})

/** Monetary value: NUMERIC(18,4). */
export const money = (name: string, label: Bilingual, opts: FieldOpts = {}): FieldDef => ({
  name,
  type: 'decimal',
  label,
  precision: [18, 4],
  ...opts,
})

/** Quantity: NUMERIC(18,6). */
export const qty = (name: string, label: Bilingual, opts: FieldOpts = {}): FieldDef => ({
  name,
  type: 'decimal',
  label,
  precision: [18, 6],
  ...opts,
})

/** Percentage: NUMERIC(5,2). */
export const pct = (name: string, label: Bilingual, opts: FieldOpts = {}): FieldDef => ({
  name,
  type: 'decimal',
  label,
  precision: [5, 2],
  ...opts,
})

/** Generic NUMERIC(p,s). */
export const dec = (
  name: string,
  label: Bilingual,
  precision: readonly [number, number],
  opts: FieldOpts = {},
): FieldDef => ({ name, type: 'decimal', label, precision, ...opts })

export const boolF = (name: string, label: Bilingual, opts: FieldOpts = {}): FieldDef => ({
  name,
  type: 'boolean',
  label,
  ...opts,
})

export const dateF = (name: string, label: Bilingual, opts: FieldOpts = {}): FieldDef => ({
  name,
  type: 'date',
  label,
  ...opts,
})

export const dtF = (name: string, label: Bilingual, opts: FieldOpts = {}): FieldDef => ({
  name,
  type: 'datetime',
  label,
  ...opts,
})

export const enumF = (
  name: string,
  label: Bilingual,
  values: readonly string[],
  opts: FieldOpts = {},
): FieldDef => ({ name, type: 'enum', label, enumValues: values, ...opts })

export const fkF = (
  name: string,
  label: Bilingual,
  entity: string,
  display: string,
  opts: FieldOpts & { key?: string } = {},
): FieldDef => {
  const { key, ...rest } = opts
  return { name, type: 'fk', label, fk: { entity, display, key: key ?? 'id' }, ...rest }
}

export const codeF = (): FieldDef =>
  str('code', L('Código', 'Code'), { required: true, maxLength: 40, listVisible: true })

export const nameF = (): FieldDef =>
  str('name', L('Nombre', 'Name'), { required: true, listVisible: true })

export const statusF = (values: readonly string[], initial: string): FieldDef =>
  enumF('status', L('Estado', 'Status'), values, { defaultValue: initial, listVisible: true })

export const notesF = (): FieldDef => text('notes', L('Notas', 'Notes'))

/** Standard trailing columns every table carries. */
export const isActiveF = (): FieldDef => boolF('is_active', L('Activo', 'Active'), { defaultValue: true })

type EntityOpts = {
  workflow?: EntityDef['workflow']
  readOnly?: boolean
  defaultSortField?: string
  defaultSortDir?: 'asc' | 'desc'
}

export function entity(
  slug: string,
  table: string,
  label: Bilingual,
  moduleId: string,
  scope: 'plant' | 'company' | 'none',
  fields: readonly FieldDef[],
  opts: EntityOpts = {},
): EntityDef {
  const autoSort =
    opts.defaultSortField ??
    (fields.some((f) => f.name === 'code') ? 'code' : (fields[0]?.name ?? 'created_at'))
  return {
    slug,
    table,
    label,
    moduleId,
    plantScoped: scope === 'plant',
    companyScoped: scope === 'company',
    fields,
    defaultSort: {
      field: autoSort,
      dir: opts.defaultSortDir ?? 'asc',
    },
    ...(opts.workflow !== undefined ? { workflow: opts.workflow } : {}),
    ...(opts.readOnly !== undefined ? { readOnly: opts.readOnly } : {}),
  }
}

export function module(
  id: string,
  name: Bilingual,
  description: Bilingual,
  group: ModuleDef['group'],
  icon: string,
  entities: readonly EntityDef[],
  actions: readonly ModuleAction[] = ['read', 'write', 'approve'],
): ModuleDef {
  return { id, name, description, group, icon, entities, actions }
}
