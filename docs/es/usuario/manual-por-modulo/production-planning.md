# Planificación de Producción (PP/MRP)

> Módulo `production-planning` — Manufactura · Ruta: `/es/modules/production-planning`

Planes agregados de producción y sugerencias MRP por planta: qué fabricar, comprar o transferir y cuándo.

## Permisos

`production-planning:read` · `production-planning:write` · `production-planning:approve`

## Entidades

### Planes de producción (`pp-plans`)

- Tabla: `pp_plans` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `plan_date` | date | sí | Fecha de plan |
| `horizon_days` | integer | sí | Horizonte (días) |
| `status` | enum | — | Estado — draft · approved · closed |
| `demand_total` | NUMERIC(18,6) | — | Demanda total |
| `notes` | text | — | Notas |

### Flujo de estados

Estado inicial: `draft`

- `draft` → `approved` *(requiere approve)*
- `approved` → `closed` *(requiere approve)*


### Sugerencias MRP (`mrp-suggestions`)

- Tabla: `mrp_suggestions` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `item_id` | fk | sí | Artículo — → items |
| `action` | enum | sí | Acción — buy · make · transfer |
| `quantity` | NUMERIC(18,6) | sí | Cantidad |
| `due_date` | date | sí | Fecha límite |
| `status` | enum | — | Estado — open · firmed · dismissed |
| `source` | string | — | Origen |

### Flujo de estados

Estado inicial: `open`

- `open` → `firmed`
- `open` → `dismissed`

---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
