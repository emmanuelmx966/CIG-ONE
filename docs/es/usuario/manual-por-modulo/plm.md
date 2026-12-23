# Ingeniería de Producción / PLM

> Módulo `plm` — Manufactura · Ruta: `/es/modules/plm`

Maestro de ingeniería: listas de materiales, rutas de fabricación y control de cambios de ingeniería.

## Permisos

`plm:read` · `plm:write` · `plm:approve`

## Entidades

### Listas de materiales (BOM) (`boms`)

- Tabla: `boms`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `item_id` | fk | sí | Artículo terminado — → items |
| `version` | integer | sí | Versión |
| `status` | enum | — | Estado — draft · released · obsolete |
| `effective_from` | date | — | Vigente desde |
| `notes` | text | — | Notas |

### Flujo de estados

Estado inicial: `draft`

- `draft` → `released` *(requiere approve)*
- `released` → `obsolete` *(requiere approve)*


### Líneas de BOM (`bom-lines`)

- Tabla: `bom_lines`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `bom_id` | fk | sí | BOM — → boms |
| `item_id` | fk | sí | Componente — → items |
| `quantity` | NUMERIC(18,6) | sí | Cantidad |
| `scrap_pct` | NUMERIC(5,2) | — | % Merma |
| `position` | integer | — | Posición |



### Rutas de fabricación (`routings`)

- Tabla: `routings`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `item_id` | fk | sí | Artículo — → items |
| `version` | integer | sí | Versión |
| `status` | enum | — | Estado — draft · released · obsolete |
| `notes` | text | — | Notas |

### Flujo de estados

Estado inicial: `draft`

- `draft` → `released` *(requiere approve)*
- `released` → `obsolete` *(requiere approve)*


### Operaciones de ruta (`routing-operations`)

- Tabla: `routing_operations`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `routing_id` | fk | sí | Ruta — → routings |
| `position` | integer | sí | Posición |
| `name` | string | sí | Operación |
| `work_center` | string | — | Centro de trabajo |
| `setup_minutes` | NUMERIC(10,2) | — | Preparación (min) |
| `run_minutes_per_unit` | NUMERIC(10,2) | — | Ejecución (min/unidad) |



### Cambios de ingeniería (`engineering-changes`)

- Tabla: `engineering_change_requests`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `title` | string | sí | Título |
| `description` | text | — | Descripción |
| `status` | enum | — | Estado — draft · review · approved · implemented · rejected |
| `requested_by` | string | sí | Solicitado por |

### Flujo de estados

Estado inicial: `draft`

- `draft` → `review`
- `review` → `approved` *(requiere approve)*
- `review` → `rejected` *(requiere approve)*
- `approved` → `implemented`

---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
