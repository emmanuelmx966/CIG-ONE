import type { Locale } from '@cig/core'
import { translator } from '@cig/core'
import { UsersManager } from '@/components/users-manager'

export const dynamic = 'force-dynamic'

export default async function UsersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params
  const locale: Locale = rawLocale === 'en' ? 'en' : 'es'
  const tr = translator(locale)
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{tr('admin.users')}</h1>
      <UsersManager locale={locale} />
    </div>
  )
}
