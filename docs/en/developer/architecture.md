# CIG ONE Architecture

> Technical reference document. Document version: 1.0.0. Languages: `docs/en/` (this document) and `docs/es/desarrollador/arquitectura.md`.

## 1. What CIG ONE is

CIG ONE is a **multi-plant enterprise management system (ERP)** that centralizes the administrative and business information of a manufacturing company (base case: 3 plants). It manages the processes people run —quality, warehouse, logistics, sales, HR, finance, reporting— and **does not control machines or physical production lines** (that is an MES).

Design principles:

1. **One repository, two applications**: the general system (`apps/web`, port `8080`) and the administration panel (`apps/admin`, port `8081`, always a different port).
2. **PostgreSQL 19 as the single source of truth**: versioned SQL migrations, `NUMERIC(p,s)` for every monetary/quantity/decimal field.
3. **Security by design**: Argon2id, database-backed sessions with `HttpOnly` cookies, RBAC by module and plant, write auditing.
4. **Bilingual from the start**: ES/EN in UI, validation, reports and documentation.
5. **Dynamic branding**: logo, favicon, colors and theme are customized from the browser, no recompilation.

## 2. Technology stack (exact, pinned versions)

| Component | Pinned version | Rationale |
| :--- | :--- | :--- |
| Node.js | ≥ 20.9 (development on 24 LTS) | Next.js 16 minimum requirement |
| TypeScript | **7.0.2** | The exact point requested; native compiler (type stripping in Node 24 for scripts) |
| Next.js | **16.4.6** | 16.4 line; App Router, Server Components, Route Handlers, Turbopack |
| React / React DOM | **19.3.1** | 19.3 line required by Next 16 |
| Tailwind CSS | **4.3.5** (via `@tailwindcss/postcss` 4.3.5) | 4.3 line; CSS-first config (`@theme inline`) for branding tokens |
| PostgreSQL | **19.0** | The only allowed engine. Server 19.0 verified in development/CI |
| `pg` | 8.23.1 | Pure JS PostgreSQL driver, returns `NUMERIC` as string |
| `decimal.js` | 10.6.0 | Exact decimal arithmetic in TypeScript (never `number` for money) |
| `@node-rs/argon2` | 2.2.2 | Native (Rust/N-API) Argon2id |
| `zod` | 4.6.7 | Typed input validation |
| `pdfkit` / `exceljs` | 0.21.0 / 4.4.0 | PDF and Excel reports |
| `lucide-react` | 1.95.0 | Iconography |
| `vitest` + `@vitest/coverage-v8` | 5.1.2 | Unit/integration tests and coverage |
| `@biomejs/biome` | 2.6.11 | Linter + formatter (replaces `next lint`, removed in Next 16) |

**Version policy**: `.npmrc` with `save-exact=true`; **no `^` or `~`** in `package.json`; `package-lock.json` committed as the authoritative resolution. `scripts/check-guard.sh` fails CI if a range or forbidden syntax appears.

## 3. Monorepo layout (npm workspaces)

```
cig-one/
├── apps/
│   ├── web/      → general ERP (Next 16, port 8080)
│   └── admin/    → administration panel (Next 16, port 8081)
├── packages/
│   └── core/     → @cig/core: shared core
│       ├── src/server/  → pg, Argon2id, sessions, RBAC, audit, branding, reports
│       ├── src/client/  → i18n, branding context, shared UI components
│       ├── src/modules/ → the 45 module definitions (metadata)
│       └── src/i18n/    → es/en dictionaries
├── migrations/   → versioned SQL (PostgreSQL 19)
├── seeders/      → idempotent seed data
├── scripts/      → db/migrate, db/seed, e2e, openapi, guard, ci
├── tests/        → unit / integration / e2e
├── installers/   → linux (bash+systemd) and windows (PowerShell)
├── docker/       → Dockerfile + docker-compose (installer alternative)
└── docs/         → es/ and en/ (this documentation)
```

`@cig/core` exposes three entries: `@cig/core` (types and metadata, client-safe), `@cig/core/client` (React/i18n) and `@cig/core/server` (Node/pg, never imported from the client). Both apps set `transpilePackages: ['@cig/core']`.

## 4. Data model and NUMERIC policy

