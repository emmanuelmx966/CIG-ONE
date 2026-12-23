import { redirect } from 'next/navigation'
import type { Locale } from '@cig/core'
import { translator } from '@cig/core'
import { REPORTS } from '@cig/core/server'
import { getSessionUserServer } from '@/lib/session'
import { getSelectedPlant } from '@/lib/plant'
import { FileDown, FileSpreadsheet, FileText } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function ReportsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params
  const locale: Locale = rawLocale === 'en' ? 'en' : 'es'
  const tr = translator(locale)
  const user = await getSessionUserServer('web')
  if (user === null) redirect(`/${locale}/login`)
  const plantId = await getSelectedPlant(user)
  const visible = REPORTS.filter((r) => user.permissions.includes(`${r.moduleId}:read`))

  const link = (id: string, format: string): string => {
    const paramsList = new URLSearchParams({ format, locale })
    if (plantId !== null) paramsList.set('plant_id', plantId)
    return `/api/reports/${id}?${paramsList.toString()}`
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{tr('reports.title')}</h1>
        <p className="text-sm text-foreground/50">
          {locale === 'es'
            ? 'Informes en PDF, CSV y Excel, en español e inglés.'
            : 'Reports in PDF, CSV and Excel, in Spanish and English.'}
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {visible.map((report) => (
          <div key={report.id} className="card p-4">
            <p className="font-medium text-sm">{report.label[locale]}</p>
            <p className="text-xs text-foreground/50 mt-1 mb-3">{report.description[locale]}</p>
            <div className="flex gap-2">
              <a href={link(report.id, 'pdf')} className="btn-secondary !px-3 !py-1.5 text-xs">
                <FileText className="h-3.5 w-3.5" /> PDF
              </a>
              <a href={link(report.id, 'csv')} className="btn-secondary !px-3 !py-1.5 text-xs">
                <FileDown className="h-3.5 w-3.5" /> CSV
              </a>
              <a href={link(report.id, 'xlsx')} className="btn-secondary !px-3 !py-1.5 text-xs">
                <FileSpreadsheet className="h-3.5 w-3.5" /> XLSX
              </a>
            </div>
          </div>
        ))}
      </div>
      {visible.length === 0 && <p className="text-foreground/60">{tr('entity.forbidden')}</p>}
    </div>
  )
}
