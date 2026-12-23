# Arquitectura de CIG ONE

> Documento técnico de referencia. Versión del documento: 1.0.0. Idiomas: `docs/es/` (este documento) y `docs/en/developer/architecture.md`.

## 1. Qué es CIG ONE

CIG ONE es un **sistema de gestión empresarial (ERP) multi-planta** que centraliza la información administrativa y de negocio de una empresa manufacturera (caso base: 3 plantas). Gestiona los procesos que operan personas —calidad, almacén, logística, ventas, RR. HH., finanzas, reportes— y **no controla máquinas ni líneas físicas de producción** (eso corresponde a un MES).

Principios rectores del diseño:

1. **Un solo repositorio, dos aplicaciones**: sistema general (`apps/web`, puerto `8080`) y panel de administración (`apps/admin`, puerto `8081`, siempre distinto).
2. **PostgreSQL 19 como única fuente de verdad**: migraciones SQL versionadas, `NUMERIC(p,s)` para todo dato monetario/cantidad/decimal.
3. **Seguridad por diseño**: Argon2id, sesiones en base de datos con cookies `HttpOnly`, RBAC por módulo y por planta, auditoría de escrituras.
4. **Bilingüe desde el origen**: ES/EN en interfaz, validaciones, reportes y documentación.
5. **Branding dinámico**: logo, favicon, colores y tema se personalizan desde el navegador, sin recompilar.

## 2. Stack tecnológico (versiones exactas, fijadas)

| Componente | Versión fijada | Justificación |
| :--- | :--- | :--- |
| Node.js | ≥ 20.9 (desarrollo sobre 24 LTS) | Requisito mínimo de Next.js 16 |
| TypeScript | **7.0.2** | Punto exacto pedido; compilador nativo (strip de tipos en Node 24 para scripts) |
| Next.js | **16.4.6** | Línea 16.4; App Router, Server Components, Route Handlers, Turbopack |
| React / React DOM | **19.3.1** | Línea 19.3 requerida por Next 16 |
| Tailwind CSS | **4.3.5** (vía `@tailwindcss/postcss` 4.3.5) | Línea 4.3; configuración CSS-first (`@theme inline`) para tokens de branding |
| PostgreSQL | **19.0** | Motor obligatorio único. Servidor 19.0 verificado en desarrollo/CI |
| `pg` | 8.23.1 | Controlador PostgreSQL puro JS, devuelve `NUMERIC` como cadena |
| `decimal.js` | 10.6.0 | Aritmética decimal exacta en TypeScript (nunca `number` para dinero) |
| `@node-rs/argon2` | 2.2.2 | Argon2id nativo (Rust/N-API) |
| `zod` | 4.6.7 | Validación de entrada tipada |
| `pdfkit` / `exceljs` | 0.21.0 / 4.4.0 | Reportes PDF y Excel |
| `lucide-react` | 1.95.0 | Iconografía |
| `vitest` + `@vitest/coverage-v8` | 5.1.2 | Pruebas unitarias/integración y cobertura |
| `@biomejs/biome` | 2.6.11 | Linter + formateador (reemplaza `next lint`, retirado en Next 16) |

**Política de versiones**: `.npmrc` con `save-exact=true`; **ningún `^` ni `~`** en `package.json`; `package-lock.json` commiteado como fuente autoritativa. El script `scripts/check-guard.sh` falla la CI si aparece un rango o sintaxis prohibida.

## 3. Estructura del monorepo (npm workspaces)

```
cig-one/
├── apps/
│   ├── web/      → ERP general (Next 16, puerto 8080)
│   └── admin/    → Panel de administración (Next 16, puerto 8081)
├── packages/
│   └── core/     → @cig/core: núcleo compartido
│       ├── src/server/  → pg, Argon2id, sesiones, RBAC, auditoría, branding, reportes
│       ├── src/client/  → i18n, contexto de branding, componentes UI compartidos
│       ├── src/modules/ → definiciones de los 45 módulos (metadatos)
│       └── src/i18n/    → diccionarios es/en
├── migrations/   → SQL versionado (PostgreSQL 19)
├── seeders/      → datos semilla idempotentes
├── scripts/      → db/migrate, db/seed, e2e, openapi, guard, ci
├── tests/        → unit / integration / e2e
├── installers/   → linux (bash+systemd) y windows (PowerShell)
├── docker/       → Dockerfile + docker-compose (alternativa al instalador)
└── docs/         → es/ y en/ (esta documentación)
```

`@cig/core` expone tres entradas: `@cig/core` (tipos y metadatos, seguro en cliente), `@cig/core/client` (React/i18n) y `@cig/core/server` (Node/pg, nunca importado desde cliente). Ambas apps usan `transpilePackages: ['@cig/core']`.

## 4. Modelo de datos y política NUMERIC

