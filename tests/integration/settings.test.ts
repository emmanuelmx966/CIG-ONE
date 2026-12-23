/**
 * JUSTIFICATION: settings back the installer state (setup_complete) and the
 * default locale; get/set must round-trip and be idempotent.
 */
import { afterAll, describe, expect, it } from 'vitest'
import { closePool } from '../../packages/core/src/server/db.ts'
import { getAllSettings, getSetting, setSetting } from '../../packages/core/src/server/settings.ts'

afterAll(async () => {
  await closePool()
})

describe('system settings', () => {
  it('round-trips a value and overwrites on set', async () => {
    await setSetting(`test-${Date.now()}`, 'first')
    const key = `kpi-key-${Date.now()}`
    await setSetting(key, 'first')
    expect(await getSetting(key)).toBe('first')
    await setSetting(key, 'second')
    expect(await getSetting(key)).toBe('second')
  })

  it('returns null for unknown keys', async () => {
    expect(await getSetting('no-such-key-xyz')).toBeNull()
  })

  it('getAllSettings returns a record including seeded keys', async () => {
    const all = await getAllSettings()
    expect(all['default_locale']).toBe('es')
    expect(all['company_code']).toBe('CIG-MFG')
    expect(typeof all['setup_complete']).toBe('string')
  })
})
