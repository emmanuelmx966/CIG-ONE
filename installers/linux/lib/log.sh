# ============================================================================
# CIG ONE — lib/log.sh: registro en consola y en LOG_FILE.
# Requiere: LOG_FILE (definido en install.sh). init_log redirige stdout/stderr
# a tee para que TODO quede en /var/log/cig-one-install.log.
# ============================================================================
LOG_STARTED=0

init_log() {
  mkdir -p "$(dirname "$LOG_FILE")"
  : >>"$LOG_FILE"
  exec > >(tee -a "$LOG_FILE") 2>&1
  LOG_STARTED=1
  log "--- $(date -Is) — nueva ejecución del instalador CIG ONE ---"
}

# Línea de registro con marca temporal.
log() {
  printf '[%s] %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*"
}

# Encabezado de fase.
banner() {
  echo ""
  log "=================================================================="
  log "== $*"
  log "=================================================================="
}

ok() {
  log "  OK: $*"
}

warn() {
  log "  AVISO: $*"
}

# Error fatal: sale con código 1 (dispara el trap ERR con la línea).
fail() {
  log "  FATAL: $*"
  exit 1
}
