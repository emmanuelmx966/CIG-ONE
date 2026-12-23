# Corrective Maintenance

> Module `corrective-maintenance` — Maintenance · Route: `/en/modules/corrective-maintenance`

Failure work orders with priority, assignment, downtime and cost.

## Permissions

`corrective-maintenance:read` · `corrective-maintenance:write` · `corrective-maintenance:approve`

## Entities

### Work orders (`maintenance-work-orders`)

- Table: `maintenance_work_orders` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `work_type` | enum | yes | Type — corrective · preventive · improvement |
| `equipment` | string | yes | Equipment |
| `problem` | text | — | Reported problem |
| `solution` | text | — | Applied solution |
| `requested_by` | string | — | Requested by |
| `assigned_to` | string | — | Assigned to |
| `priority` | enum | — | Priority — low · normal · high · urgent |
| `status` | enum | — | Status — open · assigned · in_progress · done · cancelled |
| `downtime_minutes` | integer | — | Downtime minutes |
| `cost` | NUMERIC(18,4) | — | Cost |
| `opened_at` | datetime | — | Opened at |
| `closed_at` | datetime | — | Closed at |

### Status workflow

Initial status: `open`

- `open` → `assigned`
- `assigned` → `in_progress`
- `in_progress` → `done` *(requiere approve)*
- `open` → `cancelled` *(requiere approve)*

---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
