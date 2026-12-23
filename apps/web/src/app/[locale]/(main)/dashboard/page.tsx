import { redirect } from 'next/navigation'
import type { Locale } from '@cig/core'
import { formatMoney, translator } from '@cig/core'
import { getDashboardKpis, salesByMonth, stockValueByPlant } from '@cig/core/server'
import { getSessionUserServer } from '@/lib/session'
import { getSelectedPlant } from '@/lib/plant'
import { BarChart, LineChart } from '@/components/charts'

export const dynamic = 'force-dynamic'

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params
  const locale: Locale = rawLocale === 'en' ? 'en' : 'es'
  const tr = translator(locale)
  const user = await getSessionUserServer('web')
  if (user === null) redirect(`/${locale}/login`)
  const plantId = await getSelectedPlant(user)

  const [kpis, sales, stock] = await Promise.all([
    getDashboardKpis(user, plantId),
    salesByMonth(user, plantId),
    stockValueByPlant(user),
  ])
  const plantCode = plantId !== null ? (user.plants.find((p) => p.id === plantId)?.code ?? null) : null

  const cards = [
    { label: tr('dash.openSalesOrders'), value: String(kpis.openSalesOrders) },
    { label: tr('dash.openProductionOrders'), value: String(kpis.activeProductionOrders) },
    { label: tr('dash.lowStockItems'), value: String(kpis.lowStockItems) },
    { label: tr('dash.openNonconformities'), value: String(kpis.openNonconformities) },
    { label: tr('dash.revenueMonth'), value: formatMoney(kpis.revenueMonth, 'USD', locale) },
    {
      label: tr('dash.qualityPassRate'),
      value: kpis.qualityPassRate === null ? '—' : `${kpis.qualityPassRate}%`,
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">
          {tr('nav.dashboard')}
          {plantCode !== null && <span className="text-foreground/40 text-lg font-normal"> · {plantCode}</span>}
        </h1>
        <p className="text-sm text-foreground/50">
          {tr('auth.welcome')}, {user.fullName}
        </p>
      </div>

      {user.plants.length === 0 && (
        <p className="text-sm text-foreground/50">{tr('dash.noPlantSelected')}</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="card p-4">
            <p className="text-xs uppercase tracking-wide text-foreground/50">{card.label}</p>
            <p className="text-2xl font-semibold mt-2">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-4">
          <p className="text-sm font-medium mb-3">{tr('dash.salesByMonth')}</p>
          <LineChart points={sales} />
        </div>
        <div className="card p-4">
          <p className="text-sm font-medium mb-3">{tr('dash.stockByPlant')}</p>
          <BarChart points={stock} />
        </div>
      </div>
    </div>
  )
}
