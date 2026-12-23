/**
 * Per-file setup for integration tests (runs inside the test process):
 * makes sure the pool points at the TEST database.
 */
import { resolveTestDatabaseUrl } from './global-setup.ts'

process.env.DATABASE_URL = resolveTestDatabaseUrl()
