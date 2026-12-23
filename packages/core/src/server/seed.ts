/**
 * CIG ONE — idempotent seeder.
 * Every statement is INSERT ... ON CONFLICT DO NOTHING, so re-running is safe.
 * IMPORTANT: no user is ever seeded; the first admin is created from the
 * browser setup wizard in the admin panel (see section 3.7 of the spec).
 */
import { allPermissionCodes } from '../modules/index.ts'
import { exec, query, withTransaction } from './db.ts'
import {
  SEED_COMPANY,
  SEED_PLANTS,
  SEED_CURRENCIES,
  SEED_WAREHOUSES,
  SEED_UOMS,
  SEED_ITEM_CATEGORIES,
  SEED_GL_ACCOUNTS,
  SEED_ROLES,
} from '../../../../seeders/master-data.ts'

export interface SeedResult {
  companyCreated: boolean
  plantsCreated: number
  currenciesCreated: number
  warehousesCreated: number
  uomsCreated: number
  itemCategoriesCreated: number
  glAccountsCreated: number
  rolesCreated: number
  permissionsCreated: number
  rolePermissionsCreated: number
}

interface IdRow {
  id: string
}

/** Resolve patterns like '*', 'module:*', '*:read', 'module:action'. */
export function expandPermissionPatterns(patterns: readonly string[], allCodes: readonly string[]): string[] {
  const out = new Set<string>()
  for (const pattern of patterns) {
    if (pattern === '*') {
      for (const c of allCodes) out.add(c)
      continue
    }
    const [prefix = '', action = ''] = pattern.split(':')
    if (action === '*') {
      for (const c of allCodes) {
        if (c.startsWith(`${prefix}:`)) out.add(c)
      }
      continue
    }
    if (prefix === '*') {
      for (const c of allCodes) {
        if (c.endsWith(`:${action}`)) out.add(c)
      }
      continue
    }
    out.add(pattern)
  }
  return [...out]
}

