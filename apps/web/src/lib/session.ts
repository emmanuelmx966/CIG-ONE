import { cookies } from 'next/headers'
import type { SessionUser } from '@cig/core'
import { getSessionUser, parseSessionCookie, type AppKind } from '@cig/core/server'

/** Reads the session user inside Server Components / layouts. */
export async function getSessionUserServer(app: AppKind): Promise<SessionUser | null> {
  const cookieStore = await cookies()
  const token = parseSessionCookie(cookieStore.toString(), app)
  if (token === null) return null
  return getSessionUser(token, app)
}
