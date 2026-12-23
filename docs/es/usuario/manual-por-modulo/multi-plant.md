# Multi-planta / Multi-compañía

> Módulo `multi-plant` — Plataforma · Ruta: `/es/modules/multi-plant`

Administración de las plantas de la compañía (caso base: 3) con alcance de datos y permisos por planta.

## Permisos

`multi-plant:read` · `multi-plant:write` · `multi-plant:approve`

## Entidades

### Plantas (`plants`)

- Tabla: `plants`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `address` | string | — | Dirección |
| `city` | string | — | Ciudad |
| `timezone` | string | — | Zona horaria |
| `is_active` | boolean | — | Activo |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
