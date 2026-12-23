import { cookies } from 'next/headers'
import type { SessionUser } from '@cig/core'
import { canAccessPlant } from '@cig/core/server'

/** Reads the plant selected in the topbar (cookie cig_plant), validated. */
export async function getSelectedPlant(user: SessionUser): Promise<string | null> {
  const cookieStore = await cookies()
  const raw = cookieStore.get('cig_plant')?.value
  if (raw === undefined || raw === '') return null
  return canAccessPlant(user, raw) ? raw : null
}
