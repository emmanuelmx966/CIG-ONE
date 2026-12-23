# Demand Planning / S&OP

> Module `demand` — Supply chain · Route: `/en/modules/demand`

Per-item and per-period forecasts, plus sales and operations plans with monthly consensus.

## Permissions

`demand:read` · `demand:write` · `demand:approve`

## Entities

### Demand forecasts (`demand-forecasts`)

- Table: `demand_forecasts` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `item_id` | fk | yes | Item — → items |
| `period_start` | date | yes | Period start |
| `period_type` | enum | yes | Period type — week · month |
| `forecast_qty` | NUMERIC(18,6) | yes | Forecast quantity |
| `actual_qty` | NUMERIC(18,6) | — | Actual quantity |



### S&OP plans (`sop-plans`)

- Table: `sop_plans`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `horizon_months` | integer | yes | Horizon (months) |
| `total_demand` | NUMERIC(18,6) | — | Total demand |
| `total_supply` | NUMERIC(18,6) | — | Total supply |
| `status` | enum | — | Status — draft · consensus · approved |
| `notes` | text | — | Notes |

### Status workflow

Initial status: `draft`

- `draft` → `consensus`
- `consensus` → `approved` *(requiere approve)*

---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
