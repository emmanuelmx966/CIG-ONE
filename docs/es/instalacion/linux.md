# Instalación en Linux (preferido)

> CIG ONE se instala desde el **paquete local** (ZIP del release) — **no hay repositorio remoto y el instalador nunca hace `git clone`**. El instalador es autosuficiente: sobre un Ubuntu/Debian recién instalado con acceso a internet, comprueba e instala todo lo que falta (incluidas Node.js ≥ 20.9 y PostgreSQL 19). Ejecución: como `root` (`sudo bash …`); el instalador **no usa `sudo` internamente** y aborta con mensaje claro si no es root.

## 1. Requisitos previos

| Requisito | Detalle |
| --- | --- |
| SO soportado | Ubuntu 22.04+ / Debian 12+ (amd64 o arm64) |
| Privilegios | root (`sudo bash installers/linux/install.sh`) |
| RAM | 2 GB mínimo (4 GB recomendado) |
| Disco | 2 GB libres (`/opt/CIG-ONE` + `node_modules`) |
| Puertos | 8080 (sistema general) y 8081 (panel de administración) libres |
| Red | `apt.postgresql.org`, `deb.nodesource.com`, `registry.npmjs.org` (solo si falta algo) |

## 2. Instalación

```bash
unzip CIG-ONE-v1.0.0.zip && cd cig-one     # código LOCAL: no se clona de ningún remoto
sudo bash installers/linux/install.sh
```

Variables sobreescribibles (entorno; todas con valor por defecto):

```bash
SRC_DIR=/ruta/al/repo        # origen LOCAL del código (defecto: raíz del repo)
APP_DIR=/opt/CIG-ONE         # destino de la instalación
APP_BRANCH=v1.0.0            # SOLO informativo en modo local (no hay remoto Git)
APP_PORT=8080                # puerto del sistema general
ADMIN_PORT=8081              # puerto del panel de administración (siempre distinto)
DB_NAME=cigone  DB_USER=cigone  DB_PASS=...   # BD; contraseña aleatoria si se omite
DB_HOST=127.0.0.1  DB_PORT=5432               # conexión a PostgreSQL
NODE_MAJOR=22                # serie a instalar si falta (22 LTS; exige >= 20.9)
PG_VERSION=19                # versión de PostgreSQL requerida
LOG_FILE=/var/log/cig-one-install.log         # registro completo
SERVICE_USER=cig-one         # usuario de sistema para los servicios
UNIT_DIR=/etc/systemd/system # directorio de unidades systemd
SKIP_SERVICES=1              # contenedores: no instalar unidades systemd
PSQL_ADMIN_AS='runuser -u postgres --'        # (avanzado) invocación psql administrativa
```

El instalador es **idempotente**: re-ejecutarlo no rompe nada ni duplica usuarios, bases de datos o servicios (comprueba cada paso y salta/actualiza lo existente). Todo queda registrado en `/var/log/cig-one-install.log`; ante cualquier error aborta indicando la línea exacta y la ruta del registro (`set -euo pipefail` + `trap ERR`).

### Qué hace exactamente (11 fases)

1. **Reconocimiento**: distribución y versión (`/etc/os-release`), arquitectura, root, systemd operativo.
2. **Dependencias base**: `git curl ca-certificates gnupg lsb-release build-essential openssl jq rsync` (instala las que falten con apt).
3. **Node.js**: si la versión presente no cumple ≥ 20.9, configura el repo oficial de NodeSource (clave + `sources.list`, sin ejecutar scripts remotos) e instala la serie `NODE_MAJOR`.
4. **PostgreSQL 19**: si falta, añade el repositorio PGDG del codename de la distro; **fallback documentado a `jammy-pgdg`** (con advertencia registrada) si esa suite no expone el paquete. Arranca/crea el clúster y comprueba que el servidor responda antes de continuar.
5. **Código fuente**: copia el árbol **desde `SRC_DIR` local** a `/opt/CIG-ONE` con rsync (excluye `node_modules/.next/.git/.env/logs`) — nunca clona de un remoto.
6. **Base de datos**: crea rol y base si faltan y sincroniza la contraseña — idempotente, nunca duplica ni destruye.
7. **`.env`**: se genera **solo si no existe** (contraseña de BD y secretos de sesión aleatorios, permisos 600); en re-ejecuciones se conservan sus valores.
8. **Dependencias JS**: `npm ci` con lockfile exacto (o `pnpm install --frozen-lockfile` si el repo usara pnpm).
9. **Migraciones y seeders**: `npm run db:migrate` y `npm run db:seed` — idempotentes y **sin crear usuarios**.
10. **Build y servicios**: `npm run build` de ambas apps; usuario de sistema `cig-one`, firewall (ufw activo) y unidades systemd **separadas**: `cig-one-app` (:8080) y `cig-one-admin` (:8081). En contenedores sin systemd: instala las unidades y muestra el arranque manual (o `SKIP_SERVICES=1`).
11. **Verificación**: `GET /api/version` (debe devolver `1.0.0`) y respuesta HTTP del panel; si falla, advertencia con diagnóstico (`journalctl -u cig-one-app -u cig-one-admin`). Resumen final con URLs, ubicación de credenciales y el siguiente paso.

## 3. Primer arranque: crear el administrador (desde el navegador)

Tras la instalación **no existe ningún usuario** — a propósito, el instalador jamás crea administradores:

1. Abre `http://<ip-servidor>:8081` → asistente de configuración.
2. Completa: nombre, correo, contraseña fuerte (12+ caracteres con mayúsculas, minúsculas, números y símbolo) y confirmación.
3. El asistente se **bloquea definitivamente** tras crear el primer administrador.
4. Accede al sistema general en `http://<ip-servidor>:8080` con esas credenciales.

## 4. Operación habitual

```bash
sudo systemctl status cig-one-app cig-one-admin
sudo systemctl restart cig-one-app
journalctl -u cig-one-app -u cig-one-admin -f   # logs en tiempo real
```

Actualizar a una nueva versión (paquete local, sin remoto):

```bash
unzip CIG-ONE-v1.1.0.zip -d /tmp/nueva && cd /tmp/nueva/cig-one
sudo SRC_DIR=/tmp/nueva/cig-one bash installers/linux/install.sh   # idempotente: reconstruye y reaplica migraciones
```

## 5. Respaldo y restauración

Ver [../operacion/respaldo-restauracion.md](../operacion/respaldo-restauracion.md).

## 6. Docker (alternativa)

```bash
cd docker && docker compose up -d
# luego abre http://localhost:8081 y crea el administrador
```

Usa la imagen oficial `postgres:19` y levanta las dos apps en puertos distintos (ver `docker/docker-compose.yml`).

## 7. Problemas frecuentes

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| `el instalador debe ejecutarse como root` | se lanzó sin sudo | `sudo bash installers/linux/install.sh` |
| `PostgreSQL sigue sin responder` | clúster no iniciado | `sudo pg_ctlcluster 19 main start` y re-ejecutar |
| `postgresql-19 no candidato` en distro exótica | suite PGDG sin paquete | el instalador ya prueba `jammy-pgdg`; si sigue fallando, revisa `apt-cache policy postgresql-19` |
| Puerto 8080/8081 ocupado | otro servicio | `APP_PORT=9090 ADMIN_PORT=9091 sudo -E bash …` y ajusta firewall |
| Verificación HTTP falla | apps aún arrancando o caídas | `journalctl -u cig-one-app -u cig-one-admin -n 50` |
| Build lento | primera compilación | normal (compila 2 apps) |
