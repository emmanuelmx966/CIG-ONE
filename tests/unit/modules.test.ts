/**
 * JUSTIFICATION: all 45 modules are driven by metadata (navigation,
 * permissions, generic CRUD, forms). Structural drift — duplicate slugs,
 * missing bilingual labels, invalid sort fields — breaks the whole system
 * silently; these tests fail fast before any code touches the database.
 */
import { describe, expect, it } from 'vitest'
import { ALL_ENTITIES, allPermissionCodes, getEntity, getModule, MODULES } from '../../packages/core/src/modules/index.ts'

const SPEC_MODULE_IDS = [
  'production-planning', 'plm', 'production-orders', 'shop-floor', 'aps', 'subcontracting',
  'purchasing', 'inventory', 'wms', 'logistics', 'demand',
  'general-ledger', 'accounts-receivable', 'accounts-payable', 'cost-accounting', 'fixed-assets', 'treasury',
  'sales-orders', 'crm', 'billing', 'pricing',
  'payroll', 'hcm', 'recruiting', 'training', 'attendance',
  'quality', 'nonconformities', 'metrology', 'compliance', 'ehs',
  'preventive-maintenance', 'corrective-maintenance', 'fleet', 'mro',
  'reports', 'bi', 'analytics', 'projects', 'document-management', 'workflow', 'mdm',
  'multi-plant', 'security', 'audit',
]

describe('module registry (45 modules)', () => {
  it('contains exactly the 45 modules required by the specification', () => {
    expect(MODULES).toHaveLength(45)
    expect([...MODULES].map((m) => m.id).sort()).toEqual([...SPEC_MODULE_IDS].sort())
  })

  it('module ids and entity slugs are unique', () => {
    const ids = MODULES.map((m) => m.id)
    expect(new Set(ids).size).toBe(45)
    const slugs = ALL_ENTITIES.map((e) => e.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('every entity belongs to an existing module and matches its moduleId', () => {
    for (const entityDef of ALL_ENTITIES) {
      const mod = getModule(entityDef.moduleId)
      expect(mod, entityDef.slug).toBeDefined()
      expect(mod?.entities.some((e) => e.slug === entityDef.slug), entityDef.slug).toBe(true)
    }
  })

  it('every module and entity label is non-empty in both languages', () => {
    for (const mod of MODULES) {
      expect(mod.name.es.length, `${mod.id}.name.es`).toBeGreaterThan(0)
      expect(mod.name.en.length, `${mod.id}.name.en`).toBeGreaterThan(0)
      expect(mod.description.es.length, `${mod.id}.desc.es`).toBeGreaterThan(0)
      expect(mod.description.en.length, `${mod.id}.desc.en`).toBeGreaterThan(0)
    }
    for (const entityDef of ALL_ENTITIES) {
      expect(entityDef.label.es.length, `${entityDef.slug}.label.es`).toBeGreaterThan(0)
      expect(entityDef.label.en.length, `${entityDef.slug}.label.en`).toBeGreaterThan(0)
    }
  })

  it('every field has a bilingual label and valid metadata', () => {
    for (const entityDef of ALL_ENTITIES) {
      for (const field of entityDef.fields) {
        expect(field.label.es.length, `${entityDef.slug}.${field.name}.es`).toBeGreaterThan(0)
        expect(field.label.en.length, `${entityDef.slug}.${field.name}.en`).toBeGreaterThan(0)
        if (field.type === 'decimal') {
          expect(field.precision, `${entityDef.slug}.${field.name} precision`).toBeDefined()
        }
        if (field.type === 'enum' || field.type === 'fk') {
          expect(field.enumValues ?? field.fk, `${entityDef.slug}.${field.name}`).toBeDefined()
        }
        expect(entityDef.fields.filter((f) => f.name === field.name).length).toBe(1)
      }
      // No managed columns leak into field lists.
      for (const field of entityDef.fields) {
        expect(['id', 'created_at', 'updated_at', 'created_by', 'company_id']).not.toContain(field.name)
      }
    }
  })

  it('default sort fields exist among the entity fields', () => {
    for (const entityDef of ALL_ENTITIES) {
      const names = entityDef.fields.map((f) => f.name)
      expect(
        names.concat('created_at'),
        `${entityDef.slug} sort field ${entityDef.defaultSort.field}`,
      ).toContain(entityDef.defaultSort.field)
    }
  })

  it('workflow transitions start from declared states and match the status field set', () => {
    for (const entityDef of ALL_ENTITIES) {
      const workflow = entityDef.workflow
      if (workflow === undefined) continue
      const statusField = entityDef.fields.find((f) => f.name === 'status')
      expect(statusField, `${entityDef.slug} workflow without status field`).toBeDefined()
      const values = statusField?.enumValues ?? []
      const states = new Set<string>([workflow.initial])
      for (const transition of workflow.transitions) {
        expect(values, `${entityDef.slug} transition from ${transition.from}`).toContain(transition.from)
        expect(values, `${entityDef.slug} transition to ${transition.to}`).toContain(transition.to)
        states.add(transition.from)
        states.add(transition.to)
      }
    }
  })

  it('permission codes are derivable: module:action for all 45 modules', () => {
    const entries = allPermissionCodes()
    expect(entries.length).toBeGreaterThanOrEqual(100)
    const codes = entries.map((e) => e.code)
    expect(codes).toContain('inventory:read')
    expect(codes).toContain('quality:approve')
    expect(codes).toContain('audit:read')
    for (const entry of entries) {
      expect(entry.code).toMatch(/^[a-z0-9-]+:(read|write|approve)$/)
      expect(getModule(entry.moduleId)).toBeDefined()
    }
    expect(new Set(codes).size).toBe(codes.length)
  })

  it('getEntity/getModule lookups work and return undefined for unknown ids', () => {
    expect(getEntity('items')?.table).toBe('items')
    expect(getModule('quality')?.group).toBe('quality')
    expect(getEntity('no-such-entity')).toBeUndefined()
    expect(getModule('no-such-module')).toBeUndefined()
  })
})
