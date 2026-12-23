/**
 * JUSTIFICATION: the NUMERIC contract is a hard requirement (no FLOAT/REAL/
 * DOUBLE PRECISION for business data). These tests pin the precision rules
 * the entity layer and reports rely on, in exact Decimal arithmetic.
 */
import { describe, expect, it } from 'vitest'
import {
  Decimal,
  fitsNumeric,
  formatDecimal,
  formatMoney,
  quantize,
  sum,
  toDecimal,
} from '../../packages/core/src/money.ts'

describe('exact decimal arithmetic (NUMERIC policy)', () => {
  it('0.1 + 0.2 is exactly 0.3 (never float 0.30000000000000004)', () => {
    expect(toDecimal('0.1').plus('0.2').toString()).toBe('0.3')
  })

  it('sums large monetary values without precision loss', () => {
    const total = sum(['999999999999.9999', '0.0001', '12345.6789'])
    expect(total.toString()).toBe('1000000012345.6789')
  })

  it('quantizes with ROUND_HALF_UP like NUMERIC(18,4) storage', () => {
    expect(quantize('125.55555', 4).toString()).toBe('125.5556')
    expect(quantize('125.55549', 4).toString()).toBe('125.5555')
    expect(quantize('0.1234565', 6).toString()).toBe('0.123457')
  })

  it('fitsNumeric accepts the NUMERIC(18,4) maximum and rejects overflow', () => {
    expect(fitsNumeric('99999999999999.9999', 18, 4)).toBe(true)  // 14 integer digits = 18-4
    expect(fitsNumeric('100000000000000.0000', 18, 4)).toBe(false) // 15 integer digits > 18-4
    expect(fitsNumeric('125.50000', 18, 4)).toBe(false) // 5 decimals
    expect(fitsNumeric('-12.34', 18, 4)).toBe(true)
    expect(fitsNumeric('abc', 18, 4)).toBe(false)
    expect(fitsNumeric('', 18, 4)).toBe(false)
  })

  it('fitsNumeric for quantities (18,6) and percentages (5,2)', () => {
    expect(fitsNumeric('0.123456', 18, 6)).toBe(true)
    expect(fitsNumeric('0.1234567', 18, 6)).toBe(false)
    expect(fitsNumeric('999.99', 5, 2)).toBe(true)
    expect(fitsNumeric('1000.00', 5, 2)).toBe(false)
    expect(fitsNumeric('99.999', 5, 2)).toBe(false)
  })

  it('formats money and decimals per locale without changing the value', () => {
    expect(formatMoney('1234.5625', 'USD', 'es')).toContain('1234,56')
    expect(formatMoney('1234.5625', 'USD', 'en')).toContain('1,234.56')
    expect(formatDecimal('125.5000', 'es', 4)).toBe('125,5000')
    expect(formatDecimal('125.5000', 'en', 4)).toBe('125.5000')
  })

  it('Decimal comparisons stay exact for 18,4 boundaries', () => {
    expect(new Decimal('999999999999.9999').eq(quantize('999999999999.9999', 4))).toBe(true)
    expect(new Decimal('0.0001').plus('0.0001').toString()).toBe('0.0002')
  })
})
