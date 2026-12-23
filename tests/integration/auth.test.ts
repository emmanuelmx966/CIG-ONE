/**
 * JUSTIFICATION: authentication is the entry point for both apps: Argon2id
 * verification, failed-attempt lockout, rate limiting, session loading with
 * roles/permissions/plants, and automatic rehash when parameters improve.
 */
import { afterAll, describe, expect, it } from 'vitest'
import { closePool, exec, query } from '../../packages/core/src/server/db.ts'
import { changePassword, login } from '../../packages/core/src/server/auth.ts'
import { createSession, destroyAllUserSessions, getSessionUser, parseSessionCookie } from '../../packages/core/src/server/session.ts'
import { ARGON2_PARAMS, hashPassword, verifyPassword } from '../../packages/core/src/server/argon.ts'
import { createUser } from '../../packages/core/src/server/setup.ts'

const email = `auth-${Date.now()}@test.local`
const password = 'Cig0ne-2026!'

async function ensureUser(roles: string[], plants: string[]): Promise<string> {
  const created = await createUser(
    { email, fullName: 'Auth User', password, roles, plants },
    { userId: null, app: 'web' },
  )
  return created.userId
}

afterAll(async () => {
  await closePool()
})

describe('login', () => {
  it('succeeds with correct credentials and loads the full session user', async () => {
    const plantRows = await query<{ id: string }>('SELECT id FROM plants ORDER BY code LIMIT 1')
    const plantId = plantRows[0]?.id ?? ''
    const userId = await ensureUser(['PLANT_MANAGER'], [plantId])
    const result = await login(email, password, 'web', { ip: '127.0.0.1' })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.user.email).toBe(email)
    expect(result.user.roles).toContain('PLANT_MANAGER')
    expect(result.user.permissions).toContain('purchasing:read')
    expect(result.user.permissions).not.toContain('security:write')
    expect(result.user.plants).toHaveLength(1)
    void userId

    const sessionUser = await getSessionUser(result.token, 'web')
    expect(sessionUser?.email).toBe(email)
    // Token is valid for the web app session marker only.
    const adminSide = await getSessionUser(result.token, 'admin')
    expect(adminSide).toBeNull()
  })

  it('rejects wrong credentials and records the attempt', async () => {
    const before = await query<{ n: number }>(
      'SELECT count(*)::int AS n FROM login_attempts WHERE email = $1',
      [email],
    )
    const result = await login(email, 'Wrong-Password-1!', 'web', {})
    expect(result.ok).toBe(false)
    const after = await query<{ n: number }>(
      'SELECT count(*)::int AS n FROM login_attempts WHERE email = $1',
      [email],
    )
    expect((after[0]?.n ?? 0) - (before[0]?.n ?? 0)).toBe(1)
  })

  it('locks the account after 5 consecutive failures', async () => {
    // Reset counters from the previous wrong attempt.
    await exec('UPDATE users SET failed_login_count = 0, locked_until = NULL WHERE email = $1', [email])
    for (let i = 0; i < 5; i += 1) {
      const r = await login(email, 'Wrong-Password-1!', 'web', {})
      expect(r.ok).toBe(false)
    }
    const locked = await query<{ locked_until: Date | null }>(
      'SELECT locked_until FROM users WHERE email = $1',
      [email],
    )
    expect(locked[0]?.locked_until).not.toBeNull()
    const result = await login(email, password, 'web', {})
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.errorKey).toBe('auth.accountLocked')
    await exec('UPDATE users SET failed_login_count = 0, locked_until = NULL WHERE email = $1', [email])
  })

  it('rate limits by email after too many failures in the window', async () => {
    await exec('DELETE FROM login_attempts WHERE email = $1', [email])
    for (let i = 0; i < 10; i += 1) {
      await exec('INSERT INTO login_attempts (email, ip, success) VALUES ($1, $2, false)', [email, '127.0.0.1'])
    }
    const result = await login(email, password, 'web', {})
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.errorKey).toBe('error.rateLimited')
    await exec('DELETE FROM login_attempts WHERE email = $1', [email])
  })

  it('rehashes a stored hash with weak parameters at the next successful login', async () => {
    const weakHash = await hashPassword(password, { memoryCost: 8192, timeCost: 1, parallelism: 1 })
    await exec('UPDATE users SET password_hash = $2 WHERE email = $1', [email, weakHash])
    const result = await login(email, password, 'web', {})
    expect(result.ok).toBe(true)
    const stored = await query<{ password_hash: string }>('SELECT password_hash FROM users WHERE email = $1', [email])
    expect(stored[0]?.password_hash).toContain(`m=${ARGON2_PARAMS.memoryCost},t=${ARGON2_PARAMS.timeCost},p=${ARGON2_PARAMS.parallelism}`)
    expect(await verifyPassword(stored[0]?.password_hash ?? '', password)).toBe(true)
  })
})

describe('sessions', () => {
  it('destroyAllUserSessions keeps only the current token', async () => {
    const userId = (await query<{ id: string }>('SELECT id FROM users WHERE email = $1', [email]))[0]?.id
    expect(userId).toBeDefined()
    const s1 = await createSession(userId as string, 'web')
    const s2 = await createSession(userId as string, 'web')
    expect(await getSessionUser(s1.token, 'web')).not.toBeNull()
    await destroyAllUserSessions(userId as string, s2.token)
    expect(await getSessionUser(s1.token, 'web')).toBeNull()
    expect(await getSessionUser(s2.token, 'web')).not.toBeNull()
  })
})

describe('changePassword', () => {
  it('requires the current password, rejects reuse and rotates other sessions', async () => {
    const loginResult = await login(email, password, 'web', {})
    expect(loginResult.ok).toBe(true)
    if (!loginResult.ok) return

    const wrong = await changePassword(loginResult.user.id, 'Not-The-Old-1!', 'New-Password-2026!', 'web', loginResult.token)
    expect(wrong.ok).toBe(false)

    const reused = await changePassword(loginResult.user.id, password, password, 'web', loginResult.token)
    expect(reused.ok).toBe(false)

    const other = await createSession(loginResult.user.id, 'web')
    const changed = await changePassword(loginResult.user.id, password, 'New-Password-2026!', 'web', loginResult.token)
    expect(changed.ok).toBe(true)
    expect(await getSessionUser(other.token, 'web')).toBeNull()
    expect(await getSessionUser(loginResult.token, 'web')).not.toBeNull()

    const back = await changePassword(loginResult.user.id, 'New-Password-2026!', password, 'web', loginResult.token)
    expect(back.ok).toBe(true)
    void parseSessionCookie
  })
})
