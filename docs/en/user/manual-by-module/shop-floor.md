# Shop Floor Control

> Module `shop-floor` — Manufacturing · Route: `/en/modules/shop-floor`

Shop floor operation tracking: start/finish, actual times and status per work center.

## Permissions

`shop-floor:read` · `shop-floor:write` · `shop-floor:approve`

## Entities

### Shop floor operations (`production-operations`)

- Table: `production_order_operations` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `production_order_id` | fk | yes | Production order — → production-orders |
| `position` | integer | yes | Position |
| `name` | string | yes | Operation |
| `work_center` | string | — | Work center |
| `planned_minutes` | NUMERIC(10,2) | — | Planned minutes |
| `actual_minutes` | NUMERIC(10,2) | — | Actual minutes |
| `status` | enum | — | Status — pending · running · done · skipped |
| `operator` | string | — | Operator |

### Status workflow

Initial status: `pending`

- `pending` → `running`
- `pending` → `skipped` *(requiere approve)*
- `running` → `done`

---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
