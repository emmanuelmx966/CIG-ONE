# Linux Installation (preferred)

> CIG ONE installs from the **local release package (ZIP)** — there is **no remote repository and the installer never runs `git clone`**. The installer is self-sufficient: on a fresh Ubuntu/Debian with internet access it checks and installs everything missing (including Node.js ≥ 20.9 and PostgreSQL 19). Run it as `root` (`sudo bash …`); it uses **no internal `sudo`** and aborts with a clear message when not run as root.

## 1. Prerequisites

| Requirement | Detail |
| --- | --- |
| Supported OS | Ubuntu 22.04+ / Debian 12+ (amd64 or arm64) |
| Privileges | root (`sudo bash installers/linux/install.sh`) |
| RAM | 2 GB minimum (4 GB recommended) |
| Disk | 2 GB free (`/opt/CIG-ONE` + `node_modules`) |
| Ports | 8080 (general system) and 8081 (admin panel) free |
| Network | `apt.postgresql.org`, `deb.nodesource.com`, `registry.npmjs.org` (only when something is missing) |

## 2. Installation

```bash
unzip CIG-ONE-v1.0.0.zip && cd cig-one     # LOCAL source: never cloned from a remote
sudo bash installers/linux/install.sh
```

Overridable environment variables (all have defaults):

```bash
SRC_DIR=/path/to/repo        # LOCAL source of the code (default: repo root)
APP_DIR=/opt/CIG-ONE         # installation target
APP_BRANCH=v1.0.0            # informational only in local mode (no Git remote)
APP_PORT=8080                # general system port
ADMIN_PORT=8081              # admin panel port (always different)
DB_NAME=cigone  DB_USER=cigone  DB_PASS=...   # DB; random password when omitted
DB_HOST=127.0.0.1  DB_PORT=5432               # PostgreSQL connection
NODE_MAJOR=22                # series to install when missing (22 LTS; >= 20.9 required)
PG_VERSION=19                # required PostgreSQL version
LOG_FILE=/var/log/cig-one-install.log         # full log
SERVICE_USER=cig-one         # system user for the services
UNIT_DIR=/etc/systemd/system # systemd unit directory
SKIP_SERVICES=1              # containers: skip systemd units
PSQL_ADMIN_AS='runuser -u postgres --'        # (advanced) admin psql invocation
```

The installer is **idempotent**: re-running breaks nothing and duplicates no users, databases or services (every step checks and skips/updates existing state). Everything is logged to `/var/log/cig-one-install.log`; on any error it aborts reporting the exact line and log path (`set -euo pipefail` + `trap ERR`).

### What it does exactly (11 phases)

1. **Detection**: distribution and version (`/etc/os-release`), architecture, root, systemd availability.
2. **Base dependencies**: `git curl ca-certificates gnupg lsb-release build-essential openssl jq rsync` (apt-installs the missing ones).
3. **Node.js**: when the installed version is below ≥ 20.9, configures the official NodeSource repository (key + `sources.list`, never piping remote scripts to a shell) and installs the `NODE_MAJOR` series.
4. **PostgreSQL 19**: when missing, adds the PGDG repository for the distro codename; **documented fallback to `jammy-pgdg`** (warning logged) when that suite does not expose the package. Starts/creates the cluster and verifies the server answers before continuing.
5. **Source code**: rsyncs the tree **from the local `SRC_DIR`** into `/opt/CIG-ONE` (excludes `node_modules/.next/.git/.env/logs`) — never clones from a remote.
6. **Database**: creates role and database when missing and syncs the password — idempotent, never duplicates or destroys.
7. **`.env`**: generated **only when absent** (random DB password and session secrets, mode 600); existing values are preserved on re-runs.
8. **JS dependencies**: `npm ci` with the exact lockfile (or `pnpm install --frozen-lockfile` if the repo used pnpm).
9. **Migrations and seeders**: `npm run db:migrate` and `npm run db:seed` — idempotent and **never create users**.
10. **Build and services**: `npm run build` of both apps; `cig-one` system user, firewall (active ufw) and **separate** systemd units: `cig-one-app` (:8080) and `cig-one-admin` (:8081). On systemd-less containers: units are installed and manual start is printed (or `SKIP_SERVICES=1`).
11. **Verification**: `GET /api/version` (must return `1.0.0`) and an HTTP response from the admin panel; on failure, a warning with diagnostics (`journalctl -u cig-one-app -u cig-one-admin`). Final summary with URLs, credentials location and next step.

## 3. First start: create the administrator (from the browser)

After installation **there is no user at all** — by design; the installer never creates administrators:

1. Open `http://<server-ip>:8081` → setup wizard.
2. Fill in: name, email, a strong password (12+ characters with upper/lowercase, digits and a symbol) and confirmation.
3. The wizard **locks itself permanently** after the first administrator is created.
4. Sign in to the general system at `http://<server-ip>:8080` with those credentials.

## 4. Day-to-day operation

```bash
sudo systemctl status cig-one-app cig-one-admin
sudo systemctl restart cig-one-app
journalctl -u cig-one-app -u cig-one-admin -f   # live logs
```

Upgrading to a new version (local package, no remote):

```bash
unzip CIG-ONE-v1.1.0.zip -d /tmp/new && cd /tmp/new/cig-one
sudo SRC_DIR=/tmp/new/cig-one bash installers/linux/install.sh   # idempotent: rebuilds and re-applies migrations
```

## 5. Backup and restore

See [../operations/backup-restore.md](../operations/backup-restore.md).

## 6. Docker (alternative)

```bash
cd docker && docker compose up -d
# then open http://localhost:8081 and create the administrator
```

Uses the official `postgres:19` image and runs both apps on distinct ports (see `docker/docker-compose.yml`).

## 7. Common problems

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `el instalador debe ejecutarse como root` | launched without sudo | `sudo bash installers/linux/install.sh` |
| `PostgreSQL sigue sin responder` | cluster not started | `sudo pg_ctlcluster 19 main start` and re-run |
| no `postgresql-19` candidate on exotic distro | PGDG suite lacks the package | the installer already tries `jammy-pgdg`; if still failing, check `apt-cache policy postgresql-19` |
| Port 8080/8081 busy | another service | `APP_PORT=9090 ADMIN_PORT=9091 sudo -E bash …` and adjust the firewall |
| HTTP verification fails | apps still booting or crashed | `journalctl -u cig-one-app -u cig-one-admin -n 50` |
| Slow build | first compilation | normal (2 apps compiled) |
