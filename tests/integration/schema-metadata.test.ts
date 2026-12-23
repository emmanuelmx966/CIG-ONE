/**
 * JUSTIFICATION: the generic API/UI are driven by EntityDef metadata; any
 * drift between metadata and the real PostgreSQL schema breaks list/create
 * for a whole module. This suite introspects information_schema and checks
 * every field of every entity of all 45 modules: type family and NUMERIC
 * precision/scale included.
 */
import { describe, expect, it } from 'vitest'
import { ALL_ENTITIES } from '../../packages/core/src/modules/index.ts'
import { query } from '../../packages/core/src/server/db.ts'


interface ColumnRow {
  column_name: string
  data_type: string
  numeric_precision: number | null
  numeric_scale: number | null
  character_maximum_length: number | null
}

async function columnsOf(table: string): Promise<ColumnRow[]> {
  return query<ColumnRow>(
    `SELECT column_name, data_type, numeric_precision, numeric_scale, character_maximum_length
     FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = $1
     ORDER BY ordinal_position`,
    [table],
  )
}



describe('metadata ↔ schema consistency (all 45 modules)', () => {
  it('every entity table exists', async () => {
    for (const entityDef of ALL_ENTITIES) {
      const cols = await columnsOf(entityDef.table)
      expect(cols.length, `table ${entityDef.table}`).toBeGreaterThan(0)
    }
  })

  it('every EntityDef field maps to a column with the declared type family', async () => {
    for (const entityDef of ALL_ENTITIES) {
      const cols = await columnsOf(entityDef.table)
      const byName = new Map(cols.map((c) => [c.column_name, c]))
      for (const field of entityDef.fields) {
        const column = byName.get(field.name)
        expect(column, `${entityDef.table}.${field.name} missing in schema`).toBeDefined()
        if (column === undefined) continue
        switch (field.type) {
          case 'string':
          case 'text':
          case 'enum':
          case 'fk': // uuid for id-keyed FKs, varchar for code-keyed (uom_code, currency_code)
          case 'email':
            expect(['character varying', 'text', 'uuid'], `${entityDef.table}.${field.name}`).toContain(column.data_type)
            if (field.type !== 'text' && field.type !== 'fk' && column.data_type === 'character varying' && field.maxLength !== undefined) {
              expect(column.character_maximum_length, `${entityDef.table}.${field.name} length`).toBe(field.maxLength)
            }
            break
          case 'integer':
            expect(['integer', 'bigint'], `${entityDef.table}.${field.name}`).toContain(column.data_type)
            break
          case 'decimal': {
            expect(column.data_type, `${entityDef.table}.${field.name} must be NUMERIC`).toBe('numeric')
            const [precision, scale] = field.precision ?? [18, 4]
            expect(column.numeric_precision, `${entityDef.table}.${field.name} precision`).toBe(precision)
            expect(column.numeric_scale, `${entityDef.table}.${field.name} scale`).toBe(scale)
            break
          }
          case 'boolean':
            expect(column.data_type, `${entityDef.table}.${field.name}`).toBe('boolean')
            break
          case 'date':
            expect(column.data_type, `${entityDef.table}.${field.name}`).toBe('date')
            break
          case 'datetime':
            expect(['timestamp with time zone', 'timestamp without time zone'], `${entityDef.table}.${field.name}`).toContain(
              column.data_type,
            )
            break
        }
      }
    }
  })

  it('no FLOAT/REAL/DOUBLE PRECISION column exists anywhere for business tables', async () => {
    const offenders = await query<{ table_name: string; column_name: string; data_type: string }>(
      `SELECT table_name, column_name, data_type FROM information_schema.columns
       WHERE table_schema = 'public'
         AND data_type IN ('real', 'double precision', 'float')
         AND table_name <> '_migrations'`,
    )
    expect(offenders).toEqual([])
  })

  it('scope columns exist where the entity declares them', async () => {
    for (const entityDef of ALL_ENTITIES) {
      const cols = await columnsOf(entityDef.table)
      const names = new Set(cols.map((c) => c.column_name))
      // plantScoped entities MUST filter by plant; non-scoped entities may
      // still carry an optional assignment column (e.g. employees.plant_id).
      if (entityDef.plantScoped) {
        expect(names.has('plant_id'), `${entityDef.table} plant_id`).toBe(true)
      }
      if (entityDef.companyScoped) {
        expect(names.has('company_id'), `${entityDef.table} company_id`).toBe(true)
      }
    }
  })
})
