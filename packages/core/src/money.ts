/**
 * CIG ONE — exact decimal arithmetic.
 * Business values never use JavaScript `number`; they are `Decimal` in code
 * and strings over JSON, mirroring PostgreSQL NUMERIC(p,s).
 */
import Decimal from 'decimal.js'

Decimal.set({ precision: 40, rounding: Decimal.ROUND_HALF_UP })

export { Decimal }

/** Canonical scales (mirror the SQL policy). */
export const SCALES = {
  money: 4,
  quantity: 6,
  percent: 2,
  rate: 6,
} as const

export function toDecimal(value: string | number | Decimal): Decimal {
  if (value instanceof Decimal) return value
  return new Decimal(value)
}

/** Round to the given scale (ROUND_HALF_UP), like NUMERIC(p,s) storage. */
export function quantize(value: string | number | Decimal, scale: number): Decimal {
  return toDecimal(value).toDecimalPlaces(scale, Decimal.ROUND_HALF_UP)
}

/** True when the textual value fits NUMERIC(precision, scale) without rounding. */
export function fitsNumeric(value: string, precision: number, scale: number): boolean {
  const trimmed = value.trim()
  if (trimmed === '') return false
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(trimmed)) return false
  let [intPart = '', fracPart = ''] = trimmed.replace(/^[+-]/, '').split('.')
  if (fracPart.length > scale) return false
  // intPart without leading zeros must fit precision - scale digits
  intPart = intPart.replace(/^0+(?=\d)/, '')
  return intPart.length <= precision - scale
}

export function formatDecimal(value: string | number | Decimal, locale: string, scale?: number): string {
  const d = scale === undefined ? toDecimal(value) : quantize(value, scale)
  const tag = locale === 'es' ? 'es' : 'en'
  return new Intl.NumberFormat(tag, {
    minimumFractionDigits: scale ?? d.decimalPlaces(),
    maximumFractionDigits: scale ?? d.decimalPlaces(),
  }).format(d.toNumber())
}

export function formatMoney(value: string | number | Decimal, currency: string, locale: string): string {
  const tag = locale === 'es' ? 'es' : 'en'
  return new Intl.NumberFormat(tag, { style: 'currency', currency, maximumFractionDigits: 4 }).format(
    quantize(value, SCALES.money).toNumber(),
  )
}

/** Sum of decimal strings, exact. */
export function sum(values: readonly (string | number | Decimal)[]): Decimal {
  return values.reduce<Decimal>((acc, v) => acc.plus(toDecimal(v)), new Decimal(0))
}
