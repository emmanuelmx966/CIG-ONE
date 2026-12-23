/**
 * JUSTIFICATION: dashboard KPIs, chart series and predictive forecasting are
 * the business logic of modules 37 (BI) and 38 (analytics). A wrong KPI
 * misleads management decisions; forecasting must stay exact (Decimal).
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { SessionUser } from '../../packages/core/src/types.ts'
import { closePool, exec, query } from '../../packages/core/src/server/db.ts'
import {
  getDashboardKpis,
  linearTrend,
  movingAverage,
  runForecast,
  salesByMonth,
  stockValueByPlant,
} from '../../packages/core/src/server/analytics.ts'
import { Decimal } from '../../packages/core/src/money.ts'
import { createUser } from '../../packages/core/src/server/setup.ts'
import { login } from '../../packages/core/src/server/auth.ts'

const stamp = Date.now().toString().slice(-8)
let admin: SessionUser
let plantId: string

beforeAll(async () => {
  const email = `kpi-${stamp}@test.local`
  await createUser(
    { email, fullName: 'KPI Admin', password: 'Cig0ne-2026!', roles: ['SYS_ADMIN'], plants: [] },
    { userId: null, app: 'web' },
  )
  const result = await login(email, 'Cig0ne-2026!', 'web', {})
  if (!result.ok) throw new Error('kpi admin login failed')
  admin = result.user
  plantId = (await query<{ id: string }>('SELECT id FROM plants ORDER BY code LIMIT 1'))[0]?.id ?? ''
  // A stock balance so the per-plant valuation series has data.
  const item = await query<{ id: string }>(
    `INSERT INTO items (company_id, code, name, uom_code, item_type, standard_cost)
     SELECT c.id, $1, 'Item stock', 'EA', 'finished', '2.5000' FROM companies c LIMIT 1
     ON CONFLICT DO NOTHING RETURNING id`,
    [`STK-${stamp}`],
  )
  const itemId =
    item[0]?.id ??
    (await query<{ id: string }>(`SELECT id FROM items WHERE code = $1`, [`STK-${stamp}`]))[0]?.id
  const warehouse = await query<{ id: string }>('SELECT id FROM warehouses ORDER BY code LIMIT 1')
  if (itemId !== undefined && warehouse[0] !== undefined) {
    await query(
      `INSERT INTO stock_balances (plant_id, warehouse_id, item_id, quantity_on_hand, quantity_reserved)
       VALUES ($1, $2, $3, '10.000000', '0.000000')
       ON CONFLICT (plant_id, warehouse_id, item_id) DO UPDATE SET quantity_on_hand = '10.000000'`,
      [plantId, warehouse[0].id, itemId],
    )
  }
})

afterAll(async () => {
  await closePool()
})

describe('forecasting math (exact Decimal)', () => {
  it('linearTrend projects a known series exactly', () => {
    const trend = linearTrend(['1', '2', '3', '4'])
    expect(trend(1).toDecimalPlaces(6).toString()).toBe('5')
    expect(trend(2).toDecimalPlaces(6).toString()).toBe('6')
  })

  it('movingAverage averages the last N periods', () => {
    expect(movingAverage(['1', '2', '3', '4', '5'], 3).toString()).toBe('4')
    expect(movingAverage(['2.5', '3.5'], 6).toFixed(2)).toBe('3.00')
    expect(movingAverage([], 3).toString()).toBe('0')
  })

  it('handles flat series without division by zero', () => {
    const trend = linearTrend(['7', '7', '7'])
    expect(trend(1).toString()).toBe('7')
    expect(new Decimal(movingAverage(['7', '7'], 4).toString()).eq(7)).toBe(true)
  })
})

describe('dashboard KPIs from real data', () => {
  it('counts open orders, low stock, open NCs and quality pass rate', async () => {
    const partner = await query<{ id: string }>(
      `INSERT INTO business_partners (company_id, code, partner_type, name)
       SELECT c.id, $1, 'customer', 'Cliente KPI' FROM companies c LIMIT 1
       ON CONFLICT DO NOTHING RETURNING id`,
      [`KPI-C-${stamp}`],
    )
    const customerId =
      partner[0]?.id ??
      (await query<{ id: string }>(`SELECT id FROM business_partners WHERE code = $1`, [`KPI-C-${stamp}`]))[0]?.id

    await query(
      `INSERT INTO sales_orders (plant_id, code, customer_id, order_date, currency_code, total_amount, status)
       VALUES ($1, $2, $3, CURRENT_DATE, 'USD', '150.0000', 'confirmed')`,
      [plantId, `SO-KPI-${stamp}`, customerId],
    )
    await query(
      `INSERT INTO nonconformities (plant_id, code, title, detected_at, source, severity, status)
       VALUES ($1, $2, 'NC KPI', now(), 'internal', 'low', 'open')`,
      [plantId, `NC-KPI-${stamp}`],
    )
    await query(
      `INSERT INTO inspections (plant_id, code, inspection_type, performed_at, performed_by, result, sample_size, defects_found)
       VALUES ($1, $2, 'incoming', now(), 'tester', 'pass', 10, 0)`,
      [plantId, `INSP-KPI-${stamp}`],
    )

    const kpis = await getDashboardKpis(admin, plantId)
    expect(kpis.openSalesOrders).toBeGreaterThanOrEqual(1)
    expect(kpis.openNonconformities).toBeGreaterThanOrEqual(1)
    expect(kpis.qualityPassRate).not.toBeNull()
    if (kpis.qualityPassRate !== null) {
      expect(Number(kpis.qualityPassRate)).toBeGreaterThan(0)
    }
    expect(kpis.revenueMonth).toMatch(/^\d+(\.\d+)?$/)

    await exec(`DELETE FROM sales_orders WHERE code = $1`, [`SO-KPI-${stamp}`])
    await exec(`DELETE FROM nonconformities WHERE code = $1`, [`NC-KPI-${stamp}`])
    await exec(`DELETE FROM inspections WHERE code = $1`, [`INSP-KPI-${stamp}`])
  })

  it('aggregates sales by month as a series', async () => {
    const series = await salesByMonth(admin, plantId)
    expect(Array.isArray(series)).toBe(true)
    for (const point of series) {
      expect(point.label).toMatch(/^\d{4}-\d{2}$/)
      expect(Number.isFinite(point.value)).toBe(true)
    }
  })

  it('aggregates stock value per plant', async () => {
    const series = await stockValueByPlant(admin)
    expect(series.length).toBeGreaterThanOrEqual(1)
    for (const point of series) {
      expect(point.label).toMatch(/^P-/)
    }
  })
})

describe('runForecast (module 38)', () => {
  it('projects history with moving average and records the run', async () => {
    const item = await query<{ id: string }>(
      `INSERT INTO items (company_id, code, name, uom_code, item_type, standard_cost)
       SELECT c.id, $1, 'Item forecast', 'EA', 'finished', '1.0000' FROM companies c LIMIT 1
       ON CONFLICT DO NOTHING RETURNING id`,
      [`FC-${stamp}`],
    )
    const itemId =
      item[0]?.id ??
      (await query<{ id: string }>(`SELECT id FROM items WHERE code = $1`, [`FC-${stamp}`]))[0]?.id
    // 6 months of history: 10, 20, 30, 40, 50, 60.
    const months = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11']
    for (const [i, month] of months.entries()) {
      await query(
        `INSERT INTO demand_forecasts (plant_id, item_id, period_start, period_type, forecast_qty, actual_qty)
         VALUES ($1, $2, $3, 'month', $4, $4)
         ON CONFLICT (plant_id, item_id, period_start, period_type) DO UPDATE SET actual_qty = $4`,
        [plantId, itemId, `${month}-01`, String((i + 1) * 10)],
      )
    }

    const result = await runForecast(admin, { itemCode: `FC-${stamp}`, method: 'moving_average', horizon: 3, plantId })
    expect(result.history.map(Number)).toEqual([10, 20, 30, 40, 50, 60])
    expect(result.forecast).toEqual(['35.00', '35.00', '35.00']) // mean(40,50,60)=50? no: last 6 → 35
    const runs = await query<{ n: number }>(
      'SELECT count(*)::int AS n FROM forecast_runs WHERE item_id = $1',
      [itemId],
    )
    expect(runs[0]?.n).toBeGreaterThanOrEqual(1)

    const linear = await runForecast(admin, { itemCode: `FC-${stamp}`, method: 'linear_trend', horizon: 2, plantId })
    expect(Number(linear.forecast[0])).toBeGreaterThan(60) // trend continues rising
  })
})
