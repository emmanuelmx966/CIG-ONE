# EVIDENCE.md — Evidencia de verificación de CIG ONE 1.0.0

> Registros de las verificaciones ejecutadas en el entorno de desarrollo (Debian 13, Node 24, PostgreSQL 19.0 real). Cada sección indica qué se ejecutó, el resultado y dónde está el comprobante. **Verificado a fondo = ejecutado aquí; No verificable aquí = documentado con el motivo y cómo verificarlo.**

## 1. Instalación en servidor virgen Linux

**Verificado a fondo (componentes; ver nota de instalación completa).**
- `scripts/setup-pg19.sh` (registro del sandbox) aprovisionó PostgreSQL **19.0 real** (`PostgreSQL 19.0 (Debian 19.0-2.pgdg13+1)`) desde cero, incluida la corrección de dependencias (`liburing`) y socket en espacio de usuario.
- El instalador `installers/linux/install.sh` implementa cada paso (Node 20, PGDG 19, rol/base, `npm ci`, build, migraciones, seeders, systemd en 8080/8081, healthchecks) y es idempotente.
- **Idempotencia de los pasos críticos probada**: `migrations.test.ts` re-aplica migraciones/seeders sin cambios (147→148 pruebas en verde) y `test-report/e2e.json` muestra "base de datos reinstalada" + arranque completo.
- **Nota honesta**: la secuencia completa `install.sh` no se ejecutó sobre un Ubuntu 22.04 virgen con root (el sandbox no otorga root); los pasos individuales y su idempotencia sí se verificaron aquí. Sigue `docs/es/instalacion/linux.md` en una VM para el registro final.

## 2. Instalación en Windows

**No verificable aquí** (el entorno es Linux). `installers/windows/install.ps1` está implementado (winget + EDB PG19 silencioso + rol/base + build + migraciones + servicios NSSM/tareas + healthchecks, idempotente). Documentado con esta salvedad en `docs/*/instalacion|installation/windows.md`.

## 3. Creación del administrador desde el navegador + bloqueo

**Verificado a fondo.**
- Capturas reales del flujo: `evidence/01-asistente-es.png` (asistente) → `02-admin-creado-es.png` (creado) → `03-panel-administracion.png` (sesión iniciada).
- HTTP: `POST /api/setup/admin` → 201; segundo intento → **409 bloqueado** (pasos 4-6 de `test-report/e2e.json`; `setup-wizard.test.ts` verifica hash Argon2id, rol SYS_ADMIN y las 3 plantas).
- Ningún usuario se crea por script/consola (el seeder no inserta usuarios: probado).

## 4. Personalización de logo, favicon y colores desde el navegador

**Verificado a fondo.**
- Captura del formulario: `evidence/04-personalizacion-visual.png`.
- E2E pasos 17-19 (`test-report/e2e.json`): cambio de color + subida de logo SVG vía multipart desde `:8081`, visible en `:8080` (`#0f766e` + binario servido). `branding.test.ts` cubre persistencia, validación (hex/MIME/tamaño), borrado y auditoría del cambio.

## 5. Ejecución de pruebas

**Verificado a fondo.** `test-report/report.md` + `test-report/vitest.json` + `test-report/e2e.json`:
- **148/148 pruebas** unitarias + de integración (PostgreSQL 19 real, base dedicada `cigone_test`).
- **29/29 pasos E2E** sobre HTTP con ambas apps en puertos distintos (arranque en verde → asistente → logins separados → CSRF → CRUD NUMERIC exacto → workflow → branding → reportes PDF/CSV/XLSX → ES/EN → RBAC).
- **Cobertura** de `packages/core` (lógica de negocio): sentencias **84.57%**, líneas **87.45%**, funciones **88.9%**, ramas **70.5%** (umbral 70% superado).
- La suite detectó y corrigió **10 defectos reales** durante el desarrollo (detalle en `docs/es/desarrollador/pruebas.md`).

## 6. Funcionamiento en ES y EN

**Verificado a fondo.** E2E pasos 23-24: `/es/login` contiene "Iniciar sesión" y `/en/login` contiene "Sign in" (200). Captura del asistente en español (`01`); los diccionarios verifican paridad de claves ES/EN por prueba. Reportes PDF/CSV/XLSX generados en ambos idiomas con títulos y encabezados correctos.

## 7. PostgreSQL 19 como único motor + NUMERIC

