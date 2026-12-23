# ============================================================================
# CIG ONE — lib/deps.sh: paquetes base del sistema.
# Comprueba con dpkg y con comando si falta; instala lo que falte vía apt.
# El objetivo es partir de un Ubuntu/Debian "virgen" con acceso a internet.
# ============================================================================
BASE_PACKAGES=(
  git
  curl
  ca-certificates
  gnupg
  lsb-release
  build-essential
  openssl
  jq
  rsync
)

run_deps() {
  banner "Fase 2 — Dependencias base del sistema"

  local missing=()
  local pkg
  for pkg in "${BASE_PACKAGES[@]}"; do
    if dpkg -s "$pkg" >/dev/null 2>&1; then
      log "  · $pkg ya está instalado"
    else
      missing+=("$pkg")
    fi
  done

  if [ "${#missing[@]}" -eq 0 ]; then
    ok "todas las dependencias base están presentes"
    return 0
  fi

  log "  instalando con apt: ${missing[*]}"
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -y
  # shellcheck disable=SC2086  # la expansión intencional pasa la lista a apt
  apt-get install -y --no-install-recommends "${missing[@]}"

  for pkg in "${missing[@]}"; do
    dpkg -s "$pkg" >/dev/null 2>&1 || fail "no se pudo instalar el paquete $pkg"
  done
  ok "dependencias instaladas: ${missing[*]}"
}
