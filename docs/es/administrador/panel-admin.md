# Panel de administración

> El panel corre **siempre en un puerto distinto al sistema general** (por defecto `:8081`; el sistema general está en `:8080`). Requiere rol `SYS_ADMIN`.

## Acceso

1. Instala el sistema (ver [../instalacion/linux.md](../instalacion/linux.md)).
2. Abre `http://<host>:8081`. Sin usuarios existentes aparece el **asistente inicial**; después, la pantalla de inicio de sesión.
3. El usuario administrador **solo se crea desde el navegador** con ese asistente; tras el primer administrador el asistente queda bloqueado permanentemente (HTTP 409 en `POST /api/setup/admin`).

## Secciones

| Sección | Qué permite |
| --- | --- |
| **Panel** | Resumen: usuarios, plantas, roles, eventos de auditoría del día, versión del sistema. |
| **Usuarios** | Crear usuarios (contraseña fuerte con Argon2id), asignar roles y plantas, activar/desactivar. Desactivar revoca las sesiones activas. |
| **Roles y permisos** | Ver los 6 roles semilla y sus permisos (`modulo:accion`). El catálogo completo de permisos se genera desde el registro de módulos. |
| **Plantas** | Las plantas de la compañía (caso base: P-NORTE, P-CENTRO, P-SUR) con usuarios asignados. |
| **Personalización visual** | Logo, favicon, colores, tema y nombre de la app — ver [personalizacion-visual.md](personalizacion-visual.md). |
| **Auditoría** | Registro completo de escrituras: quién, qué, cuándo, app, IP, valor anterior/posterior (paginado). |
| **Ajustes** | Versión, versión de PostgreSQL/Node, variables del sistema, cambio de contraseña. |

## Modelo de seguridad aplicado

- Contraseñas con **Argon2id** (m=19456, t=2, p=1) — verificado en pruebas.
- Sesiones en base de datos; cookie `cig_admin_session` `HttpOnly`/`SameSite=Lax` (independiente de la del sistema general).
- Inicio de sesión con límite de intentos (5 → bloqueo 15 min) y límite por ventana (10/15 min).
- Verificación de `Origin` en toda mutación (CSRF).
- Creación/edición de usuarios y cambio de branding registrados en auditoría.

## Puertos y servicios

| Aplicación | Puerto | Servicio systemd |
| --- | --- | --- |
| Sistema general | 8080 | `cig-one-app.service` |
| Panel de administración | 8081 | `cig-one-admin.service` |

Cambiar puertos: edita `CIG_WEB_PORT`/`CIG_ADMIN_PORT` en `.env` y reinicia ambos servicios.

## Extensión

El panel comparte `@cig/core` con el sistema general: cualquier mejora en seguridad, auditoría o branding beneficia a ambas aplicaciones. Las rutas API del panel viven en `apps/admin/src/app/api/` y reutilizan los manejadores del núcleo (`packages/core/src/server/api-routes.ts`).
