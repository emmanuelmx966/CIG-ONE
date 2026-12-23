/**
 * CIG ONE — PostgreSQL connection pool (server only).
 * The only database engine is PostgreSQL 19; `pg` returns NUMERIC as string,
 * which the entity layer converts to Decimal.
 */
import pg from 'pg'
import type { PoolClient, QueryResultRow } from 'pg'

// DATE (OID 1082) must stay the literal 'YYYY-MM-DD' string: parsing it into a
// local-time Date silently shifts days around midnight and across timezones.
pg.types.setTypeParser(1082, (val: string) => val)

let pool: pg.Pool | undefined

export function getPool(): pg.Pool {
  if (pool === undefined) {
    const connectionString = process.env.DATABASE_URL
    if (connectionString === undefined || connectionString === '') {
      throw new Error('DATABASE_URL is not configured (see .env.example)')
    }
    pool = new pg.Pool({ connectionString, max: 10, idleTimeoutMillis: 30_000 })
  }
  return pool
}

export async function query<T extends QueryResultRow>(sql: string, params: unknown[] = []): Promise<T[]> {
  const result = await getPool().query<T>(sql, params)
  return result.rows
}

/** INSERT/UPDATE/DELETE affected-row count (query() only returns rows). */
export async function exec(sql: string, params: unknown[] = []): Promise<number> {
  const result = await getPool().query(sql, params)
  return result.rowCount ?? 0
}

export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect()
  try {
    await client.query('BEGIN')
    const out = await fn(client)
    await client.query('COMMIT')
    return out
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

/** For tests and `db:reset` only — destroys and recreates the public schema. */
export async function resetSchema(): Promise<void> {
  await query('DROP SCHEMA public CASCADE')
  await query('CREATE SCHEMA public')
  await query('GRANT ALL ON SCHEMA public TO current_user')
}

export async function closePool(): Promise<void> {
  if (pool !== undefined) {
    await pool.end()
    pool = undefined
  }
}