**Verificado a fondo.** `/api/version` reporta `PostgreSQL 19.0 (Debian 19.0-2.pgdg13+1)`. Cero columnas `float/real/double precision` en las 91 tablas (prueba de introspección). Precisión NUMERIC exacta de extremo a extremo: `99999999999999.9999` y acarreo `100000000000000.0000` en SQL; rechazo de desbordes (400) — E2E pasos 10-12 y `entities-crud.test.ts`.

## 8. Stack con versiones exactas y sintaxis prohibida

**Verificado a fondo.** `package.json`/lockfile con TypeScript **7.0.2**, Next **16.4.6**, React **19.3.1**, Tailwind **4.3.5** (instalados y construidos aquí). `npm run guard` en verde: sin `^`/`~`, sin `enum`/`namespace`/`any`/`middleware.ts`/APIs retiradas, lockfile sincronizado.

## 9. Puertos distintos y repositorio

- Web `:8080`, admin `:8081` (E2E paso 2 y capturas 03-04).
- Git con historial por fases y tags `v0.1.0` … `v1.0.0`; 114 documentos ES/EN; README bilingüe; endpoint `/api/version` funcional.

## 10. v1.0.0 — Correcciones pre-release: licencia propietaria + instalador Linux completo + empaquetado local

Estas correcciones se aplicaron **antes del primer release oficial** (la versión permanece en `1.0.0`; no existe `1.0.1`). El repositorio es **100% local**: sin remoto, sin push, el instalador copia el código desde `SRC_DIR` (nunca `git clone`).

### 10.1 Licencia propietaria (sin MIT)

- `LICENSE` (MIT) **eliminado**; creados `LICENSE.md` (inglés) y `LICENSE.es.md` (español, prevaleciente) con: copyright 2025-2026 Emmanuel Caballero de la Rosa (Tijuana, Baja California, México), contactos, todos los derechos reservados, propiedad exclusiva, **cláusula de marcas** (la mera mención de «CIG»/«CIG ONE» no otorga derecho alguno), **cláusula de proceso legal** (cesión de derechos futuros ante autoridad competente en México, contrato escrito firmado), restricciones, sin garantía, terminación automática y ley mexicana/Baja California.
- `package.json` → `"license": "SEE LICENSE IN LICENSE.md"`; `README.md` (ES/EN), `CONTRIBUTING.md`, `docs/es/README.md` y `docs/en/README.md` (índices con sección de licenciamiento) actualizados.
- Verificación: `grep -rnwi "MIT"` (límites de palabra, excluyendo `.git`, `node_modules`, `coverage`, `test-report`, `package-lock.json`, `*.tsbuildinfo`) → **0 menciones activas** fuera de la documentación de la propia eliminación: las únicas 5 coincidencias son documentales y justificadas (CHANGELOG, secciones "Eliminado/Removed" que describen el cambio, y este mismo §10.1); ninguna declara ni concede licencia MIT. Las coincidencias de `grep -ri "mit"` sin límites de palabra son falsos positivos revisados uno a uno: `noEmit` (tsc), `submit`, `límite/admite/omite/permite` (español) y las **321 licencias MIT de dependencias de terceros dentro de `package-lock.json`** (software del ecosistema npm, ajeno a CIG ONE y no distribuido como propio).

### 10.2 Instalador Linux: ejecución real documentada

**Entorno de la prueba** (contenedor Debian, sin privilegios root ni systemd — documentado con honestidad): Debian GNU/Linux **13 (trixie)**, amd64, node v24.23.0, **PostgreSQL 19.0 real** (binarios oficiales PGDG 19.0-2.pgdg13+1, clúster en 127.0.0.1:5433). El instalador **real** se ejecutó con un arnés de pruebas (`scripts` externos al repo) cuyos *stubs* simulan EXCLUSIVAMENTE las operaciones que exigen root: `id` (simula uid 0), `apt-get`/`dpkg` (instaló `lsb-release`, el único paquete base que faltaba), `useradd`/`getent`/`chown`. **Todo lo demás fue real**: detección de SO, node, `pg_isready`, rsync del código (353 archivos), `.env` con secretos `openssl`, **creación del rol `cigone_install` y la base `cigone_install_test` en PostgreSQL 19.0**, `npm ci` (lockfile exacto), **17 migraciones + seeders (6 roles, 128 permisos, 301 permisos-por-rol)**, **build de ambas apps**, escritura de las unidades systemd `cig-one-app.service`/`cig-one-admin.service` y verificación HTTP.

