# ============================================================================
# CIG ONE — lib/node.sh: Node.js >= 20.9 (requisito del proyecto).
# Si la versión presente no cumple, configura el repo oficial de NodeSource
# (clave + sources.list, SIN ejecutar scripts remotos) e instala nodejs.
# Requiere: NODE_MAJOR.
# ============================================================================

# Cumple node con (mayor > NODE_MAJOR) o (mayor == NODE_MAJOR y minor >= 9)?
node_satisfies() {
  command -v node >/dev/null 2>&1 || return 1
  local major minor
  major="$(node -v | sed 's/^v//' | cut -d. -f1)"
  minor="$(node -v | sed 's/^v//' | cut -d. -f2)"
  [ "$major" -gt "$NODE_MAJOR" ] && return 0
  [ "$major" -eq "$NODE_MAJOR" ] && [ "$minor" -ge 9 ]
}

run_node() {
  banner "Fase 3 — Node.js >= ${NODE_MAJOR}.9"

  if node_satisfies; then
    ok "Node.js $(node -v) presente (>= ${NODE_MAJOR}.9)"
    return 0
  fi
  if command -v node >/dev/null 2>&1; then
    log "  Node.js $(node -v) no cumple el mínimo (${NODE_MAJOR}.9); se instalará NodeSource ${NODE_MAJOR}.x"
  else
    log "  Node.js no está instalado; se instalará NodeSource ${NODE_MAJOR}.x"
  fi

  # Clave y repo de NodeSource (sin pipe a shell: configuración explícita).
  local keyring=/usr/share/keyrings/nodesource.gpg
  curl -fsSL https://deb.nodesource.com/nsolid.asc \
    | gpg --dearmor --yes -o "$keyring" \
    || fail "no se pudo descargar la clave de NodeSource"
  printf 'deb [signed-by=%s] https://deb.nodesource.com/node_%s.x nodistro main\n' \
    "$keyring" "$NODE_MAJOR" > /etc/apt/sources.list.d/nodesource.list

  apt-get update -y
  apt-get install -y nodejs
  node_satisfies || fail "Node.js quedó instalado ($(node -v 2>/dev/null || echo 'ausente')) pero no cumple >= ${NODE_MAJOR}.9"
  ok "Node.js instalado: $(node -v)"
}
