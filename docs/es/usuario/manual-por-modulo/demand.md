# Planificación de la Demanda / S&OP

> Módulo `demand` — Cadena de suministro · Ruta: `/es/modules/demand`

Pronósticos por artículo y período, y planes de ventas y operaciones con consenso mensual.

## Permisos

`demand:read` · `demand:write` · `demand:approve`

## Entidades

### Pronósticos de demanda (`demand-forecasts`)

- Tabla: `demand_forecasts` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `item_id` | fk | sí | Artículo — → items |
| `period_start` | date | sí | Inicio de período |
| `period_type` | enum | sí | Tipo de período — week · month |
| `forecast_qty` | NUMERIC(18,6) | sí | Cantidad pronosticada |
| `actual_qty` | NUMERIC(18,6) | — | Cantidad real |



### Planes S&OP (`sop-plans`)

- Tabla: `sop_plans`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `horizon_months` | integer | sí | Horizonte (meses) |
| `total_demand` | NUMERIC(18,6) | — | Demanda total |
| `total_supply` | NUMERIC(18,6) | — | Oferta total |
| `status` | enum | — | Estado — draft · consensus · approved |
| `notes` | text | — | Notas |

### Flujo de estados

Estado inicial: `draft`

- `draft` → `consensus`
- `consensus` → `approved` *(requiere approve)*

---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
