import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { cookies } from 'next/headers'
import { DEFAULT_BRANDING, LOCALE_COOKIE, type BrandingSettings } from '@cig/core'
import { getBranding } from '@cig/core/server'
import './globals.css'

export const dynamic = 'force-dynamic'

async function loadBranding(): Promise<BrandingSettings> {
  try {
    return await getBranding()
  } catch {
    return DEFAULT_BRANDING
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const branding = await loadBranding()
  return {
    title: branding.appName,
    description: 'CIG ONE — ERP multi-planta bilingüe (ES/EN)',
    icons: { icon: '/api/branding/favicon' },
  }
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const branding = await loadBranding()
  const cookieStore = await cookies()
  const lang = cookieStore.get(LOCALE_COOKIE)?.value === 'en' ? 'en' : 'es'
  const vars = `:root{--brand-primary:${branding.primaryColor};--brand-secondary:${branding.secondaryColor};--brand-accent:${branding.accentColor};--brand-background:${branding.backgroundColor};--brand-surface:${branding.surfaceColor};--brand-foreground:${branding.foregroundColor};}`
  const darkClass = branding.themeMode === 'dark' ? ' dark' : ''
  return (
    <html lang={lang} className={darkClass} suppressHydrationWarning>
      <head>
        <style id="cig-branding" dangerouslySetInnerHTML={{ __html: vars }} />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var m=localStorage.getItem('cig_theme')||'" +
              branding.themeMode +
              "';if(m==='dark'||(m==='system'&&matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}",
          }}
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  )
}
