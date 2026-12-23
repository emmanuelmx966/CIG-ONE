import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { isLocale } from '@cig/core'
import { I18nProvider } from '@/components/i18n-provider'

export const dynamic = 'force-dynamic'

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return <I18nProvider locale={locale}>{children}</I18nProvider>
}
