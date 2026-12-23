/**
 * JUSTIFICATION: authorization decides what each role can reach in a
 * multi-plant ERP. Plant scoping semantics (empty assignment = company-wide,
 * explicit list = restricted) and permission matching are pure logic that
 * every API call depends on.
 */
import { describe, expect, it } from 'vitest'
import { accessiblePlantIds, canAccessPlant, hasPermission } from '../../packages/core/src/server/rbac.ts'
import type { SessionUser } from '../../packages/core/src/types.ts'

function user(overrides: Partial<SessionUser>): SessionUser {
  return {
    id: 'u1',
    email: 'u@test.local',
    fullName: 'User',
    locale: 'es',
    isAdmin: false,
    roles: ['OPERATOR'],
    permissions: ['inventory:read', 'inventory:write'],
    plants: [],
    ...overrides,
  }
}

describe('RBAC permission checks', () => {
  it('matches exact permission codes only', () => {
    const u = user({})
    expect(hasPermission(u, 'inventory:read')).toBe(true)
    expect(hasPermission(u, 'inventory:write')).toBe(true)
    expect(hasPermission(u, 'inventory:approve')).toBe(false)
    expect(hasPermission(u, 'quality:read')).toBe(false)
  })
})

describe('plant scoping', () => {
  it('admin can access any plant and lists are unfiltered', () => {
    const admin = user({ isAdmin: true, plants: [{ id: 'p1', code: 'A', name: 'A' }] })
    expect(canAccessPlant(admin, 'p9')).toBe(true)
    expect(accessiblePlantIds(admin)).toBeNull()
  })

  it('users with no explicit assignment operate on all plants', () => {
    const u = user({})
    expect(canAccessPlant(u, 'any-plant')).toBe(true)
    expect(accessiblePlantIds(u)).toBeNull()
  })

  it('users with explicit plants are restricted to them', () => {
    const u = user({ plants: [{ id: 'p1', code: 'A', name: 'A' }, { id: 'p2', code: 'B', name: 'B' }] })
    expect(canAccessPlant(u, 'p1')).toBe(true)
    expect(canAccessPlant(u, 'p2')).toBe(true)
    expect(canAccessPlant(u, 'p3')).toBe(false)
    expect(accessiblePlantIds(u)).toEqual(['p1', 'p2'])
  })

  it('null plant (all plants context) is always allowed', () => {
    const u = user({ plants: [{ id: 'p1', code: 'A', name: 'A' }] })
    expect(canAccessPlant(u, null)).toBe(true)
    expect(canAccessPlant(u, undefined)).toBe(true)
  })
})

describe('session cookie helpers', () => {
  it('parses the app-specific cookie from a cookie header', async () => {
    const { parseSessionCookie, sessionCookieName } = await import(
      '../../packages/core/src/server/session.ts'
    )
    expect(sessionCookieName('web')).toBe('cig_session')
    expect(sessionCookieName('admin')).toBe('cig_admin_session')
    const header = 'other=1; cig_session=abc123; cig_admin_session=xyz'
    expect(parseSessionCookie(header, 'web')).toBe('abc123')
    expect(parseSessionCookie(header, 'admin')).toBe('xyz')
    expect(parseSessionCookie(null, 'web')).toBeNull()
    expect(parseSessionCookie('nope=1', 'web')).toBeNull()
  })

  it('serializes cookies with HttpOnly, SameSite=Lax and optional Secure', async () => {
    const { buildSessionCookie, buildClearCookie, serializeCookie } = await import(
      '../../packages/core/src/server/session.ts'
    )
    const cookie = serializeCookie(buildSessionCookie('web', 'token', true))
    expect(cookie).toContain('cig_session=token')
    expect(cookie).toContain('HttpOnly')
    expect(cookie).toContain('SameSite=Lax')
    expect(cookie).toContain('Secure')
    const insecure = serializeCookie(buildSessionCookie('web', 'token', false))
    expect(insecure).not.toContain('Secure')
    const clear = serializeCookie(buildClearCookie('admin', true))
    expect(clear).toContain('cig_admin_session=')
    expect(clear).toContain('Max-Age=0')
  })
})
