#!/usr/bin/env bash
# ============================================================================
# CIG ONE — guard de sintaxis y versiones (falla la CI si se viola).
# Reglas: sin ^/~ en package.json; sin enum/namespace/any; sin middleware.ts;
# sin APIs retiradas de Next; sin FLOAT/REAL/DOUBLE PRECISION para datos de
# negocio; lockfile commiteado y sincronizado.
# ============================================================================
set -euo pipefail
cd "$(dirname "$0")/.."
FAILURES=0
fail() { echo "GUARD-FAIL: $1"; FAILURES=$((FAILURES + 1)); }

echo "== 1. Versiones exactas (sin ^ ni ~) =="
for manifest in package.json packages/core/package.json apps/web/package.json apps/admin/package.json; do
  if [ ! -f "$manifest" ]; then fail "missing $manifest"; continue; fi
  BAD=$(grep -E '"[^"]+":\s*"[~^]' "$manifest" || true)
  if [ -n "$BAD" ]; then fail "rango de versión en $manifest: $BAD"; fi
done
if ! grep -q '^save-exact=true$' .npmrc 2>/dev/null; then fail ".npmrc debe contener save-exact=true"; fi
if [ ! -f package-lock.json ]; then fail "package-lock.json debe estar commiteado"; fi

echo "== 2. Sintaxis TypeScript prohibida =="
TS_HITS=$(grep -rn --include='*.ts' --include='*.tsx' --exclude-dir=.next -E '^\s*(export\s+)?(const\s+)?enum\s+[A-Za-z_]' packages apps scripts 2>/dev/null || true)
if [ -n "$TS_HITS" ]; then fail "enum prohibido:\n$TS_HITS"; fi
NS_HITS=$(grep -rn --include='*.ts' --include='*.tsx' --exclude-dir=.next -E '^\s*(export\s+)?namespace\s+[A-Za-z_]' packages apps scripts 2>/dev/null || true)
if [ -n "$NS_HITS" ]; then fail "namespace prohibido:\n$NS_HITS"; fi
# .next/types es código generado por Next: se excluye.
ANY_HITS=$(grep -rn --include='*.ts' --include='*.tsx' --exclude-dir=.next -E ':\s*any\b|as\s+any\b' packages apps 2>/dev/null || true)
if [ -n "$ANY_HITS" ]; then fail "any prohibido:\n$ANY_HITS"; fi
DECORATOR_HITS=$(grep -rn --include='*.ts' --include='*.tsx' --exclude-dir=.next -E '^\s*@[A-Za-z]+\(' packages apps 2>/dev/null || true)
if [ -n "$DECORATOR_HITS" ]; then fail "decoradores prohibidos:\n$DECORATOR_HITS"; fi

echo "== 3. middleware.ts prohibido (Next 16: proxy.ts; CIG ONE no usa ninguno) =="
MW=$(find apps packages -path '*/.next' -prune -o \( -name 'middleware.ts' -o -name 'middleware.js' \) -print 2>/dev/null || true)
if [ -n "$MW" ]; then fail "middleware.ts encontrado: $MW"; fi

echo "== 4. APIs retiradas de Next.js =="
for api in 'images\.domains' 'serverRuntimeConfig' 'publicRuntimeConfig' 'next lint'; do
  HITS=$(grep -rn --include='*.ts' --include='*.tsx' --include='*.mjs' --exclude-dir=.next -E "$api" apps packages scripts 2>/dev/null || true)
  if [ -n "$HITS" ]; then fail "API retirada '$api':\n$HITS"; fi
done

echo "== 5. Motor de BD: solo PostgreSQL =="
SQL_HITS=$(grep -rniE --exclude-dir=.next '\b(sqlite|mysql|mariadb)\b' apps packages scripts migrations seeders --include='*.ts' --include='*.mjs' --include='*.sql' 2>/dev/null | grep -v 'postgres' || true)
if [ -n "$SQL_HITS" ]; then fail "referencia a motor prohibido:\n$SQL_HITS"; fi

echo "== 6. NUMERIC obligatorio: sin FLOAT/REAL/DOUBLE PRECISION en migraciones =="
# Solo definiciones reales de columnas; los comentarios que documentan la
# regla (líneas que empiezan por --) no cuentan.
FLOAT_HITS=$(grep -rniE '\b(float|real|double precision)\b' migrations seeders --include='*.sql' 2>/dev/null | grep -vE '^\S+:[0-9]+:\s*--' | grep -vE '^\s*--' || true)
if [ -n "$FLOAT_HITS" ]; then fail "tipo de coma flotante en migraciones:\n$FLOAT_HITS"; fi

echo "== 7. Sincronía manifest ↔ lockfile =="
if command -v npm >/dev/null 2>&1; then
  if ! npm install --package-lock-only --ignore-scripts --silent --dry-run >/dev/null 2>&1; then
    fail "package-lock.json no coincide con package.json (ejecuta npm install)"
  fi
fi

if [ "$FAILURES" -gt 0 ]; then
  echo "GUARD: $FAILURES incumplimiento(s)"
  exit 1
fi
echo "GUARD: OK — todas las restricciones se cumplen"
