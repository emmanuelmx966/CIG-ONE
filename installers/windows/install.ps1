# ============================================================================
# CIG ONE v1.0.0 — Instalador Windows (PowerShell, idempotente, 100% local)
#
# MISMA LÓGICA QUE EL INSTALADOR LINUX:
#   1. Detecta Windows y exige privilegios de administrador.
#   2. Comprueba Node.js >= 20.9, PostgreSQL 19, npm; instala lo que falte.
#   3. Prepara el servidor: directorio C:\CIG-ONE, servicios de Windows.
#   4. Crea rol y base de datos PostgreSQL (idempotente, sin duplicar).
#   5. COPIA el código desde -SrcDir (repositorio LOCAL; NO clona de remoto).
#   6. Genera .env SOLO si no existe (no se sobrescribe en re-ejecuciones).
#   7. npm ci (lockfile exacto) + migraciones + seeders (idempotentes,
#      SIN usuarios) + build de las dos apps.
#   8. Registra/actualiza los servicios de Windows (cig-one-app :8080 y
#      cig-one-admin :8081, SIEMPRE en puertos separados).
#   9. Verifica /api/version y el panel de administración; escribe el resumen.
#
# El instalador NO crea ningún usuario de la aplicación: el primer
# administrador se crea SOLO desde el navegador en http://<ip>:8081
#
# Uso (PowerShell como administrador):
#   powershell -ExecutionPolicy Bypass -File .\installers\windows\install.ps1
#   powershell ... -File .\install.ps1 -SrcDir D:\repo\cig-one -AppDir C:\CIG-ONE `
#                  -AppPort 8080 -AdminPort 8081 -DbName cigone -DbUser cigone `
#                  -DbPass '<contraseña>'
#
# Registro: C:\ProgramData\CIG-ONE\install.log
# ============================================================================
#Requires -Version 5.1

