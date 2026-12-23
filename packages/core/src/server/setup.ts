/**
 * CIG ONE — first-run setup: the administrator is created FROM THE BROWSER
 * (admin panel wizard), never by script. The wizard locks permanently once
 * any user exists.
 */
import type { DictionaryKey } from '../i18n/es.ts'
import { hashPassword, validatePasswordStrength } from './argon.ts'
import { audit } from './audit.ts'
import { query, withTransaction } from './db.ts'

export class SetupError extends Error {
  readonly key: DictionaryKey
  constructor(key: DictionaryKey) {
    super(key)
    this.key = key
  }
}

export interface SetupStatus {
  hasAdmin: boolean
  setupComplete: boolean
}

export async function getSetupStatus(): Promise<SetupStatus> {
  const rows = await query<{ has_admin: boolean }>(
    'SELECT EXISTS(SELECT 1 FROM users) AS has_admin',
  )
  const hasAdmin = rows[0]?.has_admin === true
  return { hasAdmin, setupComplete: hasAdmin }
}

export interface CreateAdminInput {
  email: string
  fullName: string
  password: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export interface CreateAdminResult {
  userId: string
  email: string
}

/**
 * Creates the first administrator with an Argon2id hash, assigns the
 * SYS_ADMIN role and every plant, and marks setup complete. Re-checked
 * inside the transaction so two concurrent wizards cannot both succeed.
 */
export async function createFirstAdmin(
  input: CreateAdminInput,
  meta: { app: 'web' | 'admin'; ip?: string },
): Promise<CreateAdminResult> {
  const email = input.email.trim().toLowerCase()
  const fullName = input.fullName.trim()
  if (!EMAIL_RE.test(email) || email.length > 255) throw new SetupError('setup.adminEmail')
  if (fullName.length < 2 || fullName.length > 200) throw new SetupError('setup.adminName')
  const strength = validatePasswordStrength(input.password)
  if (!strength.ok) throw new SetupError(strength.errorKey ?? 'auth.weakPassword')

  const passwordHash = await hashPassword(input.password)

  return withTransaction(async (client) => {
    const existing = await client.query('SELECT EXISTS(SELECT 1 FROM users) AS exists_any')
    if (existing.rows[0]?.exists_any === true) {
      throw new SetupError('setup.alreadyDone')
    }

    const inserted = await client.query<{ id: string }>(
      `INSERT INTO users (email, full_name, password_hash, locale, is_active)
       VALUES ($1, $2, $3, 'es', true)
       RETURNING id`,
      [email, fullName, passwordHash],
    )
    const userId = inserted.rows[0]?.id
    if (userId === undefined) throw new SetupError('error.server')

    await client.query(
      `INSERT INTO user_roles (user_id, role_id)
       SELECT $1, r.id FROM roles r WHERE r.code = 'SYS_ADMIN'
       ON CONFLICT DO NOTHING`,
      [userId],
    )
    await client.query(
      `INSERT INTO user_plants (user_id, plant_id)
       SELECT $1, p.id FROM plants p
       ON CONFLICT DO NOTHING`,
      [userId],
    )
    await client.query(`UPDATE settings SET value = 'true' WHERE key = 'setup_complete'`)
    if ((await client.query<{ n: number }>(`SELECT count(*)::int AS n FROM settings WHERE key = 'setup_complete'`)).rows[0]?.n === 0) {
      await client.query(`INSERT INTO settings (key, value) VALUES ('setup_complete', 'true')`)
    }

    await audit({
      userId,
      plantId: null,
      moduleId: 'security',
      action: 'create',
      entity: 'users',
      entityId: userId,
      after: { email, full_name: fullName, roles: ['SYS_ADMIN'] },
      app: meta.app,
      ip: meta.ip ?? null,
    })
    return { userId, email }
  })
}

/** Used by the admin panel user management after setup is complete. */
export async function createUser(
  input: { email: string; fullName: string; password: string; roles: string[]; plants: string[] },
  meta: { userId: string | null; app: 'web' | 'admin'; ip?: string },
): Promise<{ userId: string; email: string }> {
  const email = input.email.trim().toLowerCase()
  const fullName = input.fullName.trim()
  if (!EMAIL_RE.test(email) || email.length > 255) throw new SetupError('setup.adminEmail')
  if (fullName.length < 2 || fullName.length > 200) throw new SetupError('setup.adminName')
  const strength = validatePasswordStrength(input.password)
  if (!strength.ok) throw new SetupError(strength.errorKey ?? 'auth.weakPassword')

  const passwordHash = await hashPassword(input.password)

  const userId = await withTransaction(async (client) => {
    const conflict = await client.query('SELECT id FROM users WHERE email = $1', [email])
    if (conflict.rows.length > 0) throw new SetupError('admin.userExists')

    const inserted = await client.query<{ id: string }>(
      `INSERT INTO users (email, full_name, password_hash, locale, is_active)
       VALUES ($1, $2, $3, 'es', true) RETURNING id`,
      [email, fullName, passwordHash],
    )
    const id = inserted.rows[0]?.id
    if (id === undefined) throw new SetupError('error.server')

    if (input.roles.length > 0) {
      await client.query(
        `INSERT INTO user_roles (user_id, role_id)
         SELECT $1, r.id FROM roles r WHERE r.code = ANY($2)
         ON CONFLICT DO NOTHING`,
        [id, input.roles],
      )
    }
    if (input.plants.length > 0) {
      await client.query(
        `INSERT INTO user_plants (user_id, plant_id)
         SELECT $1, p.id FROM plants p WHERE p.id = ANY($2)
         ON CONFLICT DO NOTHING`,
        [id, input.plants],
      )
    }
    return id
  })

  await audit({
    userId: meta.userId,
    plantId: null,
    moduleId: 'security',
    action: 'create',
    entity: 'users',
    entityId: userId,
    after: { email, full_name: fullName, roles: input.roles },
    app: meta.app,
    ip: meta.ip ?? null,
  })
  return { userId, email }
}
