'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Trash2 } from 'lucide-react'
import type { EntityDef, EntityRow, FieldDef, Locale } from '@cig/core'
import { dictEn, dictEs, type DictionaryKey } from '@cig/core/client'
import { StatusBadge } from '@/components/entity-list'

export function EntityForm({
  def,
  locale,
  mode,
  id,
  plantId,
  plants,
  initialRow,
  backHref,
}: {
  def: EntityDef
  locale: Locale
  mode: 'create' | 'edit'
  id: string
  plantId: string | null
  plants: { id: string; code: string; name: string }[]
  initialRow: EntityRow | null
  backHref: string
}) {
  const dict = locale === 'en' ? dictEn : dictEs
  const t = (key: DictionaryKey) => dict[key] ?? key
  const router = useRouter()
  const editableFields = def.fields.filter((f) => f.readOnly !== true)
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {}
    for (const f of editableFields) {
      const raw = initialRow?.[f.name]
      if (raw !== null && raw !== undefined) initial[f.name] = String(raw)
      else if (f.defaultValue !== undefined) initial[f.name] = String(f.defaultValue)
      else initial[f.name] = ''
    }
    if (def.plantScoped && mode === 'create') {
      initial.plant_id = plantId ?? (plants.length === 1 ? (plants[0]?.id ?? '') : '')
    }
    return initial
  })
  const [selectedPlant, setSelectedPlant] = useState<string>(
    def.plantScoped && mode === 'create' ? (plantId ?? '') : '',
  )
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const status = typeof initialRow?.status === 'string' ? initialRow.status : def.workflow?.initial ?? ''

  function set(name: string, value: string): void {
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  async function submit(event: React.FormEvent): Promise<void> {
    event.preventDefault()
    setLoading(true)
    setErrors({})
    setMessage('')
    try {
      const body: Record<string, unknown> = {}
      for (const f of editableFields) {
        const value = values[f.name] ?? ''
        if (value === '' && !f.required) continue
        if (f.type === 'boolean') body[f.name] = value === 'true'
        else if (f.type === 'integer') body[f.name] = Number(value)
        else body[f.name] = value
      }
      if (def.plantScoped && mode === 'create' && selectedPlant !== '') {
        body.plant_id = selectedPlant
      }
      const url =
        mode === 'create' ? `/api/entities/${def.slug}` : `/api/entities/${def.slug}/${id}`
      const res = await fetch(url, {
        method: mode === 'create' ? 'POST' : 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (res.ok) {
        setMessage(t('entity.recordSaved'))
        router.push(`/${locale}/modules/${def.moduleId}/${def.slug}`)
        router.refresh()
        return
      }
      const payload = (await res.json().catch(() => ({}))) as {
        message?: string
        details?: Record<string, string>
      }
      setMessage(payload.message ?? t('error.validation'))
      if (payload.details !== undefined && typeof payload.details === 'object') {
        setErrors(payload.details)
      }
    } catch {
      setMessage(t('error.server'))
    } finally {
      setLoading(false)
    }
  }

  async function remove(): Promise<void> {
    if (!window.confirm(t('common.confirmDelete'))) return
    setLoading(true)
    const res = await fetch(`/api/entities/${def.slug}/${id}`, { method: 'DELETE' })
    if (res.ok) {
      router.push(`/${locale}/modules/${def.moduleId}/${def.slug}`)
      router.refresh()
    } else {
      setMessage(t('error.server'))
      setLoading(false)
    }
  }

  async function transition(to: string): Promise<void> {
    setLoading(true)
    setMessage('')
    const res = await fetch(`/api/entities/${def.slug}/${id}/transition`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ to }),
    })
    if (res.ok) {
      router.refresh()
      const payload = (await res.json().catch(() => ({}))) as { row?: EntityRow }
      if (payload.row !== undefined) router.replace(window.location.href)
    } else {
      const payload = (await res.json().catch(() => ({}))) as { message?: string }
      setMessage(payload.message ?? t('error.server'))
    }
    setLoading(false)
  }

  const transitions = def.workflow?.transitions.filter((tr) => tr.from === status) ?? []

  return (
    <div className="space-y-4 max-w-2xl">
      <div className="flex items-center gap-3">
        <Link href={backHref} className="btn-secondary !px-3 !py-1.5">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="text-xl font-semibold">
          {mode === 'create' ? t('entity.newRecord') : t('entity.editRecord')} — {def.label[locale]}
        </h1>
      </div>

      {status !== '' && (
        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge value={status} />
          {transitions.map((tr) => (
            <button
              key={`${tr.from}-${tr.to}`}
              type="button"
              className="btn-secondary !px-3 !py-1 text-xs"
              disabled={loading}
              onClick={() => transition(tr.to)}
            >
              {tr.label[locale]} → {tr.to.replaceAll('_', ' ')}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={submit} className="card p-5 space-y-4">
        {def.plantScoped && mode === 'create' && (
          <div>
            <label className="label" htmlFor="plant_id">
              {t('common.plant')} *
            </label>
            <select
              id="plant_id"
              className="input"
              value={selectedPlant}
              onChange={(e) => setSelectedPlant(e.target.value)}
              required
            >
              <option value="">—</option>
              {plants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {editableFields
            .filter((f) => f.name !== 'status')
            .map((f) => (
              <div key={f.name} className={f.type === 'text' ? 'sm:col-span-2' : ''}>
                <label className="label" htmlFor={f.name}>
                  {f.label[locale]}
                  {f.required === true ? ' *' : ''}
                </label>
                <FieldInput
                  field={f}
                  locale={locale}
                  value={values[f.name] ?? ''}
                  display={initialRow?.[`${f.name}__display`] !== undefined ? String(initialRow[`${f.name}__display`]) : undefined}
                  onChange={(v) => set(f.name, v)}
                />
                {errors[f.name] !== undefined && <p className="field-error">{errors[f.name]}</p>}
              </div>
            ))}
        </div>

        {message !== '' && <p className="text-sm text-red-600">{message}</p>}

        <div className="flex gap-2 justify-end">
          {mode === 'edit' && (
            <button type="button" className="btn-danger" onClick={remove} disabled={loading}>
              <Trash2 className="h-4 w-4" />
              {t('common.delete')}
            </button>
          )}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? t('common.loading') : t('common.save')}
          </button>
        </div>
      </form>
    </div>
  )
}

export function FieldInput({
  field,
  locale,
  value,
  display,
  onChange,
}: {
  field: FieldDef
  locale: Locale
  value: string
  display?: string | undefined
  onChange: (value: string) => void
}) {
  void locale
  switch (field.type) {
    case 'text':
      return (
        <textarea className="input" rows={3} value={value} onChange={(e) => onChange(e.target.value)} />
      )
    case 'boolean':
      return (
        <select className="input" value={value === 'true' ? 'true' : 'false'} onChange={(e) => onChange(e.target.value)}>
          <option value="false">✗</option>
          <option value="true">✓</option>
        </select>
      )
    case 'enum':
      return (
        <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">—</option>
          {(field.enumValues ?? []).map((v) => (
            <option key={v} value={v}>
              {v.replaceAll('_', ' ')}
            </option>
          ))}
        </select>
      )
    case 'date':
      return <input type="date" className="input" value={value.slice(0, 10)} onChange={(e) => onChange(e.target.value)} />
    case 'datetime':
      return <input type="text" className="input" readOnly value={value} />
    case 'fk':
      return (
        <input
          type="text"
          className="input"
          value={value}
          placeholder={display ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      )
    default:
      return (
        <input
          type={field.type === 'integer' || field.type === 'decimal' ? 'text' : field.type === 'email' ? 'email' : 'text'}
          className="input"
          inputMode={field.type === 'integer' || field.type === 'decimal' ? 'decimal' : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )
  }
}
