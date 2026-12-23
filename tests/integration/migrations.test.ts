/**
 * JUSTIFICATION: the installers and CI re-run migrations and seeders on
 * existing databases. Idempotency (re-running is a no-op) and integrity
 * (applied files cannot be silently modified) are hard requirements.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import path from 'node:path'
import { closePool, query, resetSchema } from '../../packages/core/src/server/db.ts'
import { listAppliedMigrations, runMigrations } from '../../packages/core/src/server/migrate.ts'
import { runSeed } from '../../packages/core/src/server/seed.ts'

const MIGRATIONS_DIR = path.resolve(process.cwd(), 'migrations')

describe('SQL migrations (PostgreSQL 19)', () => {
  beforeAll(async () => {
    await resetSchema()
  })

  afterAll(async () => {
    // Leave a migrated + seeded database for the files that run after this one.
    await runMigrations({ dir: MIGRATIONS_DIR })
    await runSeed()
    await closePool()
  })

  it('applies every migration file to an empty schema', async () => {
    const result = await runMigrations({ dir: MIGRATIONS_DIR })
    expect(result.applied.length).toBeGreaterThanOrEqual(12)
    expect(result.skipped).toEqual([])
    const tables = await query<{ table_name: string }>(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name`,
    )
    const names = tables.map((t) => t.table_name)
    for (const expected of [
      'users', 'sessions', 'roles', 'permissions', 'audit_log', 'branding_settings',
      'items', 'business_partners', 'gl_accounts', 'sales_orders', 'purchase_orders',
      'stock_balances', 'payroll_runs', 'inspections', 'maintenance_work_orders',
      'workflow_definitions', 'forecast_runs',
    ]) {
      expect(names).toContain(expected)
    }
  })

  it('re-running applies nothing and records every file', async () => {
    const again = await runMigrations({ dir: MIGRATIONS_DIR })
    expect(again.applied).toEqual([])
    const applied = await listAppliedMigrations()
    expect(applied.length).toBeGreaterThanOrEqual(12)
  })

  it('seeders are idempotent: second run inserts nothing new', async () => {
    const first = await runSeed()
    const second = await runSeed()
    expect(second.companyCreated).toBe(false)
    expect(second.plantsCreated).toBe(0)
    expect(second.permissionsCreated).toBe(0)
    expect(second.rolesCreated).toBe(0)
    void first
  })

  it('seed creates 3 plants and NO users (admin is created from the browser)', async () => {
    const plants = await query<{ code: string }>('SELECT code FROM plants ORDER BY code')
    expect(plants.map((p) => p.code)).toEqual(['P-CENTRO', 'P-NORTE', 'P-SUR'])
    const users = await query<{ n: number }>('SELECT count(*)::int AS n FROM users')
    expect(users[0]?.n).toBe(0)
  })

  it('seed permissions match the module registry exactly', async () => {
    const { allPermissionCodes } = await import('../../packages/core/src/modules/index.ts')
    const expected = allPermissionCodes().map((p) => p.code).sort()
    const rows = await query<{ code: string }>('SELECT code FROM permissions ORDER BY code')
    expect(rows.map((r) => r.code)).toEqual(expected)
  })

  it('rejects a migration file modified after being applied', async () => {
    const applied = await listAppliedMigrations()
    const last = applied[applied.length - 1]
    expect(last).toBeDefined()
    // A migration whose checksum no longer matches must fail loudly.
    const tampered = [{ name: last?.name ?? '', sql: 'SELECT 1;', checksum: 'deadbeef' }]
    const { getPool } = await import('../../packages/core/src/server/db.ts')
    await expect(
      getPool().query('UPDATE _migrations SET checksum = $1 WHERE name = $2', [
        tampered[0]?.checksum,
        tampered[0]?.name,
      ]),
    ).resolves.toBeTruthy()
    await expect(runMigrations({ dir: MIGRATIONS_DIR })).rejects.toThrow(/modified after being applied/)
    // Restore the real checksum so later files are unaffected.
    const { createHash } = await import('node:crypto')
    const { readFile } = await import('node:fs/promises')
    const real = createHash('sha256')
      .update(await readFile(path.join(MIGRATIONS_DIR, last?.name ?? ''), 'utf8'), 'utf8')
      .digest('hex')
    await getPool().query('UPDATE _migrations SET checksum = $1 WHERE name = $2', [real, last?.name])
  })
})
