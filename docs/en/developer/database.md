# Database (PostgreSQL 19)

> PostgreSQL **19.0** is the only engine. No SQLite, MySQL or MariaDB. The NUMERIC policy is strict and verified by tests.

## Migrations

- Location: `migrations/NNNN_name.sql` (lexical order, one transaction per file).
- Application: `node scripts/db/migrate.mjs` (idempotent; records name + SHA-256 in `_migrations`).
- An applied file is **never edited**: the migrator detects checksum changes and fails. Fixes = a new migration (real example: `0011_fix_app_column.sql`).
- Full reset (development/test only): `node scripts/db/reset.mjs --force`.

## NUMERIC policy (mandatory)

| Use | Declaration | Examples |
| --- | --- | --- |
| Money / prices / amounts | `NUMERIC(18, 4)` | `standard_cost`, `total_amount` |
| Quantities | `NUMERIC(18, 6)` | `quantity`, `quantity_on_hand` |
| Percentages | `NUMERIC(5, 2)` | `tax_pct`, `discount_pct` |
| Exchange rates | `NUMERIC(12, 6)` | `rate` |
| Specific metrics | e.g. `NUMERIC(10, 3)` | `weight_kg` |

`FLOAT`, `REAL` and `DOUBLE PRECISION` are **forbidden** for business data (the `scripts/check-guard.sh` guard verifies this in migrations).

In code: the `pg` driver returns `NUMERIC` as a string; the entity layer validates it with `fitsNumeric(p,s)` and quantizes with `decimal.js`. Over JSON it travels as a **string** (never `number`). Precision tests verify this end to end (`tests/integration/entities-crud.test.ts`).

## Seeders

`node scripts/db/seed.mjs` — everything is `INSERT ... ON CONFLICT DO NOTHING`, re-runnable. Contents: 1 company, **3 plants** (base case), currencies, units, categories, one warehouse per plant, chart of accounts, 6 roles, 128 permissions derived from the module registry and 301 role-permission grants. **It never creates users**: the first administrator is born in the browser.

## Table conventions

- PK `id uuid DEFAULT gen_random_uuid()`.
- Scope: `plant_id` (per-plant operational data) or `company_id` (master data); `created_by` records the author.
- Temporal audit: `created_at`/`updated_at` (trigger `set_updated_at()`), enums as `varchar + CHECK`.
- Natural key `code` unique per scope (`UNIQUE(plant_id, code)`).
- Junction tables (`user_roles`, `user_plants`, `role_permissions`) carry surrogate `id` for the generic API.

## Table catalog

91 tables across 17 migrations. The full inventory lives in `migrations/`; the field↔column correspondence of the 83 entities is automatically verified in `tests/integration/schema-metadata.test.ts` (type, length, NUMERIC precision, scope columns and absence of floating point).
