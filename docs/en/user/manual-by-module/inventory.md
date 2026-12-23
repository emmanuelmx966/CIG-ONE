# Inventory Management

> Module `inventory` — Supply chain · Route: `/en/modules/inventory`

On-hand stock per plant and warehouse with full movement history and costing.

## Permissions

`inventory:read` · `inventory:write` · `inventory:approve`

## Entities

### Stock balances (`stock-balances`)

- Table: `stock_balances` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `warehouse_id` | fk | yes | Warehouse — → warehouses |
| `item_id` | fk | yes | Item — → items |
| `quantity_on_hand` | NUMERIC(18,6) | — | On-hand quantity |
| `quantity_reserved` | NUMERIC(18,6) | — | Reserved quantity |



### Stock movements (`stock-movements`)

- Table: `stock_movements` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `movement_type` | enum | yes | Movement type — receipt · issue · transfer_in · transfer_out · adjustment |
| `item_id` | fk | yes | Item — → items |
| `warehouse_id` | fk | yes | Warehouse — → warehouses |
| `quantity` | NUMERIC(18,6) | yes | Quantity |
| `unit_cost` | NUMERIC(18,4) | — | Unit cost |
| `reference` | string | — | Reference |
| `moved_at` | datetime | — | Datetime |
| `notes` | text | — | Notes |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
