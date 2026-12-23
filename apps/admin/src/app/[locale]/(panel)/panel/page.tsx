import Link from 'next/link'
import type { Locale } from '@cig/core'
import { APP_VERSION, translator } from '@cig/core'
import { query } from '@cig/core/server'

export const dynamic = 'force-dynamic'

export default async function PanelPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params
  const locale: Locale = rawLocale === 'en' ? 'en' : 'es'
  const tr = translator(locale)

  const [users, plants, roles, auditToday, lastAudit] = await Promise.all([
    query<{ n: number }>('SELECT count(*)::int AS n FROM users'),
    query<{ n: number }>('SELECT count(*)::int AS n FROM plants'),
    query<{ n: number }>('SELECT count(*)::int AS n FROM roles'),
    query<{ n: number }>('SELECT count(*)::int AS n FROM audit_log WHERE occurred_at >= date_trunc(\'day\', now())'),
    query<{ occurred_at: string; module_id: string; action: string; entity: string; email: string | null }>(
      `SELECT a.occurred_at, a.module_id, a.action, a.entity, u.email
       FROM audit_log a LEFT JOIN users u ON u.id = a.user_id
       ORDER BY a.occurred_at DESC LIMIT 8`,
    ),
  ])

  const stats = [
    { label: tr('admin.users'), value: users[0]?.n ?? 0, href: `/${locale}/users` },
    { label: tr('admin.plants'), value: plants[0]?.n ?? 0, href: `/${locale}/plants` },
    { label: tr('admin.roles'), value: roles[0]?.n ?? 0, href: `/${locale}/roles` },
    { label: tr('admin.audit'), value: auditToday[0]?.n ?? 0, href: `/${locale}/audit` },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-semibold">{tr('admin.title')}</h1>
        <span className="badge bg-primary/10 text-primary">
          {tr('admin.version')}: {APP_VERSION}
        </span>
      </div>
      <p className="text-sm text-foreground/50 -mt-4">{tr('admin.portNotice')}</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="card p-4 hover:border-primary/50 transition">
            <p className="text-xs uppercase tracking-wide text-foreground/50">{stat.label}</p>
            <p className="text-2xl font-semibold mt-2">{stat.value}</p>
          </Link>
        ))}
      </div>

      <div className="card p-4">
        <p className="text-sm font-medium mb-3">{tr('admin.audit')}</p>
        <table className="w-full text-sm">
          <tbody>
            {lastAudit.map((entry) => (
              <tr key={`${entry.occurred_at}-${entry.module_id}-${entry.action}-${entry.entity}`} className="border-b border-foreground/5 last:border-0">
                <td className="py-1.5 pr-3 text-foreground/50 whitespace-nowrap">
                  {new Date(entry.occurred_at).toISOString().slice(0, 16).replace('T', ' ')}
                </td>
                <td className="py-1.5 pr-3">{entry.email ?? '—'}</td>
                <td className="py-1.5 pr-3">{entry.module_id}</td>
                <td className="py-1.5 pr-3 text-foreground/60">{entry.action}</td>
                <td className="py-1.5">{entry.entity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
