/**
 * JUSTIFICATION: DoD requires that the first administrator is created FROM
 * THE BROWSER (admin panel wizard) — never by script — and that the wizard
 * locks itself afterwards. This exercises the exact backend the wizard calls.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { closePool, query, resetSchema } from '../../packages/core/src/server/db.ts'
import { runMigrations } from '../../packages/core/src/server/migrate.ts'
import { runSeed } from '../../packages/core/src/server/seed.ts'
import { createFirstAdmin, getSetupStatus, SetupError } from '../../packages/core/src/server/setup.ts'
import { login } from '../../packages/core/src/server/auth.ts'
import { isArgon2idHash, verifyPassword } from '../../packages/core/src/server/argon.ts'
import path from 'node:path'

beforeAll(async () => {
  // The wizard requires a database with NO users: fresh schema + seed.
  await resetSchema()
  await runMigrations({ dir: path.resolve(process.cwd(), 'migrations') })
  await runSeed()
})

afterAll(async () => {
  await closePool()
})

describe('setup wizard (admin created from the browser)', () => {
  it('reports no admin on a freshly installed system', async () => {
    const status = await getSetupStatus()
    expect(status.hasAdmin).toBe(false)
    expect(status.setupComplete).toBe(false)
  })

  it('rejects weak passwords before creating anything', async () => {
    await expect(
      createFirstAdmin(
        { email: 'weak@test.local', fullName: 'Weak', password: 'short' },
        { app: 'admin' },
      ),
    ).rejects.toThrow(SetupError)
    const users = await query<{ n: number }>('SELECT count(*)::int AS n FROM users')
    expect(users[0]?.n).toBe(0)
  })

  it('creates the first admin with an Argon2id hash, SYS_ADMIN role and all plants', async () => {
    const result = await createFirstAdmin(
      { email: 'Root-Admin@test.local', fullName: 'Root Admin', password: 'Cig0ne-2026!' },
      { app: 'admin', ip: '127.0.0.1' },
    )
    expect(result.email).toBe('root-admin@test.local')

    const rows = await query<{ password_hash: string; role: string; plants: number }>(
      `SELECT u.password_hash, r.code AS role,
              (SELECT count(*)::int FROM user_plants up WHERE up.user_id = u.id) AS plants
       FROM users u
       LEFT JOIN user_roles ur ON ur.user_id = u.id
       LEFT JOIN roles r ON r.id = ur.role_id
       WHERE u.email = $1`,
      ['root-admin@test.local'],
    )
    const row = rows[0]
    expect(row?.role).toBe('SYS_ADMIN')
    expect(row?.plants).toBe(3) // all three plants granted
    expect(isArgon2idHash(row?.password_hash ?? '')).toBe(true)
    expect(await verifyPassword(row?.password_hash ?? '', 'Cig0ne-2026!')).toBe(true)

    const settings = await query<{ value: string }>(`SELECT value FROM settings WHERE key = 'setup_complete'`)
    expect(settings[0]?.value).toBe('true')
  })

  it('locks permanently: a second wizard attempt is rejected (409 source)', async () => {
    const status = await getSetupStatus()
    expect(status.hasAdmin).toBe(true)
    await expect(
      createFirstAdmin(
        { email: 'second@test.local', fullName: 'Second', password: 'Cig0ne-2026!' },
        { app: 'admin' },
      ),
    ).rejects.toThrow(SetupError)
    const users = await query<{ n: number }>('SELECT count(*)::int AS n FROM users')
    expect(users[0]?.n).toBe(1)
  })

  it('the created admin can log in immediately', async () => {
    const result = await login('root-admin@test.local', 'Cig0ne-2026!', 'admin', {})
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.user.isAdmin).toBe(true)
  })
})
