'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react'
import type { EntityDef, EntityRow, FieldDef, Locale } from '@cig/core'
import { dictEn, dictEs, type DictionaryKey } from '@cig/core/client'

interface ListResponse {
  rows: EntityRow[]
  total: number
  page: number
  pageSize: number
}

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-foreground/10 text-foreground/70',
  new: 'bg-foreground/10 text-foreground/70',
  planned: 'bg-foreground/10 text-foreground/70',
  pending: 'bg-amber-100 text-amber-800',
  open: 'bg-amber-100 text-amber-800',
  requested: 'bg-amber-100 text-amber-800',
  reported: 'bg-amber-100 text-amber-800',
  review: 'bg-amber-100 text-amber-800',
  enrolled: 'bg-amber-100 text-amber-800',
  todo: 'bg-amber-100 text-amber-800',
  loading: 'bg-amber-100 text-amber-800',
  approved: 'bg-blue-100 text-blue-800',
  released: 'bg-blue-100 text-blue-800',
  posted: 'bg-blue-100 text-blue-800',
  issued: 'bg-blue-100 text-blue-800',
  sent: 'bg-blue-100 text-blue-800',
  active: 'bg-blue-100 text-blue-800',
  confirmed: 'bg-blue-100 text-blue-800',
  in_progress: 'bg-blue-100 text-blue-800',
  running: 'bg-blue-100 text-blue-800',
  assigned: 'bg-blue-100 text-blue-800',
  qualified: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  done: 'bg-green-100 text-green-800',
  closed: 'bg-green-100 text-green-800',
  paid: 'bg-green-100 text-green-800',
  received: 'bg-green-100 text-green-800',
  delivered: 'bg-green-100 text-green-800',
  pass: 'bg-green-100 text-green-800',
  won: 'bg-green-100 text-green-800',
  hired: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  rejected: 'bg-red-100 text-red-800',
  obsolete: 'bg-red-100 text-red-800',
  lost: 'bg-red-100 text-red-800',
  failed: 'bg-red-100 text-red-800',
  fail: 'bg-red-100 text-red-800',
}

export function StatusBadge({ value }: { value: string }) {
  const cls = STATUS_COLORS[value] ?? 'bg-foreground/10 text-foreground/70'
  return <span className={`badge ${cls}`}>{value.replaceAll('_', ' ')}</span>
}

function renderCell(field: FieldDef, row: EntityRow): string {
  const value = row[field.name]
  if (value === null || value === undefined) return '—'
  if (field.type === 'boolean') return value === true ? '✓' : '✗'
  if (field.type === 'decimal') return String(value)
  return String(value)
}

export function EntityList({
  def,
  locale,
  canWrite,
  plantId,
  backHref,
}: {
  def: EntityDef
  locale: Locale
  canWrite: boolean
  plantId: string | null
  backHref: string
}) {
  const dict = locale === 'en' ? dictEn : dictEs
  const t = (key: DictionaryKey) => dict[key] ?? key
  const router = useRouter()
  const [data, setData] = useState<ListResponse | null>(null)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const listFields = def.fields.filter((f) => f.listVisible).slice(0, 8)
  const statusField = def.fields.find((f) => f.name === 'status')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: '20' })
      if (q.trim() !== '') params.set('q', q.trim())
      if (status !== '') params.set('status', status)
      if (def.plantScoped && plantId !== null) params.set('plant_id', plantId)
      const res = await fetch(`/api/entities/${def.slug}?${params.toString()}`)
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { message?: string }
        setError(body.message ?? t('error.server'))
        setData(null)
        return
      }
      setData((await res.json()) as ListResponse)
    } catch {
      setError(t('error.server'))
    } finally {
      setLoading(false)
    }
  }, [def.slug, def.plantScoped, page, plantId, q, status, t])

  useEffect(() => {
    void load()
  }, [load])

  const total = data?.total ?? 0
  const pages = Math.max(1, Math.ceil(total / (data?.pageSize ?? 20)))
  const detailHref = (id: string): string => {
    const base = `/${locale}/modules/${def.moduleId}/${def.slug}/${id}`
    return base
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <Link href={backHref} className="btn-secondary !px-3 !py-1.5">
          <ChevronLeft className="h-4 w-4" />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-semibold truncate">{def.label[locale]}</h1>
        </div>
        {canWrite && def.readOnly !== true && (
          <Link href={`/${locale}/modules/${def.moduleId}/${def.slug}/new`} className="btn-primary">
            <Plus className="h-4 w-4" />
            {t('entity.newRecord')}
          </Link>
        )}
      </div>

      <div className="flex gap-2 flex-wrap items-center">
        <div className="relative">
          <Search className="h-4 w-4 absolute left-2.5 top-2.5 text-foreground/40" />
          <input
            className="input !pl-8 w-56"
            placeholder={t('common.search')}
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPage(1)
            }}
          />
        </div>
        {statusField !== undefined && statusField.enumValues !== undefined && (
          <select
            className="input w-44"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setPage(1)
            }}
          >
            <option value="">{t('common.status')}: —</option>
            {statusField.enumValues.map((v) => (
              <option key={v} value={v}>
                {v.replaceAll('_', ' ')}
              </option>
            ))}
          </select>
        )}
        <span className="text-xs text-foreground/50">
          {total} {t('common.records')}
        </span>
      </div>

      {error !== '' && <p className="text-sm text-red-600">{error}</p>}

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead className="border-b border-foreground/10">
            <tr>
              {listFields.map((f) => (
                <th key={f.name} className="th">
                  {f.label[locale]}
                </th>
              ))}
              {statusField !== undefined && <th className="th">{t('common.status')}</th>}
              <th className="th" />
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={listFields.length + 2} className="td text-center py-6 text-foreground/50">
                  {t('common.loading')}
                </td>
              </tr>
            )}
            {!loading && data !== null && data.rows.length === 0 && (
              <tr>
                <td colSpan={listFields.length + 2} className="td text-center py-6 text-foreground/50">
                  {t('common.noData')}
                </td>
              </tr>
            )}
            {!loading &&
              data?.rows.map((row) => {
                const id = typeof row.id === 'string' ? row.id : ''
                return (
                  <tr
                    key={id}
                    className="border-b border-foreground/5 last:border-0 hover:bg-foreground/[0.03] cursor-pointer"
                    onClick={() => router.push(detailHref(id))}
                  >
                    {listFields.map((f) => (
                      <td key={f.name} className="td max-w-48 truncate">
                        {f.type === 'fk' && row[`${f.name}__display`] !== undefined && row[`${f.name}__display`] !== null
                          ? String(row[`${f.name}__display`])
                          : renderCell(f, row)}
                      </td>
                    ))}
                    {statusField !== undefined && (
                      <td className="td">
                        {typeof row.status === 'string' ? <StatusBadge value={row.status} /> : '—'}
                      </td>
                    )}
                    <td className="td text-right text-foreground/40">›</td>
                  </tr>
                )
              })}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="flex items-center gap-2 justify-end text-sm">
          <button
            type="button"
            className="btn-secondary !px-3 !py-1.5"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-foreground/60">
            {t('common.page')} {page} {t('common.of')} {pages}
          </span>
          <button
            type="button"
            className="btn-secondary !px-3 !py-1.5"
            disabled={page >= pages}
            onClick={() => setPage((p) => p + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  )
}
