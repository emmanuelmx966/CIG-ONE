# Report Generator

> Module `reports` — Platform · Route: `/en/modules/reports`

PDF/CSV/Excel reports in both languages (inventory, sales, accounting, payroll, quality) with an execution log.

## Permissions

`reports:read` · `reports:write`

## Entities

### Report runs (`report-runs`)

- Table: `report_runs` · read-only

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `report_id` | string | yes | Report |
| `format` | enum | yes | Format — pdf · csv · xlsx |
| `locale` | enum | yes | Locale — es · en |
| `row_count` | integer | — | Rows |
| `generated_at` | datetime | — | Generated at |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
