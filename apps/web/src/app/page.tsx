import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { LOCALE_COOKIE, localeFromAcceptLanguage, normalizeLocale } from '@cig/core'

export const dynamic = 'force-dynamic'

/** Locale entry point (no middleware: we redirect server-side). */
export default async function RootPage() {
  const cookieStore = await cookies()
  const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value
  let locale = normalizeLocale(cookieLocale)
  if (cookieLocale === undefined) {
    const headerList = await headers()
    locale = localeFromAcceptLanguage(headerList.get('accept-language'))
  }
  redirect(`/${locale}/dashboard`)
}
