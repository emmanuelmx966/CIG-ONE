/** CIG ONE — RBAC helpers (permission checks and plant scoping). */
import type { SessionUser } from '../types.ts'

export function hasPermission(user: SessionUser, code: string): boolean {
  return user.permissions.includes(code)
}

export function isAdmin(user: SessionUser): boolean {
  return user.isAdmin
}

/**
 * Plants the user may work with. Users with no explicit assignment operate on
 * all plants (company-wide staff); the system administrator always can.
 */
export function canAccessPlant(user: SessionUser, plantId: string | null | undefined): boolean {
  if (plantId === null || plantId === undefined) return true
  if (user.isAdmin) return true
  if (user.plants.length === 0) return true
  return user.plants.some((p) => p.id === plantId)
}

/** Resolve the explicit list of plant ids a list query should filter to. */
export function accessiblePlantIds(user: SessionUser): string[] | null {
  if (user.isAdmin || user.plants.length === 0) return null // no filter: all plants
  return user.plants.map((p) => p.id)
}
