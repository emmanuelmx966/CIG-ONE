/** CIG ONE — audit trail: every write is recorded with before/after values. */
import type { JsonValue } from '../types.ts'
import { exec } from './db.ts'
import { logger } from './logger.ts'

export interface AuditEntry {
  userId: string | null
  plantId: string | null
  moduleId: string
  action: string
  entity: string
  entityId: string | null
  before?: JsonValue | undefined
  after?: JsonValue | undefined
  app: 'web' | 'admin'
  ip?: string | null
}

export async function audit(entry: AuditEntry): Promise<void> {
  try {
    await exec(
      `INSERT INTO audit_log (user_id, plant_id, module_id, action, entity, entity_id, before_data, after_data, app, ip)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9, $10)`,
      [
        entry.userId,
        entry.plantId,
        entry.moduleId,
        entry.action,
        entry.entity,
        entry.entityId,
        entry.before === undefined ? null : JSON.stringify(entry.before),
        entry.after === undefined ? null : JSON.stringify(entry.after),
        entry.app,
        entry.ip ?? null,
      ],
    )
  } catch (err) {
    // Auditing must never break the business transaction; log and continue.
    logger.error('audit insert failed', { entity: entry.entity, action: entry.action, error: String(err) })
  }
}
