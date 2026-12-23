/**
 * CIG ONE — metadata-driven entity repository.
 * One generic, audited, permission-checked CRUD implementation drives all
 * entities of the 45 modules. Column names are whitelisted from EntityDef
 * (never from user input); values are parameterized; NUMERIC values are
 * validated against NUMERIC(p,s) and quantized with decimal.js.
 */
import { z } from 'zod'
import type { EntityDef, EntityRow, FieldDef, JsonValue, ListResult, SessionUser } from '../types.ts'
import { fitsNumeric, quantize } from '../money.ts'
import { getEntity } from '../modules/index.ts'
import { ApiError } from './http.ts'
import { translator } from '../i18n/index.ts'
import { accessiblePlantIds, canAccessPlant, hasPermission } from './rbac.ts'
import { audit } from './audit.ts'
import { exec, query, withTransaction } from './db.ts'

export const MANAGED_COLUMNS = new Set(['id', 'created_at', 'updated_at', 'created_by', 'plant_id', 'company_id'])
const MAX_PAGE_SIZE = 100
const DEFAULT_PAGE_SIZE = 20
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

// ---------------------------------------------------------------------------
// Validation (Zod schema derived from the field metadata)
// ---------------------------------------------------------------------------

function fieldSchema(field: FieldDef): z.ZodType {
  const optional = !field.required
  let schema: z.ZodType
  switch (field.type) {
    case 'string':
    case 'text': {
      let s = z.string()
      if (field.maxLength !== undefined) s = s.max(field.maxLength, 'too_long')
      schema = field.required ? s.min(1, 'required') : s
      break
    }
    case 'email': {
      let s = z.email('invalid_email')
      if (field.maxLength !== undefined) s = s.max(field.maxLength, 'too_long')
      schema = s
      break
    }
    case 'integer': {
      let n = z.coerce.number({ message: 'invalid_number' }).int('invalid_number')
      if (field.min !== undefined) n = n.min(field.min)
      if (field.max !== undefined) n = n.max(field.max)
      schema = n
      break
    }
    case 'decimal': {
      const [precision = 18, scale = 4] = field.precision ?? [18, 4]
      schema = z
        .union([z.string(), z.number()])
        .refine((v) => fitsNumeric(String(v), precision, scale), {
          message: `numeric:${precision},${scale}`,
        })
      break
    }
    case 'boolean':
      schema = z.boolean()
      break
    case 'date':
      schema = z.string().regex(DATE_RE, 'invalid_date')
      break
    case 'datetime':
      schema = z.string().min(10, 'required')
      break
    case 'enum': {
      const values = field.enumValues ?? []
      schema = values.length > 0 ? z.enum(values as [string, ...string[]], 'invalid_option') : z.string()
      break
    }
    case 'fk':
      schema = z.string().min(1, 'required')
      break
  }
  return optional ? z.optional(schema) : schema
}

export interface EntityValidationResult {
  values: Record<string, unknown>
  errors: Record<string, string>
}

/** Validate a create payload against an EntityDef. */
export function validateCreate(def: EntityDef, input: Record<string, unknown>): EntityValidationResult {
  const shape: Record<string, z.ZodType> = {}
  for (const field of def.fields) {
    if (field.readOnly) continue
    shape[field.name] = fieldSchema(field)
  }
  const result = z.object(shape).safeParse(input)
  if (result.success) return { values: result.data as Record<string, unknown>, errors: {} }
  return { values: {}, errors: collectIssues(result.error) }
}

/** Validate a partial update payload (all fields optional). */
export function validateUpdate(def: EntityDef, input: Record<string, unknown>): EntityValidationResult {
  const shape: Record<string, z.ZodType> = {}
  for (const field of def.fields) {
    if (field.readOnly) continue
    shape[field.name] = z.optional(fieldSchema(field))
  }
  const result = z.object(shape).safeParse(input)
  if (result.success) {
    const values: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(result.data as Record<string, unknown>)) {
      if (v !== undefined) values[k] = v
    }
    return { values, errors: {} }
  }
  return { values: {}, errors: collectIssues(result.error) }
}

