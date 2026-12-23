# Seguridad y Control de Acceso (RBAC)

> Módulo `security` — Plataforma · Ruta: `/es/modules/security`

Consulta de usuarios y roles (la gestión completa se realiza en el panel de administración) y asignación de roles.

## Permisos

`security:read` · `security:write`

## Entidades

### Usuarios (`users`)

- Tabla: `users` · solo lectura

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `email` | email | sí | Correo |
| `full_name` | string | sí | Nombre completo |
| `locale` | enum | — | Idioma — es · en |
| `is_active` | boolean | — | Activo |
| `must_change_password` | boolean | — | Debe cambiar contraseña |
| `last_login_at` | datetime | — | Último acceso |



### Roles (`roles`)

- Tabla: `roles` · solo lectura

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name_es` | string | sí | Nombre (ES) |
| `name_en` | string | sí | Nombre (EN) |
| `is_system` | boolean | — | Sistema |



### Roles de usuario (`user-roles`)

- Tabla: `user_roles`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `user_id` | fk | sí | Usuario — → users |
| `role_id` | fk | sí | Rol — → roles |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
