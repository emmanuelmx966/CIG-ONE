'use client'

import { useRef, useState } from 'react'
import { Palette, RefreshCw } from 'lucide-react'
import type { BrandingSettings, Locale } from '@cig/core'
import { dictEn, dictEs, type DictionaryKey } from '@cig/core/client'

interface FormState {
  appName: string
  primaryColor: string
  secondaryColor: string
  accentColor: string
  backgroundColor: string
  surfaceColor: string
  foregroundColor: string
  themeMode: 'light' | 'dark' | 'system'
}

const COLOR_FIELDS: { key: keyof FormState; label: DictionaryKey }[] = [
  { key: 'primaryColor', label: 'branding.primaryColor' },
  { key: 'secondaryColor', label: 'branding.secondaryColor' },
  { key: 'accentColor', label: 'branding.accentColor' },
  { key: 'backgroundColor', label: 'branding.backgroundColor' },
  { key: 'surfaceColor', label: 'branding.surfaceColor' },
  { key: 'foregroundColor', label: 'branding.foregroundColor' },
]

export function BrandingForm({ locale, initial }: { locale: Locale; initial: BrandingSettings }) {
  const dict = locale === 'en' ? dictEn : dictEs
  const t = (key: DictionaryKey) => dict[key] ?? key
  const [form, setForm] = useState<FormState>({
    appName: initial.appName,
    primaryColor: initial.primaryColor,
    secondaryColor: initial.secondaryColor,
    accentColor: initial.accentColor,
    backgroundColor: initial.backgroundColor,
    surfaceColor: initial.surfaceColor,
    foregroundColor: initial.foregroundColor,
    themeMode: initial.themeMode,
  })
  const [hasLogo, setHasLogo] = useState(initial.hasLogo)
  const [hasFavicon, setHasFavicon] = useState(initial.hasFavicon)
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [faviconFile, setFaviconFile] = useState<File | null>(null)
  const [message, setMessage] = useState('')
  const [ok, setOk] = useState(false)
  const [saving, setSaving] = useState(false)
  const logoInput = useRef<HTMLInputElement>(null)
  const faviconInput = useRef<HTMLInputElement>(null)

  /** Live preview: applies the pending palette to this page immediately. */
  function applyLive(): void {
    const root = document.documentElement
    root.style.setProperty('--brand-primary', form.primaryColor)
    root.style.setProperty('--brand-secondary', form.secondaryColor)
    root.style.setProperty('--brand-accent', form.accentColor)
    root.style.setProperty('--brand-background', form.backgroundColor)
    root.style.setProperty('--brand-surface', form.surfaceColor)
    root.style.setProperty('--brand-foreground', form.foregroundColor)
    document.title = form.appName
  }

  async function save(event: React.FormEvent): Promise<void> {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    try {
      const body = new FormData()
      body.set('app_name', form.appName)
      for (const field of COLOR_FIELDS) {
        body.set(field.key, String(form[field.key]))
      }
      body.set('theme_mode', form.themeMode)
      if (logoFile !== null) body.set('logo', logoFile)
      if (faviconFile !== null) body.set('favicon', faviconFile)
      if (logoFile === null && hasLogo === false) body.set('remove_logo', '1')
      if (faviconFile === null && hasFavicon === false) body.set('remove_favicon', '1')

      const res = await fetch('/api/branding', { method: 'POST', body })
      const payload = (await res.json().catch(() => ({}))) as {
        branding?: BrandingSettings
        message?: string
      }
      if (res.ok && payload.branding !== undefined) {
        setOk(true)
        setMessage(t('branding.saved'))
        setHasLogo(payload.branding.hasLogo)
        setHasFavicon(payload.branding.hasFavicon)
        setLogoFile(null)
        setFaviconFile(null)
        if (logoInput.current !== null) logoInput.current.value = ''
        if (faviconInput.current !== null) faviconInput.current.value = ''
        applyLive()
        // Dynamic favicon: update the browser tab without reloading.
        const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
        if (link !== null) link.href = `/api/branding/favicon?v=${Date.now()}`
      } else {
        setOk(false)
        setMessage(payload.message ?? t('error.server'))
      }
    } catch {
      setOk(false)
      setMessage(t('error.server'))
    } finally {
      setSaving(false)
    }
  }

  function toggleLogo(): void {
    setHasLogo(!hasLogo)
    setLogoFile(null)
  }

  function toggleFavicon(): void {
    setHasFavicon(!hasFavicon)
    setFaviconFile(null)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-4">
      <form onSubmit={save} className="card p-5 space-y-5">
        <div>
          <label className="label" htmlFor="appName">
            {t('branding.appName')}
          </label>
          <input
            id="appName"
            className="input max-w-72"
            required
            maxLength={100}
            value={form.appName}
            onChange={(e) => setForm({ ...form, appName: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {COLOR_FIELDS.map((field) => (
            <div key={String(field.key)}>
              <label className="label">{t(field.label)}</label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  className="h-9 w-12 rounded border border-foreground/20 cursor-pointer bg-transparent"
                  value={String(form[field.key])}
                  onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                />
                <input
                  className="input !w-28 font-mono text-xs"
                  value={String(form[field.key])}
                  onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-2 items-center flex-wrap">
          <span className="label !mb-0">{t('branding.theme')}:</span>
          {(['light', 'dark', 'system'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              className={`btn-secondary !px-3 !py-1.5 text-xs ${form.themeMode === mode ? '!border-primary text-primary' : ''}`}
              onClick={() => {
                setForm({ ...form, themeMode: mode })
                const root = document.documentElement
                root.classList.toggle('dark', mode === 'dark')
                try {
                  localStorage.setItem('cig_theme', mode)
                } catch {
                  /* private mode */
                }
              }}
            >
              {mode === 'light' ? t('branding.themeLight') : mode === 'dark' ? t('branding.themeDark') : t('branding.themeSystem')}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">{t('branding.logo')}</label>
            <input
              ref={logoInput}
              type="file"
              accept="image/png,image/svg+xml,image/webp"
              className="input"
              onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)}
            />
            <div className="flex items-center gap-2 mt-2">
              {hasLogo && <img src="/api/branding/logo" alt="logo" className="h-6" />}
              <button type="button" className="btn-secondary !px-3 !py-1 text-xs" onClick={toggleLogo}>
                {hasLogo ? t('branding.remove') : '—'}
              </button>
            </div>
          </div>
          <div>
            <label className="label">{t('branding.favicon')}</label>
            <input
              ref={faviconInput}
              type="file"
              accept="image/png,image/svg+xml,image/x-icon"
              className="input"
              onChange={(e) => setFaviconFile(e.target.files?.[0] ?? null)}
            />
            <div className="flex items-center gap-2 mt-2">
              {hasFavicon && <img src="/api/branding/favicon" alt="favicon" className="h-6 w-6" />}
              <button type="button" className="btn-secondary !px-3 !py-1 text-xs" onClick={toggleFavicon}>
                {hasFavicon ? t('branding.remove') : '—'}
              </button>
            </div>
          </div>
        </div>

        {message !== '' && <p className={`text-sm ${ok ? 'text-green-600' : 'text-red-600'}`}>{message}</p>}

        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={applyLive}>
            <RefreshCw className="h-4 w-4" />
            {t('branding.preview')}
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? t('common.loading') : t('common.save')}
          </button>
        </div>
      </form>

      <aside className="card p-5">
        <p className="label flex items-center gap-2">
          <Palette className="h-4 w-4" />
          {t('branding.preview')}
        </p>
        <div
          className="rounded-xl p-4 space-y-3 border"
          style={{
            background: form.backgroundColor,
            color: form.foregroundColor,
            borderColor: `${form.primaryColor}55`,
          }}
        >
          <div className="flex items-center gap-2">
            {hasLogo ? (
              <img src="/api/branding/logo" alt="logo" className="h-6" />
            ) : (
              <span
                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold text-white"
                style={{ background: form.primaryColor }}
              >
                C1
              </span>
            )}
            <span className="font-semibold text-sm">{form.appName}</span>
          </div>
          <div className="rounded-lg p-3" style={{ background: form.surfaceColor }}>
            <p className="text-xs opacity-70">Card / surface</p>
            <div className="flex gap-2 mt-2">
              <span className="badge text-white" style={{ background: form.primaryColor }}>
                primary
              </span>
              <span className="badge text-white" style={{ background: form.secondaryColor }}>
                secondary
              </span>
              <span className="badge text-white" style={{ background: form.accentColor }}>
                accent
              </span>
            </div>
          </div>
          <button
            type="button"
            className="w-full rounded-lg px-3 py-2 text-white text-sm font-medium"
            style={{ background: form.primaryColor }}
          >
            {t('common.save')}
          </button>
        </div>
      </aside>
    </div>
  )
}
