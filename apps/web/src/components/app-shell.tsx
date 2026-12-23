'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, FileText, LogOut, Menu, Settings, ShieldCheck, X } from 'lucide-react'
import type { Locale } from '@cig/core'
import { dictEn, dictEs, LOCALE_COOKIE, type DictionaryKey } from '@cig/core/client'
import { ModuleIcon } from '@/components/module-icon'

interface PlantOption {
  id: string
  code: string
  name: string
}

interface Group {
  id: string
  label: string
  modules: { id: string; name: string; icon: string }[]
}

export function AppShell({
  locale,
  appName,
  hasLogo,
  userName,
  userEmail,
  isAdmin,
  adminUrl,
  plants,
  groups,
  children,
}: {
  locale: Locale
  appName: string
  hasLogo: boolean
  userName: string
  userEmail: string
  isAdmin: boolean
  adminUrl: string
  plants: PlantOption[]
  groups: Group[]
  children: ReactNode
}) {
  const dict = locale === 'en' ? dictEn : dictEs
  const t = (key: DictionaryKey) => dict[key] ?? key
  const pathname = usePathname()
  const router = useRouter()
  const [navOpen, setNavOpen] = useState(false)

  async function switchLanguage(next: Locale) {
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`
    const target = `/${next}${pathname.replace(/^\/(es|en)/, '')}`
    router.push(target)
    router.refresh()
  }

  async function selectPlant(plantId: string) {
    document.cookie = `cig_plant=${plantId}; path=/; samesite=lax`
    router.refresh()
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push(`/${locale}/login`)
    router.refresh()
  }

  const nav = (
    <nav className="flex flex-col gap-4 p-3 text-sm">
      <Link
        href={`/${locale}/dashboard`}
        className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-foreground/5"
        onClick={() => setNavOpen(false)}
      >
        <LayoutDashboard className="h-4 w-4" />
        {t('nav.dashboard')}
      </Link>
      <Link
        href={`/${locale}/reports`}
        className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-foreground/5"
        onClick={() => setNavOpen(false)}
      >
        <FileText className="h-4 w-4" />
        {t('nav.reports')}
      </Link>
      <Link
        href={`/${locale}/settings`}
        className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-foreground/5"
        onClick={() => setNavOpen(false)}
      >
        <Settings className="h-4 w-4" />
        {t('nav.settings')}
      </Link>
      {isAdmin && (
        <a
          href={adminUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-foreground/5"
          onClick={() => setNavOpen(false)}
        >
          <ShieldCheck className="h-4 w-4" />
          {t('nav.admin')}
        </a>
      )}
      {groups.map((group) => (
        <div key={group.id}>
          <p className="px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-foreground/40">
            {group.label}
          </p>
          {group.modules.map((m) => {
            const href = `/${locale}/modules/${m.id}`
            const active = pathname.startsWith(href)
            return (
              <Link
                key={m.id}
                href={href}
                title={m.name}
                className={`flex items-center gap-2 rounded-lg px-3 py-1.5 hover:bg-foreground/5 ${
                  active ? 'bg-primary/10 text-primary font-medium' : ''
                }`}
                onClick={() => setNavOpen(false)}
              >
                <ModuleIcon name={m.icon} />
                <span className="truncate">{m.name}</span>
              </Link>
            )
          })}
        </div>
      ))}
    </nav>
  )

  return (
    <div className="min-h-screen flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 border-r border-foreground/10 bg-surface">
        <div className="flex items-center gap-2 h-16 px-4 border-b border-foreground/10">
          {hasLogo ? (
            <img src="/api/branding/logo" alt={appName} className="h-8 w-auto" />
          ) : (
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white font-bold text-sm">
              C1
            </span>
          )}
          <span className="font-semibold truncate">{appName}</span>
        </div>
        <div className="overflow-y-auto flex-1">{nav}</div>
      </aside>

      {/* Mobile drawer */}
      {navOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setNavOpen(false)} />
          <aside className="relative z-50 w-72 max-w-[80%] bg-surface border-r border-foreground/10 h-full overflow-y-auto">
            <div className="flex items-center justify-between h-16 px-4 border-b border-foreground/10">
              <span className="font-semibold">{appName}</span>
              <button type="button" onClick={() => setNavOpen(false)} aria-label={t('common.close')}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 flex items-center gap-3 px-4 border-b border-foreground/10 bg-surface/95 backdrop-blur">
          <button
            type="button"
            className="lg:hidden p-2 rounded-lg hover:bg-foreground/5"
            onClick={() => setNavOpen(true)}
            aria-label="menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          {plants.length > 1 && (
            <select
              className="input max-w-44"
              defaultValue=""
              onChange={(e) => selectPlant(e.target.value)}
              aria-label={t('common.plant')}
            >
              <option value="">{t('common.allPlants')}</option>
              {plants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.name}
                </option>
              ))}
            </select>
          )}

          <div className="flex-1" />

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

          <div className="hidden sm:block text-right leading-tight">
            <p className="text-sm font-medium truncate max-w-40">{userName}</p>
            <p className="text-xs text-foreground/50 truncate max-w-40">{userEmail}</p>
          </div>
          <button
            type="button"
            className="btn-secondary !px-3 !py-1.5"
            onClick={logout}
            title={t('nav.logout')}
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">{t('nav.logout')}</span>
          </button>
        </header>
        <main className="flex-1 p-4 lg:p-6 min-w-0">{children}</main>
      </div>
    </div>
  )
}
