import { redirect } from 'next/navigation'
import { APP_VERSION, type Locale } from '@cig/core'
import { translator } from '@cig/core'
import { getAllSettings, getSetupStatus, query } from '@cig/core/server'
import { getSessionUserServer } from '@/lib/session'
import { PasswordForm } from '@/components/password-form'

export const dynamic = 'force-dynamic'

export default async function AdminSettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params
  const locale: Locale = rawLocale === 'en' ? 'en' : 'es'
  const tr = translator(locale)
  const user = await getSessionUserServer('admin')
  if (user === null) redirect(`/${locale}/login`)

  const [settings, setup, pgVersion] = await Promise.all([
    getAllSettings(),
    getSetupStatus(),
    query<{ v: string }>('SELECT version() AS v').catch(() => [{ v: '—' }] as { v: string }[]),
  ])

  return (
    <div className="space-y-6 max-w-xl">
      <h1 className="text-2xl font-semibold">{tr('admin.settings')}</h1>

      <div className="card p-5 space-y-2 text-sm">
        <p>
          <span className="text-foreground/50">{tr('admin.version')}:</span> {APP_VERSION}
        </p>
        <p>
          <span className="text-foreground/50">PostgreSQL:</span>{' '}
          {(pgVersion[0]?.v ?? '—').slice(0, 70)}
        </p>
        <p>
          <span className="text-foreground/50">Node.js:</span> {process.version}
        </p>
        <p>
          <span className="text-foreground/50">setup_complete:</span> {String(setup.setupComplete)}
        </p>
        {Object.entries(settings)
          .filter(([key]) => key !== 'setup_complete')
          .map(([key, value]) => (
            <p key={key}>
              <span className="text-foreground/50">{key}:</span> {value}
            </p>
          ))}
      </div>

      <div className="card p-5">
        <p className="font-medium text-sm mb-4">{tr('auth.changePassword')}</p>
        <PasswordForm locale={locale} />
      </div>
    </div>
  )
}
