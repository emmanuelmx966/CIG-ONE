# Backup and Restore

> PostgreSQL 19. All system state (data + branding + users) lives in one database, so a single `pg_dump` covers everything.

## Full backup

```bash
# Variables from CIG ONE's .env
DB_USER=cigone
DB_NAME=cigone

# Compressed custom-format dump (parallelizable, verifiable)
pg_dump -h 127.0.0.1 -U "$DB_USER" -Fc -f "cigone-$(date +%F-%H%M).dump" "$DB_NAME"

# File verification (lists the catalog without restoring)
pg_restore --list "cigone-$(date +%F-%H%M).dump" | head
```

Daily schedule with 14-day retention (systemd timer or cron):

```bash
0 2 * * * /opt/cig-one/scripts/backup.sh
```

`scripts/backup.sh` (create it in your deployment if missing):

```bash
#!/usr/bin/env bash
set -euo pipefail
BACKUP_DIR="${CIG_BACKUP_DIR:-/var/backups/cig-one}"
mkdir -p "$BACKUP_DIR"
pg_dump -h 127.0.0.1 -U cigone -Fc -f "$BACKUP_DIR/cigone-$(date +%F).dump" cigone
find "$BACKUP_DIR" -name 'cigone-*.dump' -mtime +14 -delete
```

## Restore

```bash
# 1. Clean database (dangerous: drops the current one)
psql -h 127.0.0.1 -U cigone -d postgres -c 'DROP DATABASE cigone'
psql -h 127.0.0.1 -U cigone -d postgres -c 'CREATE DATABASE cigone OWNER cigone'

# 2. Restore
pg_restore -h 127.0.0.1 -U cigone -d cigone --no-owner cigone-2026-12-22.dump

# 3. Verify
psql -h 127.0.0.1 -U cigone -d cigone -tAc "SELECT count(*) FROM _migrations"   # >= 17
psql -h 127.0.0.1 -U cigone -d cigone -tAc "SELECT app_name FROM branding_settings"
curl -s http://localhost:8080/api/version
```

## Backup in Docker

```bash
docker exec -t cig-one-db-1 pg_dump -U cigone -Fc cigone > cigone.dump
# restore:
cat cigone.dump | docker exec -i cig-one-db-1 pg_restore -U cigone -d cigone --clean --if-exists
```

## What is included and what is not

| Included | Not included |
| --- | --- |
| 91 data tables, users and Argon2id hashes, permissions, auditing, branding (logo/favicon as bytea) | `.env` (session secrets — back it up separately with mode 600), TLS certificates of your proxy if any |

## Restore drill (recommended)

Restore into a test database monthly and validate: an existing user's login, a per-plant listing, a PDF report and the branding — exactly the E2E steps (`node scripts/e2e/run.mjs`).
