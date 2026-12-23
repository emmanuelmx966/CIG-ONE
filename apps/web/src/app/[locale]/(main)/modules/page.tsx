import { redirect } from 'next/navigation'
import { GROUP_LABELS, MODULES, type Locale, type ModuleGroup } from '@cig/core'
import { translator } from '@cig/core'
import { getSessionUserServer } from '@/lib/session'
import { ModuleIcon } from '@/components/module-icon'

export const dynamic = 'force-dynamic'

export default async function ModulesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params
  const locale: Locale = rawLocale === 'en' ? 'en' : 'es'
  const tr = translator(locale)
  const user = await getSessionUserServer('web')
  if (user === null) redirect(`/${locale}/login`)
  const visible = MODULES.filter((m) => user.permissions.includes(`${m.id}:read`))

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{tr('nav.modules')}</h1>
      {(['manufacturing', 'supply', 'finance', 'sales', 'hr', 'quality', 'maintenance', 'platform'] as const).map(
        (group: ModuleGroup) => {
          const modules = visible.filter((m) => m.group === group)
          if (modules.length === 0) return null
          return (
            <section key={group}>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-foreground/40 mb-3">
                {GROUP_LABELS[group][locale]}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {modules.map((m) => (
                  <a
                    key={m.id}
                    href={`/${locale}/modules/${m.id}`}
                    className="card p-4 hover:border-primary/50 transition"
                  >
                    <div className="flex items-center gap-2 mb-1 text-primary">
                      <ModuleIcon name={m.icon} className="h-5 w-5" />
                      <span className="font-medium text-sm">{m.name[locale]}</span>
                    </div>
                    <p className="text-xs text-foreground/50 line-clamp-2">{m.description[locale]}</p>
                  </a>
                ))}
              </div>
            </section>
          )
        },
      )}
    </div>
  )
}
