/**
 * CIG ONE — report engine: bilingüal PDF/CSV/XLSX generation over SQL
 * queries. Every run is recorded in report_runs (module 36).
 * NUMERIC values stay exact strings in CSV/XLSX; PDF renders localized text.
 */
import PDFDocument from 'pdfkit'
import ExcelJS from 'exceljs'
import type { Bilingual, Locale } from '../types.ts'
import { APP_NAME } from '../version.ts'
import { exec, query } from './db.ts'
import { formatDecimal } from '../money.ts'

export interface ReportColumn {
  key: string
  label: Bilingual
  align?: 'left' | 'right'
}

export type ReportRow = Record<string, string | number | null>

export interface ReportDef {
  id: string
  moduleId: string
  label: Bilingual
  description: Bilingual
  plantScoped: boolean
  columns: ReportColumn[]
  run(plantId: string | null): Promise<ReportRow[]>
}

const PLANT_FILTER = (alias: string): string => `${alias}.plant_id = $1`

export const REPORTS: readonly ReportDef[] = [
  {
    id: 'inventory-valuation',
    moduleId: 'inventory',
    label: { es: 'Valorización de inventario', en: 'Inventory valuation' },
    description: { es: 'Existencias por artículo valorizadas a costo estándar.', en: 'On-hand stock per item valued at standard cost.' },
    plantScoped: true,
    columns: [
      { key: 'code', label: { es: 'Artículo', en: 'Item' } },
      { key: 'name', label: { es: 'Nombre', en: 'Name' } },
      { key: 'qty', label: { es: 'Cantidad', en: 'Quantity' }, align: 'right' },
      { key: 'standard_cost', label: { es: 'Costo estándar', en: 'Standard cost' }, align: 'right' },
      { key: 'value', label: { es: 'Valor total', en: 'Total value' }, align: 'right' },
    ],
    async run(plantId) {
      const sql = `SELECT i.code, i.name, COALESCE(SUM(sb.quantity_on_hand), 0)::text AS qty,
                     i.standard_cost::text AS standard_cost,
                     (COALESCE(SUM(sb.quantity_on_hand), 0) * i.standard_cost)::text AS value
                   FROM items i
                   LEFT JOIN stock_balances sb ON sb.item_id = i.id
                     ${plantId !== null ? `AND ${PLANT_FILTER('sb')}` : ''}
                   GROUP BY i.id, i.code, i.name, i.standard_cost
                   ORDER BY value DESC`
      return query<ReportRow>(sql, plantId !== null ? [plantId] : [])
    },
  },
  {
    id: 'low-stock',
    moduleId: 'inventory',
    label: { es: 'Stock bajo', en: 'Low stock' },
    description: { es: 'Artículos con disponible menor o igual a 5.', en: 'Items with available quantity of 5 or less.' },
    plantScoped: true,
    columns: [
      { key: 'code', label: { es: 'Artículo', en: 'Item' } },
      { key: 'plant', label: { es: 'Planta', en: 'Plant' } },
      { key: 'warehouse', label: { es: 'Almacén', en: 'Warehouse' } },
      { key: 'on_hand', label: { es: 'Disponible', en: 'On hand' }, align: 'right' },
      { key: 'reserved', label: { es: 'Reservado', en: 'Reserved' }, align: 'right' },
    ],
    async run(plantId) {
      const sql = `SELECT i.code, pl.code AS plant, w.code AS warehouse,
                     sb.quantity_on_hand::text AS on_hand, sb.quantity_reserved::text AS reserved
                   FROM stock_balances sb
                   JOIN items i ON i.id = sb.item_id
                   JOIN plants pl ON pl.id = sb.plant_id
                   JOIN warehouses w ON w.id = sb.warehouse_id
                   WHERE sb.quantity_on_hand - sb.quantity_reserved <= 5
                     ${plantId !== null ? `AND ${PLANT_FILTER('sb')}` : ''}
                   ORDER BY i.code`
      return query<ReportRow>(sql, plantId !== null ? [plantId] : [])
    },
  },
  {
    id: 'sales-summary',
    moduleId: 'sales-orders',
    label: { es: 'Resumen de ventas', en: 'Sales summary' },
    description: { es: 'Pedidos de venta por mes (cantidad e importe).', en: 'Sales orders per month (count and amount).' },
    plantScoped: true,
    columns: [
      { key: 'month', label: { es: 'Mes', en: 'Month' } },
      { key: 'orders', label: { es: 'Pedidos', en: 'Orders' }, align: 'right' },
      { key: 'total', label: { es: 'Importe', en: 'Amount' }, align: 'right' },
    ],
    async run(plantId) {
      const sql = `SELECT to_char(o.order_date, 'YYYY-MM') AS month, count(*)::text AS orders,
                     COALESCE(SUM(o.total_amount), 0)::text AS total
                   FROM sales_orders o
                   WHERE o.status <> 'cancelled'
                     ${plantId !== null ? `AND ${PLANT_FILTER('o')}` : ''}
                   GROUP BY 1 ORDER BY 1 DESC`
      return query<ReportRow>(sql, plantId !== null ? [plantId] : [])
    },
  },
  {
    id: 'ar-outstanding',
    moduleId: 'accounts-receivable',
    label: { es: 'Cuentas por cobrar pendientes', en: 'Outstanding receivables' },
    description: { es: 'Facturas emitidas con saldo pendiente por cliente.', en: 'Issued invoices with outstanding balance per customer.' },
    plantScoped: false,
    columns: [
      { key: 'customer', label: { es: 'Cliente', en: 'Customer' } },
      { key: 'code', label: { es: 'Factura', en: 'Invoice' } },
      { key: 'due_date', label: { es: 'Vencimiento', en: 'Due date' } },
      { key: 'total', label: { es: 'Total', en: 'Total' }, align: 'right' },
      { key: 'outstanding', label: { es: 'Pendiente', en: 'Outstanding' }, align: 'right' },
    ],
    async run() {
      return query<ReportRow>(
        `SELECT bp.name AS customer, ai.code, to_char(ai.due_date, 'YYYY-MM-DD') AS due_date,
                ai.total::text AS total, (ai.total - ai.paid_amount)::text AS outstanding
         FROM ar_invoices ai JOIN business_partners bp ON bp.id = ai.customer_id
         WHERE ai.status IN ('issued', 'partially_paid')
         ORDER BY ai.due_date NULLS LAST`,
      )
    },
  },
  {
    id: 'ap-outstanding',
    moduleId: 'accounts-payable',
    label: { es: 'Cuentas por pagar pendientes', en: 'Outstanding payables' },
    description: { es: 'Facturas de proveedores con saldo pendiente.', en: 'Supplier invoices with outstanding balance.' },
    plantScoped: false,
    columns: [
      { key: 'supplier', label: { es: 'Proveedor', en: 'Supplier' } },
      { key: 'code', label: { es: 'Factura', en: 'Invoice' } },
      { key: 'due_date', label: { es: 'Vencimiento', en: 'Due date' } },
      { key: 'total', label: { es: 'Total', en: 'Total' }, align: 'right' },
      { key: 'outstanding', label: { es: 'Pendiente', en: 'Outstanding' }, align: 'right' },
    ],
    async run() {
      return query<ReportRow>(
        `SELECT bp.name AS supplier, ai.code, to_char(ai.due_date, 'YYYY-MM-DD') AS due_date,
                ai.total::text AS total, (ai.total - ai.paid_amount)::text AS outstanding
         FROM ap_invoices ai JOIN business_partners bp ON bp.id = ai.supplier_id
         WHERE ai.status IN ('issued', 'partially_paid')
         ORDER BY ai.due_date NULLS LAST`,
      )
    },
  },
  {
    id: 'gl-trial-balance',
    moduleId: 'general-ledger',
    label: { es: 'Balanza de comprobación', en: 'Trial balance' },
    description: { es: 'Saldos de cuentas contables con asientos registrados.', en: 'Account balances from posted journal entries.' },
    plantScoped: false,
    columns: [
      { key: 'code', label: { es: 'Cuenta', en: 'Account' } },
      { key: 'name', label: { es: 'Nombre', en: 'Name' } },
      { key: 'debit', label: { es: 'Debe', en: 'Debit' }, align: 'right' },
      { key: 'credit', label: { es: 'Haber', en: 'Credit' }, align: 'right' },
      { key: 'balance', label: { es: 'Saldo', en: 'Balance' }, align: 'right' },
    ],
    async run() {
      return query<ReportRow>(
        `SELECT a.code, a.name, COALESCE(SUM(l.debit), 0)::text AS debit,
                COALESCE(SUM(l.credit), 0)::text AS credit,
                (COALESCE(SUM(l.debit), 0) - COALESCE(SUM(l.credit), 0))::text AS balance
         FROM gl_accounts a
         LEFT JOIN gl_journal_lines l ON l.account_id = a.id
         LEFT JOIN gl_journal_entries e ON e.id = l.journal_entry_id AND e.status = 'posted'
         GROUP BY a.id, a.code, a.name ORDER BY a.code`,
      )
    },
  },
  {
    id: 'payroll-summary',
    moduleId: 'payroll',
    label: { es: 'Resumen de nómina', en: 'Payroll summary' },
    description: { es: 'Ejecuciones de nómina con bruto, deducciones y neto.', en: 'Payroll runs with gross, deductions and net.' },
    plantScoped: false,
    columns: [
      { key: 'code', label: { es: 'Nómina', en: 'Run' } },
      { key: 'period', label: { es: 'Período', en: 'Period' } },
      { key: 'status', label: { es: 'Estado', en: 'Status' } },
      { key: 'gross', label: { es: 'Bruto', en: 'Gross' }, align: 'right' },
      { key: 'deductions', label: { es: 'Deducciones', en: 'Deductions' }, align: 'right' },
      { key: 'net', label: { es: 'Neto', en: 'Net' }, align: 'right' },
    ],
    async run() {
      return query<ReportRow>(
        `SELECT code, to_char(period_start, 'YYYY-MM-DD') || ' → ' || to_char(period_end, 'YYYY-MM-DD') AS period,
                status, total_gross::text AS gross, total_deductions::text AS deductions, total_net::text AS net
         FROM payroll_runs ORDER BY period_start DESC`,
      )
    },
  },
  {
    id: 'quality-inspections',
    moduleId: 'quality',
    label: { es: 'Inspecciones de calidad', en: 'Quality inspections' },
    description: { es: 'Inspecciones con tipo, resultado y defectos.', en: 'Inspections with type, result and defects.' },
    plantScoped: true,
    columns: [
      { key: 'code', label: { es: 'Inspección', en: 'Inspection' } },
      { key: 'plant', label: { es: 'Planta', en: 'Plant' } },
      { key: 'inspection_type', label: { es: 'Tipo', en: 'Type' } },
      { key: 'performed_at', label: { es: 'Fecha', en: 'Date' } },
      { key: 'result', label: { es: 'Resultado', en: 'Result' } },
      { key: 'defects_found', label: { es: 'Defectos', en: 'Defects' }, align: 'right' },
    ],
    async run(plantId) {
      const sql = `SELECT i.code, pl.code AS plant, i.inspection_type,
                     to_char(i.performed_at, 'YYYY-MM-DD HH24:MI') AS performed_at,
                     i.result, COALESCE(i.defects_found, 0)::text AS defects_found
                   FROM inspections i JOIN plants pl ON pl.id = i.plant_id
                   ${plantId !== null ? `WHERE ${PLANT_FILTER('i')}` : ''}
                   ORDER BY i.performed_at DESC`
      return query<ReportRow>(sql, plantId !== null ? [plantId] : [])
    },
  },
  {
    id: 'nonconformities-summary',
    moduleId: 'nonconformities',
    label: { es: 'No conformidades', en: 'Nonconformities' },
    description: { es: 'No conformidades por estado y severidad.', en: 'Nonconformities by status and severity.' },
    plantScoped: true,
    columns: [
      { key: 'code', label: { es: 'NC', en: 'NC' } },
      { key: 'plant', label: { es: 'Planta', en: 'Plant' } },
      { key: 'title', label: { es: 'Título', en: 'Title' } },
      { key: 'severity', label: { es: 'Severidad', en: 'Severity' } },
      { key: 'status', label: { es: 'Estado', en: 'Status' } },
      { key: 'detected_at', label: { es: 'Detectada', en: 'Detected' } },
    ],
    async run(plantId) {
      const sql = `SELECT n.code, pl.code AS plant, n.title, n.severity, n.status,
                     to_char(n.detected_at, 'YYYY-MM-DD') AS detected_at
                   FROM nonconformities n JOIN plants pl ON pl.id = n.plant_id
                   ${plantId !== null ? `WHERE ${PLANT_FILTER('n')}` : ''}
                   ORDER BY n.detected_at DESC`
      return query<ReportRow>(sql, plantId !== null ? [plantId] : [])
    },
  },
  {
    id: 'stock-movements',
    moduleId: 'inventory',
    label: { es: 'Movimientos de inventario', en: 'Stock movements' },
    description: { es: 'Últimos movimientos con costo y referencia.', en: 'Latest movements with cost and reference.' },
    plantScoped: true,
    columns: [
      { key: 'moved_at', label: { es: 'Fecha', en: 'Date' } },
      { key: 'item', label: { es: 'Artículo', en: 'Item' } },
      { key: 'movement_type', label: { es: 'Tipo', en: 'Type' } },
      { key: 'quantity', label: { es: 'Cantidad', en: 'Quantity' }, align: 'right' },
      { key: 'unit_cost', label: { es: 'Costo', en: 'Cost' }, align: 'right' },
      { key: 'reference', label: { es: 'Referencia', en: 'Reference' } },
    ],
    async run(plantId) {
      const sql = `SELECT to_char(sm.moved_at, 'YYYY-MM-DD HH24:MI') AS moved_at, i.code AS item,
                     sm.movement_type, sm.quantity::text AS quantity, sm.unit_cost::text AS unit_cost, sm.reference
                   FROM stock_movements sm JOIN items i ON i.id = sm.item_id
                   ${plantId !== null ? `WHERE ${PLANT_FILTER('sm')}` : ''}
                   ORDER BY sm.moved_at DESC LIMIT 500`
      return query<ReportRow>(sql, plantId !== null ? [plantId] : [])
    },
  },
]

