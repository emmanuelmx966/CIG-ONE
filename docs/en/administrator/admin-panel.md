# Administration Panel

> The panel always runs on **a port distinct from the general system** (default `:8081`; the general system is on `:8080`). Requires the `SYS_ADMIN` role.

## Access

1. Install the system (see [../installation/linux.md](../installation/linux.md)).
2. Open `http://<host>:8081`. With no users yet the **setup wizard** appears; afterwards, the sign-in screen.
3. The administrator user is **created only from the browser** through that wizard; after the first administrator the wizard locks permanently (HTTP 409 on `POST /api/setup/admin`).

## Sections

| Section | What it allows |
| --- | --- |
| **Panel** | Overview: users, plants, roles, today's audit events, system version. |
| **Users** | Create users (strong password with Argon2id), assign roles and plants, activate/deactivate. Deactivating revokes active sessions. |
| **Roles and permissions** | The 6 seed roles and their permissions (`module:action`). The full permission catalog is generated from the module registry. |
| **Plants** | The company plants (base case: P-NORTE, P-CENTRO, P-SUR) with assigned users. |
| **Visual customization** | Logo, favicon, colors, theme and app name — see [visual-customization.md](visual-customization.md). |
| **Audit** | Full write log: who, what, when, app, IP, before/after values (paginated). |
| **Settings** | Version, PostgreSQL/Node versions, system variables, password change. |

## Security model applied

- Passwords with **Argon2id** (m=19456, t=2, p=1) — verified by tests.
- Database-backed sessions; `cig_admin_session` cookie `HttpOnly`/`SameSite=Lax` (independent from the general system's).
- Login with attempt limits (5 → 15 min lockout) and window limit (10/15 min).
- `Origin` verification on every mutation (CSRF).
- User creation/edition and branding changes recorded in the audit log.

## Ports and services

| Application | Port | systemd service |
| --- | --- | --- |
| General system | 8080 | `cig-one-app.service` |
| Administration panel | 8081 | `cig-one-admin.service` |

Changing ports: edit `CIG_WEB_PORT`/`CIG_ADMIN_PORT` in `.env` and restart both services.

## Extension

The panel shares `@cig/core` with the general system: any improvement in security, auditing or branding benefits both applications. The panel's API routes live in `apps/admin/src/app/api/` and reuse the core handlers (`packages/core/src/server/api-routes.ts`).