[CmdletBinding()]
param(
    # Origen LOCAL del código (defecto: raíz del repo, dos niveles arriba).
    [string]$SrcDir = (Split-Path -Parent (Split-Path -Parent (Split-Path -Parent $PSCommandPath))),
    [string]$AppDir = 'C:\CIG-ONE',
    [int]$AppPort = 8080,
    [int]$AdminPort = 8081,
    [string]$DbName = 'cigone',
    [string]$DbUser = 'cigone',
    [string]$DbPass = '',
    # Parámetros avanzados (no cambian en una instalación normal).
    [string]$DbHost = '127.0.0.1',
    [int]$DbPort = 5432,
    [string]$PgVersion = '19',
    [string]$ServiceUser = 'cig-one',
    [string]$NodeMajor = '22'   # 22 LTS: los scripts db importan .ts (Node >= 22.6)
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$CigVersion = '1.0.0'
$LogDir = 'C:\ProgramData\CIG-ONE'
$LogFile = Join-Path $LogDir 'install.log'

# ----------------------------------------------------------------------------
# Registro: consola + C:\ProgramData\CIG-ONE\install.log
# ----------------------------------------------------------------------------
function Log($message) {
    $line = '[{0}] {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $message
    Write-Host $line
    Add-Content -Path $LogFile -Value $line
}
function Ok($message)   { Log "  OK: $message" }
function Warn($message) { Log "  AVISO: $message" }
function Die($message) {
    Log "  FATAL: $message"
    Log "Consulta el registro completo: $LogFile"
    exit 1
}

# ----------------------------------------------------------------------------
# Fase 1 — Detección: Windows + administrador + directorios
# ----------------------------------------------------------------------------
function Test-Admin {
    $identity = [Security.Principal.WindowsIdentity]::GetCurrent()
    (New-Object Security.Principal.WindowsPrincipal($identity)).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}
function Invoke-Detect {
    Log 'Fase 1 - Reconocimiento del sistema'
    if (-not (Test-Admin)) { Die 'este instalador debe ejecutarse como Administrador (PowerShell elevado)' }
    [string]$os = (Get-CimInstance Win32_OperatingSystem).Caption
    Ok "Windows detectado: $os ($( $env:PROCESSOR_ARCHITECTURE ))"
    New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
    New-Item -ItemType Directory -Force -Path $AppDir | Out-Null
    Ok "directorio de destino: $AppDir"
}

# ----------------------------------------------------------------------------
# Fase 2 — Node.js >= NodeMajor.9 (instalación silenciosa del MSI oficial)
# ----------------------------------------------------------------------------
function Get-NodeMajor { if (Get-Command node -ErrorAction SilentlyContinue) { (node -v) -replace '^v','' -split '\.' | Select-Object -First 1 } else { '0' } }
function Get-NodeMinor { if (Get-Command node -ErrorAction SilentlyContinue) { (node -v) -replace '^v','' -split '\.' | Select-Object -Skip 1 -First 1 } else { '0' } }
function Invoke-Node {
    Log "Fase 2 - Node.js >= $($NodeMajor).9"
    $okNode = (([int](Get-NodeMajor) -gt [int]$NodeMajor) -or (([int](Get-NodeMajor) -eq [int]$NodeMajor) -and ([int](Get-NodeMinor) -ge 9)))
    if ($okNode) { Ok "Node.js $(node -v) presente"; return }

    Log "instalando Node.js LTS ${NodeMajor}.x (MSI oficial, silencioso)..."
    $msi = Join-Path $env:TEMP "node-${NodeMajor}-x64.msi"
    # URL canónica de nodejs.org para la LTS 22 (ajústala a la última 22.x si lo deseas).
    Invoke-WebRequest -Uri "https://nodejs.org/dist/v22.14.0/node-v22.14.0-x64.msi" -OutFile $msi -UseBasicParsing
    Start-Process msiexec.exe -ArgumentList "/i `"$msi`" /qn /norestart" -Wait
    if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
        # Tras el MSI la sesión puede no ver el PATH actualizado.
        $env:Path += ';C:\Program Files\nodejs'
    }
    $okNode = (([int](Get-NodeMajor) -gt [int]$NodeMajor) -or (([int](Get-NodeMajor) -eq [int]$NodeMajor) -and ([int](Get-NodeMinor) -ge 9)))
    if (-not $okNode) { Die "Node.js no quedó instalado (se esperaba >= $($NodeMajor).9)" }
    Ok "Node.js instalado: $(node -v)"
}

# ----------------------------------------------------------------------------
# Fase 3 — PostgreSQL $PgVersion (instalador EDB silencioso si falta)
# ----------------------------------------------------------------------------
function Get-PgMajor {
    $psql = Get-Command psql -ErrorAction SilentlyContinue
    if ($psql) {
        # "psql (PostgreSQL) 19.0" → 19
        $m = [regex]::Match((& $psql.Source --version), '(\d+)\.')
        if ($m.Success) { return $m.Groups[1].Value }
    }
    # Búsqueda típica del instalador EDB si psql no está en el PATH.
    $base = 'C:\Program Files\PostgreSQL'
    if (Test-Path $base) {
        $dirs = Get-ChildItem $base -Directory | Where-Object { $_.Name -match '^\d+$' } | ForEach-Object { $_.Name }
        if ($dirs) { return ($dirs | Sort-Object { [int]$_ } | Select-Object -Last 1) }
    }
    '0'
}
function Invoke-Postgres {
    Log "Fase 3 - PostgreSQL $PgVersion"
    if ([int](Get-PgMajor) -eq [int]$PgVersion) { Ok "PostgreSQL $(Get-PgMajor) ya presente"; return }

    Log "instalando PostgreSQL $PgVersion (instalador EDB, modo desatendido)..."
    $exe = Join-Path $env:TEMP "postgresql-$PgVersion-windows-x64.exe"
    # El instalador comunitario de EDB se sirve desde get.enterprisedb.com.
    # Si la versión exacta no estuviera disponible, descárgala manualmente de
    # https://www.postgresql.org/download/windows/ y pásala aquí.
    Invoke-WebRequest -Uri "https://get.enterprisedb.com/postgresql/postgresql-$($PgVersion).0-1-windows-x64.exe" -OutFile $exe -UseBasicParsing
    # superpassword: SOLO el superusuario local de PostgreSQL; la contraseña de
    # la aplicación se fija después en el rol dedicado (fase 4).
    $superPass = [Convert]::ToBase64String([byte[]](1..24 | ForEach-Object { Get-Random -Maximum 256 }))
    Start-Process $exe -ArgumentList "--mode unattended --unattendedmodeui none --superpassword `"$superPass`" --enable-components server,commandlinetools" -Wait
    # Exponer psql al PATH de esta sesión (instalación EDB estándar).
    $env:Path += ";C:\Program Files\PostgreSQL\$PgVersion\bin"
    if ([int](Get-PgMajor) -ne [int]$PgVersion) { Die "PostgreSQL $PgVersion no quedó instalado" }
    Ok "PostgreSQL $PgVersion instalado"
    # Guardar el superpassword local para las operaciones de administración.
    Set-Content -Path (Join-Path $LogDir 'pg-superuser.pass') -Value $superPass
}

# ----------------------------------------------------------------------------
# Fase 4 — Base de datos idempotente (rol + base, sin duplicar)
# ----------------------------------------------------------------------------
function Invoke-Database {
    Log "Fase 4 - Base de datos (idempotente)"
    if (-not $DbPass) { $DbPass = [Guid]::NewGuid().ToString('N') + [Guid]::NewGuid().ToString('N') }
    $psqlArgs = @('-v', 'ON_ERROR_STOP=1', '-h', $DbHost, '-p', "$DbPort", '-U', 'postgres')
    $env:PGPASSWORD = (Get-Content (Join-Path $LogDir 'pg-superuser.pass') -ErrorAction SilentlyContinue)
    if (-not $env:PGPASSWORD) {
        # PostgreSQL ya existía: se asume pg_hba con trust/peer local o que el
        # operador ajustará la autenticación; se intenta y se reporta con claridad.
        Warn 'no se conoce la contraseña del superusuario postgres; si la fase falla, ejecuta psql manualmente y crea el rol/base indicados'
    }
    $roleExists = (& psql @psqlArgs -d postgres -tAc "SELECT 1 FROM pg_roles WHERE rolname='$DbUser'") 2>$null
    if ("$roleExists" -match '1') {
        Log "  rol '$DbUser' ya existe; se sincroniza su contraseña"
    } else {
        & psql @psqlArgs -d postgres -c "CREATE ROLE $DbUser LOGIN" | Out-Null
    }
    & psql @psqlArgs -d postgres -c "ALTER ROLE $DbUser WITH LOGIN PASSWORD '$DbPass'" | Out-Null
    $dbExists = (& psql @psqlArgs -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$DbName'") 2>$null
    if ("$dbExists" -match '1') {
        Log "  base de datos '$DbName' ya existe (se conserva su contenido)"
    } else {
        & psql @psqlArgs -d postgres -c "CREATE DATABASE $DbName OWNER $DbUser" | Out-Null
    }
    & psql @psqlArgs -d postgres -c "ALTER DATABASE $DbName OWNER TO $DbUser" | Out-Null
    Ok "base de datos '$DbName' y rol '$DbUser' listos en ${DbHost}:${DbPort}"
    $env:PGPASSWORD = $null
}

# ----------------------------------------------------------------------------
# Fase 5 — Código fuente LOCAL (-SrcDir, nunca git clone) + .env
# ----------------------------------------------------------------------------
function Invoke-AppCode {
    Log 'Fase 5 - Copia del código fuente (LOCAL)'
    if (-not (Test-Path (Join-Path $SrcDir 'package.json'))) { Die "SrcDir no parece la raíz de CIG ONE: $SrcDir" }
    foreach ($check in @('apps\web', 'apps\admin', 'packages\core', 'scripts\db\migrate.mjs')) {
        if (-not (Test-Path (Join-Path $SrcDir $check))) { Die "SrcDir incompleto: falta $check" }
    }
    # Copiar sin node_modules/.next/.git/.env ni artefactos (idempotente).
    robocopy $SrcDir $AppDir /MIR /XD node_modules .next .git .pg19 coverage test-report /XF .env *.log /NFL /NDL /NJH /NJS | Out-Null
    if ($LASTEXITCODE -ge 8) { Die "robocopy falló (código $LASTEXITCODE)" }
    Ok "código copiado: $SrcDir -> $AppDir"

    $envFile = Join-Path $AppDir '.env'
    if (Test-Path $envFile) {
        Ok '.env ya existe — NO se sobrescribe'
        # Adoptar credenciales del .env previo (idempotencia).
        $m = Select-String -Path $envFile -Pattern '^DATABASE_URL=postgres://([^:]+):([^@]+)@([^:]+):(\d+)/(\S+)$'
        if ($m) {
            $prev = $m.Matches[0].Groups
            if (-not $DbUserSpecified) { $script:DbUser = $prev[1].Value }
            if (-not $DbPassSpecified) { $script:DbPass = $prev[2].Value }
            if (-not $DbHostSpecified) { $script:DbHost = $prev[3].Value }
            if (-not $DbPortSpecified) { $script:DbPort = [int]$prev[4].Value }
            if (-not $DbNameSpecified) { $script:DbName = $prev[5].Value }
            Log "  .env previo detectado: se conservan sus valores (usuario=$DbUser, bd=$DbName)"
        }
        return
    }
    if (-not $DbPass) { $script:DbPass = [Guid]::NewGuid().ToString('N') + [Guid]::NewGuid().ToString('N') }
    $webSecret = [Convert]::ToBase64String([byte[]](1..32 | ForEach-Object { Get-Random -Maximum 256 }))
    $adminSecret = [Convert]::ToBase64String([byte[]](1..32 | ForEach-Object { Get-Random -Maximum 256 }))
    $envContent = Get-Content (Join-Path $AppDir '.env.example') -Raw
    $envContent = $envContent -replace '(?m)^DATABASE_URL=.*', "DATABASE_URL=postgres://${DbUser}:${DbPass}@${DbHost}:${DbPort}/${DbName}"
    $envContent = $envContent -replace '(?m)^SESSION_SECRET_WEB=.*', "SESSION_SECRET_WEB=$webSecret"
    $envContent = $envContent -replace '(?m)^SESSION_SECRET_ADMIN=.*', "SESSION_SECRET_ADMIN=$adminSecret"
    $envContent = $envContent -replace '(?m)^CIG_WEB_PORT=.*', "CIG_WEB_PORT=$AppPort"
    $envContent = $envContent -replace '(?m)^CIG_ADMIN_PORT=.*', "CIG_ADMIN_PORT=$AdminPort"
    Set-Content -Path $envFile -Value $envContent
    Ok '.env generado (secretos aleatorios)'
}

# ----------------------------------------------------------------------------
# Fase 6 — Dependencias, migraciones, seeders y build (lockfile exacto)
# ----------------------------------------------------------------------------
function Invoke-DepsJs {
    Log 'Fase 6 - Dependencias, migraciones, seeders y build'
    if (Test-Path (Join-Path $AppDir 'pnpm-lock.yaml')) {
        if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) { corepack enable; }
        Push-Location $AppDir; try { pnpm install --frozen-lockfile } finally { Pop-Location }
    } else {
        Push-Location $AppDir; try { npm ci --no-audit --no-fund } finally { Pop-Location }
    }
    if ($LASTEXITCODE -ne 0) { Die 'falló la instalación de dependencias' }
    Ok 'dependencias instaladas (npm ci con lockfile exacto)'

    Push-Location $AppDir
    try {
        npm run db:migrate; if ($LASTEXITCODE -ne 0) { Die 'fallaron las migraciones' }
        Ok 'migraciones aplicadas (idempotentes)'
        npm run db:seed;    if ($LASTEXITCODE -ne 0) { Die 'fallaron los seeders' }
        Ok 'seeders aplicados (SIN usuarios: el admin se crea en el navegador)'
        npm run build;      if ($LASTEXITCODE -ne 0) { Die 'falló el build' }
        Ok 'build completado (apps/web y apps/admin)'
    } finally { Pop-Location }
}

# ----------------------------------------------------------------------------
# Fase 7 — Servicios de Windows (cig-one-app :8080 y cig-one-admin :8081)
# ----------------------------------------------------------------------------
function New-StartScript($Name, $Workspace, $PortVar, $Port) {
    $cmd = Join-Path $AppDir "start-$Name.cmd"
    @"
@echo off
cd /d "$AppDir"
set $PortVar=$Port
npm run start --workspace $Workspace
"@ | Set-Content -Path $cmd -Encoding ASCII
    return $cmd
}
function Invoke-Services {
    Log 'Fase 7 - Servicios de Windows (puertos separados)'
    $svcs = @(
        @{ Name = 'cig-one-app';   Workspace = 'apps/web';   PortVar = 'CIG_WEB_PORT';   Port = $AppPort },
        @{ Name = 'cig-one-admin'; Workspace = 'apps/admin'; PortVar = 'CIG_ADMIN_PORT'; Port = $AdminPort }
    )
    foreach ($svc in $svcs) {
        $cmd = New-StartScript $svc.Name $svc.Workspace $svc.PortVar $svc.Port
        $existing = Get-Service -Name $svc.Name -ErrorAction SilentlyContinue
        if ($existing) {
            # ACTUALIZA la existente (misma lógica que crear: nunca duplicar).
            Log "  servicio '$($svc.Name)' ya existe: se actualiza su binario"
            & sc.exe config $svc.Name binPath= "`"$cmd`"" start= auto | Out-Null
            & sc.exe stop $svc.Name 2>$null; Start-Sleep -Seconds 2
            & sc.exe start $svc.Name | Out-Null
        } else {
            & sc.exe create $svc.Name binPath= "`"$cmd`"" start= auto DisplayName= "CIG ONE $($svc.Name)" | Out-Null
            & sc.exe description $svc.Name "CIG ONE v$CigVersion - $($svc.Workspace) en puerto $($svc.Port)" | Out-Null
            & sc.exe failure $svc.Name reset= 86400 actions= restart/5000 | Out-Null
            & sc.exe start $svc.Name | Out-Null
        }
        Ok "servicio '$($svc.Name)' listo (puerto $($svc.Port))"
    }
    # Regla de firewall (idempotente: netsh ignora duplicados exactos).
    netsh advfirewall firewall add rule name="CIG ONE App"   dir=in action=allow protocol=TCP localport=$AppPort   2>$null | Out-Null
    netsh advfirewall firewall add rule name="CIG ONE Admin" dir=in action=allow protocol=TCP localport=$AdminPort 2>$null | Out-Null
    Ok "firewall: puertos $AppPort y $AdminPort permitidos"
}

# ----------------------------------------------------------------------------
# Fase 8 — Verificación y resumen
# ----------------------------------------------------------------------------
function Invoke-Verify {
    Log 'Fase 8 - Verificación y resumen'
    $ip = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -notmatch 'Loopback' } | Select-Object -First 1).IPAddress
    if (-not $ip) { $ip = '127.0.0.1' }

    $webOk = $false
    for ($i = 0; $i -lt 30 -and -not $webOk; $i++) {
        try {
            $body = Invoke-RestMethod -Uri "http://127.0.0.1:$AppPort/api/version" -TimeoutSec 5
            if ("$body" -match $CigVersion) { $webOk = $true }
        } catch { Start-Sleep -Seconds 2 }
    }
    if ($webOk) { Ok "sistema general: /api/version responde $CigVersion" }
    else { Warn "el sistema general no respondió en el puerto $AppPort (diagnóstico: Get-Service cig-one-app; Get-EventLog -LogName Application -Source 'cig-one-app' -Newest 20)" }

    $adminOk = $false
    try { $null = Invoke-WebRequest -Uri "http://127.0.0.1:$AdminPort/" -TimeoutSec 5 -UseBasicParsing; $adminOk = $true } catch { Start-Sleep -Seconds 2 }
    if ($adminOk) { Ok "panel de administración: responde en el puerto $AdminPort" }
    else { Warn "el panel de administración no respondió en el puerto $AdminPort (diagnóstico: Get-Service cig-one-admin)" }

    Log ''
    Log "RESUMEN - CIG ONE v$CigVersion instalado en $AppDir"
    Log "  Sistema general:         http://${ip}:$AppPort   (/api/version)"
    Log "  Panel de administración: http://${ip}:$AdminPort"
    Log "  Base de datos: PostgreSQL en ${DbHost}:${DbPort} - base '$DbName', rol '$DbUser'"
    Log "  Credenciales: en $AppDir\.env (la contraseña NO se imprime en consola)."
    Log ''
    Log "  PROXIMO PASO: NO existe ningun usuario todavia (por diseño)."
    Log "    Abre http://${ip}:$AdminPort desde el navegador y crea el PRIMER"
    Log "    administrador con el asistente inicial (queda bloqueado después)."
    Log "  Registro de instalación: $LogFile"
}

# ----------------------------------------------------------------------------
# Ejecución principal
# ----------------------------------------------------------------------------
$DbUserSpecified = $PSBoundParameters.ContainsKey('DbUser')
$DbPassSpecified = $PSBoundParameters.ContainsKey('DbPass')
$DbHostSpecified = $PSBoundParameters.ContainsKey('DbHost')
$DbPortSpecified = $PSBoundParameters.ContainsKey('DbPort')
$DbNameSpecified = $PSBoundParameters.ContainsKey('DbName')

Log "=== CIG ONE v$CigVersion - instalador Windows (local, sin remoto Git) ==="
Log "SrcDir=$SrcDir -> AppDir=$AppDir (general :$AppPort / admin :$AdminPort)"

Invoke-Detect
Invoke-Node
Invoke-Postgres
Invoke-AppCode
Invoke-Database
Invoke-DepsJs
Invoke-Services
Invoke-Verify

Log 'Instalación finalizada.'
