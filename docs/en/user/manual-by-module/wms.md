# Warehouse Management (WMS)

> Module `wms` — Supply chain · Route: `/en/modules/wms`

Physical storage structure: warehouses and pick, bulk, staging and quarantine bins.

## Permissions

`wms:read` · `wms:write` · `wms:approve`

## Entities

### Warehouses (`warehouses`)

- Table: `warehouses`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `address` | string | — | Address |
| `city` | string | — | City |
| `is_active` | boolean | — | Active |



### Storage bins (`storage-bins`)

- Table: `storage_bins`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `warehouse_id` | fk | yes | Warehouse — → warehouses |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `bin_type` | enum | yes | Type — pick · bulk · staging · quarantine |
| `is_active` | boolean | — | Active |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
