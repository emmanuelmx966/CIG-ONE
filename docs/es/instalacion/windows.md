# Instalación en Windows

> CIG ONE sobre Windows Server 2019+/10/11 con PowerShell 5.1+. PostgreSQL **19** y Node.js LTS se instalan automáticamente si faltan. El código fuente se copia desde un directorio LOCAL (`-SrcDir`) — **no hay repositorio remoto y el instalador nunca hace `git clone`**.

## 1. Requisitos previos

| Requisito | Detalle |
| --- | --- |
| SO | Windows 10/11 o Windows Server 2019+ |
| Privilegios | PowerShell **como Administrador** (el instalador aborta si no) |
| RAM | 4 GB mínimo |
| Disco | 3 GB libres |
| Puertos | 8080 y 8081 libres (el instalador abre reglas de firewall) |
| Red | Acceso a `nodejs.org` y `get.enterprisedb.com` (solo si falta algo) |

## 2. Instalación

Abre PowerShell **como Administrador** (descomprime antes el paquete local):

```powershell
Expand-Archive CIG-ONE-v1.0.0.zip -DestinationPath C:\src    # código LOCAL
cd C:\src\cig-one
powershell -ExecutionPolicy Bypass -File .\installers\windows\install.ps1
```

Parámetros (todos opcionales; equivalen a las variables del instalador Linux):

```powershell
powershell ... -File .\install.ps1 `
  -SrcDir C:\src\cig-one `      # origen LOCAL del código (defecto: raíz del repo)
  -AppDir C:\CIG-ONE `          # destino (defecto: C:\CIG-ONE)
  -AppPort 8080 -AdminPort 8081 # puertos separados: sistema general / panel
  -DbName cigone -DbUser cigone -DbPass '<contraseña>'   # BD (aleatoria si se omite)
  -DbHost 127.0.0.1 -DbPort 5432 -PgVersion 19 -NodeMajor 22
```

El instalador es **idempotente**: re-ejecutarlo no rompe nada ni duplica servicios, rol o base de datos; `.env` no se sobrescribe si ya existe. Todo queda registrado en `C:\ProgramData\CIG-ONE\install.log` (la contraseña del superusuario de PostgreSQL generada durante la instalación silenciosa se guarda en `C:\ProgramData\CIG-ONE\pg-superuser.pass`).

### Qué hace exactamente (misma lógica que Linux)

1. **Detección**: versión de Windows, privilegios de administrador y directorios.
2. **Node.js**: si la versión presente no cumple ≥ 20.9, instala el MSI oficial de NodeSource en modo silencioso.
3. **PostgreSQL 19**: si falta, instala el instalador comunitario EDB en modo desatendido (`--mode unattended`), deja el servicio `postgresql-x64-19` corriendo y **verifica la versión 19 antes de continuar**.
4. **Copia local del código** desde `-SrcDir` a `-AppDir` con robocopy (excluye `node_modules`/`.next`/`.git`/`.env`); genera `.env` solo si no existe (secretos aleatorios).
5. **Base de datos**: crea (o sincroniza) rol y base — idempotente, nunca duplica.
6. **Dependencias + datos + build**: `npm ci` con lockfile exacto, migraciones y seeders idempotentes (**sin crear usuarios**) y `npm run build` de las dos apps.
7. **Servicios de Windows**: crea o **actualiza si ya existen** `cig-one-app` (8080) y `cig-one-admin` (8081) — SIEMPRE en puertos separados —, con reinicio automático ante fallos y reglas de firewall.
8. **Verificación**: `GET /api/version` (debe devolver `1.0.0`) y respuesta HTTP del panel; resumen final con URLs y ubicación de credenciales.

## 3. Primer arranque: crear el administrador (desde el navegador)

El instalador **jamás crea usuarios**: tras la instalación no existe ninguno.

1. Abre `http://localhost:8081` (o la IP del servidor).
2. Crea el administrador con el asistente: nombre, correo, contraseña fuerte y confirmación.
3. El asistente **se bloquea** tras el primer administrador.
4. Entra al sistema general en `http://localhost:8080`.

## 4. Operación habitual

```powershell
Get-Service cig-one-app, cig-one-admin
Restart-Service cig-one-app
Get-EventLog -LogName Application -Source 'cig-one-app' -Newest 20
```

Actualizar (paquete local, sin remoto): descomprime la nueva versión y re-ejecuta `install.ps1 -SrcDir <nueva-ruta>` (idempotente: actualiza servicios, reconstruye y reaplica migraciones).

## 5. Respaldo y restauración

Ver [../operacion/respaldo-restauracion.md](../operacion/respaldo-restauracion.md) (los comandos `pg_dump`/`pg_restore` valen para Windows con rutas absolutas).

## 6. Nota de verificación

El instalador Windows está implementado y revisado, pero **no se ejecutó en una máquina Windows real durante el desarrollo** (el entorno de integración es Linux): la guía Linux es la verificada de punta a punta (incluida su ejecución idempotente). Verifica los pasos 2-3 en una máquina de pruebas antes de producción; si el instalador EDB exacto de la versión requerida no está disponible en `get.enterprisedb.com`, descárgalo manualmente de <https://www.postgresql.org/download/windows/> y ajústalo en el parámetro correspondiente.
