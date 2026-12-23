import { redirect } from 'next/navigation'
import { getBranding, getSetupStatus } from '@cig/core/server'
import { translator, type Locale } from '@cig/core'
import { LoginForm } from '@/components/login-form'

export const dynamic = 'force-dynamic'

export default async function AdminLoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params
  const locale: Locale = rawLocale === 'en' ? 'en' : 'es'
  const tr = translator(locale)
  const status = await getSetupStatus()
  if (!status.hasAdmin) {
    redirect(`/${locale}/setup`)
  }
  const branding = await getBranding()
  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="card w-full max-w-md p-8">
        <div className="flex items-center gap-3 mb-6 justify-center">
          {branding.hasLogo ? (
            <img src="/api/branding/logo" alt={branding.appName} className="h-10 w-auto" />
          ) : (
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white font-bold">
              C1
            </span>
          )}
          <span className="text-xl font-semibold">{branding.appName}</span>
        </div>
        <h1 className="text-lg font-semibold text-center mb-1">{tr('admin.title')}</h1>
        <p className="text-xs text-foreground/50 text-center mb-6">{tr('admin.portNotice')}</p>
        <LoginForm locale={locale} />
      </div>
    </main>
  )
}
