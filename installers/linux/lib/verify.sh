# ============================================================================
# CIG ONE — lib/verify.sh: verificación final y resumen.
#
# - GET /api/version en el sistema general (:APP_PORT) → debe contener 1.0.0.
# - GET / en el panel de administración (:ADMIN_PORT) → 200 o redirección.
# - Si algo falla: advertencia con instrucciones de diagnóstico (NO aborta).
# - Resumen final: URLs, ubicación de credenciales e instrucción de crear el
#   administrador DESDE EL NAVEGADOR en http://<ip>:8081.
# Requiere: APP_PORT, ADMIN_PORT, CIG_VERSION, LOG_FILE, APP_DIR, DB_NAME,
#           DB_USER, SYSTEMD_OK.
# ============================================================================
run_verify() {
  banner "Fase 11 — Verificación y resumen"

  local ip="127.0.0.1"
  ip="$(hostname -I 2>/dev/null | awk '{print $1}' || true)"
  [ -n "$ip" ] || ip="127.0.0.1"

  local web_ok=0 admin_ok=0 body="" status=""
  local i

  # /api/version del sistema general, con reintentos (arranque de Next).
  for i in $(seq 1 30); do
    body="$(curl -fsS -m 5 "http://127.0.0.1:${APP_PORT}/api/version" 2>/dev/null || true)"
    if echo "$body" | grep -q "\"${CIG_VERSION}\""; then web_ok=1; break; fi
    sleep 2
  done
  if [ "$web_ok" = "1" ]; then
    ok "sistema general: GET /api/version → $body"
  else
    warn "el sistema general no respondió con versión $CIG_VERSION en el puerto $APP_PORT"
  fi

  # Panel de administración: cualquier respuesta HTTP (200/30x) cuenta.
  for i in $(seq 1 15); do
    status="$(curl -s -o /dev/null -w '%{http_code}' -m 5 "http://127.0.0.1:${ADMIN_PORT}/" 2>/dev/null || true)"
    if [ -n "$status" ] && [ "$status" != "000" ]; then admin_ok=1; break; fi
    sleep 2
  done
  if [ "$admin_ok" = "1" ]; then
    ok "panel de administración: HTTP $status en el puerto $ADMIN_PORT"
  else
    warn "el panel de administración no respondió en el puerto $ADMIN_PORT"
  fi

  if [ "$web_ok" != "1" ] || [ "$admin_ok" != "1" ]; then
    echo ""
    log "  ┌──────────────────────── ADVERTENCIA ────────────────────────┐"
    log "  │ La verificación HTTP falló. Diagnóstico sugerido:          │"
    log "  │   journalctl -u cig-one-app -u cig-one-admin -n 50          │"
    log "  │   systemctl status cig-one-app cig-one-admin                │"
    log "  │   curl -v http://127.0.0.1:${APP_PORT}/api/version                │"
    log "  │   curl -v http://127.0.0.1:${ADMIN_PORT}/                       │"
    log "  │ Registro completo: $LOG_FILE"
    log "  └─────────────────────────────────────────────────────────────┘"
  fi

  # --- Resumen final ----------------------------------------------------------
  echo ""
  banner "RESUMEN — CIG ONE v$CIG_VERSION instalado en $APP_DIR"
  log "  Sistema general:        http://${ip}:${APP_PORT}   (ver estado: /api/version)"
  log "  Panel de administración: http://${ip}:${ADMIN_PORT}"
  log ""
  log "  Base de datos: PostgreSQL en ${DB_HOST}:${DB_PORT} · base '${DB_NAME}' · rol '${DB_USER}'"
  log "  Credenciales: en ${APP_DIR}/.env (permisos 600) — la contraseña NO se imprime aquí."
  log ""
  log "  ★ PRÓXIMO PASO: NO existe ningún usuario todavía (por diseño)."
  log "    Abre http://${ip}:${ADMIN_PORT} desde el navegador y crea el PRIMER"
  log "    administrador con el asistente inicial (queda bloqueado después)."
  if [ "$SYSTEMD_OK" = "1" ]; then
    log ""
    log "  Servicios: systemctl status cig-one-app cig-one-admin"
    log "             journalctl -u cig-one-app -u cig-one-admin -f"
  fi
  log ""
  log "  Registro de instalación: $LOG_FILE"
}
