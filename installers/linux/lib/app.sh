# ============================================================================
# CIG ONE — lib/app.sh: código fuente local, .env, migraciones, seeders, build.
#
# 6a. run_app_prepare — valida SRC_DIR (repositorio LOCAL, nunca un remoto),
#      copia el árbol a APP_DIR (rsync, excluye node_modules/.next/.git/.env)
#      y genera .env SOLO si no existe (re-ejecutar no lo sobrescribe).
# 6b. run_migrate_seed — migraciones y seeders idempotentes.
#      NUNCA crea usuarios: el primer administrador se crea desde el
#      navegador (http://<ip>:8081) — requisito del diseño.
# 6c. run_build — compila las dos apps (web y admin).
# Requiere: SRC_DIR, APP_DIR, DB_*, APP_PORT, ADMIN_PORT.
# ============================================================================

# Exporta las variables de $APP_DIR/.env al proceso actual (para npm/node).
export_env() {
  set -a
  # shellcheck disable=SC1090  # ruta dinámica por diseño
  . "$APP_DIR/.env"
  set +a
}

# Si ya existe .env en APP_DIR y la variable no vino explícita del entorno,
# adopta el valor de .env para no romper instalaciones previas (idempotencia).
adopt_env_values() {
  local envfile="$APP_DIR/.env"
  [ -f "$envfile" ] || return 0
  local parsed
  parsed="$(sed -n 's|^DATABASE_URL=postgres://\([^:]*\):\([^@]*\)@\([^:]*\):\([0-9]*\)/\([^[:space:]]*\)$|\1 \2 \3 \4 \5|p' "$envfile" | head -1)"
  [ -n "$parsed" ] || return 0
  local u p h pt n
  # shellcheck disable=SC2086  # la línea se divide en exactamente 5 campos
  read -r u p h pt n <<<"$parsed"
  [ -n "${_DB_USER_SET:-}" ] || DB_USER="$u"
  [ -n "${_DB_PASS_SET:-}" ] || DB_PASS="$p"
  [ -n "${_DB_HOST_SET:-}" ] || DB_HOST="$h"
  [ -n "${_DB_PORT_SET:-}" ] || DB_PORT="$pt"
  [ -n "${_DB_NAME_SET:-}" ] || DB_NAME="$n"
  log "  .env previo detectado: se conservan sus valores (usuario=$DB_USER, bd=$DB_NAME, host=$DB_HOST:$DB_PORT)"
}

run_app_prepare() {
  banner "Fase 5 — Código fuente (copia LOCAL desde SRC_DIR)"

  # SRC_DIR debe ser el repositorio local de CIG ONE (no se clona de remotos).
  [ -d "$SRC_DIR" ] || fail "SRC_DIR no existe: $SRC_DIR (pasa SRC_DIR=/ruta/al/repo)"
  [ -f "$SRC_DIR/package.json" ] && [ -d "$SRC_DIR/apps/web" ] && [ -d "$SRC_DIR/apps/admin" ] \
    || fail "$SRC_DIR no parece la raíz de CIG ONE (faltan package.json / apps/web / apps/admin)"
  grep -q '"name": "cig-one"' "$SRC_DIR/package.json" \
    || warn "SRC_DIR no declara name=cig-one; se continúa con el contenido dado"

  mkdir -p "$APP_DIR"
  rsync -a \
    --exclude node_modules \
    --exclude .next \
    --exclude .git \
    --exclude .env \
    --exclude '*.log' \
    --exclude coverage \
    --exclude test-report \
    --exclude .pg19 \
    "$SRC_DIR/" "$APP_DIR/"
   ok "código copiado: $SRC_DIR → $APP_DIR ($(find "$APP_DIR" -type f -not -path "*/node_modules/*" -not -path "*/.next/*" | wc -l) archivos)"

  # .env: generar solo si no existe (idempotente; documentado en .env.example).
  if [ -f "$APP_DIR/.env" ]; then
    ok ".env ya existe en $APP_DIR — NO se sobrescribe (documenta: DATABASE_URL, SESSION_SECRET_*, CIG_WEB_PORT, CIG_ADMIN_PORT, …)"
    adopt_env_values
    return 0
  fi

  [ -n "$DB_PASS" ] || DB_PASS="$(openssl rand -hex 24)"
  local web_secret admin_secret
  web_secret="$(openssl rand -hex 32)"
  admin_secret="$(openssl rand -hex 32)"

  sed \
    -e "s|^DATABASE_URL=.*|DATABASE_URL=postgres://${DB_USER}:${DB_PASS}@${DB_HOST}:${DB_PORT}/${DB_NAME}|" \
    -e "s|^SESSION_SECRET_WEB=.*|SESSION_SECRET_WEB=${web_secret}|" \
    -e "s|^SESSION_SECRET_ADMIN=.*|SESSION_SECRET_ADMIN=${admin_secret}|" \
    -e "s|^CIG_WEB_PORT=.*|CIG_WEB_PORT=${APP_PORT}|" \
    -e "s|^CIG_ADMIN_PORT=.*|CIG_ADMIN_PORT=${ADMIN_PORT}|" \
    "$APP_DIR/.env.example" > "$APP_DIR/.env"
  chmod 600 "$APP_DIR/.env"
  ok ".env generado (contraseña de BD y secretos de sesión aleatorios; permisos 600)"
  log "  variables documentadas: DATABASE_URL · SESSION_SECRET_WEB · SESSION_SECRET_ADMIN · CIG_WEB_PORT=$APP_PORT · CIG_ADMIN_PORT=$ADMIN_PORT · CIG_DEFAULT_LOCALE · COOKIE_SECURE · CIG_LOG_LEVEL"
}

run_migrate_seed() {
  banner "Fase 8 — Migraciones y seeders (idempotentes, sin usuarios)"

  [ -x "$APP_DIR/scripts/db/migrate.mjs" ] || [ -f "$APP_DIR/scripts/db/migrate.mjs" ] \
    || fail "no existe scripts/db/migrate.mjs en $APP_DIR"
  [ -f "$APP_DIR/scripts/db/seed.mjs" ] \
    || fail "no existe scripts/db/seed.mjs en $APP_DIR"

  (cd "$APP_DIR" && export_env && npm run db:migrate) \
    || fail "fallaron las migraciones (comprueba que PostgreSQL responda en $DB_HOST:$DB_PORT)"
  ok "migraciones aplicadas (las ya aplicadas se saltan)"

  (cd "$APP_DIR" && export_env && npm run db:seed) \
    || fail "fallaron los seeders"
  ok "seeders aplicados (empresa, plantas, roles, permisos; SIN usuarios)"
}

run_build() {
  banner "Fase 9 — Build de las aplicaciones"

  (cd "$APP_DIR" && export_env && npm run build) \
    || fail "falló el build (npm run build: apps/web + apps/admin)"
  ok "build completado: apps/web (:$APP_PORT) y apps/admin (:$ADMIN_PORT)"
}
