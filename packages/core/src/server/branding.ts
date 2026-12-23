/**
 * CIG ONE — dynamic branding (logo, favicon, colors, theme) stored in
 * PostgreSQL and injected as CSS variables by the apps at request time.
 */
import type { BrandingSettings } from '../types.ts'
import { DEFAULT_BRANDING } from '../types.ts'
import { exec, query } from './db.ts'
import type { DictionaryKey } from '../i18n/es.ts'

export type ThemeMode = 'light' | 'dark' | 'system'

export interface BrandingUpdate {
  appName?: string
  primaryColor?: string
  secondaryColor?: string
  accentColor?: string
  backgroundColor?: string
  surfaceColor?: string
  foregroundColor?: string
  themeMode?: ThemeMode
  logo?: { mime: string; data: Uint8Array } | null
  favicon?: { mime: string; data: Uint8Array } | null
}

interface BrandingRow {
  app_name: string
  logo_mime: string | null
  favicon_mime: string | null
  primary_color: string
  secondary_color: string
  accent_color: string
  background_color: string
  surface_color: string
  foreground_color: string
  theme_mode: string
}

const HEX_RE = /^#[0-9a-fA-F]{6}$/

export const LOGO_MAX_BYTES = 2 * 1024 * 1024
export const FAVICON_MAX_BYTES = 512 * 1024
const LOGO_MIMES = new Set(['image/png', 'image/svg+xml', 'image/webp'])
const FAVICON_MIMES = new Set(['image/png', 'image/svg+xml', 'image/x-icon', 'image/vnd.microsoft.icon'])

export class BrandingError extends Error {
  readonly key: DictionaryKey
  constructor(key: DictionaryKey) {
    super(key)
    this.key = key
  }
}

export async function getBranding(): Promise<BrandingSettings> {
  const rows = await query<BrandingRow>('SELECT * FROM branding_settings WHERE id = $1', ['default'])
  const row = rows[0]
  if (row === undefined) return DEFAULT_BRANDING
  return {
    appName: row.app_name,
    primaryColor: row.primary_color,
    secondaryColor: row.secondary_color,
    accentColor: row.accent_color,
    backgroundColor: row.background_color,
    surfaceColor: row.surface_color,
    foregroundColor: row.foreground_color,
    themeMode: (row.theme_mode === 'dark' || row.theme_mode === 'system' ? row.theme_mode : 'light'),
    hasLogo: row.logo_mime !== null,
    hasFavicon: row.favicon_mime !== null,
  }
}

function requireHex(value: string, key: DictionaryKey): string {
  if (!HEX_RE.test(value)) throw new BrandingError(key)
  return value.toLowerCase()
}

export async function updateBranding(
  update: BrandingUpdate,
  updatedBy: string | null,
): Promise<BrandingSettings> {
  const sets: string[] = []
  const values: unknown[] = []
  let idx = 0

  const add = (column: string, value: unknown): void => {
    idx += 1
    sets.push(`${column} = $${idx}`)
    values.push(value)
  }

  if (update.appName !== undefined) {
    const trimmed = update.appName.trim()
    if (trimmed.length < 1 || trimmed.length > 100) throw new BrandingError('branding.appName')
    add('app_name', trimmed)
  }
  if (update.primaryColor !== undefined) add('primary_color', requireHex(update.primaryColor, 'branding.invalidColor'))
  if (update.secondaryColor !== undefined)
    add('secondary_color', requireHex(update.secondaryColor, 'branding.invalidColor'))
  if (update.accentColor !== undefined) add('accent_color', requireHex(update.accentColor, 'branding.invalidColor'))
  if (update.backgroundColor !== undefined)
    add('background_color', requireHex(update.backgroundColor, 'branding.invalidColor'))
  if (update.surfaceColor !== undefined)
    add('surface_color', requireHex(update.surfaceColor, 'branding.invalidColor'))
  if (update.foregroundColor !== undefined)
    add('foreground_color', requireHex(update.foregroundColor, 'branding.invalidColor'))
  if (update.themeMode !== undefined) add('theme_mode', update.themeMode)

  if (update.logo !== undefined) {
    if (update.logo === null) {
      add('logo_mime', null)
      add('logo_data', null)
    } else {
      if (!LOGO_MIMES.has(update.logo.mime) || update.logo.data.byteLength > LOGO_MAX_BYTES) {
        throw new BrandingError('branding.invalidImage')
      }
      add('logo_mime', update.logo.mime)
      add('logo_data', Buffer.from(update.logo.data))
    }
  }
  if (update.favicon !== undefined) {
    if (update.favicon === null) {
      add('favicon_mime', null)
      add('favicon_data', null)
    } else {
      if (!FAVICON_MIMES.has(update.favicon.mime) || update.favicon.data.byteLength > FAVICON_MAX_BYTES) {
        throw new BrandingError('branding.invalidImage')
      }
      add('favicon_mime', update.favicon.mime)
      add('favicon_data', Buffer.from(update.favicon.data))
    }
  }

  if (sets.length > 0) {
    idx += 1
    await exec(
      `UPDATE branding_settings SET ${sets.join(', ')}, updated_at = now(), updated_by = $${idx}
       WHERE id = 'default'`,
      [...values, updatedBy],
    )
  }
  return getBranding()
}

export async function getBrandingAsset(
  kind: 'logo' | 'favicon',
): Promise<{ mime: string; data: Buffer } | null> {
  const column = kind === 'logo' ? 'logo' : 'favicon'
  const rows = await query<{ mime: string; data: Buffer }>(
    `SELECT ${column}_mime AS mime, ${column}_data AS data FROM branding_settings WHERE id = 'default'`,
  )
  const row = rows[0]
  if (row === undefined || row.mime === null || row.data === null) return null
  return { mime: row.mime, data: row.data }
}

export const DEFAULT_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><rect width="64" height="64" rx="14" fill="#1d4ed8"/><text x="32" y="41" font-family="Arial, sans-serif" font-size="26" font-weight="bold" fill="#ffffff" text-anchor="middle">C1</text></svg>`
