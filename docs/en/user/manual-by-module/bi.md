# Business Intelligence / Dashboards

> Module `bi` — Platform · Route: `/en/modules/bi`

Dashboard with per-plant KPIs: sales, inventory, production, quality and finance in real time.

## Permissions

`bi:read`

## Entities

### Dashboard widgets (`dashboard-widgets`)

- Table: `dashboard_widgets` · read-only

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `widget_type` | string | yes | Widget type |
| `title` | string | yes | Title |
| `position` | integer | yes | Position |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
