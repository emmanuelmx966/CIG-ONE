import { notFound, redirect } from 'next/navigation'
import { getEntity, type EntityDef, type Locale } from '@cig/core'
import { getSessionUserServer } from '@/lib/session'
import { getSelectedPlant } from '@/lib/plant'
import { EntityForm } from '@/components/entity-form'

export const dynamic = 'force-dynamic'

export default async function EntityNewPage({
  params,
}: {
  params: Promise<{ locale: string; module: string; entity: string }>
}) {
  const { locale: rawLocale, module: moduleId, entity: entitySlug } = await params
  const locale: Locale = rawLocale === 'en' ? 'en' : 'es'
  const user = await getSessionUserServer('web')
  if (user === null) redirect(`/${locale}/login`)

  const def = getEntity(entitySlug)
  if (def === undefined || def.moduleId !== moduleId) notFound()
  if (!user.permissions.includes(`${def.moduleId}:write`) || def.readOnly === true) {
    redirect(`/${locale}/modules/${moduleId}/${entitySlug}`)
  }
  const plantId = await getSelectedPlant(user)
  const serializableDef = JSON.parse(JSON.stringify(def)) as EntityDef

  return (
    <EntityForm
      def={serializableDef}
      locale={locale}
      mode="create"
      id=""
      plantId={plantId}
      plants={user.plants.map((p) => ({ id: p.id, code: p.code, name: p.name }))}
      initialRow={null}
      backHref={`/${locale}/modules/${moduleId}/${entitySlug}`}
    />
  )
}
