# CIG ONE

**Sistema de gestión empresarial (ERP) multi-planta, bilingüe ES/EN** — 45 módulos funcionales sobre **Next.js 16 · TypeScript 7 · Tailwind CSS 4 · PostgreSQL 19**, con autenticación **Argon2id**, panel de administración en **puerto independiente** y personalización visual (logo, favicon, colores, tema) **desde el navegador**.

---

## Inicio rápido / Quick start

### Español

Requisitos: Node.js ≥ 20.9, PostgreSQL 19 y acceso `sudo` (o Docker).

```bash
# El código fuente proviene del paquete local — no hay repositorio remoto:
unzip CIG-ONE-v1.0.0.zip && cd cig-one
sudo bash installers/linux/install.sh        # instala TODO e idempotente
```

Tras la instalación **no existe ningún usuario** (a propósito):

1. Abre `http://<ip>:8081` → **asistente inicial** → crea el administrador desde el navegador (se bloquea para siempre después).
2. Entra al sistema general en `http://<ip>:8080`.

Alternativa con Docker (imagen `postgres:19`):

```bash
cd docker && docker compose up -d
# abre http://localhost:8081 y crea el administrador
```

Desarrollo local:

```bash
cp .env.example .env            # ajusta DATABASE_URL y secretos
npm ci
node scripts/db/migrate.mjs     # 17 migraciones idempotentes
node scripts/db/seed.mjs        # empresa + 3 plantas + roles + permisos
npm run dev:web                 # :3000
npm run dev:admin               # :3001
```

### English

Requirements: Node.js ≥ 20.9, PostgreSQL 19 and `sudo` access (or Docker).

```bash
# Source code comes from the local package — there is no remote repository:
unzip CIG-ONE-v1.0.0.zip && cd cig-one
sudo bash installers/linux/install.sh        # installs EVERYTHING, idempotently
```

After installation **there is no user at all** (by design):

1. Open `http://<ip>:8081` → **setup wizard** → create the administrator from the browser (locked forever afterwards).
2. Sign in to the general system at `http://<ip>:8080`.

Docker alternative (`postgres:19` image):

```bash
cd docker && docker compose up -d
# open http://localhost:8081 and create the administrator
```

Local development:

```bash
cp .env.example .env            # set DATABASE_URL and secrets
npm ci
node scripts/db/migrate.mjs     # 17 idempotent migrations
node scripts/db/seed.mjs        # company + 3 plants + roles + permissions
npm run dev:web                 # :3000
npm run dev:admin               # :3001
```

---

## El sistema / The system

| | |
| --- | --- |
| **Aplicaciones** | `apps/web` (sistema general, :8080) y `apps/admin` (panel de administración, :8081 — siempre en puerto distinto) |
| **Núcleo compartido** | `packages/core`: datos, Argon2id, sesiones, RBAC, auditoría, i18n, módulos, reportes |
| **Módulos** | 45 módulos funcionales con entidades, permisos, flujos de estado y auditoría: manufactura, cadena de suministro, finanzas, ventas, RR. HH., calidad/EHS, mantenimiento y plataforma |
| **Base de datos** | PostgreSQL 19 único motor; 91 tablas; **NUMERIC(p,s) para todo dato de negocio** (sin FLOAT/REAL/DOUBLE PRECISION) |
| **Seguridad** | Argon2id (m=19456, t=2, p=1) con rehash automático; sesiones en BD con cookies HttpOnly; RBAC por módulo y planta; límite de intentos; verificación CSRF por Origin; auditoría completa |
| **Idiomas** | ES/EN en interfaz, validaciones, mensajes, reportes y documentación; conmutación en caliente |
| **Branding** | Logo, favicon, colores, tema y nombre por cliente, desde el navegador, sin recompilar |

## Stack con versiones exactas / Exact pinned stack

TypeScript **7.0.2** · Next.js **16.4.6** · React **19.3.1** · Tailwind CSS **4.3.5** · PostgreSQL **19.0** · `@node-rs/argon2` 2.2.2 · `pg` 8.23.1 · `decimal.js` 10.6.0 · `zod` 4.6.7 · `vitest` 5.1.2 · `@biomejs/biome` 2.6.11 — sin `^`/`~`; lockfile commiteado ([docs](docs/es/desarrollador/stack-versiones.md)).

## Pruebas / Testing

```bash
npm test               # 148 pruebas unitarias + integración (PostgreSQL 19 real)
npm run test:e2e       # 29 pasos HTTP sobre ambas apps
npm run test:coverage  # cobertura ≥ 70% (real: 84%+ sentencias)
```

Cada prueba está justificada en [docs/es/desarrollador/pruebas.md](docs/es/desarrollador/pruebas.md); el reporte consolidado se genera en `test-report/report.md`.

## Documentación / Documentation

- **ES**: [docs/es](docs/es) — instalación, usuario (manual por módulo ×45), administración, desarrollador, operación
- **EN**: [docs/en](docs/en) — installation, user (per-module manual ×45), administrator, developer, operations
- [CHANGELOG.md](CHANGELOG.md) · [EVIDENCE.md](EVIDENCE.md) · [CONTRIBUTING.md](CONTRIBUTING.md) · [LICENSE.md](LICENSE.md) (propietaria / [LICENSE.es.md](LICENSE.es.md))

## Licencia / License

**Software propietario** — Copyright (c) 2025-2026 **Emmanuel Caballero de la Rosa**, Tijuana, Baja California, México. Todos los derechos reservados. Los términos completos están en [LICENSE.es.md](LICENSE.es.md) (español, versión prevaleciente) y [LICENSE.md](LICENSE.md) (inglés). Queda prohibido copiar, modificar, distribuir o usar el software en entornos comerciales, productivos o educativos sin autorización previa por escrito del propietario (caballeroemmanuel966@gmail.com · emmanuel@emmanuel-mx.com).

**Nota sobre marcas / Trademark notice**: «CIG» y «CIG ONE», junto con sus logos y elementos de marca, son marcas del Licenciante. La mera mención, referencia, inclusión o uso de «CIG» o «CIG ONE» en cualquier documento, repositorio, instalación o comunicación no otorga, por sí misma, ningún derecho, licencia, título o interés sobre el Software.

**Proprietary software** — Copyright (c) 2025-2026 **Emmanuel Caballero de la Rosa**, Tijuana, Baja California, México. All rights reserved. Full terms are available in [LICENSE.md](LICENSE.md) (English) and [LICENSE.es.md](LICENSE.es.md) (Spanish, prevailing version). Copying, modifying, distributing or using the software in commercial, production or educational environments without the owner's prior written authorization is prohibited. The names "CIG" and "CIG ONE" are trademarks of the Licensor; their mere mention, reference, inclusion or use does not by itself grant any right, license, title or interest in the Software.

## Scripts útiles / Useful scripts

| Comando | Qué hace |
| --- | --- |
| `npm run db:migrate` / `db:seed` | Migraciones/seeders idempotentes |
| `npm run build` / `start:web` / `start:admin` | Compilación y arranque en 8080/8081 |
| `npm run guard` | Verifica restricciones de sintaxis y versiones |
| `npm run lint` / `typecheck` | Biome + TypeScript estricto |
| `node scripts/gen-module-docs.mjs` | Regenera los 90 manuales por módulo |
| `node scripts/test-report.mjs` | Consolida el reporte de pruebas |

---

**Versión**: 1.0.0 · **Licencia**: propietaria — © 2025-2026 Emmanuel Caballero de la Rosa · Hecho con versiones exactas y sin rangos.
