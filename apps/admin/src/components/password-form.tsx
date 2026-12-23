'use client'

import { useState } from 'react'
import type { Locale } from '@cig/core'
import { dictEn, dictEs, type DictionaryKey } from '@cig/core/client'

export function PasswordForm({ locale }: { locale: Locale }) {
  const dict = locale === 'en' ? dictEn : dictEs
  const t = (key: DictionaryKey) => dict[key] ?? key
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [message, setMessage] = useState('')
  const [ok, setOk] = useState(false)
  const [loading, setLoading] = useState(false)

  async function submit(event: React.FormEvent): Promise<void> {
    event.preventDefault()
    setMessage('')
    if (next !== confirm) {
      setMessage(t('auth.passwordMismatch'))
      setOk(false)
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      })
      const body = (await res.json().catch(() => ({}))) as { message?: string }
      setOk(res.ok)
      setMessage(res.ok ? t('auth.passwordChanged') : (body.message ?? t('error.server')))
      if (res.ok) {
        setCurrent('')
        setNext('')
        setConfirm('')
      }
    } catch {
      setOk(false)
      setMessage(t('error.server'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label" htmlFor="current">
          {t('auth.currentPassword')}
        </label>
        <input
          id="current"
          type="password"
          className="input"
          autoComplete="current-password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          required
        />
      </div>
      <div>
        <label className="label" htmlFor="next">
          {t('auth.newPassword')}
        </label>
        <input
          id="next"
          type="password"
          className="input"
          autoComplete="new-password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          required
        />
      </div>
      <div>
        <label className="label" htmlFor="confirm">
          {t('auth.confirmPassword')}
        </label>
        <input
          id="confirm"
          type="password"
          className="input"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
        />
      </div>
      {message !== '' && <p className={`text-sm ${ok ? 'text-green-600' : 'text-red-600'}`}>{message}</p>}
      <button type="submit" className="btn-primary" disabled={loading}>
        {loading ? t('common.loading') : t('common.save')}
      </button>
    </form>
  )
}
