# ============================================================================
# CIG ONE — lib/pnpm.sh: gestor de paquetes JavaScript con lockfile exacto.
# Detecta el gestor según el lockfile presente en APP_DIR:
#   package-lock.json → npm ci (repo oficial de CIG ONE)
#   pnpm-lock.yaml    → pnpm install --frozen-lockfile (instala pnpm si falta)
# Expone: PM_INSTALL (comando de instalación de dependencias).
# ============================================================================
run_deps_js() {
  banner "Fase 7 — Dependencias JavaScript (lockfile exacto)"

  if [ -f "$APP_DIR/pnpm-lock.yaml" ]; then
    if ! command -v pnpm >/dev/null 2>&1; then
      log "  pnpm no está instalado; habilitando corepack"
      corepack enable 2>/dev/null || npm install -g pnpm
      command -v pnpm >/dev/null 2>&1 || fail "no se pudo instalar pnpm"
    fi
    PM_INSTALL="pnpm install --frozen-lockfile"
    ok "gestor: pnpm ($(pnpm --version)) con --frozen-lockfile"
  else
    [ -f "$APP_DIR/package-lock.json" ] \
      || fail "no hay lockfile en $APP_DIR (se requiere package-lock.json o pnpm-lock.yaml)"
    PM_INSTALL="npm ci --no-audit --no-fund"
    ok "gestor: npm ($(npm --version)) con npm ci (lockfile exacto)"
  fi

  # Nota: sin export_env aquí — npm ci debe instalar TAMBIÉN devDependencies
  # (typescript, etc.); NODE_ENV=production del .env se reserva para build/arranque.
  (cd "$APP_DIR" && $PM_INSTALL) \
    || fail "falló la instalación de dependencias ($PM_INSTALL)"
  ok "dependencias instaladas en $APP_DIR/node_modules"
}
