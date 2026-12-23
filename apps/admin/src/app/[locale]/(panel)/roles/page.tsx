import type { Locale } from '@cig/core'
import { translator } from '@cig/core'
import { query } from '@cig/core/server'

export const dynamic = 'force-dynamic'

export default async function RolesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params
  const locale: Locale = rawLocale === 'en' ? 'en' : 'es'
  const tr = translator(locale)
  const roles = await query<{
    code: string
    name_es: string
    name_en: string
    permissions: string[]
  }>(
    `SELECT r.code, r.name_es, r.name_en,
            COALESCE(json_agg(p.code) FILTER (WHERE p.code IS NOT NULL), '[]') AS permissions
     FROM roles r
     LEFT JOIN role_permissions rp ON rp.role_id = r.id
     LEFT JOIN permissions p ON p.id = rp.permission_id
     GROUP BY r.id, r.code, r.name_es, r.name_en
     ORDER BY r.code`,
  )

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{tr('admin.roles')}</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {roles.map((role) => (
          <div key={role.code} className="card p-4">
            <div className="flex items-center justify-between">
              <p className="font-medium text-sm">{locale === 'en' ? role.name_en : role.name_es}</p>
              <code className="text-xs text-foreground/50">{role.code}</code>
            </div>
            <p className="text-xs text-foreground/50 mt-1">
              {tr('admin.grantedPermissions')}: {role.permissions.length}
            </p>
            <details className="mt-2">
              <summary className="text-xs text-primary cursor-pointer">{tr('admin.permissions')}</summary>
              <div className="flex flex-wrap gap-1 mt-2">
                {role.permissions.slice(0, 60).map((code) => (
                  <span key={code} className="badge bg-foreground/10 text-foreground/70 text-[10px]">
                    {code}
                  </span>
                ))}
                {role.permissions.length > 60 && (
                  <span className="badge bg-foreground/10 text-foreground/70 text-[10px]">
                    +{role.permissions.length - 60}
                  </span>
                )}
              </div>
            </details>
          </div>
        ))}
      </div>
    </div>
  )
}
