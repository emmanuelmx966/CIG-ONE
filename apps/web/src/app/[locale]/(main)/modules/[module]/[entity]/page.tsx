import { notFound, redirect } from 'next/navigation'
import { getEntity, type EntityDef, type Locale } from '@cig/core'
import { translator } from '@cig/core'
import { getSessionUserServer } from '@/lib/session'
import { getSelectedPlant } from '@/lib/plant'
import { EntityList } from '@/components/entity-list'

export const dynamic = 'force-dynamic'

export default async function EntityListPage({
  params,
}: {
  params: Promise<{ locale: string; module: string; entity: string }>
}) {
  const { locale: rawLocale, module: moduleId, entity: entitySlug } = await params
  const locale: Locale = rawLocale === 'en' ? 'en' : 'es'
  const tr = translator(locale)
  const user = await getSessionUserServer('web')
  if (user === null) redirect(`/${locale}/login`)

  const def = getEntity(entitySlug)
  if (def === undefined || def.moduleId !== moduleId) notFound()
  if (!user.permissions.includes(`${def.moduleId}:read`)) {
    return <p className="text-foreground/60">{tr('entity.forbidden')}</p>
  }
  const canWrite = user.permissions.includes(`${def.moduleId}:write`) && def.readOnly !== true
  const plantId = await getSelectedPlant(user)
  const serializableDef = JSON.parse(JSON.stringify(def)) as EntityDef

  return (
    <EntityList
      def={serializableDef}
      locale={locale}
      canWrite={canWrite}
      plantId={plantId}
      backHref={`/${locale}/modules/${moduleId}`}
    />
  )
}
