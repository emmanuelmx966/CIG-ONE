# Órdenes de Fabricación

> Módulo `production-orders` — Manufactura · Ruta: `/es/modules/production-orders`

Órdenes de fabricación por planta con cantidades, prioridad y avance frente al plan.

## Permisos

`production-orders:read` · `production-orders:write` · `production-orders:approve`

## Entidades

### Órdenes de fabricación (`production-orders`)

- Tabla: `production_orders` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `item_id` | fk | sí | Artículo — → items |
| `bom_id` | fk | — | BOM — → boms |
| `quantity` | NUMERIC(18,6) | sí | Cantidad planificada |
| `produced_qty` | NUMERIC(18,6) | — | Cantidad producida |
| `scrap_qty` | NUMERIC(18,6) | — | Merma |
| `status` | enum | — | Estado — draft · released · in_progress · completed · cancelled |
| `priority` | enum | — | Prioridad — low · normal · high |
| `due_date` | date | — | Fecha límite |
| `start_date` | date | — | Inicio planificado |

### Flujo de estados

Estado inicial: `draft`

- `draft` → `released` *(requiere approve)*
- `draft` → `cancelled` *(requiere approve)*
- `released` → `in_progress`
- `in_progress` → `completed` *(requiere approve)*
- `released` → `cancelled` *(requiere approve)*

---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
