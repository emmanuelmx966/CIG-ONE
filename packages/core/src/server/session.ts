/**
 * CIG ONE — database-backed sessions with HttpOnly cookies.
 * The cookie carries a 256-bit random token; the database stores only its
 * SHA-256. Each app (web/admin) uses its own cookie name and app marker.
 */
import { createHash, randomBytes } from 'node:crypto'
import type { Locale, SessionUser } from '../types.ts'
import { exec, query } from './db.ts'

export const SESSION_TTL_HOURS = 8
export const SESSION_TTL_MS = SESSION_TTL_HOURS * 60 * 60 * 1000

export type AppKind = 'web' | 'admin'

export function sessionCookieName(app: AppKind): string {
  return app === 'web' ? 'cig_session' : 'cig_admin_session'
}

export interface SessionCookie {
  name: string
  value: string
  maxAgeSeconds: number
  httpOnly: true
  secure: boolean
  sameSite: 'lax'
  path: '/'
}

export function buildSessionCookie(app: AppKind, token: string, secure: boolean): SessionCookie {
  return {
    name: sessionCookieName(app),
    value: token,
    maxAgeSeconds: Math.floor(SESSION_TTL_MS / 1000),
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
  }
}

export function buildClearCookie(app: AppKind, secure: boolean): SessionCookie {
  return { ...buildSessionCookie(app, '', secure), maxAgeSeconds: 0 }
}

export function serializeCookie(cookie: SessionCookie): string {
  const parts = [
    `${cookie.name}=${cookie.value}`,
    `Path=${cookie.path}`,
    `Max-Age=${cookie.maxAgeSeconds}`,
    'HttpOnly',
    'SameSite=Lax',
  ]
  if (cookie.secure) parts.push('Secure')
  return parts.join('; ')
}

export function parseSessionCookie(cookieHeader: string | null, app: AppKind): string | null {
  if (cookieHeader === null) return null
  const name = sessionCookieName(app)
  for (const part of cookieHeader.split(';')) {
    const trimmed = part.trim()
    if (trimmed.startsWith(`${name}=`)) {
      return trimmed.slice(name.length + 1)
    }
  }
  return null
}

function hashToken(token: string): string {
  return createHash('sha256').update(token, 'utf8').digest('hex')
}

interface SessionRow {
  token_hash: string
  user_id: string
}

export interface CreatedSession {
  token: string
  expiresAt: Date
}

export async function createSession(
  userId: string,
  app: AppKind,
  meta: { ip?: string | undefined; userAgent?: string | undefined } = {},
): Promise<CreatedSession> {
  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS)
  await exec(
    `INSERT INTO sessions (user_id, token_hash, app, expires_at, ip, user_agent)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [userId, hashToken(token), app, expiresAt, meta.ip ?? null, meta.userAgent ?? null],
  )
  return { token, expiresAt }
}

interface UserCoreRow {
  id: string
  email: string
  full_name: string
  locale: string
  session_id: string
}

/** Loads the session user with roles, permissions and plant scope; null when absent/expired. */
export async function getSessionUser(token: string, app: AppKind): Promise<SessionUser | null> {
  const rows = await query<UserCoreRow>(
    `SELECT u.id, u.email, u.full_name, u.locale, s.id AS session_id
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.app = $2 AND s.expires_at > now() AND u.is_active = true`,
    [hashToken(token), app],
  )
  const core = rows[0]
  if (core === undefined) return null

  // Sliding expiry: extend when less than one hour remains; refresh last_seen.
  await exec(
    `UPDATE sessions
     SET last_seen_at = now(),
         expires_at = CASE WHEN expires_at < now() + interval '1 hour'
                           THEN now() + ($2 || ' hours')::interval ELSE expires_at END
     WHERE id = $1`,
    [core.session_id, String(SESSION_TTL_HOURS)],
  )

  const roleRows = await query<{ code: string }>(
    `SELECT r.code FROM user_roles ur JOIN roles r ON r.id = ur.role_id WHERE ur.user_id = $1`,
    [core.id],
  )
  const roles = roleRows.map((r) => r.code)
  const permRows = await query<{ code: string }>(
    `SELECT DISTINCT p.code
     FROM user_roles ur
     JOIN role_permissions rp ON rp.role_id = ur.role_id
     JOIN permissions p ON p.id = rp.permission_id
     WHERE ur.user_id = $1`,
    [core.id],
  )
  const plantRows = await query<{ id: string; code: string; name: string }>(
    `SELECT pl.id, pl.code, pl.name
     FROM user_plants up JOIN plants pl ON pl.id = up.plant_id
     WHERE up.user_id = $1 ORDER BY pl.code`,
    [core.id],
  )

  return {
    id: core.id,
    email: core.email,
    fullName: core.full_name,
    locale: (core.locale === 'en' ? 'en' : 'es') satisfies Locale,
    isAdmin: roles.includes('SYS_ADMIN'),
    roles,
    permissions: permRows.map((p) => p.code),
    plants: plantRows,
  }
}

export async function destroySession(token: string, app: AppKind): Promise<void> {
  await exec('DELETE FROM sessions WHERE token_hash = $1 AND app = $2', [hashToken(token), app])
}

export async function destroyAllUserSessions(userId: string, exceptToken?: string): Promise<void> {
  if (exceptToken === undefined) {
    await exec('DELETE FROM sessions WHERE user_id = $1', [userId])
    return
  }
  await exec('DELETE FROM sessions WHERE user_id = $1 AND token_hash <> $2', [
    userId,
    hashToken(exceptToken),
  ])
}