export function getReport(id: string): ReportDef | undefined {
  return REPORTS.find((r) => r.id === id)
}

export interface GenerateOptions {
  format: 'csv' | 'xlsx' | 'pdf'
  locale: Locale
  plantId: string | null
  plantCode: string | null
  userId: string | null
}

export interface GeneratedReport {
  body: Buffer
  contentType: string
  filename: string
  rowCount: number
}

function csvEscape(value: string): string {
  if (value.includes('"') || value.includes(',') || value.includes('\n')) {
    return `"${value.replaceAll('"', '""')}"`
  }
  return value
}

function buildCsv(def: ReportDef, rows: ReportRow[], locale: Locale): string {
  const header = def.columns.map((c) => csvEscape(c.label[locale])).join(',')
  const lines = rows.map((row) =>
    def.columns
      .map((c) => {
        const value = row[c.key]
        return value === null || value === undefined ? '' : csvEscape(String(value))
      })
      .join(','),
  )
  return `\uFEFF${[header, ...lines].join('\r\n')}\r\n`
}

async function buildXlsx(def: ReportDef, rows: ReportRow[], locale: Locale): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook()
  workbook.creator = APP_NAME
  const sheet = workbook.addWorksheet(def.label[locale].slice(0, 30))
  sheet.columns = def.columns.map((c) => ({
    header: c.label[locale],
    key: c.key,
    width: 22,
    // Exactness over convenience: NUMERIC values stay text in spreadsheets.
  }))
  for (const row of rows) {
    sheet.addRow(def.columns.map((c) => row[c.key] ?? ''))
  }
  sheet.getRow(1).font = { bold: true }
  const buffer = await workbook.xlsx.writeBuffer()
  return Buffer.from(buffer)
}

