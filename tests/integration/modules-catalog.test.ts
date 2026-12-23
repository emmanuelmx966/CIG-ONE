/**
 * JUSTIFICATION: every one of the 45 modules must be reachable and queryable
 * through the generic API for a user holding its permissions. This parametric
 * suite runs the real list query (SQL, joins, FK display columns, sort field,
 * scope filter) against the real schema for ALL entities of ALL modules —
 * a broken ORDER BY or join anywhere fails here.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { SessionUser } from '../../packages/core/src/types.ts'
import { MODULES } from '../../packages/core/src/modules/index.ts'
import { closePool, query } from '../../packages/core/src/server/db.ts'
import { listEntities } from '../../packages/core/src/server/entities.ts'
import { createUser } from '../../packages/core/src/server/setup.ts'
import { login } from '../../packages/core/src/server/auth.ts'

let admin: SessionUser

beforeAll(async () => {
  const email = `catalog-${Date.now()}@test.local`
  await createUser(
    { email, fullName: 'Catalog Admin', password: 'Cig0ne-2026!', roles: ['SYS_ADMIN'], plants: [] },
    { userId: null, app: 'web' },
  )
  const result = await login(email, 'Cig0ne-2026!', 'web', {})
  if (!result.ok) throw new Error('catalog admin login failed')
  admin = result.user
  // Deterministic search fixture (idempotent).
  const company = await query<{ id: string }>('SELECT id FROM companies LIMIT 1')
  const companyId = company[0]?.id
  if (companyId !== undefined) {
    await query(
      `INSERT INTO items (company_id, code, name, uom_code, item_type, standard_cost)
       VALUES ($1, 'RPT-ITEM', 'Artículo de reporte', 'EA', 'raw', '10.5000')
       ON CONFLICT (company_id, code) DO NOTHING`,
      [companyId],
    )
  }
})

afterAll(async () => {
  await closePool()
})

describe('every module lists through the generic API', () => {
  for (const mod of MODULES) {
    it(`module ${mod.id} (${mod.entities.length} entities) lists, sorts and joins`, async () => {
      for (const entityDef of mod.entities) {
        const result = await listEntities(admin, entityDef, { pageSize: 5 })
        expect(result.total).toBeGreaterThanOrEqual(0)
        expect(result.rows.length).toBeLessThanOrEqual(5)
        // FK display columns come back populated when the row has a value.
        for (const field of entityDef.fields) {
          if (field.type === 'fk' && field.fk === undefined) continue
          if (field.type === 'fk') {
            for (const row of result.rows) {
              if (row[field.name] !== null && row[field.name] !== undefined) {
                expect(row[`${field.name}__display`]).toBeDefined()
              }
            }
          }
        }
      }
    })
  }

  it('the seeded plants and master data are visible through their modules', async () => {
    const plantsEntity = MODULES.flatMap((m) => m.entities).find((e) => e.slug === 'plants')
    expect(plantsEntity).toBeDefined()
    if (plantsEntity === undefined) return
    const plants = await listEntities(admin, plantsEntity, {})
    expect(plants.total).toBe(3)

    const itemsEntity = MODULES.flatMap((m) => m.entities).find((e) => e.slug === 'items')
    expect(itemsEntity).toBeDefined()
    if (itemsEntity === undefined) return
    const items = await listEntities(admin, itemsEntity, { q: 'RPT-ITEM' })
    expect(items.total).toBe(1)
  })

  it('search and status filters produce valid SQL for a representative entity', async () => {
    const poEntity = MODULES.flatMap((m) => m.entities).find((e) => e.slug === 'purchase-orders')
    expect(poEntity).toBeDefined()
    if (poEntity === undefined) return
    await listEntities(admin, poEntity, { q: 'PO', filters: { status: 'draft' } })
    const count = await query<{ n: number }>('SELECT count(*)::int AS n FROM purchase_orders')
    expect((count[0]?.n ?? 0)).toBeGreaterThanOrEqual(0)
  })
})
