import { redirect } from 'next/navigation'
import type { Locale } from '@cig/core'
import { translator } from '@cig/core'
import { getSetupStatus } from '@cig/core/server'
import { SetupWizard } from '@/components/setup-wizard'

export const dynamic = 'force-dynamic'

/** First-run wizard: create the administrator FROM THE BROWSER. */
export default async function SetupPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params
  const locale: Locale = rawLocale === 'en' ? 'en' : 'es'
  const tr = translator(locale)
  let hasAdmin = false
  let dbError = false
  try {
    const status = await getSetupStatus()
    hasAdmin = status.hasAdmin
  } catch {
    dbError = true
  }

  if (dbError) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="card max-w-md p-6">
          <h1 className="text-lg font-semibold mb-2">{tr('setup.title')}</h1>
          <p className="text-sm text-red-600">{tr('error.dbUnavailable')}</p>
        </div>
      </main>
    )
  }

  if (hasAdmin) {
    // The wizard locks itself permanently after the first administrator.
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="card max-w-md p-6 text-center">
          <h1 className="text-lg font-semibold mb-2">{tr('setup.title')}</h1>
          <p className="text-sm text-foreground/60 mb-4">{tr('setup.alreadyDone')}</p>
          <a href={`/${locale}/login`} className="btn-primary">
            {tr('auth.login')}
          </a>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="card w-full max-w-md p-8">
        <h1 className="text-lg font-semibold text-center mb-1">{tr('setup.title')}</h1>
        <p className="text-xs text-primary text-center font-medium mb-4">{tr('setup.step')}</p>
        <p className="text-sm text-foreground/60 text-center mb-6">{tr('setup.subtitle')}</p>
        <SetupWizard locale={locale} />
      </div>
    </main>
  )
}
