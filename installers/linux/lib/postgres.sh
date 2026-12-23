# ============================================================================
# CIG ONE — lib/postgres.sh: PostgreSQL $PG_VERSION + base de datos.
#
# 4a. run_postgres — instala PostgreSQL $PG_VERSION desde PGDG si falta,
#      con FALLBACK documentado a jammy-pgdg cuando la distro no tiene
#      paquete para la versión requerida; arranca/crea el clúster y comprueba
#      que el servidor responde ANTES de continuar.
# 4b. run_db — crea rol y base de datos de forma idempotente (nunca duplica).
#
# Requiere: PG_VERSION, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASS,
#           PSQL_ADMIN_AS, DISTRO_ID, DISTRO_CODENAME, ARCH.
# ============================================================================

pg_major_installed() {
  command -v psql >/dev/null 2>&1 || { echo 0; return; }
  psql --version | grep -oE '[0-9]+' | head -1
}

# Ejecuta psql con privilegios de superusuario local.
# Producción: "runuser -u postgres --" (peer auth por socket unix).
# Personalizable vía PSQL_ADMIN_AS + PGUSER/PGHOST del entorno.
psql_admin() {
  # shellcheck disable=SC2086  # PSQL_ADMIN_AS puede contener varias palabras
  $PSQL_ADMIN_AS psql -v ON_ERROR_STOP=1 -p "$DB_PORT" "$@"
}

pg_ready() {
  pg_isready -h "$DB_HOST" -p "$DB_PORT" -t 5 >/dev/null 2>&1
}

# Configura el repositorio PGDG con un codename dado y refresca apt.
configure_pgdg() {
  local suite="$1"   # p. ej. "trixie-pgdg" o el fallback "jammy-pgdg"
  local keyring=/usr/share/keyrings/pgdg.gpg
  local listfile=/etc/apt/sources.list.d/pgdg.list
  curl -fsSL https://www.postgresql.org/media/keys/ACCC4CF8.asc \
    | gpg --dearmor --yes -o "$keyring" \
    || fail "no se pudo descargar la clave de PGDG (apt.postgresql.org)"
  printf 'deb [signed-by=%s] http://apt.postgresql.org/pub/repos/apt %s main\n' \
    "$keyring" "$suite" > "$listfile"
  log "  PGDG configurado: $suite ($listfile)"
  apt-get update -y
}

run_postgres() {
  banner "Fase 4 — PostgreSQL $PG_VERSION"

  if [ "$(pg_major_installed)" -eq "$PG_VERSION" ]; then
    ok "PostgreSQL $(psql --version | awk '{print $3}') ya presente"
  else
    [ "$(pg_major_installed)" -eq 0 ] \
      && log "  PostgreSQL no está instalado; se instalará desde PGDG" \
      || log "  PostgreSQL $(pg_major_installed) presente pero se requiere $PG_VERSION; se instalará desde PGDG"

    configure_pgdg "${DISTRO_CODENAME}-pgdg"

    if ! apt-cache policy "postgresql-$PG_VERSION" 2>/dev/null | grep -q 'Candidate:'; then
      warn "la distro ($DISTRO_ID $DISTRO_CODENAME) no expone postgresql-$PG_VERSION en ${DISTRO_CODENAME}-pgdg; aplicando FALLBACK documentado: jammy-pgdg"
      configure_pgdg "jammy-pgdg"
    fi

    apt-get install -y "postgresql-$PG_VERSION" "postgresql-client-$PG_VERSION"
    [ "$(pg_major_installed)" -eq "$PG_VERSION" ] \
      || fail "postgresql-$PG_VERSION no quedó instalado"
    ok "PostgreSQL $PG_VERSION instalado desde PGDG"
  fi

  # Servidor operativo (arrancar/crear clúster si hace falta) — idempotente.
  if pg_ready; then
    ok "PostgreSQL responde en $DB_HOST:$DB_PORT"
    return 0
  fi
  log "  el servidor no responde en $DB_HOST:$DB_PORT; intentando arrancarlo"

  if command -v pg_ctlcluster >/dev/null 2>&1; then
    if ! pg_lsclusters "$PG_VERSION" 2>/dev/null | grep -qE '\bmain\b'; then
      log "  no existe clúster $PG_VERSION/main; creándolo"
      pg_createcluster "$PG_VERSION" main --start \
        || warn "pg_createcluster falló; se intentará el arranque del servicio"
    fi
    pg_ctlcluster "$PG_VERSION" main start 2>/dev/null || true
  fi
  service postgresql start 2>/dev/null || true

  pg_ready || fail "PostgreSQL sigue sin responder en $DB_HOST:$DB_PORT (revisa: journalctl -u postgresql@${PG_VERSION}-main / pg_lsclusters)"
  ok "PostgreSQL arrancado y respondiendo en $DB_HOST:$DB_PORT"
}

run_db() {
  banner "Fase 6 — Base de datos (idempotente)"

  # Rol (crear si falta; sincronizar contraseña siempre — idempotente).
  local role_exists
  role_exists="$(psql_admin -d postgres -tAc "SELECT 1 FROM pg_roles WHERE rolname='${DB_USER}'" 2>/dev/null || true)"
  if [ "$role_exists" = "1" ]; then
    log "  rol '$DB_USER' ya existe; se sincroniza su contraseña"
  else
    log "  creando rol '$DB_USER'"
    psql_admin -d postgres -c "CREATE ROLE ${DB_USER} LOGIN"
  fi
  psql_admin -d postgres -c "ALTER ROLE ${DB_USER} WITH LOGIN PASSWORD '${DB_PASS}'"
  ok "rol '$DB_USER' listo"

  # Base de datos (crear si falta; nunca se elimina una existente).
  local db_exists
  db_exists="$(psql_admin -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'" 2>/dev/null || true)"
  if [ "$db_exists" = "1" ]; then
    log "  base de datos '$DB_NAME' ya existe (se conserva su contenido)"
  else
    psql_admin -d postgres -c "CREATE DATABASE ${DB_NAME} OWNER ${DB_USER}"
    log "  base de datos '$DB_NAME' creada (propietario: $DB_USER)"
  fi
  psql_admin -d postgres -c "ALTER DATABASE ${DB_NAME} OWNER TO ${DB_USER}"
  ok "base de datos '$DB_NAME' lista en $DB_HOST:$DB_PORT"

  warn "la credencial de BD se guarda (permisos 600) en $APP_DIR/.env — no se imprime en consola"
}
