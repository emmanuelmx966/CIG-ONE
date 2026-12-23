# Gestión de Repuestos (MRO)

> Módulo `mro` — Mantenimiento · Ruta: `/es/modules/mro`

Solicitudes de repuestos de mantenimiento por planta con aprobación y entrega.

## Permisos

`mro:read` · `mro:write` · `mro:approve`

## Entidades

### Solicitudes de repuestos (`mro-requests`)

- Tabla: `mro_requests` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `item_id` | fk | sí | Repuesto — → items |
| `quantity` | NUMERIC(18,6) | sí | Cantidad |
| `requester` | string | sí | Solicitante |
| `needed_by` | date | sí | Necesario el |
| `status` | enum | — | Estado — requested · approved · fulfilled · rejected |
| `notes` | text | — | Notas |

### Flujo de estados

Estado inicial: `requested`

- `requested` → `approved` *(requiere approve)*
- `requested` → `rejected` *(requiere approve)*
- `approved` → `fulfilled`

---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
