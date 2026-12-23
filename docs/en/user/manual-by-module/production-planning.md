# Production Planning (PP/MRP)

> Module `production-planning` — Manufacturing · Route: `/en/modules/production-planning`

Aggregate production plans and MRP suggestions per plant: what to make, buy or transfer and when.

## Permissions

`production-planning:read` · `production-planning:write` · `production-planning:approve`

## Entities

### Production plans (`pp-plans`)

- Table: `pp_plans` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `plan_date` | date | yes | Plan date |
| `horizon_days` | integer | yes | Horizon (days) |
| `status` | enum | — | Status — draft · approved · closed |
| `demand_total` | NUMERIC(18,6) | — | Total demand |
| `notes` | text | — | Notes |

### Status workflow

Initial status: `draft`

- `draft` → `approved` *(requiere approve)*
- `approved` → `closed` *(requiere approve)*


### MRP suggestions (`mrp-suggestions`)

- Table: `mrp_suggestions` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `item_id` | fk | yes | Item — → items |
| `action` | enum | yes | Action — buy · make · transfer |
| `quantity` | NUMERIC(18,6) | yes | Quantity |
| `due_date` | date | yes | Due date |
| `status` | enum | — | Status — open · firmed · dismissed |
| `source` | string | — | Source |

### Status workflow

Initial status: `open`

- `open` → `firmed`
- `open` → `dismissed`

---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