- Motor: **solo PostgreSQL 19** (sin SQLite/MySQL/MariaDB).
- **Todo campo monetario → `NUMERIC(18,4)`; cantidades → `NUMERIC(18,6)`; porcentajes/tasas → `NUMERIC(5,2)`**. Prohibido `FLOAT`, `REAL`, `DOUBLE PRECISION` para datos de negocio.
- El controlador `pg` entrega `NUMERIC` como cadena; la capa de entidades la convierte a `Decimal` (decimal.js). En JSON viaja como **cadena** — jamás como `number` de JavaScript.
- Migraciones: ficheros SQL numerados (`NNNN_nombre.sql`) aplicadas por un migrador propio (`scripts/db/migrate.mjs`) que registra nombre y checksum en `_migrations`; re-ejecutar no vuelve a aplicar (idempotente por diseño y verificado en pruebas).
- Seeders: `INSERT ... ON CONFLICT DO NOTHING`, re-ejecutables.

## 5. Seguridad

- **Contraseñas: Argon2id exclusivamente** (`@node-rs/argon2`), parámetros OWASP 2024: `memoryCost=19456` (19 MiB), `timeCost=2`, `parallelism=1`. Verificación con `verify()` y *rehash* automático cuando los parámetros del hash almacenado queden por debajo de la política (función propia `needsRehash` que analiza `$argon2id$v=..,m=..,t=..,p=..`).
- **Sesiones**: token aleatorio de 256 bits; en base se guarda solo su SHA-256; cookie `HttpOnly`, `SameSite=Lax`, `Secure` (configurable), nombre distinto por app (`cig_session` / `cig_admin_session`).
- **CSRF**: verificación de cabecera `Origin`/`Sec-Fetch-Site` en toda mutación + `SameSite`.
- **RBAC**: permisos con código `modulo:accion` (read/write/approve/admin) sobre `roles`, `permissions`, `role_permissions`; alcance por planta vía `user_plants`.
- **Rate limiting** de login: contador de intentos fallidos por usuario con bloqueo temporal.
- **Auditoría**: toda escritura de entidad registra `audit_log` (usuario, planta, módulo, acción, entidad, id, diff JSONB).

## 6. Framework de módulos (45 módulos)

Cada módulo es una carpeta en `packages/core/src/modules/<id>/` con su `ModuleDef`: nombre ES/EN, grupo de navegación, permisos y entidades. Cada `EntityDef` declara campos (tipo, precisión `NUMERIC`, etiquetas ES/EN, visibilidad) y opcionalmente un flujo de estados (`draft → approved → ...`).

Sobre esos metadatos funcionan:

- **API genérica** `/api/entities/{slug}`: listado paginado y filtrado, creación, lectura, actualización y borrado con Zod derivado de los campos, chequeo RBAC, alcance de planta y auditoría automática.
- **UI genérica** `/[locale]/modules/{modulo}/{entidad}`: tablas, formularios y transiciones de estado.
- **Pruebas paramétricas** que recorren los 45 módulos (listar/crear/permisos/precisión decimal).

Con ello los 45 módulos son reales, navegables, con permisos y pruebas, y los flujos con más lógica de negocio (inventario, GL con partida doble, ventas, nómina, calidad) reciben implementación específica adicional.

## 7. i18n (ES/EN) y branding dinámico

- Diccionarios tipados en `src/i18n/` (`es.ts`, `en.ts`); rutas `/[locale]/...`; conmutador de idioma sin recargar la sesión (la sesión vive en cookie + BD, independiente del idioma).
- Branding: tabla `branding_settings` (nombre de app, colores, tema, logo y favicon como `bytea` + mime). El layout raíz inyecta un bloque `<style>` con las variables CSS (`--brand-primary`, …) que Tailwind v4 mapea vía `@theme inline`; `/api/branding/logo` y `/api/branding/favicon` sirven los binarios; `generateMetadata` expone el favicon dinámico.

## 8. Pruebas

- **Unit** (sin BD): Argon2id, decimal/money, RBAC, paridad de diccionarios ES/EN, integridad de metadatos de módulos.
- **Integration** (PostgreSQL 19 real): migraciones/seeders idempotentes, precisión `NUMERIC`, CRUD genérico, RBAC, asistente de admin (bloqueo tras primer admin), branding.
- **E2E** (HTTP, ambas apps levantadas en sus puertos): arranque en verde → crear admin desde navegador/asistente → login → branding → idioma → módulos → reportes → `/version`.
- Cobertura objetivo ≥ 70% sobre la lógica de negocio (`packages/core`).

## 9. Despliegue

- **Linux (preferido)**: `installers/linux/install.sh` idempotente — instala Node y PostgreSQL 19 (repo PGDG), crea rol/base, `npm ci`, build, migraciones y seeders, servicios systemd `cig-one-app` (8080) y `cig-one-admin` (8081), comprobación de salud, logs.
- **Windows**: `installers/windows/install.ps1` (PowerShell) equivalente.
- **Docker** opcional: `docker/docker-compose.yml` con imagen `postgres:19` y las dos apps.
- CI (GitHub Actions): `guard` → `lint` → `typecheck` → pruebas → build, con fallo si el lockfile no coincide.

## 10. Restricciones de sintaxis (compatibilidad futura)

Sin `enum`, sin `namespace`, sin decoradores, sin `any` implícito, sin `middleware.ts` (no se usa middleware en absoluto: las verificaciones viven en layouts y Route Handlers), sin `next lint` (se usa Biome), sin APIs retiradas de Next (sin `images.domains`, `serverRuntimeConfig`, `publicRuntimeConfig`, AMP). `scripts/check-guard.sh` automatiza la verificación.
