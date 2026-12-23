# Changelog

All notable changes to this project are documented in this file, in Spanish and English.
Formato basado en [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versionado [SemVer](https://semver.org).

## [1.0.0] — 2026-12-22 — PRIMER RELEASE OFICIAL / FIRST OFFICIAL RELEASE

### Español

#### Agregado
- **45 módulos funcionales** con entidades, permisos por módulo, flujos de estado y auditoría (manufactura, suministros, finanzas, ventas, RR. HH., calidad/EHS, mantenimiento, plataforma).
- **PostgreSQL 19.0** como único motor: 91 tablas, 17 migraciones versionadas con checksum, seeders idempotentes (empresa, 3 plantas, 6 roles, 128 permisos) y política NUMERIC estricta (dinero 18,4; cantidades 18,6; porcentajes 5,2).
- **Autenticación Argon2id** (OWASP 2024: m=19456, t=2, p=1) con rehash automático, sesiones en base de datos, cookies HttpOnly/SameSite=Lax, bloqueo por intentos, rate limiting y verificación CSRF por Origin.
- **RBAC por módulo y planta** con alcance multi-planta en todas las consultas.
- **Panel de administración en puerto independiente** (8081) con **asistente de creación del administrador desde el navegador**, bloqueado permanentemente tras el primer administrador.
- **Personalización visual desde el navegador**: logo, favicon, colores, tema y nombre por cliente, persistidos en PostgreSQL e inyectados como variables CSS (Tailwind 4 `@theme inline`).
- **Sistema bilingüe ES/EN** de extremo a extremo: interfaz, validaciones, mensajes, reportes y documentación.
- **Reportes PDF/CSV/XLSX** en ambos idiomas (10 informes) con decimales exactos y registro de ejecuciones.
- **Panel BI** con KPIs por planta, gráficos SVG y **pronóstico predictivo** (media móvil y tendencia lineal con Decimal exacto).
- **Suite de pruebas**: 148 unitarias+integración y 29 pasos E2E HTTP, cada una justificada; cobertura ≥ 70% (84%+ sentencias); reporte consolidado.
- **Docker/compose** con `postgres:19`, CI de GitHub Actions y guard de sintaxis prohibida.
- **Documentación ES/EN completa** por carpetas, incluidos 90 manuales por módulo generados desde el registro de metadatos.
- **Licencia propietaria** de Emmanuel Caballero de la Rosa (Tijuana, Baja California, México): `LICENSE.md` (inglés) y `LICENSE.es.md` (español, prevaleciente), con cláusulas de marcas y de formalización legal de transferencias (cesión de derechos futuros ante autoridad competente en México). Las contribuciones quedan bajo esa misma licencia.
- **Instalador Linux autosuficiente, idempotente y 100% local** (`installers/linux/install.sh` + `lib/` modular): reconoce el SO, comprueba e instala lo que falte (paquetes base, Node.js ≥ 20.9 vía NodeSource, PostgreSQL 19 vía PGDG con **fallback documentado a `jammy-pgdg`**), prepara el servidor (usuario de sistema, permisos, firewall), crea rol y base de forma idempotente, **copia el código desde un directorio local (`SRC_DIR`, sin `git clone` de ningún remoto)**, genera `.env` solo si no existe, instala dependencias con lockfile exacto, aplica migraciones y seeders, compila ambas apps, instala unidades systemd separadas (`cig-one-app` :8080 y `cig-one-admin` :8081), verifica `/api/version` y el panel, y registra todo en `/var/log/cig-one-install.log` con `set -euo pipefail` + `trap ERR`.
- **Instalador Windows alineado** (`installers/windows/install.ps1`): misma lógica (detectar → comprobar → instalar faltantes → preparar → copiar código local con `-SrcDir` → instalar → verificar), idempotente, con registro en `C:\ProgramData\CIG-ONE\install.log` y servicios `cig-one-app`/`cig-one-admin` en puertos separados.

#### Corregido (hallazgos de la propia suite de pruebas)
- `sessions.app`/`audit_log.app` ampliadas a `varchar(5)` para admitir `'admin'`.
- Tabla `storage_bins` añadida (faltaba en el esquema); `id` surrogate en tablas de unión.
- Flujo del CRM alineado al campo `status` del motor genérico.
- `linearTrend` con suma algebraicamente incorrecta (Σxy) corregida.
- Consultas de KPIs con alias y columna erróneos (`ar_invoices.total`) corregidas.
- Auditoría de transiciones truncada por `varchar(20)` ampliada a 60.

#### Eliminado (correcciones pre-release)
- **Licencia MIT eliminada por completo** del repositorio: `LICENSE` (MIT) sustituido por la licencia propietaria; actualizados `README.md` (ES/EN), `package.json` (`"license": "SEE LICENSE IN LICENSE.md"`), `CONTRIBUTING.md`, índices de `docs/es/` y `docs/en/` y documentación de instalación (sin referencias a `git clone` de remotos: el código se obtiene del paquete local).

### English

#### Added
- **45 functional modules** with entities, per-module permissions, status workflows and auditing (manufacturing, supply chain, finance, sales, HR, quality/EHS, maintenance, platform).
- **PostgreSQL 19.0** as the only engine: 91 tables, 17 checksummed versioned migrations, idempotent seeders (company, 3 plants, 6 roles, 128 permissions) and strict NUMERIC policy (money 18,4; quantities 18,6; percentages 5,2).
- **Argon2id authentication** (OWASP 2024: m=19456, t=2, p=1) with automatic rehash, database sessions, HttpOnly/SameSite=Lax cookies, attempt lockout, rate limiting and Origin-based CSRF verification.
- **RBAC by module and plant** with multi-plant scoping on every query.
- **Administration panel on an independent port** (8081) with the **browser setup wizard** for the first administrator, permanently locked afterwards.
- **Visual customization from the browser**: logo, favicon, colors, theme and app name per client, persisted in PostgreSQL and injected as CSS variables (Tailwind 4 `@theme inline`).
- **Bilingual ES/EN system** end to end: UI, validation, messages, reports and documentation.
- **PDF/CSV/XLSX reports** in both languages (10 reports) with exact decimals and run logging.
- **BI dashboard** with per-plant KPIs, SVG charts and **predictive forecasting** (moving average and exact linear trend).
- **Test suite**: 148 unit+integration tests and 29 HTTP E2E steps, each justified; coverage ≥ 70% (84%+ statements); consolidated report.
- **Docker/compose** with `postgres:19`, GitHub Actions CI and forbidden-syntax guard.
- **Complete ES/EN documentation** by folder, including 90 per-module manuals generated from the metadata registry.
- **Proprietary license** of Emmanuel Caballero de la Rosa (Tijuana, Baja California, México): `LICENSE.md` (English) and `LICENSE.es.md` (Spanish, prevailing), including the trademark clause and the legal-formalization clause for transfers (assignment of future rights before the competent authority in México). Contributions fall under that same license.
- **Self-sufficient, idempotent, 100% local Linux installer** (`installers/linux/install.sh` + modular `lib/`): detects the OS, checks and installs whatever is missing (base packages, Node.js ≥ 20.9 via NodeSource, PostgreSQL 19 via PGDG with a **documented `jammy-pgdg` fallback**), prepares the server (system user, permissions, firewall), idempotently creates role and database, **copies the code from a local directory (`SRC_DIR`; no `git clone` from any remote)**, generates `.env` only when absent, installs dependencies with the exact lockfile, applies migrations and seeders, builds both apps, installs separate systemd units (`cig-one-app` :8080 and `cig-one-admin` :8081), verifies `/api/version` and the panel, and logs everything to `/var/log/cig-one-install.log` with `set -euo pipefail` + `trap ERR`.
- **Aligned Windows installer** (`installers/windows/install.ps1`): same logic (detect → check → install missing → prepare → copy local code with `-SrcDir` → install → verify), idempotent, logging to `C:\ProgramData\CIG-ONE\install.log` and `cig-one-app`/`cig-one-admin` services on separate ports.

#### Fixed (findings of the test suite itself)
- `sessions.app`/`audit_log.app` widened to `varchar(5)` to fit `'admin'`.
- Missing `storage_bins` table added; surrogate `id` on junction tables.
- CRM workflow aligned to the generic engine's `status` field.
- `linearTrend` algebraically wrong sum (Σxy) fixed.
- KPI queries with wrong alias and column (`ar_invoices.total`) fixed.
- Transition auditing truncated by `varchar(20)` widened to 60.

#### Removed (pre-release corrections)
- **MIT license fully removed** from the repository: the MIT `LICENSE` was replaced by the proprietary license; `README.md` (ES/EN), `package.json` (`"license": "SEE LICENSE IN LICENSE.md"`), `CONTRIBUTING.md`, the `docs/es/` and `docs/en/` indexes and the installation documentation were updated (no `git clone` from remotes: the code comes from the local package).

[1.0.0]: https://example.invalid/cig-one/releases/tag/v1.0.0

