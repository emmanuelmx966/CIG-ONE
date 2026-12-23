import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { LOCALE_COOKIE, localeFromAcceptLanguage, normalizeLocale } from '@cig/core'
import { getSetupStatus } from '@cig/core/server'

export const dynamic = 'force-dynamic'

/** Admin panel entry: setup wizard until the first admin exists, then panel. */
export default async function RootPage() {
  const cookieStore = await cookies()
  const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value
  let locale = normalizeLocale(cookieLocale)
  if (cookieLocale === undefined) {
    const headerList = await headers()
    locale = localeFromAcceptLanguage(headerList.get('accept-language'))
  }
  let hasAdmin = true
  try {
    const status = await getSetupStatus()
    hasAdmin = status.hasAdmin
  } catch {
    hasAdmin = false
  }
  redirect(hasAdmin ? `/${locale}/panel` : `/${locale}/setup`)
}
