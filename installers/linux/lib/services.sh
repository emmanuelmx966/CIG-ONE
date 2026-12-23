# ============================================================================
# CIG ONE — lib/services.sh: preparación del servidor y servicios systemd.
#
# - Usuario/grupo de sistema (creado si falta; idempotente).
# - Permisos: propietario del código; .env con 600.
# - Firewall: ufw permite APP_PORT y ADMIN_PORT (solo si ufw está activo).
# - Unidades systemd SEPARADAS (nunca el mismo puerto):
#     cig-one-app.service   → sistema general   (:APP_PORT,  8080)
#     cig-one-admin.service → panel de admin    (:ADMIN_PORT, 8081)
# - En contenedores sin systemd: instala las unidades y avisa (SKIP_SERVICES=1
#   las omite por completo).
# Requiere: APP_DIR, APP_PORT, ADMIN_PORT, SERVICE_USER, UNIT_DIR, SYSTEMD_OK.
# ============================================================================
run_services() {
  banner "Fase 10 — Preparación del servidor y servicios systemd"

  if [ "$SKIP_SERVICES" = "1" ]; then
    warn "SKIP_SERVICES=1: no se instalan unidades systemd (modo contenedor)"
    chown_app
    return 0
  fi

  # --- Usuario y grupo de sistema (idempotente) ------------------------------
  if getent passwd "$SERVICE_USER" >/dev/null 2>&1; then
    ok "usuario de sistema '$SERVICE_USER' ya existe"
  else
    useradd --system --home-dir "$APP_DIR" --shell /usr/sbin/nologin "$SERVICE_USER"
    ok "usuario de sistema '$SERVICE_USER' creado (sin shell de login)"
  fi

  chown_app

  # --- Firewall (solo si ufw está activo; idempotente) ------------------------
  if command -v ufw >/dev/null 2>&1 && ufw status 2>/dev/null | grep -q 'Status: active'; then
    ufw allow "${APP_PORT}/tcp"
    ufw allow "${ADMIN_PORT}/tcp"
    ok "ufw permite los puertos $APP_PORT y $ADMIN_PORT"
  else
    log "  ufw no activo: no se toca el firewall"
  fi

  # --- Unidades systemd (se reescriben idénticas: idempotente) ---------------
  mkdir -p "$UNIT_DIR"
  write_unit "cig-one-app"   "CIG ONE — sistema general (puerto $APP_PORT)"  "apps/web"   "CIG_WEB_PORT"   "$APP_PORT"
  write_unit "cig-one-admin" "CIG ONE — panel de administración (puerto $ADMIN_PORT)" "apps/admin" "CIG_ADMIN_PORT" "$ADMIN_PORT"
  ok "unidades escritas: $UNIT_DIR/cig-one-app.service y $UNIT_DIR/cig-one-admin.service"

  if [ "$SYSTEMD_OK" = "1" ]; then
    systemctl daemon-reload
    systemctl enable cig-one-app.service cig-one-admin.service
    systemctl restart cig-one-app.service cig-one-admin.service
    ok "servicios habilitados y (re)arrancados: cig-one-app, cig-one-admin"
  else
    warn "systemd no operativo: unidades instaladas pero NO gestionadas."
    log "  Arranque manual:  cd $APP_DIR && npm run start:web   (:$APP_PORT)"
    log "                    cd $APP_DIR && npm run start:admin (:$ADMIN_PORT)"
    log "  Con systemd real: systemctl daemon-reload && systemctl enable --now cig-one-app cig-one-admin"
  fi
}

chown_app() {
  if id "$SERVICE_USER" >/dev/null 2>&1; then
    chown -R "$SERVICE_USER:$SERVICE_USER" "$APP_DIR"
    chmod 600 "$APP_DIR/.env" 2>/dev/null || true
    ok "propietario de $APP_DIR: $SERVICE_USER (permisos .env = 600)"
  fi
}

# Genera una unidad systemd para una app del monorepo.
# $1=nombre  $2=descripción  $3=workspace  $4=var de puerto  $5=puerto
write_unit() {
  local name="$1" desc="$2" workspace="$3" portvar="$4" port="$5"
  cat > "$UNIT_DIR/${name}.service" <<EOF
# Unidad generada por installers/linux/install.sh (CIG ONE v1.0.0)
[Unit]
Description=${desc}
Documentation=file://$APP_DIR/README.md
After=network-online.target postgresql.service
Wants=network-online.target

[Service]
Type=simple
User=$SERVICE_USER
Group=$SERVICE_USER
WorkingDirectory=$APP_DIR
# El .env de la raíz alimenta DATABASE_URL/secretos (next.config.ts lo carga);
# el puerto se fija aquí para que la unidad siempre mande sobre .env antiguos.
Environment=${portvar}=${port}
ExecStart=/usr/bin/npm run start --workspace $workspace
Restart=on-failure
RestartSec=5
# Endurecimiento básico
NoNewPrivileges=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
EOF
}
