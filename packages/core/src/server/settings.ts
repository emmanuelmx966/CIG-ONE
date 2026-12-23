/** CIG ONE — key/value system settings. */
import { exec, query } from './db.ts'

export async function getSetting(key: string): Promise<string | null> {
  const rows = await query<{ value: string }>('SELECT value FROM settings WHERE key = $1', [key])
  return rows[0]?.value ?? null
}

export async function setSetting(key: string, value: string): Promise<void> {
  await exec(
    `INSERT INTO settings (key, value, updated_at) VALUES ($1, $2, now())
     ON CONFLICT (key) DO UPDATE SET value = $2, updated_at = now()`,
    [key, value],
  )
}

export async function getAllSettings(): Promise<Record<string, string>> {
  const rows = await query<{ key: string; value: string }>('SELECT key, value FROM settings ORDER BY key')
  const out: Record<string, string> = {}
  for (const row of rows) out[row.key] = row.value
  return out
}
