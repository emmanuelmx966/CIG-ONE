#!/usr/bin/env node
/**
 * CIG ONE — DESTRUCTIVE: drop and recreate the public schema, then migrate
 * and seed. Intended for development and test databases only.
 * Usage: node scripts/db/reset.mjs --force
 */
import { resetSchema, closePool } from '../../packages/core/src/server/db.ts'
import { runMigrations } from '../../packages/core/src/server/migrate.ts'
import { runSeed } from '../../packages/core/src/server/seed.ts'

try {
  process.loadEnvFile()
} catch {
  /* .env is optional here */
}

if (!process.argv.includes('--force') && process.env.NODE_ENV === 'production') {
  console.error('Refusing to reset in production without --force')
  process.exit(1)
}

console.log('resetting schema...')
await resetSchema()
const migrations = await runMigrations({ logger: (line) => console.log(`  ${line}`) })
console.log(`migrations: ${migrations.applied.length} applied`)
const seed = await runSeed({ logger: (line) => console.log(`  ${line}`) })
console.log(`seed: company=${seed.companyCreated} plants=${seed.plantsCreated} permissions=${seed.permissionsCreated}`)
await closePool()
