# Production Orders

> Module `production-orders` — Manufacturing · Route: `/en/modules/production-orders`

Plant production orders with quantities, priority and progress against plan.

## Permissions

`production-orders:read` · `production-orders:write` · `production-orders:approve`

## Entities

### Production orders (`production-orders`)

- Table: `production_orders` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `item_id` | fk | yes | Item — → items |
| `bom_id` | fk | — | BOM — → boms |
| `quantity` | NUMERIC(18,6) | yes | Planned quantity |
| `produced_qty` | NUMERIC(18,6) | — | Produced quantity |
| `scrap_qty` | NUMERIC(18,6) | — | Scrap |
| `status` | enum | — | Status — draft · released · in_progress · completed · cancelled |
| `priority` | enum | — | Priority — low · normal · high |
| `due_date` | date | — | Due date |
| `start_date` | date | — | Planned start |

### Status workflow

Initial status: `draft`

- `draft` → `released` *(requiere approve)*
- `draft` → `cancelled` *(requiere approve)*
- `released` → `in_progress`
- `in_progress` → `completed` *(requiere approve)*
- `released` → `cancelled` *(requiere approve)*

---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
