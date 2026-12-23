# Data and Predictive Analytics

> Module `analytics` — Platform · Route: `/en/modules/analytics`

Demand forecasts per item with moving average and linear trend over the sales history.

## Permissions

`analytics:read` · `analytics:write`

## Entities

### Forecast runs (`forecast-runs`)

- Table: `forecast_runs` · per-plant data · read-only

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `item_id` | fk | — | Item — → items |
| `method` | enum | yes | Method — moving_average · linear_trend |
| `horizon` | integer | yes | Horizon (periods) |
| `computed_at` | datetime | — | Computed at |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
