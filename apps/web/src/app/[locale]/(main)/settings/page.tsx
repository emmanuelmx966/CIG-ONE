import { redirect } from 'next/navigation'
import { APP_VERSION, type Locale } from '@cig/core'
import { translator } from '@cig/core'
import { getSessionUserServer } from '@/lib/session'
import { PasswordForm } from '@/components/password-form'

export const dynamic = 'force-dynamic'

export default async function SettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params
  const locale: Locale = rawLocale === 'en' ? 'en' : 'es'
  const tr = translator(locale)
  const user = await getSessionUserServer('web')
  if (user === null) redirect(`/${locale}/login`)

  return (
    <div className="space-y-6 max-w-xl">
      <h1 className="text-2xl font-semibold">{tr('nav.settings')}</h1>

      <div className="card p-5 space-y-2">
        <p className="text-sm">
          <span className="text-foreground/50">{tr('admin.fullName')}:</span> {user.fullName}
        </p>
        <p className="text-sm">
          <span className="text-foreground/50">{tr('auth.email')}:</span> {user.email}
        </p>
        <p className="text-sm">
          <span className="text-foreground/50">{tr('admin.roleName')}:</span> {user.roles.join(', ')}
        </p>
        <p className="text-sm">
          <span className="text-foreground/50">{tr('admin.version')}:</span> {APP_VERSION}
        </p>
      </div>

      <div className="card p-5">
        <p className="font-medium text-sm mb-4">{tr('auth.changePassword')}</p>
        <PasswordForm locale={locale} />
      </div>
    </div>
  )
}
