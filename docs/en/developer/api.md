# API (Next.js 16 Route Handlers)

> REST API served by both apps with the same core handlers (`packages/core/src/server/api-routes.ts`). Cookie-session authentication; every mutation verifies `Origin` (CSRF).

## Authentication and session

| Method | Route (web / admin) | Description |
| --- | --- | --- |
| POST | `/api/auth/login` | `{email, password}` → `Set-Cookie` HttpOnly (`cig_session` / `cig_admin_session`) + user with roles, permissions and plants |
| POST | `/api/auth/logout` | Destroys the session and clears the cookie |
| GET | `/api/auth/me` | Current session user (401 when absent) |
| POST | `/api/auth/password` | `{currentPassword, newPassword}` — rotation closing other sessions |

Login errors: `auth.invalidCredentials` (401), `auth.accountLocked` (15 min lockout after 5 failures), `error.rateLimited` (10 failures/15 min).

## First-admin wizard (panel :8081)

| Method | Route | Description |
| --- | --- | --- |
| GET | `/api/setup/status` | `{hasAdmin, setupComplete}` |
| POST | `/api/setup/admin` | `{email, fullName, password, confirmPassword}` → creates the first admin (Argon2id, SYS_ADMIN role, all plants). **409 forever after** |

## Generic entities (45 modules)

| Method | Route | Permission |
| --- | --- | --- |
| GET | `/api/entities/{slug}?page&pageSize&q&plant_id&filter=value` | `module:read` |
| POST | `/api/entities/{slug}` | `module:write` |
| GET | `/api/entities/{slug}/{id}` | `module:read` |
| PUT | `/api/entities/{slug}/{id}` | `module:write` (partial) |
| DELETE | `/api/entities/{slug}/{id}` | `module:write` |
| POST | `/api/entities/{slug}/{id}/transition` | `write` or `approve` depending on the transition |

Key behavior:

- **Decimals as strings** in both directions (exact NUMERIC precision); values outside `NUMERIC(p,s)` → 400 with bilingual per-field detail.
- Per-plant entities: `plant_id` required on create (validated against the user's plants); listings filtered by scope.
- Status transitions only through those declared in the module metadata.
- Every write produces an `audit_log` row (user, before/after diff, app, IP).
- Read-only entities (`audit-log`, `users`, `roles`) reject mutations with 403.

Example:

```bash
curl -X POST http://localhost:8080/api/entities/purchase-orders \
  -H 'content-type: application/json' -H "cookie: $SESSION" \
  -d '{"code":"PO-0001","partner_id":"<uuid>","plant_id":"<uuid>","order_date":"2026-12-22"}'
curl -X POST http://localhost:8080/api/entities/purchase-orders/<id>/transition \
  -H 'content-type: application/json' -H "cookie: $SESSION" -d '{"to":"approved"}'
```

## Branding and reports

| Method | Route | Description |
| --- | --- | --- |
| GET | `/api/branding` | Current customization (public) |
| POST | `/api/branding` (multipart) | Updates name/colors/theme/logo/favicon — SYS_ADMIN only, panel 8081 |
| GET | `/api/branding/logo` · `/api/branding/favicon` | Binaries served with their MIME |
| GET | `/api/reports/{id}?format=pdf\|csv\|xlsx&locale=es\|en&plant_id=` | Bilingual report; logs the run into `report_runs` |

Available reports: `inventory-valuation`, `low-stock`, `sales-summary`, `ar-outstanding`, `ap-outstanding`, `gl-trial-balance`, `payroll-summary`, `quality-inspections`, `nonconformities-summary`, `stock-movements`.

## Others

| Method | Route | Description |
| --- | --- | --- |
| GET | `/api/version` | Version, Node and PostgreSQL version string |
| GET | `/api/admin/users` · POST · PUT `/api/admin/users/{id}` | User management (panel) |
| GET | `/api/roles` · `/api/plants` | Panel catalogs |

## Errors (uniform shape)

```json
{ "error": "entity.validationFailed", "message": "Check the highlighted fields.", "details": { "code": "Required" } }
```

HTTP codes: 400 validation, 401 unauthenticated, 403 permission/CSRF/read-only, 404 not found, 409 wizard locked, 413 body too large, 500 internal.
