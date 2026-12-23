import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { getModule, type Locale } from '@cig/core'
import { translator } from '@cig/core'
import { getSessionUserServer } from '@/lib/session'
import { ModuleIcon } from '@/components/module-icon'

export const dynamic = 'force-dynamic'

export default async function ModulePage({
  params,
}: {
  params: Promise<{ locale: string; module: string }>
}) {
  const { locale: rawLocale, module: moduleId } = await params
  const locale: Locale = rawLocale === 'en' ? 'en' : 'es'
  const tr = translator(locale)
  const user = await getSessionUserServer('web')
  if (user === null) redirect(`/${locale}/login`)

  const mod = getModule(moduleId)
  if (mod === undefined) notFound()
  if (!user.permissions.includes(`${mod.id}:read`)) {
    return <p className="text-foreground/60">{tr('entity.forbidden')}</p>
  }
  const canWrite = user.permissions.includes(`${mod.id}:write`)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <ModuleIcon name={mod.icon} className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-semibold">{mod.name[locale]}</h1>
          <p className="text-sm text-foreground/50">{mod.description[locale]}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {mod.entities.map((e) => (
          <Link
            key={e.slug}
            href={`/${locale}/modules/${mod.id}/${e.slug}`}
            className="card p-4 hover:border-primary/50 transition"
          >
            <p className="font-medium text-sm">{e.label[locale]}</p>
            <p className="text-xs text-foreground/50 mt-1">
              {e.plantScoped
                ? locale === 'es'
                  ? 'Datos por planta'
                  : 'Per-plant data'
                : e.readOnly === true
                  ? locale === 'es'
                    ? 'Solo lectura'
                    : 'Read-only'
                  : canWrite
                    ? locale === 'es'
                      ? 'Lectura y escritura'
                      : 'Read and write'
                    : locale === 'es'
                      ? 'Solo lectura'
                      : 'Read-only'}
            </p>
          </Link>
        ))}
      </div>
    </div>
  )
}
