# Windows Installation

> CIG ONE on Windows Server 2019+/10/11 with PowerShell 5.1+. PostgreSQL **19** and Node.js LTS are installed automatically when missing. The source code is copied from a LOCAL directory (`-SrcDir`) — **there is no remote repository and the installer never runs `git clone`**.

## 1. Prerequisites

| Requirement | Detail |
| --- | --- |
| OS | Windows 10/11 or Windows Server 2019+ |
| Privileges | PowerShell **as Administrator** (the installer aborts otherwise) |
| RAM | 4 GB minimum |
| Disk | 3 GB free |
| Ports | 8080 and 8081 free (the installer adds firewall rules) |
| Network | Access to `nodejs.org` and `get.enterprisedb.com` (only when something is missing) |

## 2. Installation

Open PowerShell **as Administrator** (unzip the local package first):

```powershell
Expand-Archive CIG-ONE-v1.0.0.zip -DestinationPath C:\src    # LOCAL source
cd C:\src\cig-one
powershell -ExecutionPolicy Bypass -File .\installers\windows\install.ps1
```

Parameters (all optional; they mirror the Linux installer variables):

```powershell
powershell ... -File .\install.ps1 `
  -SrcDir C:\src\cig-one `      # LOCAL source of the code (default: repo root)
  -AppDir C:\CIG-ONE `          # target (default: C:\CIG-ONE)
  -AppPort 8080 -AdminPort 8081 # separate ports: general system / admin panel
  -DbName cigone -DbUser cigone -DbPass '<password>'       # DB (random when omitted)
  -DbHost 127.0.0.1 -DbPort 5432 -PgVersion 19 -NodeMajor 22
```

The installer is **idempotent**: re-running breaks nothing and duplicates no services, role or database; an existing `.env` is never overwritten. Everything is logged to `C:\ProgramData\CIG-ONE\install.log` (the PostgreSQL superuser password generated during the silent install is kept in `C:\ProgramData\CIG-ONE\pg-superuser.pass`).

### What it does exactly (same logic as Linux)

1. **Detection**: Windows version, administrator privileges and directories.
2. **Node.js**: when the installed version is below ≥ 20.9, silently installs the official NodeSource MSI.
3. **PostgreSQL 19**: when missing, installs the EDB community installer unattended (`--mode unattended`), leaves the `postgresql-x64-19` service running and **verifies version 19 before continuing**.
4. **Local code copy** from `-SrcDir` to `-AppDir` with robocopy (excluding `node_modules`/`.next`/`.git`/`.env`); generates `.env` only when absent (random secrets).
5. **Database**: creates (or syncs) role and database — idempotent, never duplicates.
6. **Dependencies + data + build**: `npm ci` with the exact lockfile, idempotent migrations and seeders (**no users created**) and `npm run build` of both apps.
7. **Windows services**: creates, or **updates when they already exist**, `cig-one-app` (8080) and `cig-one-admin` (8081) — ALWAYS on separate ports — with automatic restart on failure and firewall rules.
8. **Verification**: `GET /api/version` (must return `1.0.0`) and an HTTP response from the panel; final summary with URLs and credentials location.

## 3. First start: create the administrator (from the browser)

The installer **never creates users**: after installation there is none.

1. Open `http://localhost:8081` (or the server IP).
2. Create the administrator with the wizard: name, email, strong password and confirmation.
3. The wizard **locks itself** after the first administrator.
4. Sign in to the general system at `http://localhost:8080`.

## 4. Day-to-day operation

```powershell
Get-Service cig-one-app, cig-one-admin
Restart-Service cig-one-app
Get-EventLog -LogName Application -Source 'cig-one-app' -Newest 20
```

Upgrading (local package, no remote): unzip the new version and re-run `install.ps1 -SrcDir <new-path>` (idempotent: updates services, rebuilds and re-applies migrations).

## 5. Backup and restore

See [../operations/backup-restore.md](../operations/backup-restore.md) (the `pg_dump`/`pg_restore` commands apply to Windows with absolute paths).

## 6. Verification note

The Windows installer is implemented and reviewed, but **it was not run on a real Windows machine during development** (the integration environment is Linux): the Linux path is the one verified end to end (including idempotent re-runs). Validate steps 2-3 on a test machine before production; if the exact EDB installer for the required version is not available at `get.enterprisedb.com`, download it manually from <https://www.postgresql.org/download/windows/> and adjust the corresponding parameter.
