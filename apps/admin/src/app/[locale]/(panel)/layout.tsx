import { redirect } from 'next/navigation'
import type { ReactNode } from 'react'
import type { Locale } from '@cig/core'
import { getBranding } from '@cig/core/server'
import { getSessionUserServer } from '@/lib/session'
import { AdminShell } from '@/components/admin-shell'

export const dynamic = 'force-dynamic'

export default async function PanelLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale: rawLocale } = await params
  const locale: Locale = rawLocale === 'en' ? 'en' : 'es'
  const user = await getSessionUserServer('admin')
  if (user === null) {
    redirect(`/${locale}/login`)
  }
  if (!user.isAdmin) {
    redirect(`/${locale}/login`)
  }
  const branding = await getBranding()

  return (
    <AdminShell
      locale={locale}
      appName={branding.appName}
      hasLogo={branding.hasLogo}
      userName={user.fullName}
    >
      {children}
    </AdminShell>
  )
}
