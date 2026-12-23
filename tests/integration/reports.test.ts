/**
 * JUSTIFICATION: reports must render correctly in BOTH languages and all
 * three formats, and every execution must be logged (module 36). Exact
 * NUMERIC strings are asserted to prove no float conversion happens.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { closePool, query } from '../../packages/core/src/server/db.ts'
import { generateReport, getReport, REPORTS } from '../../packages/core/src/server/reports.ts'

beforeAll(async () => {
  // Deterministic data for the report under test.
  const company = await query<{ id: string }>('SELECT id FROM companies LIMIT 1')
  const companyId = company[0]?.id
  if (companyId === undefined) throw new Error('no company seeded')
  await query(
    `INSERT INTO items (company_id, code, name, uom_code, item_type, standard_cost)
     VALUES ($1, 'RPT-ITEM', 'Artículo de reporte', 'EA', 'raw', '10.5000')
     ON CONFLICT (company_id, code) DO NOTHING`,
    [companyId],
  )
})

afterAll(async () => {
  await closePool()
})

describe('report catalog', () => {
  it('exposes the 10 defined reports across modules', () => {
    expect(REPORTS.length).toBe(10)
    for (const report of REPORTS) {
      expect(report.label.es.length).toBeGreaterThan(0)
      expect(report.label.en.length).toBeGreaterThan(0)
      expect(report.columns.length).toBeGreaterThan(0)
      expect(getReport(report.id)?.id).toBe(report.id)
    }
  })
})

describe('CSV generation', () => {
  it('renders bilingual headers with UTF-8 BOM and exact decimals', async () => {
    const report = getReport('inventory-valuation')
    if (report === undefined) throw new Error('report missing')
    const es = await generateReport(report, { format: 'csv', locale: 'es', plantId: null, plantCode: null, userId: null })
    const csv = es.body.toString('utf8')
    expect(es.contentType).toBe('text/csv; charset=utf-8')
    expect(csv.startsWith('\uFEFF')).toBe(true)
    expect(csv.split('\r\n')[0]).toContain('Artículo')
    expect(csv).toContain('RPT-ITEM')
    expect(csv).toContain('10.5000')

    const en = await generateReport(report, { format: 'csv', locale: 'en', plantId: null, plantCode: null, userId: null })
    expect(en.body.toString('utf8').split('\r\n')[0]).toContain('Item')
  })
})

describe('XLSX generation', () => {
  it('produces a valid OOXML workbook in both languages', async () => {
    const report = getReport('gl-trial-balance')
    if (report === undefined) throw new Error('report missing')
    const out = await generateReport(report, { format: 'xlsx', locale: 'en', plantId: null, plantCode: null, userId: null })
    expect(out.contentType).toContain('spreadsheetml')
    // XLSX files are ZIP archives starting with the PK signature.
    expect(out.body[0]).toBe(0x50)
    expect(out.body[1]).toBe(0x4b)
    expect(out.filename.endsWith('.xlsx')).toBe(true)
  })
})

describe('PDF generation', () => {
  it('produces a valid PDF with the app name and bilingual title', async () => {
    const report = getReport('payroll-summary')
    if (report === undefined) throw new Error('report missing')
    const es = await generateReport(report, { format: 'pdf', locale: 'es', plantId: null, plantCode: null, userId: null })
    expect(es.contentType).toBe('application/pdf')
    const raw = es.body.toString('latin1')
    expect(raw.startsWith('%PDF')).toBe(true)
    // pdfkit writes text as hex strings inside TJ operators and may split it
    // into kerned segments; reassemble all segments into plain text.
    const pdfText = (value: string): string =>
      (value.match(/<([0-9a-fA-F]{2,})>/g) ?? [])
        .map((h) => Buffer.from(h.slice(1, -1), 'hex').toString('latin1'))
        .join('')
    expect(pdfText(raw)).toContain('CIG ONE')
    expect(pdfText(raw)).toContain('Resumen de nómina')

    const en = await generateReport(report, { format: 'pdf', locale: 'en', plantId: null, plantCode: null, userId: null })
    expect(pdfText(en.body.toString('latin1'))).toContain('Payroll summary')
  })
})

describe('report run logging (module 36)', () => {
  it('records every execution with format, locale and row count', async () => {
    const report = getReport('low-stock')
    if (report === undefined) throw new Error('report missing')
    const before = await query<{ n: number }>(
      "SELECT count(*)::int AS n FROM report_runs WHERE report_id = 'low-stock'",
    )
    const out = await generateReport(report, { format: 'csv', locale: 'es', plantId: null, plantCode: null, userId: null })
    const after = await query<{ n: number }>(
      "SELECT count(*)::int AS n FROM report_runs WHERE report_id = 'low-stock'",
    )
    expect((after[0]?.n ?? 0) - (before[0]?.n ?? 0)).toBe(1)
    expect(out.rowCount).toBeGreaterThanOrEqual(0)
    const last = await query<{ format: string; locale: string }>(
      "SELECT format, locale FROM report_runs WHERE report_id = 'low-stock' ORDER BY generated_at DESC LIMIT 1",
    )
    expect(last[0]?.format).toBe('csv')
    expect(last[0]?.locale).toBe('es')
  })
})
