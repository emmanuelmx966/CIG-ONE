#!/usr/bin/env node
/**
 * CIG ONE — run idempotent seeders (no user is created; the first admin is
 * created from the browser wizard in the admin panel).
 * Usage: node scripts/db/seed.mjs
 */
import { runSeed } from '../../packages/core/src/server/seed.ts'

try {
  process.loadEnvFile()
} catch {
  /* .env is optional here */
}

const result = await runSeed({ logger: (line) => console.log(`  ${line}`) })
console.log('seed result:', JSON.stringify(result, null, 2))