- Engine: **PostgreSQL 19 only** (no SQLite/MySQL/MariaDB).
- **Every monetary field → `NUMERIC(18,4)`; quantities → `NUMERIC(18,6)`; percentages/rates → `NUMERIC(5,2)`**. `FLOAT`, `REAL`, `DOUBLE PRECISION` are forbidden for business data.
- The `pg` driver delivers `NUMERIC` as a string; the entity layer converts it to `Decimal` (decimal.js). Over JSON it travels as a **string** — never as a JavaScript `number`.
- Migrations: numbered SQL files (`NNNN_name.sql`) applied by our own migrator (`scripts/db/migrate.mjs`) that records name and checksum in `_migrations`; re-running does not reapply (idempotent by design, verified by tests).
- Seeders: `INSERT ... ON CONFLICT DO NOTHING`, re-runnable.

## 5. Security

- **Passwords: Argon2id only** (`@node-rs/argon2`), OWASP 2024 parameters: `memoryCost=19456` (19 MiB), `timeCost=2`, `parallelism=1`. Verification with `verify()` and automatic *rehash* when the stored hash parameters fall below policy (own `needsRehash` function that parses `$argon2id$v=..,m=..,t=..,p=..`).
- **Sessions**: 256-bit random token; only its SHA-256 is stored; `HttpOnly`, `SameSite=Lax`, `Secure` (configurable) cookie, distinct name per app (`cig_session` / `cig_admin_session`).
- **CSRF**: `Origin`/`Sec-Fetch-Site` header check on every mutation + `SameSite`.
- **RBAC**: permissions coded `module:action` (read/write/approve/admin) over `roles`, `permissions`, `role_permissions`; plant scope through `user_plants`.
- Login **rate limiting**: failed attempt counter per user with temporary lockout.
- **Auditing**: every entity write records `audit_log` (user, plant, module, action, entity, id, JSONB diff).

## 6. Module framework (45 modules)

Each module is a folder under `packages/core/src/modules/<id>/` with its `ModuleDef`: ES/EN name, navigation group, permissions and entities. Each `EntityDef` declares fields (type, `NUMERIC` precision, ES/EN labels, visibility) and optionally a state flow (`draft → approved → ...`).

On top of that metadata operate:

- **Generic API** `/api/entities/{slug}`: paginated and filtered listing, create, read, update and delete with Zod derived from the fields, RBAC check, plant scoping and automatic auditing.
- **Generic UI** `/[locale]/modules/{module}/{entity}`: tables, forms and state transitions.
- **Parametric tests** that walk the 45 modules (list/create/permissions/decimal precision).

With this, all 45 modules are real, navigable, permissioned and tested, and the flows with more business logic (inventory, double-entry GL, sales, payroll, quality) receive additional specific implementation.

## 7. i18n (ES/EN) and dynamic branding

- Typed dictionaries in `src/i18n/` (`es.ts`, `en.ts`); `/[locale]/...` routes; language switcher without reloading the session (the session lives in a cookie + DB, independent of language).
- Branding: `branding_settings` table (app name, colors, theme, logo and favicon as `bytea` + mime). The root layout injects a `<style>` block with the CSS variables (`--brand-primary`, …) that Tailwind v4 maps via `@theme inline`; `/api/branding/logo` and `/api/branding/favicon` serve the binaries; `generateMetadata` exposes the dynamic favicon.

## 8. Testing

- **Unit** (no DB): Argon2id, decimal/money, RBAC, ES/EN dictionary parity, module metadata integrity.
- **Integration** (real PostgreSQL 19): idempotent migrations/seeders, `NUMERIC` precision, generic CRUD, RBAC, admin wizard (locks after first admin), branding.
- **E2E** (HTTP, both apps up on their ports): green-field boot → create admin from browser/wizard → login → branding → language → modules → reports → `/version`.
- Coverage target ≥ 70% over business logic (`packages/core`).

## 9. Deployment

- **Linux (preferred)**: idempotent `installers/linux/install.sh` — installs Node and PostgreSQL 19 (PGDG repo), creates role/database, `npm ci`, build, migrations and seeders, systemd services `cig-one-app` (8080) and `cig-one-admin` (8081), health checks, logs.
- **Windows**: equivalent `installers/windows/install.ps1` (PowerShell).
- Optional **Docker**: `docker/docker-compose.yml` with a `postgres:19` image and both apps.
- CI (GitHub Actions): `guard` → `lint` → `typecheck` → tests → build, failing if the lockfile does not match.

## 10. Syntax restrictions (future compatibility)

No `enum`, no `namespace`, no decorators, no implicit `any`, no `middleware.ts` (no middleware at all: checks live in layouts and Route Handlers), no `next lint` (Biome is used), no removed Next APIs (no `images.domains`, `serverRuntimeConfig`, `publicRuntimeConfig`, AMP). `scripts/check-guard.sh` automates the verification.