function collectIssues(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {}
  for (const issue of error.issues) {
    const path = issue.path.join('.')
    if (path !== '' && out[path] === undefined) out[path] = issue.message
  }
  return out
}

/** Quantize decimal values to their NUMERIC scale and coerce ids. */
function toSqlValues(def: EntityDef, values: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [name, value] of Object.entries(values)) {
    const field = def.fields.find((f) => f.name === name)
    if (field === undefined || field.readOnly) continue
    if (field.type === 'decimal') {
      const [precision = 18, scale = 4] = field.precision ?? [18, 4]
      out[name] = quantize(String(value), scale).toFixed()
      void precision
    } else if (value === '') {
      out[name] = null
    } else {
      out[name] = value
    }
  }
  return out
}

// ---------------------------------------------------------------------------
// Permissions and scoping
// ---------------------------------------------------------------------------

export function requireEntityDef(slug: string): EntityDef {
  const def = getEntity(slug)
  if (def === undefined) throw new ApiError(404, 'error.notFound')
  return def
}

export function requireRead(user: SessionUser, def: EntityDef): void {
  if (!hasPermission(user, `${def.moduleId}:read`)) throw new ApiError(403, 'error.forbidden')
}

export function requireWrite(user: SessionUser, def: EntityDef): void {
  if (def.readOnly === true) throw new ApiError(403, 'entity.readOnly')
  if (!hasPermission(user, `${def.moduleId}:write`)) throw new ApiError(403, 'error.forbidden')
}

async function resolveCompanyId(plantId?: string | null): Promise<string> {
  if (plantId !== undefined && plantId !== null && UUID_RE.test(plantId)) {
    const rows = await query<{ company_id: string }>('SELECT company_id FROM plants WHERE id = $1', [plantId])
    if (rows[0] !== undefined) return rows[0].company_id
  }
  const rows = await query<{ id: string }>('SELECT id FROM companies ORDER BY created_at LIMIT 1')
  const company = rows[0]
  if (company === undefined) throw new ApiError(500, 'error.dbUnavailable')
  return company.id
}

function assertPlantAccess(user: SessionUser, plantId: string | null): void {
  if (plantId !== null && !canAccessPlant(user, plantId)) {
    throw new ApiError(403, 'error.forbidden')
  }
}

// ---------------------------------------------------------------------------
// SELECT builder with FK display joins
// ---------------------------------------------------------------------------

interface JoinClause {
  sql: string
  alias: string
  displayColumn: string
}

function fkJoins(def: EntityDef): JoinClause[] {
  const joins: JoinClause[] = []
  let i = 0
  for (const field of def.fields) {
    if (field.type !== 'fk' || field.fk === undefined) continue
    const target = getEntity(field.fk.entity)
    if (target === undefined) continue
    i += 1
    const alias = `jf${i}`
    const key = field.fk.key ?? 'id'
    joins.push({
      alias,
      displayColumn: `${alias}.${field.fk.display} AS ${field.name}__display`,
      sql: `LEFT JOIN ${target.table} ${alias} ON ${alias}.${key} = t.${field.name}`,
    })
  }
  return joins
}

function searchableColumns(def: EntityDef): string[] {
  return def.fields
    .filter((f) => (f.type === 'string' || f.type === 'email') && f.maxLength !== undefined && f.maxLength <= 255)
    .map((f) => f.name)
}

export interface ListOptions {
  page?: number | undefined
  pageSize?: number | undefined
  q?: string | undefined
  plantId?: string | null | undefined
  filters?: Record<string, string> | undefined
}

