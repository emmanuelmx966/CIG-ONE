# API (Route Handlers de Next.js 16)

> API REST servida por ambas apps con los mismos manejadores del núcleo (`packages/core/src/server/api-routes.ts`). Autenticación por cookie de sesión; toda mutación verifica `Origin` (CSRF).

## Autenticación y sesión

| Método | Ruta (web / admin) | Descripción |
| --- | --- | --- |
| POST | `/api/auth/login` | `{email, password}` → `Set-Cookie` HttpOnly (`cig_session` / `cig_admin_session`) + usuario con roles, permisos y plantas |
| POST | `/api/auth/logout` | Destruye la sesión y limpia la cookie |
| GET | `/api/auth/me` | Usuario de la sesión actual (401 si no hay) |
| POST | `/api/auth/password` | `{currentPassword, newPassword}` — rotación con cierre de otras sesiones |

Errores de login: `auth.invalidCredentials` (401), `auth.accountLocked` (bloqueo 15 min tras 5 fallos), `error.rateLimited` (10 fallos/15 min).

## Asistente de primer admin (panel :8081)

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/setup/status` | `{hasAdmin, setupComplete}` |
| POST | `/api/setup/admin` | `{email, fullName, password, confirmPassword}` → crea el primer admin (Argon2id, rol SYS_ADMIN, todas las plantas). **409 para siempre después** |

## Entidades genéricas (45 módulos)

| Método | Ruta | Permiso |
| --- | --- | --- |
| GET | `/api/entities/{slug}?page&pageSize&q&plant_id&filtro=valor` | `modulo:read` |
| POST | `/api/entities/{slug}` | `modulo:write` |
| GET | `/api/entities/{slug}/{id}` | `modulo:read` |
| PUT | `/api/entities/{slug}/{id}` | `modulo:write` (parcial) |
| DELETE | `/api/entities/{slug}/{id}` | `modulo:write` |
| POST | `/api/entities/{slug}/{id}/transition` | `write` o `approve` según la transición |

Comportamiento clave:

- **Decimales como cadenas** en ambos sentidos (precisión NUMERIC exacta); valores fuera de `NUMERIC(p,s)` → 400 con detalle por campo bilingüe.
- Entidades por planta: `plant_id` obligatorio en creación (validado contra las plantas del usuario); listados filtrados por alcance.
- Transiciones de estado solo por las declaradas en el metadato del módulo.
- Toda escritura genera `audit_log` (usuario, diff anterior/posterior, app, IP).
- Entidades de solo lectura (`audit-log`, `users`, `roles`) rechazan mutaciones con 403.

Ejemplo:

```bash
curl -X POST http://localhost:8080/api/entities/purchase-orders \
  -H 'content-type: application/json' -H "cookie: $SESSION" \
  -d '{"code":"PO-0001","partner_id":"<uuid>","plant_id":"<uuid>","order_date":"2026-12-22"}'
curl -X POST http://localhost:8080/api/entities/purchase-orders/<id>/transition \
  -H 'content-type: application/json' -H "cookie: $SESSION" -d '{"to":"approved"}'
```

## Branding y reportes

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/branding` | Personalización actual (público) |
| POST | `/api/branding` (multipart) | Actualiza nombre/colores/tema/logo/favicon — solo SYS_ADMIN, panel 8081 |
| GET | `/api/branding/logo` · `/api/branding/favicon` | Binarios servidos con su MIME |
| GET | `/api/reports/{id}?format=pdf\|csv\|xlsx&locale=es\|en&plant_id=` | Informe bilingüe; registra la ejecución en `report_runs` |

Informes disponibles: `inventory-valuation`, `low-stock`, `sales-summary`, `ar-outstanding`, `ap-outstanding`, `gl-trial-balance`, `payroll-summary`, `quality-inspections`, `nonconformities-summary`, `stock-movements`.

## Otros

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/version` | Versión, Node y cadena de versión de PostgreSQL |
| GET | `/api/admin/users` · POST · PUT `/api/admin/users/{id}` | Gestión de usuarios (panel) |
| GET | `/api/roles` · `/api/plants` | Catálogos del panel |

## Errores (formato único)

```json
{ "error": "entity.validationFailed", "message": "Revisa los campos marcados.", "details": { "code": "Obligatorio" } }
```

Códigos HTTP: 400 validación, 401 no autenticado, 403 permiso/CSRF/solo-lectura, 404 no encontrado, 409 asistente bloqueado, 413 cuerpo demasiado grande, 500 interno.
