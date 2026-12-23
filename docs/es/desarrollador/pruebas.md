# Pruebas

> Suite: **148 pruebas unitarias + de integración** y **29 pasos E2E** sobre HTTP, todos en verde. Cobertura de la lógica de negocio (`packages/core`): sentencias 84.6%, líneas 87.5%, funciones 88.9%, ramas 70.5%.

## Cómo ejecutarlas

```bash
npm run test:unit          # unitarias (sin BD)
npm run test:integration   # integración (PostgreSQL 19 real)
npm run test:coverage      # + cobertura con umbrales
npm run test:e2e           # escenario HTTP completo (arranca las apps)
node scripts/test-report.mjs  # consolida test-report/report.md
```

La integración usa la base `cigone_test` (resuelta por `CIG_TEST_DATABASE_URL`, o `postgres://cigone@127.0.0.1:5433/cigone_test`); el `globalSetup` resetea, migra y siembra una vez por ejecución.

## Estructura y justificación

| Archivo | Qué valida y por qué importa |
| --- | --- |
| `unit/argon.test.ts` | Argon2id: formato, parámetros OWASP, verificación, rehash, política de contraseña — la superficie de ataque nº1. |
| `unit/money.test.ts` | Aritmética decimal exacta y límites `fitsNumeric` — el contrato NUMERIC de extremo a extremo. |
| `unit/i18n.test.ts` | Paridad de claves ES/EN — sin traducción faltante silenciosa. |
| `unit/modules.test.ts` | Integridad del registro de 45 módulos (ids, slugs, etiquetas bilingües, workflows, permisos). |
| `unit/rbac.test.ts` | Permisos y alcance por planta + cookies de sesión endurecidas. |
| `unit/http.test.ts` | Guardas CSRF, negociación de idioma, límites de cuerpo, errores bilingües. |
| `integration/migrations.test.ts` | Idempotencia de migraciones/seeders y bloqueo de archivos modificados. |
| `integration/schema-metadata.test.ts` | 83 entidades ↔ esquema real: tipos, longitudes, NUMERIC, alcance, cero coma flotante. |
| `integration/entities-crud.test.ts` | CRUD genérico auditado, precisión NUMERIC, scoping por planta, transiciones. |
| `integration/auth.test.ts` | Login, bloqueo, rate-limit, rehash en vivo, rotación de sesiones, cambio de contraseña. |
| `integration/setup-wizard.test.ts` | Asistente de admin desde "navegador" + bloqueo permanente (409). |
| `integration/branding.test.ts` | Persistencia y validación del branding (colores, MIME, tamaños, auditoría). |
| `integration/reports.test.ts` | PDF/CSV/XLSX en ambos idiomas con decimales exactos y registro de ejecuciones. |
| `integration/analytics.test.ts` | KPIs del panel, series y pronósticos exactos (módulos 37/38). |
| `integration/modules-catalog.test.ts` | Paramétrico: los 45 módulos listan con SQL real (joins, orden, filtros). |
| `scripts/e2e/run.mjs` | 29 pasos HTTP: arranque en verde → asistente → bloqueo → logins separados → CSRF → CRUD → workflow → branding → reportes → ES/EN → RBAC. |

## Defectos reales encontrados por la suite

Durante el desarrollo las pruebas detectaron (y se corrigieron): `sessions.app varchar(4)` no cabía `'admin'`; tabla `storage_bins` faltante; tablas de unión sin `id` para el ORDER BY genérico; workflow de CRM sobre `stage` en vez de `status`; `linearTrend` con suma algebraicamente incorrecta; consultas KPI con alias/columna erróneos; anchos `varchar` desalineados con metadatos; auditoría de transiciones truncada por `varchar(20)`.

## Umbrales

`vitest.config.ts` fija umbrales (70% sentencias/líneas, 55% funciones/ramas — superados con margen). La capa HTTP (`api-routes.ts`) se mide por el E2E, no por la métrica unitaria (nota en el propio config).
