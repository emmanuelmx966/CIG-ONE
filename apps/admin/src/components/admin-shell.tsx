'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LogOut, Menu, X } from 'lucide-react'
import type { Locale } from '@cig/core'
import { dictEn, dictEs, LOCALE_COOKIE, type DictionaryKey } from '@cig/core/client'

const PAGES: { id: string; key: DictionaryKey }[] = [
  { id: 'panel', key: 'admin.title' },
  { id: 'users', key: 'admin.users' },
  { id: 'roles', key: 'admin.roles' },
  { id: 'plants', key: 'admin.plants' },
  { id: 'branding', key: 'admin.branding' },
  { id: 'audit', key: 'admin.audit' },
  { id: 'settings', key: 'admin.settings' },
]

export function AdminShell({
  locale,
  appName,
  hasLogo,
  userName,
  children,
}: {
  locale: Locale
  appName: string
  hasLogo: boolean
  userName: string
  children: ReactNode
}) {
  const dict = locale === 'en' ? dictEn : dictEs
  const t = (key: DictionaryKey) => dict[key] ?? key
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)

  async function switchLanguage(next: Locale) {
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`
    const target = `/${next}${pathname.replace(/^\/(es|en)/, '')}`
    router.push(target)
    router.refresh()
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push(`/${locale}/login`)
    router.refresh()
  }

  const links = (
    <>
      {PAGES.map((page) => {
        const href = `/${locale}/${page.id}`
        const active = pathname === href || pathname.startsWith(`${href}/`)
        return (
          <Link
            key={page.id}
            href={href}
            onClick={() => setOpen(false)}
            className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap hover:bg-foreground/5 ${
              active ? 'bg-primary/10 text-primary font-medium' : ''
            }`}
          >
            {t(page.key)}
          </Link>
        )
      })}
    </>
  )

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 border-b border-foreground/10 bg-surface/95 backdrop-blur">
        <div className="h-16 flex items-center gap-3 px-4">
          <button
            type="button"
            className="lg:hidden p-2 rounded-lg hover:bg-foreground/5"
            onClick={() => setOpen(!open)}
            aria-label="menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <div className="flex items-center gap-2">
            {hasLogo ? (
              <img src="/api/branding/logo" alt={appName} className="h-7 w-auto" />
            ) : (
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-white font-bold text-xs">
                C1
              </span>
            )}
            <span className="font-semibold">{appName}</span>
            <span className="badge bg-primary/10 text-primary hidden sm:inline">{t('admin.title')}</span>
          </div>
          <nav className="hidden lg:flex items-center gap-1 ml-6 flex-1 overflow-x-auto">{links}</nav>
          <div className="flex-1 lg:hidden" />
          <div className="flex items-center rounded-lg border border-foreground/20 overflow-hidden text-xs font-medium">
            <button
              type="button"
              className={`px-2 py-1 ${locale === 'es' ? 'bg-primary text-white' : ''}`}
              onClick={() => switchLanguage('es')}
            >
              ES
            </button>
            <button
              type="button"
              className={`px-2 py-1 ${locale === 'en' ? 'bg-primary text-white' : ''}`}
              onClick={() => switchLanguage('en')}
            >
              EN
            </button>
          </div>
          <span className="hidden sm:block text-sm max-w-40 truncate" title={userName}>
            {userName}
          </span>
          <button type="button" className="btn-secondary !px-3 !py-1.5" onClick={logout}>
            <LogOut className="h-4 w-4" />
          </button>
        </div>
        {open && <nav className="lg:hidden flex flex-col gap-1 px-4 pb-3">{links}</nav>}
      </header>
      <main className="flex-1 p-4 lg:p-6 min-w-0">{children}</main>
    </div>
  )
}