function buildPdf(def: ReportDef, rows: ReportRow[], locale: Locale, plantCode: string | null): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const landscape = def.columns.length > 5
    const doc = new PDFDocument({ size: 'A4', layout: landscape ? 'landscape' : 'portrait', margin: 36, compress: false })
    const chunks: Buffer[] = []
    doc.on('data', (chunk: Buffer) => chunks.push(chunk))
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.on('error', reject)

    const width = doc.page.width - 72
    const title = def.label[locale]
    const generatedLabel = locale === 'es' ? 'Generado' : 'Generated'
    const plantLabel = locale === 'es' ? 'Planta' : 'Plant'
    const rowsLabel = locale === 'es' ? 'registros' : 'records'

    doc.font('Helvetica-Bold', 16).text(APP_NAME, 36, 36)
    doc.font('Helvetica-Bold', 12).text(title, 36, 58)
    doc.font('Helvetica', 9).fillColor('#555')
    doc.text(
      `${generatedLabel}: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC` +
        (plantCode !== null ? ` — ${plantLabel}: ${plantCode}` : '') +
        ` — ${rows.length} ${rowsLabel}`,
      36,
      76,
    )
    doc.fillColor('#000')

    const colWidth = width / def.columns.length
    let y = 100
    const drawHeader = (): void => {
      doc.font('Helvetica-Bold', 8.5).fillColor('#ffffff')
      doc.rect(36, y - 2, width, 18).fill('#1d4ed8')
      let x = 36
      for (const column of def.columns) {
        doc.text(column.label[locale], x + 4, y + 2, { width: colWidth - 8 })
        x += colWidth
      }
      doc.fillColor('#000').font('Helvetica', 8.5)
      y += 22
    }
    drawHeader()

    let zebra = false
    for (const row of rows) {
      if (y > doc.page.height - 60) {
        doc.addPage()
        y = 48
        drawHeader()
      }
      if (zebra) {
        doc.rect(36, y - 3, width, 16).fill('#f1f5f9')
      }
      let x = 36
      for (const column of def.columns) {
        const value = row[column.key]
        const text = value === null || value === undefined ? '' : String(value)
        const isDecimalish = /^-?\d+(\.\d+)?$/.test(text) && column.align === 'right'
        const rendered = isDecimalish ? formatDecimal(text, locale) : text
        if (column.align === 'right') {
          const w = colWidth - 8
          doc.text(rendered, x + 4, y, { width: w, align: 'right' })
        } else {
          doc.text(rendered.slice(0, 42), x + 4, y, { width: colWidth - 8 })
        }
        x += colWidth
      }
      zebra = !zebra
      y += 16
    }
    doc.end()
  })
}

export async function generateReport(def: ReportDef, opts: GenerateOptions): Promise<GeneratedReport> {
  const rows = await def.run(opts.plantId)
  let body: Buffer
  let contentType: string
  switch (opts.format) {
    case 'csv':
      body = Buffer.from(buildCsv(def, rows, opts.locale), 'utf8')
      contentType = 'text/csv; charset=utf-8'
      break
    case 'xlsx':
      body = await buildXlsx(def, rows, opts.locale)
      contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      break
    case 'pdf':
      body = await buildPdf(def, rows, opts.locale, opts.plantCode)
      contentType = 'application/pdf'
      break
  }
  const filename = `${def.id}-${new Date().toISOString().slice(0, 10)}.${opts.format}`

  try {
    await exec(
      `INSERT INTO report_runs (user_id, report_id, format, locale, parameters, row_count)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6)`,
      [opts.userId, def.id, opts.format, opts.locale, JSON.stringify({ plantId: opts.plantId }), rows.length],
    )
  } catch {
    /* reporting must not fail because the run log could not be written */
  }
  return { body, contentType, filename, rowCount: rows.length }
}
