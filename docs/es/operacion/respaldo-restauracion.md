# Respaldo y restauración

> PostgreSQL 19. Todo el estado del sistema (datos + branding + usuarios) vive en una base, así que un único `pg_dump` lo cubre todo.

## Respaldo completo

```bash
# Variables del .env de CIG ONE
DB_USER=cigone
DB_NAME=cigone

# Respaldo comprimido con formato directorio (paralelizable, verificable)
pg_dump -h 127.0.0.1 -U "$DB_USER" -Fc -f "cigone-$(date +%F-%H%M).dump" "$DB_NAME"

# Verificación del archivo (lista el catálogo sin restaurar)
pg_restore --list "cigone-$(date +%F-%H%M).dump" | head
```

Programación diaria con retención de 14 días (systemd timer o cron):

```bash
0 2 * * * /opt/cig-one/scripts/backup.sh
```

`scripts/backup.sh` (crear si no existe en tu despliegue):

```bash
#!/usr/bin/env bash
set -euo pipefail
BACKUP_DIR="${CIG_BACKUP_DIR:-/var/backups/cig-one}"
mkdir -p "$BACKUP_DIR"
pg_dump -h 127.0.0.1 -U cigone -Fc -f "$BACKUP_DIR/cigone-$(date +%F).dump" cigone
find "$BACKUP_DIR" -name 'cigone-*.dump' -mtime +14 -delete
```

## Restauración

```bash
# 1. Base limpia (peligroso: destruye la actual)
psql -h 127.0.0.1 -U cigone -d postgres -c 'DROP DATABASE cigone'
psql -h 127.0.0.1 -U cigone -d postgres -c 'CREATE DATABASE cigone OWNER cigone'

# 2. Restaurar
pg_restore -h 127.0.0.1 -U cigone -d cigone --no-owner cigone-2026-12-22.dump

# 3. Verificar
psql -h 127.0.0.1 -U cigone -d cigone -tAc "SELECT count(*) FROM _migrations"   # ≥ 17
psql -h 127.0.0.1 -U cigone -d cigone -tAc "SELECT app_name FROM branding_settings"
curl -s http://localhost:8080/api/version
```

## Respaldo en Docker

```bash
docker exec -t cig-one-db-1 pg_dump -U cigone -Fc cigone > cigone.dump
# restaurar:
cat cigone.dump | docker exec -i cig-one-db-1 pg_restore -U cigone -d cigone --clean --if-exists
```

## Qué incluye y qué no

| Incluye | No incluye |
| --- | --- |
| 91 tablas de datos, usuarios y hashes Argon2id, permisos, auditoría, branding (logo/favicon como bytea) | `.env` (secretos de sesión — respáldalo aparte con permisos 600), certificados TLS del proxy si lo usas |

## Prueba de restauración (recomendado)

Restaura en una base de prueba mensualmente y valida: login de un usuario existente, un listado por planta, un reporte PDF y el branding — exactamente los pasos del E2E (`node scripts/e2e/run.mjs`).
