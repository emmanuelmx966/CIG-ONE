# Cost Accounting

> Module `cost-accounting` — Finance · Route: `/en/modules/cost-accounting`

Cost centers and allocation rules to distribute indirect costs across plants and areas.

## Permissions

`cost-accounting:read` · `cost-accounting:write` · `cost-accounting:approve`

## Entities

### Cost centers (`cost-centers`)

- Table: `cost_centers`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `responsible` | string | — | Responsible |
| `is_active` | boolean | — | Active |



### Cost allocation rules (`cost-allocations`)

- Table: `cost_allocations`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `from_cost_center_id` | fk | yes | Source center — → cost-centers |
| `to_cost_center_id` | fk | yes | Target center — → cost-centers |
| `allocation_pct` | NUMERIC(5,2) | yes | Allocation % |
| `basis` | string | — | Allocation basis |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
