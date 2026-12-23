/**
 * CIG ONE — versioned SQL migrator.
 * Files in `migrations/` are applied once, in lexical order, inside a
 * transaction; name + sha256 checksum are recorded in `_migrations`.
 * Re-running is a no-op (idempotent); a modified applied file is an error.
 */
import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { getPool, query, withTransaction } from './db.ts'

export interface MigrationResult {
  applied: string[]
  skipped: string[]
}

export interface MigrationRecord {
  name: string
  checksum: string
  applied_at: Date
}

export const DEFAULT_MIGRATIONS_DIR = path.resolve(process.cwd(), 'migrations')

export async function ensureMigrationsTable(): Promise<void> {
  await getPool().query(`
    CREATE TABLE IF NOT EXISTS _migrations (
      name text PRIMARY KEY,
      checksum text NOT NULL,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `)
}

export async function listAppliedMigrations(): Promise<MigrationRecord[]> {
  await ensureMigrationsTable()
  return query<MigrationRecord>('SELECT name, checksum, applied_at FROM _migrations ORDER BY name')
}

export async function runMigrations(
  opts: { dir?: string; logger?: (line: string) => void } = {},
): Promise<MigrationResult> {
  const log = opts.logger ?? (() => {})
  const dir = opts.dir ?? DEFAULT_MIGRATIONS_DIR
  await ensureMigrationsTable()

  const files = (await readdir(dir))
    .filter((f) => f.endsWith('.sql'))
    .sort()
  if (files.length === 0) {
    throw new Error(`No migration files found in ${dir}`)
  }

  const applied: string[] = []
  const skipped: string[] = []

  for (const file of files) {
    const sql = await readFile(path.join(dir, file), 'utf8')
    const checksum = createHash('sha256').update(sql, 'utf8').digest('hex')
    const existing = await query<{ name: string; checksum: string }>(
      'SELECT name, checksum FROM _migrations WHERE name = $1',
      [file],
    )
    const record = existing[0]
    if (record !== undefined) {
      if (record.checksum !== checksum) {
        throw new Error(
          `Migration ${file} was modified after being applied; refusing to continue. Add a new migration instead.`,
        )
      }
      skipped.push(file)
      continue
    }
    await withTransaction(async (client) => {
      await client.query(sql)
      await client.query('INSERT INTO _migrations (name, checksum) VALUES ($1, $2)', [file, checksum])
    })
    applied.push(file)
    log(`applied: ${file}`)
  }
  return { applied, skipped }
}
