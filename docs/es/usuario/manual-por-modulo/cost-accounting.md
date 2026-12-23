# Contabilidad de Costos

> Módulo `cost-accounting` — Finanzas · Ruta: `/es/modules/cost-accounting`

Centros de costo y reglas de asignación para distribuir costos indirectos entre plantas y áreas.

## Permisos

`cost-accounting:read` · `cost-accounting:write` · `cost-accounting:approve`

## Entidades

### Centros de costo (`cost-centers`)

- Tabla: `cost_centers`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `responsible` | string | — | Responsable |
| `is_active` | boolean | — | Activo |



### Reglas de asignación de costos (`cost-allocations`)

- Tabla: `cost_allocations`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `from_cost_center_id` | fk | sí | Centro origen — → cost-centers |
| `to_cost_center_id` | fk | sí | Centro destino — → cost-centers |
| `allocation_pct` | NUMERIC(5,2) | sí | % Asignación |
| `basis` | string | — | Base de asignación |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
