/**
 * JUSTIFICATION: visual customization (logo, favicon, colors, theme) must
 * work from the browser without recompiling. This validates persistence,
 * validation (hex colors, mime types, sizes) and asset retrieval.
 */
import { afterAll, describe, expect, it } from 'vitest'
import { closePool, query } from '../../packages/core/src/server/db.ts'
import { BrandingError, getBranding, getBrandingAsset, updateBranding, LOGO_MAX_BYTES } from '../../packages/core/src/server/branding.ts'

const SVG = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><rect width="8" height="8" fill="#123456"/></svg>')

afterAll(async () => {
  await closePool()
})

describe('branding persistence and validation', () => {
  it('returns defaults on a fresh database', async () => {
    const branding = await getBranding()
    expect(branding.appName.length).toBeGreaterThan(0)
    expect(branding.primaryColor).toMatch(/^#[0-9a-f]{6}$/)
    expect(branding.hasLogo).toBe(false)
  })

  it('persists colors, name and theme with lowercase hex normalization', async () => {
    const updated = await updateBranding(
      { appName: 'CIG Test Brand', primaryColor: '#AB34CD', themeMode: 'dark' },
      null,
    )
    expect(updated.appName).toBe('CIG Test Brand')
    expect(updated.primaryColor).toBe('#ab34cd')
    expect(updated.themeMode).toBe('dark')
    const reread = await getBranding()
    expect(reread.appName).toBe('CIG Test Brand')
  })

  it('rejects invalid colors and invalid images', async () => {
    await expect(updateBranding({ primaryColor: 'red' }, null)).rejects.toThrow(BrandingError)
    await expect(updateBranding({ appName: '' }, null)).rejects.toThrow(BrandingError)
    await expect(updateBranding({ logo: { mime: 'text/html', data: new Uint8Array(10) } }, null)).rejects.toThrow(
      BrandingError,
    )
    const tooBig = new Uint8Array(LOGO_MAX_BYTES + 1)
    await expect(updateBranding({ logo: { mime: 'image/png', data: tooBig } }, null)).rejects.toThrow(BrandingError)
  })

  it('stores and serves the logo and favicon binaries', async () => {
    await updateBranding({ logo: { mime: 'image/svg+xml', data: new Uint8Array(SVG) } }, null)
    await updateBranding({ favicon: { mime: 'image/png', data: new Uint8Array([1, 2, 3, 4]) } }, null)
    const logo = await getBrandingAsset('logo')
    expect(logo?.mime).toBe('image/svg+xml')
    expect(Buffer.from(logo?.data ?? []).toString()).toContain('<svg')
    const favicon = await getBrandingAsset('favicon')
    expect(favicon?.mime).toBe('image/png')
    expect((favicon?.data ?? []).byteLength).toBe(4)

    const branding = await getBranding()
    expect(branding.hasLogo).toBe(true)
    expect(branding.hasFavicon).toBe(true)
  })

  it('removes assets when cleared', async () => {
    await updateBranding({ logo: null, favicon: null }, null)
    expect(await getBrandingAsset('logo')).toBeNull()
    expect(await getBrandingAsset('favicon')).toBeNull()
    const branding = await getBranding()
    expect(branding.hasLogo).toBe(false)
  })

  it('records who updated the branding (updated_by)', async () => {
    const rows = await query<{ id: string }>('SELECT id FROM users LIMIT 1')
    const userId = rows[0]?.id ?? null
    await updateBranding({ appName: 'CIG Audited' }, userId)
    const audit = await query<{ updated_by: string | null }>(
      'SELECT updated_by FROM branding_settings WHERE id = $1',
      ['default'],
    )
    expect(audit[0]?.updated_by).toBe(userId)
  })
})
