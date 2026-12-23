import type { Locale } from '@cig/core'
import { translator } from '@cig/core'
import { query } from '@cig/core/server'

export const dynamic = 'force-dynamic'

export default async function PlantsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params
  const locale: Locale = rawLocale === 'en' ? 'en' : 'es'
  const tr = translator(locale)
  const plants = await query<{
    code: string
    name: string
    city: string | null
    timezone: string
    is_active: boolean
    company_code: string
    users: number
  }>(
    `SELECT p.code, p.name, p.city, p.timezone, p.is_active, c.code AS company_code,
            (SELECT count(*)::int FROM user_plants up WHERE up.plant_id = p.id) AS users
     FROM plants p JOIN companies c ON c.id = p.company_id
     ORDER BY p.code`,
  )

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{tr('admin.plants')}</h1>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[560px]">
          <thead className="border-b border-foreground/10">
            <tr>
              <th className="th">{tr('admin.plantCode')}</th>
              <th className="th">{tr('common.name')}</th>
              <th className="th">{'City'}</th>
              <th className="th">Timezone</th>
              <th className="th">{tr('admin.users')}</th>
              <th className="th">{tr('common.code')}</th>
              <th className="th">{tr('admin.isActive')}</th>
            </tr>
          </thead>
          <tbody>
            {plants.map((plant) => (
              <tr key={plant.code} className="border-b border-foreground/5 last:border-0">
                <td className="td font-medium">{plant.code}</td>
                <td className="td">{plant.name}</td>
                <td className="td">{plant.city ?? '—'}</td>
                <td className="td">{plant.timezone}</td>
                <td className="td">{plant.users}</td>
                <td className="td">{plant.company_code}</td>
                <td className="td">{plant.is_active ? '✓' : '✗'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
