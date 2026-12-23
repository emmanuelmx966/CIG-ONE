#!/usr/bin/env bash
# ============================================================================
# CIG ONE v1.0.0 — Instalador Linux (Ubuntu/Debian)
#
# Autosuficiente, idempotente y 100% local: NO clona de ningún remoto Git.
# El código fuente se copia desde SRC_DIR (por defecto, el directorio raíz
# de este repositorio, dos niveles arriba del instalador).
#
# Fases (ver lib/):
#   1. detect    — SO, arquitectura, root, systemd.
#   2. deps      — paquetes base del sistema (git, curl, gnupg, jq, …).
#   3. node      — Node.js >= 20.9 (NodeSource si falta).
#   4. postgres  — PostgreSQL 19 (PGDG + fallback jammy-pgdg) y BD idempotente.
#   5. pnpm      — gestor de paquetes JS (npm ci con package-lock.json).
#   6. app       — copia local del código, .env, migraciones, seeders, build.
#   7. services  — usuario de servicio, firewall y systemd (:8080 y :8081).
#   8. verify    — /api/version y panel de administración + resumen final.
#
# IMPORTANTE: no crea ningún usuario de la aplicación. El primer
# administrador se crea SOLO desde el navegador: http://<ip>:8081
#
# Uso (como root, sin sudo interno):
#   sudo bash installers/linux/install.sh
#
# Variables sobreescribibles (entorno):
#   SRC_DIR      origen del código local (defecto: raíz de este repo)
#   APP_DIR      destino de instalación        (defecto: /opt/CIG-ONE)
#   APP_BRANCH   solo informativo en modo local (no hay remoto Git)
#   APP_PORT     puerto del sistema general    (defecto: 8080)
#   ADMIN_PORT   puerto del panel de admin     (defecto: 8081)
#   DB_NAME      base de datos                 (defecto: cigone)
#   DB_USER      rol de PostgreSQL             (defecto: cigone)
#   DB_PASS      contraseña (defecto: aleatoria, se conserva en .env)
#   NODE_MAJOR   serie de Node.js a instalar (defecto: 22 LTS; exige >= 20.9)
#   PG_VERSION   versión de PostgreSQL         (defecto: 19)
#   DB_HOST / DB_PORT   host/puerto de PostgreSQL (defecto: 127.0.0.1 / 5432)
#   LOG_FILE     registro                       (defecto: /var/log/cig-one-install.log)
#   SERVICE_USER usuario de sistema            (defecto: cig-one)
#   UNIT_DIR     dir. de unidades systemd      (defecto: /etc/systemd/system)
#   SKIP_SERVICES=1  no instalar systemd (contenedores)
#   PSQL_ADMIN_AS     prefijo psql administrador (avanzado; defecto:
#                     "runuser -u postgres --")
# ============================================================================
set -Eeuo pipefail

# --- Constantes -------------------------------------------------------------
CIG_VERSION="1.0.0"

# --- ¿Explicitas en el entorno? (para no pisar valores de un .env previo) ---
_DB_NAME_SET="${DB_NAME:+1}"; _DB_USER_SET="${DB_USER:+1}"; _DB_PASS_SET="${DB_PASS:+1}"
_DB_HOST_SET="${DB_HOST:+1}"; _DB_PORT_SET="${DB_PORT:+1}"

# --- Variables sobreescribibles ----------------------------------------------
SRC_DIR="${SRC_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)}"
APP_DIR="${APP_DIR:-/opt/CIG-ONE}"
APP_BRANCH="${APP_BRANCH:-}"
APP_PORT="${APP_PORT:-8080}"
ADMIN_PORT="${ADMIN_PORT:-8081}"
DB_NAME="${DB_NAME:-cigone}"
DB_USER="${DB_USER:-cigone}"
DB_PASS="${DB_PASS:-}"
NODE_MAJOR="${NODE_MAJOR:-22}"   # 22 LTS: los scripts db importan .ts (Node >= 22.6); Node 20 está EOL
PG_VERSION="${PG_VERSION:-19}"
DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-5432}"
LOG_FILE="${LOG_FILE:-/var/log/cig-one-install.log}"
SERVICE_USER="${SERVICE_USER:-cig-one}"
UNIT_DIR="${UNIT_DIR:-/etc/systemd/system}"
SKIP_SERVICES="${SKIP_SERVICES:-0}"
# Nota: se usa ${VAR-default} (no ${VAR:-default}) porque el valor VACÍO es
# legítimo aquí: PSQL_ADMIN_AS="" invoca psql directamente (PGUSER/PGHOST/PGPORT
# del entorno), para clústeres personalizados.
PSQL_ADMIN_AS="${PSQL_ADMIN_AS-runuser -u postgres --}"

# --- Carga de módulos --------------------------------------------------------
LIB_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/lib"
# shellcheck source=lib/log.sh
source "$LIB_DIR/log.sh"
# shellcheck source=lib/detect.sh
source "$LIB_DIR/detect.sh"
# shellcheck source=lib/deps.sh
source "$LIB_DIR/deps.sh"
# shellcheck source=lib/node.sh
source "$LIB_DIR/node.sh"
# shellcheck source=lib/postgres.sh
source "$LIB_DIR/postgres.sh"
# shellcheck source=lib/pnpm.sh
source "$LIB_DIR/pnpm.sh"
# shellcheck source=lib/app.sh
source "$LIB_DIR/app.sh"
# shellcheck source=lib/services.sh
source "$LIB_DIR/services.sh"
# shellcheck source=lib/verify.sh
source "$LIB_DIR/verify.sh"

# --- Requisito: root, SIN sudo interno ---------------------------------------
if [ "$(id -u)" -ne 0 ]; then
  echo "ERROR: este instalador debe ejecutarse como root." >&2
  echo "       Uso: sudo bash installers/linux/install.sh" >&2
  exit 1
fi

# --- Logging (consola + /var/log/cig-one-install.log) ------------------------
init_log

# --- Manejo de errores: línea + función + ruta del log -----------------------
on_error() {
  local rc="$1" line="$2" fn="${3:-nivel superior}"
  echo "" >&2
  log "FATAL (rc=$rc) en la línea $line de ${fn} — instalación interrumpida." >&2
  log "Consulta el registro completo: $LOG_FILE" >&2
}
trap 'on_error $? $LINENO "${FUNCNAME[1]:-top-level}"' ERR

banner "CIG ONE v$CIG_VERSION — instalador Linux (100% local, sin remoto Git)"
log "SRC_DIR=$SRC_DIR  →  APP_DIR=$APP_DIR"
log "Sistema general: puerto $APP_PORT · Panel de administración: puerto $ADMIN_PORT"
[ -n "$APP_BRANCH" ] && log "APP_BRANCH='$APP_BRANCH' (solo informativo: el código se copia desde $SRC_DIR, no se clona)"

run_detect
run_deps
run_node
run_postgres
run_app_prepare      # copia local + .env (antes de crear la BD: parsea .env previo)
run_db               # rol + base de datos (idempotente)
run_deps_js          # npm ci / pnpm --frozen-lockfile
run_migrate_seed     # migraciones + seeders idempotentes (NUNCA crean usuarios)
run_build            # build de ambas apps
run_services         # usuario de servicio, firewall, systemd :8080/:8081
run_verify           # /api/version + panel de administración + resumen

log "Instalación finalizada. Registro: $LOG_FILE"
