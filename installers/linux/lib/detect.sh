# ============================================================================
# CIG ONE — lib/detect.sh: reconocimiento del sistema.
# Detecta distribución, versión, arquitectura, codename de apt y si systemd
# está operativo (para contenedores: las unidades se escriben igualmente).
# Exporta: DISTRO_ID, DISTRO_VERSION, DISTRO_CODENAME, ARCH, SYSTEMD_OK
# ============================================================================
run_detect() {
  banner "Fase 1 — Reconocimiento del sistema"

  [ -r /etc/os-release ] || fail "no se pudo leer /etc/os-release (sistema no soportado)"
  # shellcheck disable=SC1091
  . /etc/os-release
  DISTRO_ID="${ID:-unknown}"
  DISTRO_VERSION="${VERSION_ID:-}"
  DISTRO_CODENAME="${VERSION_CODENAME:-}"

  case "$DISTRO_ID" in
    debian|ubuntu)
      ok "distribución soportada: $DISTRO_ID $DISTRO_VERSION (${PRETTY_NAME:-})"
      ;;
    *)
      fail "distribución no soportada: '$DISTRO_ID'. Este instalador requiere Ubuntu o Debian."
      ;;
  esac

  [ -n "$DISTRO_CODENAME" ] || DISTRO_CODENAME="$(lsb_release -cs 2>/dev/null || true)"
  [ -n "$DISTRO_CODENAME" ] || fail "no se pudo determinar el codename de la distribución (necesario para PGDG)"

  ARCH="$(dpkg --print-architecture 2>/dev/null || uname -m)"
  case "$ARCH" in
    amd64|arm64) ok "arquitectura: $ARCH" ;;
    *) warn "arquitectura no probada: $ARCH (se continúa bajo propio riesgo)" ;;
  esac

  if command -v systemctl >/dev/null 2>&1 && systemctl is-system-running >/dev/null 2>&1; then
    SYSTEMD_OK=1
    ok "systemd operativo ($(systemctl is-system-running 2>/dev/null || true))"
  else
    SYSTEMD_OK=0
    warn "systemd NO operativo (contenedor): las unidades se instalarán en $UNIT_DIR pero no se gestionarán; ejecuta SKIP_SERVICES=1 para omitirlas"
  fi

  log "resumen: $DISTRO_ID $DISTRO_VERSION ($DISTRO_CODENAME) · $ARCH · systemd=$SYSTEMD_OK · root=$(id -un)"
}