export async function listEntities(
  user: SessionUser,
  def: EntityDef,
  opts: ListOptions = {},
): Promise<ListResult> {
  requireRead(user, def)
  const page = Math.max(1, opts.page ?? 1)
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, opts.pageSize ?? DEFAULT_PAGE_SIZE))

  const conditions: string[] = []
  const params: unknown[] = []

  if (def.plantScoped) {
    const explicit = opts.plantId ?? null
    assertPlantAccess(user, explicit)
    const allowed = accessiblePlantIds(user)
    if (explicit !== null) {
      params.push(explicit)
      conditions.push(`t.plant_id = $${params.length}`)
    } else if (allowed !== null) {
      if (allowed.length === 0) return { rows: [], total: 0, page, pageSize }
      params.push(allowed)
      conditions.push(`t.plant_id = ANY($${params.length})`)
    }
  }
  if (opts.q !== undefined && opts.q.trim() !== '') {
    const cols = searchableColumns(def)
    if (cols.length > 0) {
      params.push(`%${opts.q.trim()}%`)
      const like = cols.map((c) => `t.${c}::text ILIKE $${params.length}`).join(' OR ')
      conditions.push(`(${like})`)
    }
  }
  for (const [key, value] of Object.entries(opts.filters ?? {})) {
    const field = def.fields.find((f) => f.name === key)
    if (field === undefined || value === '' || value === 'all') continue
    params.push(value)
    conditions.push(`t.${key} = $${params.length}`)
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  const joins = fkJoins(def)
  const joinSql = joins.map((j) => j.sql).join(' ')
  const displayCols = joins.map((j) => j.displayColumn).join(', ')
  const selectDisplay = displayCols === '' ? '' : `, ${displayCols}`
  const sortField = def.fields.some((f) => f.name === def.defaultSort.field) ? def.defaultSort.field : 'created_at'
  const dir = def.defaultSort.dir === 'desc' ? 'DESC' : 'ASC'

  const rows = await query<EntityRow>(
    `SELECT t.*${selectDisplay} FROM ${def.table} t ${joinSql} ${where}
     ORDER BY t.${sortField} ${dir} NULLS LAST, t.id ASC
     LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}`,
    params,
  )
  const countRows = await query<{ n: number }>(`SELECT count(*)::int AS n FROM ${def.table} t ${where}`, params)
  return { rows, total: countRows[0]?.n ?? 0, page, pageSize }
}

export async function getEntityRow(user: SessionUser, def: EntityDef, id: string): Promise<EntityRow> {
  requireRead(user, def)
  const joins = fkJoins(def)
  const joinSql = joins.map((j) => j.sql).join(' ')
  const displayCols = joins.map((j) => j.displayColumn).join(', ')
  const selectDisplay = displayCols === '' ? '' : `, ${displayCols}`
  const rows = await query<EntityRow>(
    `SELECT t.*${selectDisplay} FROM ${def.table} t ${joinSql} WHERE t.id = $1`,
    [id],
  )
  const row = rows[0]
  if (row === undefined) throw new ApiError(404, 'entity.notFound')
  if (def.plantScoped) {
    const plantId = typeof row.plant_id === 'string' ? row.plant_id : null
    assertPlantAccess(user, plantId)
  }
  return row
}

// ---------------------------------------------------------------------------
// Mutations (create / update / delete / workflow transition)
// ---------------------------------------------------------------------------

export interface MutationMeta {
  app: 'web' | 'admin'
  ip?: string | undefined
  locale?: string | undefined
}

/** Translate neutral validation codes into bilingual messages. */
export function translateErrorCodes(locale: string, errors: Record<string, string>): Record<string, string> {
  const tr = translator(locale === 'en' ? 'en' : 'es')
  const map: Record<string, () => string> = {
    required: () => tr('common.required'),
    too_long: () => tr('error.tooLong'),
    invalid_number: () => tr('error.invalidNumber'),
    invalid_date: () => tr('error.invalidDate'),
    invalid_option: () => tr('error.invalidOption'),
    invalid_email: () => tr('error.invalidEmail'),
  }
  const out: Record<string, string> = {}
  for (const [field, message] of Object.entries(errors)) {
    if (message.startsWith('Invalid input') || message.startsWith('Invalid')) {
      out[field] = message.includes('received undefined') ? tr('common.required') : tr('error.validation')
      continue
    }
    if (message.startsWith('numeric:')) {
      const spec = message.split(':')[1] ?? ''
      out[field] = `${tr('error.numericPrecision')} (NUMERIC(${spec}))`
      continue
    }
    const translate = map[message]
    out[field] = translate !== undefined ? translate() : message
  }
  return out
}

