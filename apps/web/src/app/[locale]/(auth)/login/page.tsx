import { redirect } from 'next/navigation'
import { getBranding } from '@cig/core/server'
import { LoginForm } from '@/components/login-form'
import { translator } from '@cig/core'
import type { Locale } from '@cig/core'

export const dynamic = 'force-dynamic'

export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params
  const locale: Locale = rawLocale === 'en' ? 'en' : 'es'
  const tr = translator(locale)
  let appName = 'CIG ONE'
  let hasLogo = false
  try {
    const branding = await getBranding()
    appName = branding.appName
    hasLogo = branding.hasLogo
  } catch {
    /* database not reachable yet: the login page still renders */
  }
  const next = { es: '/es/dashboard', en: '/en/dashboard' }[locale]
  if (next === undefined) redirect('/es/dashboard')
  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="card w-full max-w-md p-8">
        <div className="flex items-center gap-3 mb-6 justify-center">
          {hasLogo ? (
            <img src="/api/branding/logo" alt={appName} className="h-10 w-auto" />
          ) : (
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white font-bold">
              C1
            </span>
          )}
          <span className="text-xl font-semibold">{appName}</span>
        </div>
        <h1 className="text-lg font-semibold text-center mb-1">{tr('auth.title')}</h1>
        <p className="text-sm text-foreground/60 text-center mb-6">{tr('auth.subtitle')}</p>
        <LoginForm locale={locale} />
      </div>
    </main>
  )
}