export async function runSeed(
  opts: { logger?: (line: string) => void } = {},
): Promise<SeedResult> {
  const log = opts.logger ?? (() => {})

  return withTransaction(async () => {
    // --- global master data (currencies first: companies reference them) ----
    const currencyIns = await exec(
      `INSERT INTO currencies (code, name, symbol)
       SELECT c.code, c.name, c.symbol
       FROM unnest($1::text[], $2::text[], $3::text[]) AS c(code, name, symbol)
       ON CONFLICT (code) DO NOTHING`,
      [
        SEED_CURRENCIES.map((c) => c.code),
        SEED_CURRENCIES.map((c) => c.name_es),
        SEED_CURRENCIES.map((c) => c.symbol),
      ],
    )

    // --- company -----------------------------------------------------------
    const companyIns = await query<IdRow>(
      `INSERT INTO companies (code, name, tax_id, base_currency)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (code) DO NOTHING RETURNING id`,
      [SEED_COMPANY.code, SEED_COMPANY.name, SEED_COMPANY.tax_id, SEED_COMPANY.base_currency],
    )
    const companyRow = companyIns[0] ?? (await query<IdRow>('SELECT id FROM companies WHERE code = $1', [SEED_COMPANY.code]))[0]
    if (companyRow === undefined) {
      throw new Error('Seed failed: company row not found after insert')
    }
    const companyId = companyRow.id
    log(`company ${SEED_COMPANY.code} ok`)

    // --- plants (base case: 3 plants) --------------------------------------
    const plantIns = await exec(
      `INSERT INTO plants (company_id, code, name, city, timezone)
       SELECT $1, p.code, p.name, p.city, p.timezone
       FROM unnest($2::text[], $3::text[], $4::text[], $5::text[]) AS p(code, name, city, timezone)
       ON CONFLICT (company_id, code) DO NOTHING`,
      [
        companyId,
        SEED_PLANTS.map((p) => p.code),
        SEED_PLANTS.map((p) => p.name_es),
        SEED_PLANTS.map((p) => p.city),
        SEED_PLANTS.map((p) => p.timezone),
      ],
    )

    // --- warehouses (one per plant) ------------------------------------------
    const warehouseIns = await exec(
      `INSERT INTO warehouses (company_id, code, name, city)
       SELECT $1, w.code, w.name, w.city
       FROM unnest($2::text[], $3::text[], $4::text[]) AS w(code, name, city)
       ON CONFLICT (company_id, code) DO NOTHING`,
      [
        companyId,
        SEED_WAREHOUSES.map((w) => w.code),
        SEED_WAREHOUSES.map((w) => w.name_es),
        SEED_WAREHOUSES.map((w) => w.city),
      ],
    )

    // --- global master data -------------------------------------------------
    const uomIns = await exec(
      `INSERT INTO uoms (code, name)
       SELECT u.code, u.name FROM unnest($1::text[], $2::text[]) AS u(code, name)
       ON CONFLICT (code) DO NOTHING`,
      [SEED_UOMS.map((u) => u.code), SEED_UOMS.map((u) => u.name_es)],
    )
    const catIns = await exec(
      `INSERT INTO item_categories (company_id, code, name)
       SELECT $1, c.code, c.name FROM unnest($2::text[], $3::text[]) AS c(code, name)
       ON CONFLICT (company_id, code) DO NOTHING`,
      [companyId, SEED_ITEM_CATEGORIES.map((c) => c.code), SEED_ITEM_CATEGORIES.map((c) => c.name_es)],
    )

    // --- chart of accounts ---------------------------------------------------
    const glIns = await exec(
      `INSERT INTO gl_accounts (company_id, code, name, account_type)
       SELECT $1, a.code, a.name, a.account_type
       FROM unnest($2::text[], $3::text[], $4::text[]) AS a(code, name, account_type)
       ON CONFLICT (company_id, code) DO NOTHING`,
      [
        companyId,
        SEED_GL_ACCOUNTS.map((a) => a.code),
        SEED_GL_ACCOUNTS.map((a) => a.name_es),
        SEED_GL_ACCOUNTS.map((a) => a.account_type),
      ],
    )

    // --- permissions from the module registry --------------------------------
    const perms = allPermissionCodes()
    const permIns = await exec(
      `INSERT INTO permissions (code, module_id, action, name_es, name_en)
       SELECT p.code, p.module_id, p.action, p.name_es, p.name_en
       FROM unnest($1::text[], $2::text[], $3::text[], $4::text[], $5::text[])
         AS p(code, module_id, action, name_es, name_en)
       ON CONFLICT (code) DO NOTHING`,
      [
        perms.map((p) => p.code),
        perms.map((p) => p.moduleId),
        perms.map((p) => p.action),
        perms.map((p) => p.es),
        perms.map((p) => p.en),
      ],
    )
    log(`permissions: ${permIns} inserted, ${perms.length} declared`)

    // --- roles and role_permissions -------------------------------------------
    const roleIns = await exec(
      `INSERT INTO roles (code, name_es, name_en, is_system)
       SELECT r.code, r.name_es, r.name_en, true
       FROM unnest($1::text[], $2::text[], $3::text[]) AS r(code, name_es, name_en)
       ON CONFLICT (code) DO NOTHING`,
      [
        SEED_ROLES.map((r) => r.code),
        SEED_ROLES.map((r) => r.name_es),
        SEED_ROLES.map((r) => r.name_en),
      ],
    )

    const allCodes = perms.map((p) => p.code)
    let rolePermCount = 0
    for (const role of SEED_ROLES) {
      const codes = expandPermissionPatterns(role.permissions, allCodes)
      const rp = await exec(
        `INSERT INTO role_permissions (role_id, permission_id)
         SELECT r.id, p.id
         FROM roles r JOIN permissions p ON p.code = ANY($2)
         WHERE r.code = $1
         ON CONFLICT DO NOTHING`,
        [role.code, codes],
      )
      rolePermCount += rp
    }

    // --- settings and default branding ----------------------------------------
    await query(
      `INSERT INTO settings (key, value) VALUES
         ('default_locale', 'es'),
         ('company_code', $1),
         ('setup_complete', 'false'),
         ('seed_version', '1.0.0')
       ON CONFLICT (key) DO NOTHING`,
      [SEED_COMPANY.code],
    )
    await query(`INSERT INTO branding_settings (id) VALUES ('default') ON CONFLICT (id) DO NOTHING`)

    return {
      companyCreated: companyIns.length > 0,
      plantsCreated: plantIns,
      currenciesCreated: currencyIns,
      warehousesCreated: warehouseIns,
      uomsCreated: uomIns,
      itemCategoriesCreated: catIns,
      glAccountsCreated: glIns,
      rolesCreated: roleIns,
      permissionsCreated: permIns,
      rolePermissionsCreated: rolePermCount,
    }
  })
}
