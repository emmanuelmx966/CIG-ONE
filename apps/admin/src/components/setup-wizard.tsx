'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Check, X } from 'lucide-react'
import type { Locale } from '@cig/core'
import { dictEn, dictEs, type DictionaryKey } from '@cig/core/client'

const STRENGTH_RULES: { key: string; test: (pw: string) => boolean }[] = [
  { key: '12+', test: (pw) => pw.length >= 12 },
  { key: 'A-Z', test: (pw) => /[A-Z]/.test(pw) },
  { key: 'a-z', test: (pw) => /[a-z]/.test(pw) },
  { key: '0-9', test: (pw) => /[0-9]/.test(pw) },
  { key: '#&$', test: (pw) => /[^A-Za-z0-9]/.test(pw) },
]

export function SetupWizard({ locale }: { locale: Locale }) {
  const dict = locale === 'en' ? dictEn : dictEs
  const t = (key: DictionaryKey) => dict[key] ?? key
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')
  const [created, setCreated] = useState(false)
  const [loading, setLoading] = useState(false)

  const strength = useMemo(() => STRENGTH_RULES.map((r) => r.test(password)), [password])
  const strong = strength.every(Boolean)

  async function submit(event: React.FormEvent): Promise<void> {
    event.preventDefault()
    setErrors({})
    setMessage('')
    if (password !== confirm) {
      setErrors({ confirmPassword: t('auth.passwordMismatch') })
      return
    }
    if (!strong) {
      setErrors({ password: t('auth.weakPassword') })
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/setup/admin', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, fullName, password, confirmPassword: confirm }),
      })
      if (res.ok) {
        setCreated(true)
        return
      }
      const body = (await res.json().catch(() => ({}))) as { message?: string; error?: string }
      setMessage(body.message ?? t('error.server'))
      if (body.error === 'setup.adminEmail' || body.error === 'admin.userExists') {
        setErrors({ email: body.message ?? '' })
      }
      if (body.error === 'setup.adminName') {
        setErrors({ fullName: body.message ?? '' })
      }
      if (body.error === 'auth.weakPassword') {
        setErrors({ password: body.message ?? '' })
      }
    } catch {
      setMessage(t('error.server'))
    } finally {
      setLoading(false)
    }
  }

  if (created) {
    return (
      <div className="text-center space-y-4">
        <p className="text-sm text-green-600 font-medium">{t('setup.created')}</p>
        <Link href={`/${locale}/login`} className="btn-primary justify-center w-full">
          {t('auth.login')}
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label" htmlFor="fullName">
          {t('setup.adminName')}
        </label>
        <input
          id="fullName"
          className="input"
          required
          minLength={2}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
        {errors.fullName !== undefined && <p className="field-error">{errors.fullName}</p>}
      </div>
      <div>
        <label className="label" htmlFor="email">
          {t('setup.adminEmail')}
        </label>
        <input
          id="email"
          type="email"
          className="input"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {errors.email !== undefined && <p className="field-error">{errors.email}</p>}
      </div>
      <div>
        <label className="label" htmlFor="password">
          {t('setup.adminPassword')}
        </label>
        <input
          id="password"
          type="password"
          className="input"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <div className="flex gap-2 mt-2 flex-wrap">
          {STRENGTH_RULES.map((rule, i) => (
            <span
              key={rule.key}
              className={`badge ${strength[i] === true ? 'bg-green-100 text-green-800' : 'bg-foreground/10 text-foreground/60'}`}
            >
              {strength[i] === true ? <Check className="h-3 w-3 mr-1" /> : <X className="h-3 w-3 mr-1" />}
              {rule.key}
            </span>
          ))}
        </div>
        {errors.password !== undefined && <p className="field-error">{errors.password}</p>}
      </div>
      <div>
        <label className="label" htmlFor="confirm">
          {t('auth.confirmPassword')}
        </label>
        <input
          id="confirm"
          type="password"
          className="input"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        {errors.confirmPassword !== undefined && <p className="field-error">{errors.confirmPassword}</p>}
      </div>
      {message !== '' && <p className="text-sm text-red-600">{message}</p>}
      <button type="submit" className="btn-primary w-full justify-center" disabled={loading || !strong}>
        {loading ? t('common.loading') : t('setup.createAdmin')}
      </button>
    </form>
  )
}
