/**
 * CIG ONE — dashboard KPIs, chart series and predictive forecasting
 * (modules 37/38). All aggregations in SQL; forecasting in exact Decimal.
 */
import { Decimal } from '../money.ts'
import type { SessionUser } from '../types.ts'
import { accessiblePlantIds, canAccessPlant } from './rbac.ts'
import { exec, query } from './db.ts'
import { ApiError } from './http.ts'

function plantFilter(user: SessionUser, plantId: string | null, alias: string): { sql: string; params: unknown[] } {
  const allowed = accessiblePlantIds(user)
  const params: unknown[] = []
  if (plantId !== null) {
    if (!canAccessPlant(user, plantId)) throw new ApiError(403, 'error.forbidden')
    params.push(plantId)
    return { sql: `AND ${alias}.plant_id = $1`, params }
  }
  if (allowed !== null) {
    if (allowed.length === 0) return { sql: 'AND false', params }
    params.push(allowed)
    return { sql: `AND ${alias}.plant_id = ANY($1)`, params }
  }
  return { sql: '', params }
}

export interface DashboardKpis {
  openSalesOrders: number
  activeProductionOrders: number
  lowStockItems: number
  openNonconformities: number
  revenueMonth: string
  qualityPassRate: string | null
}

export async function getDashboardKpis(user: SessionUser, plantId: string | null): Promise<DashboardKpis> {
  const pf = plantFilter(user, plantId, 't')

  const [sales, production, lowStock, ncs, revenue, quality] = await Promise.all([
    query<{ n: number }>(
      `SELECT count(*)::int AS n FROM sales_orders t
       WHERE t.status IN ('draft', 'approved', 'confirmed', 'shipped') ${pf.sql}`,
      pf.params,
    ),
    query<{ n: number }>(
      `SELECT count(*)::int AS n FROM production_orders t
       WHERE t.status IN ('released', 'in_progress') ${pf.sql}`,
      pf.params,
    ),
    query<{ n: number }>(
      `SELECT count(*)::int AS n FROM stock_balances t
       WHERE t.quantity_on_hand - t.quantity_reserved <= 5 ${pf.sql}`,
      pf.params,
    ),
    query<{ n: number }>(
      `SELECT count(*)::int AS n FROM nonconformities t
       WHERE t.status <> 'closed' ${pf.sql}`,
      pf.params,
    ),
    query<{ total: string }>(
      `SELECT COALESCE(SUM(t.total), 0)::text AS total FROM ar_invoices t
       WHERE t.status <> 'cancelled' AND t.invoice_date >= date_trunc('month', now())`,
    ),
    query<{ pass: number; total: number }>(
      `SELECT count(*) FILTER (WHERE t.result = 'pass')::int AS pass, count(*)::int AS total
       FROM inspections t WHERE true ${pf.sql}`,
      pf.params,
    ),
  ])

  const qRow = quality[0]
  const passRate =
    qRow !== undefined && qRow.total > 0
      ? new Decimal(qRow.pass).times(100).div(qRow.total).toDecimalPlaces(1).toString()
      : null

  return {
    openSalesOrders: sales[0]?.n ?? 0,
    activeProductionOrders: production[0]?.n ?? 0,
    lowStockItems: lowStock[0]?.n ?? 0,
    openNonconformities: ncs[0]?.n ?? 0,
    revenueMonth: revenue[0]?.total ?? '0',
    qualityPassRate: passRate,
  }
}

export interface SeriesPoint {
  label: string
  value: number
}

export async function salesByMonth(user: SessionUser, plantId: string | null): Promise<SeriesPoint[]> {
  const pf = plantFilter(user, plantId, 't')
  const rows = await query<{ month: string; total: string }>(
    `SELECT to_char(date_trunc('month', t.order_date), 'YYYY-MM') AS month,
            COALESCE(SUM(t.total_amount), 0)::text AS total
     FROM sales_orders t
     WHERE t.order_date >= date_trunc('month', now()) - interval '11 months'
       AND t.status <> 'cancelled' ${pf.sql}
     GROUP BY 1 ORDER BY 1`,
    pf.params,
  )
  return rows.map((r) => ({ label: r.month, value: Number(r.total) }))
}

export async function stockValueByPlant(user: SessionUser): Promise<SeriesPoint[]> {
  const allowed = accessiblePlantIds(user)
  const rows = await query<{ plant: string; value: string }>(
    `SELECT pl.code AS plant, COALESCE(SUM(sb.quantity_on_hand * i.standard_cost), 0)::text AS value
     FROM plants pl
     JOIN stock_balances sb ON sb.plant_id = pl.id
     JOIN items i ON i.id = sb.item_id
     ${allowed !== null ? 'WHERE pl.id = ANY($1)' : ''}
     GROUP BY pl.code ORDER BY pl.code`,
    allowed ?? [],
  )
  return rows.map((r) => ({ label: r.plant, value: Number(r.value) }))
}

