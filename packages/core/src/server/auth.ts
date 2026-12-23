/**
 * CIG ONE — authentication: login with rate limiting and account lockout,
 * logout and password change (Argon2id with automatic rehash).
 */
import type { DictionaryKey } from '../i18n/es.ts'
import type { SessionUser } from '../types.ts'
import { hashPassword, needsRehash, validatePasswordStrength, verifyPassword } from './argon.ts'
import { audit } from './audit.ts'
import { exec, query } from './db.ts'
import { logger } from './logger.ts'
import {
  createSession,
  destroyAllUserSessions,
  getSessionUser,
  type AppKind,
} from './session.ts'

export const MAX_FAILED_LOGINS = 5
export const LOCK_MINUTES = 15
export const LOGIN_WINDOW_MINUTES = 15
export const MAX_ATTEMPTS_PER_WINDOW = 10

export interface LoginMeta {
  ip?: string | undefined
  userAgent?: string | undefined
}

export type LoginResult =
  | { ok: true; user: SessionUser; token: string }
  | { ok: false; errorKey: DictionaryKey }

interface UserAuthRow {
  id: string
  email: string
  full_name: string
  password_hash: string
  is_active: boolean
  locked_until: Date | null
  failed_login_count: number
}

async function recordAttempt(email: string, meta: LoginMeta, success: boolean): Promise<void> {
  try {
    await exec('INSERT INTO login_attempts (email, ip, success) VALUES ($1, $2, $3)', [
      email,
      meta.ip ?? null,
      success,
    ])
  } catch (err) {
    logger.warn('login attempt insert failed', { error: String(err) })
  }
}

export async function login(
  email: string,
  password: string,
  app: AppKind,
  meta: LoginMeta,
): Promise<LoginResult> {
  const normalized = email.trim().toLowerCase()
  const invalid: LoginResult = { ok: false, errorKey: 'auth.invalidCredentials' }

  // Rate limit: too many failures for this email within the window.
  const recent = await query<{ n: number }>(
    `SELECT count(*)::int AS n FROM login_attempts
     WHERE email = $1 AND success = false
       AND attempted_at > now() - ($2 || ' minutes')::interval`,
    [normalized, String(LOGIN_WINDOW_MINUTES)],
  )
  if ((recent[0]?.n ?? 0) >= MAX_ATTEMPTS_PER_WINDOW) {
    await recordAttempt(normalized, meta, false)
    return { ok: false, errorKey: 'error.rateLimited' }
  }

  const rows = await query<UserAuthRow>(
    'SELECT id, email, full_name, password_hash, is_active, locked_until, failed_login_count FROM users WHERE email = $1',
    [normalized],
  )
  const user = rows[0]
  if (user === undefined) {
    // Constant-ish behavior: verify against a dummy hash to avoid user enumeration.
    await verifyPassword(
      '$argon2id$v=19$m=19456,t=2,p=1$AAAAAAAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
      password,
    ).catch(() => false)
    await recordAttempt(normalized, meta, false)
    return invalid
  }

  if (user.locked_until !== null && new Date(user.locked_until).getTime() > Date.now()) {
    await recordAttempt(normalized, meta, false)
    return { ok: false, errorKey: 'auth.accountLocked' }
  }
  if (!user.is_active) {
    await recordAttempt(normalized, meta, false)
    return { ok: false, errorKey: 'auth.inactiveAccount' }
  }

  const valid = await verifyPassword(user.password_hash, password)
  if (!valid) {
    const failed = user.failed_login_count + 1
    const lock = failed >= MAX_FAILED_LOGINS
    await exec(
      `UPDATE users SET failed_login_count = $2,
        locked_until = CASE WHEN $3 THEN now() + ($4 || ' minutes')::interval ELSE locked_until END
       WHERE id = $1`,
      [user.id, failed, lock, String(LOCK_MINUTES)],
    )
    await recordAttempt(normalized, meta, false)
    if (lock) return { ok: false, errorKey: 'auth.accountLocked' }
    return invalid
  }

  // Success: reset counters, refresh rehash when policy moved forward.
  if (needsRehash(user.password_hash)) {
    const rehashed = await hashPassword(password)
    await exec('UPDATE users SET password_hash = $2 WHERE id = $1', [user.id, rehashed])
    logger.info('password rehashed at login', { userId: user.id })
  }
  await exec(
    'UPDATE users SET failed_login_count = 0, locked_until = NULL, last_login_at = now() WHERE id = $1',
    [user.id],
  )
  const session = await createSession(user.id, app, meta)
  const sessionUser = await getSessionUser(session.token, app)
  if (sessionUser === null) {
    return { ok: false, errorKey: 'error.server' }
  }
  await recordAttempt(normalized, meta, true)
  await audit({
    userId: user.id,
    plantId: null,
    moduleId: 'security',
    action: 'login',
    entity: 'sessions',
    entityId: sessionUser.id,
    app,
    ip: meta.ip ?? null,
  })
  return { ok: true, user: sessionUser, token: session.token }
}

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
  app: AppKind,
  currentToken: string,
): Promise<{ ok: true } | { ok: false; errorKey: DictionaryKey }> {
  const rows = await query<{ password_hash: string }>('SELECT password_hash FROM users WHERE id = $1', [
    userId,
  ])
  const row = rows[0]
  if (row === undefined) return { ok: false, errorKey: 'error.unauthorized' }

  const valid = await verifyPassword(row.password_hash, currentPassword)
  if (!valid) return { ok: false, errorKey: 'auth.invalidCredentials' }
  if (currentPassword === newPassword) return { ok: false, errorKey: 'auth.passwordReused' }
  const strength = validatePasswordStrength(newPassword)
  if (!strength.ok) return { ok: false, errorKey: strength.errorKey ?? 'auth.weakPassword' }

  const rehashed = await hashPassword(newPassword)
  await exec(
    'UPDATE users SET password_hash = $2, must_change_password = false, failed_login_count = 0, locked_until = NULL WHERE id = $1',
    [userId, rehashed],
  )
  await destroyAllUserSessions(userId, currentToken)
  await audit({
    userId,
    plantId: null,
    moduleId: 'security',
    action: 'password_change',
    entity: 'users',
    entityId: userId,
    app,
  })
  return { ok: true }
}
