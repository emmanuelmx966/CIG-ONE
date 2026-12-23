import type { Locale } from '@cig/core'
import { translator } from '@cig/core'
import { query } from '@cig/core/server'

export const dynamic = 'force-dynamic'

export default async function AuditPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ page?: string }>
}) {
  const { locale: rawLocale } = await params
  const { page: pageParam } = await searchParams
  const locale: Locale = rawLocale === 'en' ? 'en' : 'es'
  const tr = translator(locale)
  const page = Math.max(1, Number(pageParam ?? '1') || 1)
  const pageSize = 50

  const [rows, count] = await Promise.all([
    query<{
      id: string
      occurred_at: string
      email: string | null
      module_id: string
      action: string
      entity: string
      entity_id: string | null
      app: string
      ip: string | null
    }>(
      `SELECT a.id, a.occurred_at, u.email, a.module_id, a.action, a.entity, a.entity_id, a.app, a.ip
       FROM audit_log a LEFT JOIN users u ON u.id = a.user_id
       ORDER BY a.occurred_at DESC
       LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}`,
    ),
    query<{ n: number }>('SELECT count(*)::int AS n FROM audit_log'),
  ])
  const total = count[0]?.n ?? 0
  const pages = Math.max(1, Math.ceil(total / pageSize))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-semibold">{tr('admin.audit')}</h1>
        <span className="text-xs text-foreground/50">
          {total} {tr('common.records')}
        </span>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead className="border-b border-foreground/10">
            <tr>
              <th className="th">{tr('reports.generatedAt')}</th>
              <th className="th">{tr('auth.email')}</th>
              <th className="th">{tr('admin.module')}</th>
              <th className="th">{tr('common.actions')}</th>
              <th className="th">{tr('common.code')}</th>
              <th className="th">App</th>
              <th className="th">IP</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-foreground/5 last:border-0">
                <td className="td whitespace-nowrap">
                  {new Date(row.occurred_at).toISOString().slice(0, 19).replace('T', ' ')}
                </td>
                <td className="td">{row.email ?? '—'}</td>
                <td className="td">{row.module_id}</td>
                <td className="td">{row.action}</td>
                <td className="td">
                  {row.entity}
                  {row.entity_id !== null && (
                    <span className="text-foreground/40 text-xs"> {row.entity_id.slice(0, 8)}</span>
                  )}
                </td>
                <td className="td">{row.app}</td>
                <td className="td">{row.ip ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="flex gap-2 justify-end">
          {page > 1 && (
            <a href={`/${locale}/audit?page=${page - 1}`} className="btn-secondary !px-3 !py-1 text-xs">
              {tr('common.prev')}
            </a>
          )}
          <span className="text-xs text-foreground/50 self-center">
            {tr('common.page')} {page} {tr('common.of')} {pages}
          </span>
          {page < pages && (
            <a href={`/${locale}/audit?page=${page + 1}`} className="btn-secondary !px-3 !py-1 text-xs">
              {tr('common.next')}
            </a>
          )}
        </div>
      )}
    </div>
  )
}
