'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Locale } from '@cig/core'
import { dictEn, dictEs, type DictionaryKey } from '@cig/core/client'

export function LoginForm({ locale }: { locale: Locale }) {
  const dict = locale === 'en' ? dictEn : dictEs
  const t = (key: DictionaryKey) => dict[key] ?? key
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      if (res.ok) {
        const data = (await res.json()) as { user?: { locale?: string } }
        const target = data.user?.locale === 'en' ? 'en' : locale
        router.push(`/${target}/dashboard`)
        router.refresh()
        return
      }
      const body = (await res.json().catch(() => ({}))) as { message?: string }
      setError(body.message ?? t('auth.invalidCredentials'))
    } catch {
      setError(t('error.server'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">
          {t('auth.email')}
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          className="input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div>
        <label className="label" htmlFor="password">
          {t('auth.password')}
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          className="input"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      {error !== '' && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" className="btn-primary w-full justify-center" disabled={loading}>
        {loading ? t('common.loading') : t('auth.login')}
      </button>
    </form>
  )
}
