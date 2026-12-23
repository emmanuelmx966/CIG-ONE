/**
 * Integration test bootstrap (vitest globalSetup, one dedicated process).
 * Resolves the TEST database URL, then resets, migrates and seeds it once
 * per run. The connection pool is closed before returning so the process
 * can exit cleanly.
 */
import { closePool, resetSchema } from '../../packages/core/src/server/db.ts'
import { runMigrations } from '../../packages/core/src/server/migrate.ts'
import { runSeed } from '../../packages/core/src/server/seed.ts'
import path from 'node:path'

export function resolveTestDatabaseUrl(): string {
  if (process.env.CIG_TEST_DATABASE_URL !== undefined && process.env.CIG_TEST_DATABASE_URL !== '') {
    return process.env.CIG_TEST_DATABASE_URL
  }
  if ((process.env.DATABASE_URL ?? '').includes('test')) {
    return process.env.DATABASE_URL as string
  }
  return 'postgres://cigone@127.0.0.1:5433/cigone_test'
}

export default async function setup(): Promise<void> {
  process.env.DATABASE_URL = resolveTestDatabaseUrl()
  console.log(`[integration] test database: ${process.env.DATABASE_URL.replace(/:[^:@/]+@/, ':***@')}`)
  await resetSchema()
  const migrations = await runMigrations({
    dir: path.resolve(process.cwd(), 'migrations'),
    logger: (line) => console.log(`[integration] ${line}`),
  })
  console.log(`[integration] migrations applied: ${migrations.applied.length}`)
  const seed = await runSeed()
  console.log(
    `[integration] seed: company=${seed.companyCreated} plants=${seed.plantsCreated} permissions=${seed.permissionsCreated}`,
  )
  await closePool()
}
