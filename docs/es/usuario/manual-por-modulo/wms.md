# Gestión de Almacenes (WMS)

> Módulo `wms` — Cadena de suministro · Ruta: `/es/modules/wms`

Estructura física de almacenamiento: almacenes y ubicaciones de picking, granel, staging y cuarentena.

## Permisos

`wms:read` · `wms:write` · `wms:approve`

## Entidades

### Almacenes (`warehouses`)

- Tabla: `warehouses`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `address` | string | — | Dirección |
| `city` | string | — | Ciudad |
| `is_active` | boolean | — | Activo |



### Ubicaciones (`storage-bins`)

- Tabla: `storage_bins`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `warehouse_id` | fk | sí | Almacén — → warehouses |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `bin_type` | enum | sí | Tipo — pick · bulk · staging · quarantine |
| `is_active` | boolean | — | Activo |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
