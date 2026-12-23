import type { BrandingSettings, Locale } from '@cig/core'
import { translator } from '@cig/core'
import { getBranding } from '@cig/core/server'
import { BrandingForm } from '@/components/branding-form'

export const dynamic = 'force-dynamic'

export default async function BrandingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params
  const locale: Locale = rawLocale === 'en' ? 'en' : 'es'
  const tr = translator(locale)
  const branding = await getBranding()

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">{tr('branding.title')}</h1>
        <p className="text-sm text-foreground/50">{tr('branding.subtitle')}</p>
      </div>
      <BrandingForm locale={locale} initial={branding} />
    </div>
  )
}