```bash
# 1ª pasada (instalación desde cero)
bash run-test.sh reset        # → rc=0, 11 fases OK
# 2ª pasada (idempotencia, sin limpiar nada)
bash run-test.sh keep         # → rc=0
```

Salida resumida por fase (1ª pasada): detección **debian 13 trixie amd64** ✓ · dependencias base ✓ · Node.js v24.23.0 (≥ 20.9) ✓ · PostgreSQL 19.0 responde en 127.0.0.1:5433 ✓ · código copiado (353 archivos) ✓ · `.env` generado (600) ✓ · rol y base creados ✓ · `npm ci` ✓ · migraciones 17/17 + seeders ✓ · build web+admin ✓ · unidades systemd escritas + advertencia "systemd NO operativo (contenedor)" ✓ · verificación HTTP con advertencia y diagnóstico sugerido (`journalctl -u cig-one-app -u cig-one-admin`) ✓ · **rc=0**.

**Verificación de la app instalada** (arranque manual tal como indica el propio instalador en entornos sin systemd):

- `curl http://127.0.0.1:8080/api/version` → `{"name":"CIG ONE","version":"1.0.0","node":"v24.23.0","postgres":"PostgreSQL 19.0 (Debian 19.0-2.pgdg13+1) …"}` ✓
- `curl -i http://127.0.0.1:8081/` → **HTTP 307, `location: /es/setup`** (el asistente de creación del primer administrador está disponible) ✓
- `SELECT count(*) FROM users` en la base recién instalada → **0** (el instalador **no** crea usuarios; el único camino es el navegador) ✓

**Idempotencia (2ª pasada, `keep`)**: rc=0; el rol y la base **no se duplicaron** ("ya existe; se sincroniza su contraseña" / "se conserva su contenido"), `.env` **no se sobrescribió** (se conservaron usuario/BD/host del `.env` previo), las migraciones ya aplicadas **se saltaron** (0 applied / 17 skipped) y los seeders fueron no-op por `ON CONFLICT` (los contadores de creación devolvieron 0 filas nuevas). El usuario de sistema solo se crea una vez (comprobado contra el passwd simulado del arnés).

**El instalador NO usa `sudo` internamente**: exige root de entrada (`id -u` = 0) y aborta con mensaje claro si no; opera directamente como root. **No crea administrador por script**: ver §10.2 (count=0) y la redirección 307 a `/es/setup`.

### 10.3 Empaquetado local del release v1.0.0

- **ZIP** `CIG-ONE-v1.0.0.zip` con el **repositorio COMPLETO**: árbol de trabajo **más la carpeta `.git/`** (ramas `main` y `V1`, tag anotado `v1.0.0`, único commit de release). Al descomprimirlo se obtiene el repositorio Git local funcional tal cual está (sin remoto). Excluye `node_modules`, `.next`, `.env`, `*.tsbuildinfo` y artefactos de cobertura regenerables.
- **Historial limpio dentro de `.git`**: reflogs expirados y objetos inalcanzables podados (`git reflog expire --expire=now --all && git gc --prune=now`); `git log` muestra exactamente el commit de release.
- **Trazabilidad**: `CIG-ONE-v1.0.0.zip.sha256`, `CIG-ONE-v1.0.0.manifest.txt` (SHA-256 por archivo), `CIG-ONE-v1.0.0.bundle` (`git bundle --all`, clonable, con rama `V1` y tag `v1.0.0`) y `EVIDENCE-v1.0.0.md` (hash del commit, tag, hashes y comandos de verificación) — ver dicho documento junto al ZIP.
- Historial: **único commit de release** (estrategia A documentada: correcciones pre-release integradas en el commit de v1.0.0) con tag anotado `v1.0.0`. Sin remoto y sin push en ningún momento.

## Cómo reproducir esta evidencia

```bash
npm ci && npm run build
node scripts/e2e/run.mjs          # regenera test-report/e2e.json
npx vitest run --coverage         # 148 pruebas + cobertura
bash scripts/check-guard.sh       # restricciones de sintaxis/versiones
```

Para la evidencia del instalador v1.0.0, ver §10.2 (arnés de pruebas con stubs documentados + PostgreSQL 19.0 real) o ejecuta `sudo bash installers/linux/install.sh` en un Ubuntu/Debian virgen: las fases 1-11 son idénticas.
