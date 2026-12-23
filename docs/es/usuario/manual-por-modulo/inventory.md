# Gestión de Inventarios

> Módulo `inventory` — Cadena de suministro · Ruta: `/es/modules/inventory`

Existencias por planta y almacén con historial completo de movimientos y costeo.

## Permisos

`inventory:read` · `inventory:write` · `inventory:approve`

## Entidades

### Saldos de inventario (`stock-balances`)

- Tabla: `stock_balances` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `warehouse_id` | fk | sí | Almacén — → warehouses |
| `item_id` | fk | sí | Artículo — → items |
| `quantity_on_hand` | NUMERIC(18,6) | — | Cantidad disponible |
| `quantity_reserved` | NUMERIC(18,6) | — | Cantidad reservada |



### Movimientos de inventario (`stock-movements`)

- Tabla: `stock_movements` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `movement_type` | enum | sí | Tipo de movimiento — receipt · issue · transfer_in · transfer_out · adjustment |
| `item_id` | fk | sí | Artículo — → items |
| `warehouse_id` | fk | sí | Almacén — → warehouses |
| `quantity` | NUMERIC(18,6) | sí | Cantidad |
| `unit_cost` | NUMERIC(18,4) | — | Costo unitario |
| `reference` | string | — | Referencia |
| `moved_at` | datetime | — | Fecha y hora |
| `notes` | text | — | Notas |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
