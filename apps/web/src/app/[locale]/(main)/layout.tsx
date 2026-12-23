import { redirect } from 'next/navigation'
import type { ReactNode } from 'react'
import { GROUP_LABELS, MODULES, type Locale, type ModuleGroup } from '@cig/core'
import { getBranding } from '@cig/core/server'
import { getSessionUserServer } from '@/lib/session'
import { AppShell } from '@/components/app-shell'

export const dynamic = 'force-dynamic'

export default async function MainLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale: rawLocale } = await params
  const locale: Locale = rawLocale === 'en' ? 'en' : 'es'
  const user = await getSessionUserServer('web')
  if (user === null) {
    redirect(`/${locale}/login`)
  }

  const branding = await getBranding()
  const visible = MODULES.filter((m) => user.permissions.includes(`${m.id}:read`))
  const adminUrl = process.env.CIG_ADMIN_URL ?? 'http://localhost:8081'
  const groups: { id: ModuleGroup; label: string; modules: { id: string; name: string; icon: string }[] }[] = (
    ['manufacturing', 'supply', 'finance', 'sales', 'hr', 'quality', 'maintenance', 'platform'] as const
  )
    .map((group) => ({
      id: group,
      label: GROUP_LABELS[group][locale],
      modules: visible
        .filter((m) => m.group === group)
        .map((m) => ({ id: m.id, name: m.name[locale], icon: m.icon })),
    }))
    .filter((g) => g.modules.length > 0)

  return (
    <AppShell
      locale={locale}
      appName={branding.appName}
      hasLogo={branding.hasLogo}
      userName={user.fullName}
      userEmail={user.email}
      isAdmin={user.isAdmin}
      adminUrl={adminUrl}
      plants={user.plants.map((p) => ({ id: p.id, code: p.code, name: p.name }))}
      groups={groups}
    >
      {children}
    </AppShell>
  )
}
