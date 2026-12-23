# Preventive Maintenance (PM)

> Module `preventive-maintenance` — Maintenance · Route: `/en/modules/preventive-maintenance`

Periodic plans per equipment with last/next execution and work instructions.

## Permissions

`preventive-maintenance:read` · `preventive-maintenance:write` · `preventive-maintenance:approve`

## Entities

### Maintenance plans (`maintenance-plans`)

- Table: `maintenance_plans` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `equipment` | string | yes | Equipment |
| `frequency` | enum | yes | Frequency — daily · weekly · monthly · quarterly · yearly |
| `last_done` | date | — | Last done |
| `next_due` | date | — | Next due |
| `estimated_hours` | NUMERIC(7,2) | — | Estimated hours |
| `status` | enum | — | Status — active · paused |
| `instructions` | text | — | Instructions |
| `notes` | text | — | Notes |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