// ---------------------------------------------------------------------------
// Predictive forecasting (module 38)
// ---------------------------------------------------------------------------

export interface ForecastPoint {
  period: number
  value: Decimal
}

/** Least-squares linear trend over Decimal values. */
export function linearTrend(values: readonly string[]): (n: number) => Decimal {
  const n = new Decimal(values.length)
  const zero = new Decimal(0)
  const sumX = values.reduce<Decimal>((acc, _v, i) => acc.plus(i), zero)
  const sumY = values.reduce<Decimal>((acc, v) => acc.plus(v), new Decimal(0))
  // sum(X*Y) and sum(X^2): multiply FIRST, then accumulate.
  const sumXY = values.reduce<Decimal>((acc, v, i) => acc.plus(new Decimal(i).times(v)), new Decimal(0))
  const sumXX = values.reduce<Decimal>((acc, _v, i) => acc.plus(new Decimal(i).times(i)), new Decimal(0))
  const denom = n.times(sumXX).minus(sumX.times(sumX))
  const slope = denom.isZero() ? new Decimal(0) : n.times(sumXY).minus(sumX.times(sumY)).div(denom)
  const intercept = sumY.minus(slope.times(sumX)).div(n)
  return (ahead: number) => {
    const x = n.minus(1).plus(ahead)
    return intercept.plus(slope.times(x))
  }
}

/** Simple moving average of the last `window` values. */
export function movingAverage(values: readonly string[], window: number): Decimal {
  const recent = values.slice(-window)
  if (recent.length === 0) return new Decimal(0)
  return recent.reduce<Decimal>((acc, v) => acc.plus(v), new Decimal(0)).div(recent.length)
}

export interface ForecastResult {
  itemId: string | null
  method: 'moving_average' | 'linear_trend'
  horizon: number
  history: string[]
  forecast: string[]
}

export async function runForecast(
  user: SessionUser,
  input: { itemCode?: string; method: 'moving_average' | 'linear_trend'; horizon: number; plantId: string | null },
): Promise<ForecastResult> {
  let itemId: string | null = null
  if (input.itemCode !== undefined && input.itemCode !== '') {
    const rows = await query<{ id: string }>('SELECT id FROM items WHERE code = $1', [input.itemCode])
    itemId = rows[0]?.id ?? null
    if (itemId === null) throw new ApiError(404, 'error.notFound')
  }

  const conditions: string[] = ['t.actual_qty IS NOT NULL', "t.period_type = 'month'"]
  const values: unknown[] = []
  if (itemId !== null) {
    values.push(itemId)
    conditions.push(`t.item_id = $${values.length}`)
  }
  if (input.plantId !== null) {
    if (!canAccessPlant(user, input.plantId)) throw new ApiError(403, 'error.forbidden')
    values.push(input.plantId)
    conditions.push(`t.plant_id = $${values.length}`)
  } else {
    const allowed = accessiblePlantIds(user)
    if (allowed !== null && allowed.length === 0) {
      conditions.push('false')
    } else if (allowed !== null) {
      values.push(allowed)
      conditions.push(`t.plant_id = ANY($${values.length})`)
    }
  }

  const rows = await query<{ value: string }>(
    `SELECT t.actual_qty::text AS value
     FROM demand_forecasts t
     WHERE ${conditions.join(' AND ')}
     ORDER BY t.period_start ASC LIMIT 36`,
    values,
  )
  const history = rows.map((r) => r.value)
  const forecast: string[] = []
  if (input.method === 'moving_average') {
    const avg = movingAverage(history, 6)
    for (let i = 1; i <= input.horizon; i += 1) forecast.push(avg.toFixed(2))
  } else {
    const trend = linearTrend(history)
    for (let i = 1; i <= input.horizon; i += 1) forecast.push(trend(i).toDecimalPlaces(2).toString())
  }

  await exec(
    `INSERT INTO forecast_runs (plant_id, item_id, method, horizon, result, computed_at)
     VALUES ($1, $2, $3, $4, $5::jsonb, now())`,
    [
      input.plantId,
      itemId,
      input.method,
      input.horizon,
      JSON.stringify({ history, forecast }),
    ],
  )
  return { itemId, method: input.method, horizon: input.horizon, history, forecast }
}
