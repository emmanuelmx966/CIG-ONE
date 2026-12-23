import { notFound, redirect } from 'next/navigation'
import { getEntity, type EntityDef, type Locale } from '@cig/core'
import { translator } from '@cig/core'
import { getEntityRow } from '@cig/core/server'
import { getSessionUserServer } from '@/lib/session'
import { getSelectedPlant } from '@/lib/plant'
import { EntityForm } from '@/components/entity-form'

export const dynamic = 'force-dynamic'

export default async function EntityDetailPage({
  params,
}: {
  params: Promise<{ locale: string; module: string; entity: string; id: string }>
}) {
  const { locale: rawLocale, module: moduleId, entity: entitySlug, id } = await params
  const locale: Locale = rawLocale === 'en' ? 'en' : 'es'
  const tr = translator(locale)
  const user = await getSessionUserServer('web')
  if (user === null) redirect(`/${locale}/login`)

  const def = getEntity(entitySlug)
  if (def === undefined || def.moduleId !== moduleId) notFound()
  if (!user.permissions.includes(`${def.moduleId}:read`)) {
    return <p className="text-foreground/60">{tr('entity.forbidden')}</p>
  }
  const plantId = await getSelectedPlant(user)
  const serializableDef = JSON.parse(JSON.stringify(def)) as EntityDef

  let row = null
  let rowError = ''
  try {
    row = await getEntityRow(user, def, id)
  } catch {
    rowError = tr('entity.notFound')
  }
  if (rowError !== '') return <p className="text-foreground/60">{rowError}</p>

  const canWrite = user.permissions.includes(`${def.moduleId}:write`) && def.readOnly !== true
  if (!canWrite) {
    return (
      <div className="space-y-4 max-w-2xl">
        <h1 className="text-xl font-semibold">
          {def.label[locale]} — {tr('common.detail')}
        </h1>
        <div className="card p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {def.fields.map((f) => {
            const value = row?.[f.name]
            const display = row?.[`${f.name}__display`]
            return (
              <div key={f.name}>
                <p className="text-xs uppercase text-foreground/50">{f.label[locale]}</p>
                <p className="text-sm mt-0.5 break-words">
                  {display !== undefined && display !== null
                    ? String(display)
                    : value === null || value === undefined
                      ? '—'
                      : String(value)}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <EntityForm
      def={serializableDef}
      locale={locale}
      mode="edit"
      id={id}
      plantId={plantId}
      plants={user.plants.map((p) => ({ id: p.id, code: p.code, name: p.name }))}
      initialRow={row}
      backHref={`/${locale}/modules/${moduleId}/${entitySlug}`}
    />
  )
}
