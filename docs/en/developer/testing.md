# Testing

> Suite: **148 unit + integration tests** and **29 E2E steps** over HTTP, all green. Business-logic coverage (`packages/core`): statements 84.6%, lines 87.5%, functions 88.9%, branches 70.5%.

## How to run

```bash
npm run test:unit          # unit (no DB)
npm run test:integration   # integration (real PostgreSQL 19)
npm run test:coverage      # + coverage with thresholds
npm run test:e2e           # full HTTP scenario (boots the apps)
node scripts/test-report.mjs  # consolidates test-report/report.md
```

Integration uses the `cigone_test` database (resolved from `CIG_TEST_DATABASE_URL`, defaulting to `postgres://cigone@127.0.0.1:5433/cigone_test`); the `globalSetup` resets, migrates and seeds once per run.

## Structure and justification

| File | What it validates and why it matters |
| --- | --- |
| `unit/argon.test.ts` | Argon2id: format, OWASP parameters, verify, rehash, password policy — the #1 attack surface. |
| `unit/money.test.ts` | Exact decimal arithmetic and `fitsNumeric` bounds — the end-to-end NUMERIC contract. |
| `unit/i18n.test.ts` | ES/EN key parity — no silently missing translation. |
| `unit/modules.test.ts` | Integrity of the 45-module registry (ids, slugs, bilingual labels, workflows, permissions). |
| `unit/rbac.test.ts` | Permission and per-plant scoping + hardened session cookies. |
| `unit/http.test.ts` | CSRF guards, locale negotiation, body limits, bilingual errors. |
| `integration/migrations.test.ts` | Migration/seeder idempotency and tamper detection. |
| `integration/schema-metadata.test.ts` | 83 entities ↔ real schema: types, lengths, NUMERIC, scope, zero floating point. |
| `integration/entities-crud.test.ts` | Generic audited CRUD, NUMERIC precision, plant scoping, transitions. |
| `integration/auth.test.ts` | Login, lockout, rate limiting, live rehash, session rotation, password change. |
| `integration/setup-wizard.test.ts` | "Browser" admin wizard + permanent lock (409). |
| `integration/branding.test.ts` | Branding persistence and validation (colors, MIME, sizes, auditing). |
| `integration/reports.test.ts` | PDF/CSV/XLSX in both languages with exact decimals and run logging. |
| `integration/analytics.test.ts` | Dashboard KPIs, series and exact forecasting (modules 37/38). |
| `integration/modules-catalog.test.ts` | Parametric: all 45 modules list with real SQL (joins, ordering, filters). |
| `scripts/e2e/run.mjs` | 29 HTTP steps: green-field boot → wizard → lock → separate logins → CSRF → CRUD → workflow → branding → reports → ES/EN → RBAC. |

## Real defects found by the suite

During development the tests detected (and fixed): `sessions.app varchar(4)` could not fit `'admin'`; missing `storage_bins` table; junction tables without `id` for the generic ORDER BY; CRM workflow on `stage` instead of `status`; `linearTrend` with algebraically wrong sum; KPI queries with wrong alias/column; `varchar` widths misaligned with metadata; transition auditing truncated by `varchar(20)`.

## Thresholds

`vitest.config.ts` sets thresholds (70% statements/lines, 55% functions/branches — exceeded with margin). The HTTP layer (`api-routes.ts`) is measured by the E2E, not the unit metric (note in the config itself).
