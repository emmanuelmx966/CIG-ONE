# Gestión de Activos Fijos

> Módulo `fixed-assets` — Finanzas · Ruta: `/es/modules/fixed-assets`

Activos fijos con costo, método y vida útil, y su plan de depreciación periódica.

## Permisos

`fixed-assets:read` · `fixed-assets:write` · `fixed-assets:approve`

## Entidades

### Activos fijos (`fixed-assets`)

- Tabla: `fixed_assets`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `category` | string | — | Categoría |
| `acquisition_date` | date | sí | Fecha de adquisición |
| `acquisition_cost` | NUMERIC(18,4) | sí | Costo de adquisición |
| `depreciation_method` | enum | — | Método de depreciación — straight_line · declining |
| `useful_life_years` | integer | sí | Vida útil (años) |
| `salvage_value` | NUMERIC(18,4) | — | Valor de rescate |
| `status` | enum | — | Estado — active · disposed · fully_depreciated |

### Flujo de estados

Estado inicial: `active`

- `active` → `disposed` *(requiere approve)*
- `active` → `fully_depreciated` *(requiere approve)*


### Depreciaciones (`asset-depreciations`)

- Tabla: `fixed_asset_depreciations`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `asset_id` | fk | sí | Activo — → fixed-assets |
| `depreciation_date` | date | sí | Fecha |
| `amount` | NUMERIC(18,4) | sí | Importe |
| `journal_ref` | string | — | Referencia de asiento |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
