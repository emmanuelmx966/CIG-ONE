#!/usr/bin/env node
/**
 * CIG ONE — apply SQL migrations (idempotent).
 * Usage: node scripts/db/migrate.mjs [--dir /path/to/migrations]
 */
import { runMigrations } from '../../packages/core/src/server/migrate.ts'

try {
  process.loadEnvFile()
} catch {
  /* .env is optional here */
}

const dirArgIndex = process.argv.indexOf('--dir')
const dir = dirArgIndex > 0 ? process.argv[dirArgIndex + 1] : undefined

const result = await runMigrations({ dir, logger: (line) => console.log(`  ${line}`) })
console.log(`migrations: ${result.applied.length} applied, ${result.skipped.length} skipped (already applied)`)