function applyDefaults(def: EntityDef, values: Record<string, unknown>): Record<string, unknown> {
  const out = { ...values }
  for (const field of def.fields) {
    if (field.readOnly) continue
    if (out[field.name] === undefined) {
      if (field.defaultValue !== undefined) out[field.name] = field.defaultValue
      else if (!field.required && (field.type === 'decimal' || field.type === 'integer')) out[field.name] = 0
    }
  }
  return out
}

export async function createEntity(
  user: SessionUser,
  def: EntityDef,
  input: Record<string, unknown>,
  meta: MutationMeta,
): Promise<EntityRow> {
  requireWrite(user, def)
  const { values, errors } = validateCreate(def, input)
  if (Object.keys(errors).length > 0) {
    throw new ApiError(400, 'entity.validationFailed', translateErrorCodes(meta.locale ?? 'es', errors))
  }

  let plantId: string | null = null
  if (def.plantScoped) {
    const requested = typeof input.plant_id === 'string' ? input.plant_id : null
    if (requested === null) {
      if (user.plants.length === 1) plantId = user.plants[0]?.id ?? null
    } else {
      plantId = requested
    }
    if (plantId === null) throw new ApiError(400, 'entity.plantRequired')
    assertPlantAccess(user, plantId)
  }

  const sqlValues = toSqlValues(def, applyDefaults(def, values))
  if (def.workflow !== undefined && sqlValues.status === undefined) {
    sqlValues.status = def.workflow.initial
  }

  const columns: string[] = []
  const placeholders: string[] = []
  const params: unknown[] = []
  if (def.plantScoped && plantId !== null) {
    columns.push('plant_id')
    placeholders.push(`$${params.length + 1}`)
    params.push(plantId)
  }
  if (def.companyScoped) {
    const companyId = await resolveCompanyId(plantId)
    columns.push('company_id')
    placeholders.push(`$${params.length + 1}`)
    params.push(companyId)
  }
  for (const [name, value] of Object.entries(sqlValues)) {
    columns.push(name)
    placeholders.push(`$${params.length + 1}`)
    params.push(value)
  }
  columns.push('created_by')
  placeholders.push(`$${params.length + 1}`)
  params.push(user.id)

  const created = await withTransaction(async (client) => {
    const result = await client.query<EntityRow>(
      `INSERT INTO ${def.table} (${columns.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING *`,
      params,
    )
    return result.rows[0]
  })
  if (created === undefined) throw new ApiError(500, 'error.server')

  await audit({
    userId: user.id,
    plantId: def.plantScoped && typeof created.plant_id === 'string' ? created.plant_id : null,
    moduleId: def.moduleId,
    action: 'create',
    entity: def.slug,
    entityId: String(created.id ?? ''),
    after: created as JsonValue,
    app: meta.app,
    ip: meta.ip ?? null,
  })
  return created
}

