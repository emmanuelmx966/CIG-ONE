/**
 * JUSTIFICATION: exact NUMERIC precision end-to-end (API contract → entity
 * layer → PostgreSQL → read-back) plus the generic audited CRUD with plant
 * scoping and workflow transitions. This is the core business-logic path the
 * 45 modules rely on.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { SessionUser } from '../../packages/core/src/types.ts'
import { getEntity } from '../../packages/core/src/modules/index.ts'
import { closePool, query } from '../../packages/core/src/server/db.ts'
import { createEntity, deleteEntity, listEntities, transitionEntity, updateEntity } from '../../packages/core/src/server/entities.ts'
import { ApiError } from '../../packages/core/src/server/http.ts'
import { createUser } from '../../packages/core/src/server/setup.ts'

const PLANT_A = 'P-NORTE'
const PLANT_B = 'P-SUR'

async function plantId(code: string): Promise<string> {
  const rows = await query<{ id: string }>('SELECT id FROM plants WHERE code = $1', [code])
  const id = rows[0]?.id
  if (id === undefined) throw new Error(`plant ${code} not seeded`)
  return id
}

async function adminUser(): Promise<SessionUser> {
  const email = `crud-admin-${Date.now()}@test.local`
  await createUser(
    { email, fullName: 'Crud Admin', password: 'Cig0ne-2026!', roles: ['SYS_ADMIN'], plants: [] },
    { userId: null, app: 'web' },
  )
  const { login } = await import('../../packages/core/src/server/auth.ts')
  const result = await login(email, 'Cig0ne-2026!', 'web', {})
  if (!result.ok) throw new Error('admin login failed')
  return result.user
}

async function limitedUser(plantIdA: string): Promise<SessionUser> {
  const email = `operator-${Date.now()}@test.local`
  await createUser(
    { email, fullName: 'Plant Operator', password: 'Cig0ne-2026!', roles: ['PLANT_MANAGER'], plants: [plantIdA] },
    { userId: null, app: 'web' },
  )
  const { login } = await import('../../packages/core/src/server/auth.ts')
  const result = await login(email, 'Cig0ne-2026!', 'web', {})
  if (!result.ok) throw new Error('operator login failed')
  return result.user
}

let admin: SessionUser
let plantA: string
let plantB: string

beforeAll(async () => {
  plantA = await plantId(PLANT_A)
  plantB = await plantId(PLANT_B)
  admin = await adminUser()
})

afterAll(async () => {
  await closePool()
})

const stamp = Date.now().toString().slice(-8)

describe('NUMERIC precision through the entity layer', () => {
  it('stores and returns exact NUMERIC(18,4) / (18,6) / (5,2) values as strings', async () => {
    const items = getEntity('items')
    if (items === undefined) throw new Error('items entity missing')
    const row = await createEntity(
      admin,
      items,
      {
        code: `PREC-${stamp}`,
        name: 'Precisión exacta',
        uom_code: 'EA',
        item_type: 'raw',
        standard_cost: '99999999999999.9999', // NUMERIC(18,4) maximum
        list_price: '0.0001',
        weight_kg: '0.123', // NUMERIC(10,3)
      },
      { app: 'web', locale: 'es' },
    )
    expect(row.standard_cost).toBe('99999999999999.9999')
    expect(row.list_price).toBe('0.0001')
    expect(row.weight_kg).toBe('0.123')
  })

  it('rejects values that do not fit NUMERIC(p,s) before touching the DB', async () => {
    const items = getEntity('items')
    if (items === undefined) throw new Error('items entity missing')
    await expect(
      createEntity(
        admin,
        items,
        { code: `OVER-${stamp}`, name: 'x', uom_code: 'EA', item_type: 'raw', standard_cost: '100000000000000.0000' },
        { app: 'web', locale: 'es' },
      ),
    ).rejects.toThrow(ApiError)
    await expect(
      createEntity(
        admin,
        items,
        { code: `OVER2-${stamp}`, name: 'x', uom_code: 'EA', item_type: 'raw', standard_cost: '1.00001' },
        { app: 'web', locale: 'es' },
      ),
    ).rejects.toThrow(ApiError)
  })

  it('aggregates in SQL with exact decimals (trial balance style)', async () => {
    const sum = await query<{ total: string }>(
      `SELECT (SUM(standard_cost) + 0.0001)::text AS total FROM items WHERE code = $1`,
      [`PREC-${stamp}`],
    )
    // NUMERIC(18,4) carries the carry exactly — no float rounding.
    expect(sum[0]?.total).toBe('100000000000000.0000')
  })
})

describe('generic audited CRUD with plant scoping', () => {
  it('creates, updates, transitions and deletes a purchase order with full audit trail', async () => {
    const partner = await query<{ id: string }>(
      `INSERT INTO business_partners (company_id, code, partner_type, name)
       SELECT c.id, $1, 'supplier', 'Proveedor Prueba' FROM companies c LIMIT 1
       ON CONFLICT DO NOTHING RETURNING id`,
      [`SUP-${stamp}`],
    )
    const supplierId =
      partner[0]?.id ??
      (await query<{ id: string }>(`SELECT id FROM business_partners WHERE code = $1`, [`SUP-${stamp}`]))[0]?.id
    expect(supplierId).toBeDefined()

    const po = getEntity('purchase-orders')
    if (po === undefined) throw new Error('purchase-orders entity missing')
    const created = await createEntity(
      admin,
      po,
      {
        code: `PO-${stamp}`,
        partner_id: supplierId,
        order_date: '2026-12-01',
        total_amount: '1234.5678',
        plant_id: plantA,
      },
      { app: 'web', locale: 'es', ip: '127.0.0.1' },
    )
    expect(created.status).toBe('draft')
    expect(created.total_amount).toBe('1234.5678')
    const poId = String(created.id)

    const updated = await updateEntity(
      admin,
      po,
      poId,
      { total_amount: '9999.9999', notes: 'actualizado' },
      { app: 'web', locale: 'es' },
    )
    expect(updated.total_amount).toBe('9999.9999')

    const approved = await transitionEntity(admin, po, poId, 'approved', { app: 'web', locale: 'es' })
    expect(approved.status).toBe('approved')
    await expect(transitionEntity(admin, po, poId, 'received', { app: 'web', locale: 'es' })).rejects.toThrow(
      /transition/i,
    )

    const auditRows = await query<{ action: string }>(
      'SELECT action FROM audit_log WHERE entity = $1 AND entity_id = $2 ORDER BY occurred_at',
      ['purchase-orders', poId],
    )
    expect(auditRows.map((r) => r.action)).toEqual(['create', 'update', 'transition:draft->approved'])

    await deleteEntity(admin, po, poId, { app: 'web', locale: 'es' })
    const after = await query<{ n: number }>('SELECT count(*)::int AS n FROM purchase_orders WHERE id = $1', [poId])
    expect(after[0]?.n).toBe(0)
  })

  it('plant-scoped users only see and create their own plant data', async () => {
    const operator = await limitedUser(plantA)
    const po = getEntity('purchase-orders')
    if (po === undefined) throw new Error('purchase-orders entity missing')
    const supplier = await query<{ id: string }>(`SELECT id FROM business_partners WHERE code = $1`, [`SUP-${stamp}`])
    const supplierId = supplier[0]?.id
    expect(supplierId).toBeDefined()

    const own = await createEntity(
      operator,
      po,
      { code: `PO-A-${stamp}`, partner_id: supplierId, order_date: '2026-12-02', plant_id: plantA },
      { app: 'web', locale: 'es' },
    )
    expect(own.plant_id).toBe(plantA)

    await expect(
      createEntity(
        operator,
        po,
        { code: `PO-B-${stamp}`, partner_id: supplierId, order_date: '2026-12-02', plant_id: plantB },
        { app: 'web', locale: 'es' },
      ),
    ).rejects.toThrow(ApiError) // forbidden plant

    // The admin creates one in plant B; the operator must not see it.
    await createEntity(
      admin,
      po,
      { code: `PO-C-${stamp}`, partner_id: supplierId, order_date: '2026-12-02', plant_id: plantB },
      { app: 'web', locale: 'es' },
    )
    const visible = await listEntities(operator, po, { filters: { code: `PO-A-${stamp}` } })
    expect(visible.total).toBe(1)
    const notVisible = await listEntities(operator, po, { filters: { code: `PO-C-${stamp}` } })
    expect(notVisible.total).toBe(0)
    const allVisible = await listEntities(operator, po, {})
    for (const row of allVisible.rows) {
      expect(row.plant_id).toBe(plantA)
    }
  })

  it('read-only entities reject writes (audit log, users)', async () => {
    const auditDef = getEntity('audit-log')
    if (auditDef === undefined) throw new Error('audit-log entity missing')
    await expect(createEntity(admin, auditDef, {}, { app: 'web', locale: 'es' })).rejects.toThrow(ApiError)
    const usersDef = getEntity('users')
    if (usersDef === undefined) throw new Error('users entity missing')
    await expect(createEntity(admin, usersDef, { email: 'x@x.local', full_name: 'x' }, { app: 'web', locale: 'es' })).rejects.toThrow(
      ApiError,
    )
  })

  it('RBAC denies modules the user has no permission for', async () => {
    const operator = await limitedUser(plantA)
    const gl = getEntity('gl-accounts')
    if (gl === undefined) throw new Error('gl-accounts entity missing')
    await expect(listEntities(operator, gl, {})).rejects.toThrow(ApiError)
  })
})