export async function updateEntity(
  user: SessionUser,
  def: EntityDef,
  id: string,
  input: Record<string, unknown>,
  meta: MutationMeta,
): Promise<EntityRow> {
  requireWrite(user, def)
  const before = await getEntityRow(user, def, id)
  const { values, errors } = validateUpdate(def, input)
  if (Object.keys(errors).length > 0) {
    throw new ApiError(400, 'entity.validationFailed', translateErrorCodes(meta.locale ?? 'es', errors))
  }
  if (def.workflow !== undefined && values.status !== undefined && values.status !== before.status) {
    // Status must move through declared transitions only.
    throw new ApiError(400, 'entity.transition', { status: String(values.status) })
  }
  const sqlValues = toSqlValues(def, values)
  delete sqlValues.status

  const sets: string[] = []
  const params: unknown[] = []
  for (const [name, value] of Object.entries(sqlValues)) {
    params.push(value)
    sets.push(`${name} = $${params.length}`)
  }
  if (sets.length === 0) return before

  params.push(id)
  const updated = await withTransaction(async (client) => {
    const result = await client.query<EntityRow>(
      `UPDATE ${def.table} SET ${sets.join(', ')} WHERE id = $${params.length} RETURNING *`,
      params,
    )
    return result.rows[0]
  })
  if (updated === undefined) throw new ApiError(404, 'entity.notFound')

  await audit({
    userId: user.id,
    plantId: def.plantScoped && typeof updated.plant_id === 'string' ? updated.plant_id : null,
    moduleId: def.moduleId,
    action: 'update',
    entity: def.slug,
    entityId: id,
    before: before as JsonValue,
    after: updated as JsonValue,
    app: meta.app,
    ip: meta.ip ?? null,
  })
  return updated
}

export async function deleteEntity(
  user: SessionUser,
  def: EntityDef,
  id: string,
  meta: MutationMeta,
): Promise<void> {
  requireWrite(user, def)
  const before = await getEntityRow(user, def, id)
  const deleted = await exec(`DELETE FROM ${def.table} WHERE id = $1`, [id])
  if (deleted === 0) throw new ApiError(404, 'entity.notFound')
  await audit({
    userId: user.id,
    plantId: def.plantScoped && typeof before.plant_id === 'string' ? before.plant_id : null,
    moduleId: def.moduleId,
    action: 'delete',
    entity: def.slug,
    entityId: id,
    before: before as JsonValue,
    app: meta.app,
    ip: meta.ip ?? null,
  })
}

export async function transitionEntity(
  user: SessionUser,
  def: EntityDef,
  id: string,
  to: string,
  meta: MutationMeta,
): Promise<EntityRow> {
  requireWrite(user, def)
  if (def.workflow === undefined) throw new ApiError(400, 'entity.transition')
  const row = await getEntityRow(user, def, id)
  const current = typeof row.status === 'string' ? row.status : ''
  const transition = def.workflow.transitions.find((tr) => tr.from === current && tr.to === to)
  if (transition === undefined) {
    throw new ApiError(400, 'entity.transition', { from: current, to })
  }
  const permission = transition.permission ?? 'write'
  if (permission === 'approve' && !hasPermission(user, `${def.moduleId}:approve`)) {
    throw new ApiError(403, 'error.forbidden')
  }

  const updated = await withTransaction(async (client) => {
    const result = await client.query<EntityRow>(
      `UPDATE ${def.table} SET status = $2 WHERE id = $1 RETURNING *`,
      [id, to],
    )
    return result.rows[0]
  })
  if (updated === undefined) throw new ApiError(404, 'entity.notFound')
  await audit({
    userId: user.id,
    plantId: def.plantScoped && typeof updated.plant_id === 'string' ? updated.plant_id : null,
    moduleId: def.moduleId,
    action: `transition:${current}->${to}`,
    entity: def.slug,
    entityId: id,
    before: { status: current },
    after: { status: to },
    app: meta.app,
    ip: meta.ip ?? null,
  })
  return updated
}

/** Bilingual field error messages for a validation failure. */
export function validationMessage(locale: string, def: EntityDef, details: unknown): Record<string, string> {
  const tr = translator(locale === 'en' ? 'en' : 'es')
  const out: Record<string, string> = {}
  if (details !== null && typeof details === 'object') {
    for (const [field, message] of Object.entries(details as Record<string, string>)) {
      const fieldDef = def.fields.find((f) => f.name === field)
      const label = fieldDef?.label[locale === 'en' ? 'en' : 'es'] ?? field
      out[field] = fieldDef?.required && (message === '' || message === undefined)
        ? `${label}: ${tr('common.required')}`
        : `${label}: ${message}`
    }
  }
  return out
}
