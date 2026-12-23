# Health, Safety and Environment (EHS)

> Module `ehs` — Quality and EHS · Route: `/en/modules/ehs`

Safety and environmental incidents per plant: accidents, near misses, with investigation and closure.

## Permissions

`ehs:read` · `ehs:write` · `ehs:approve`

## Entities

### EHS incidents (`ehs-incidents`)

- Table: `ehs_incidents` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `incident_type` | enum | yes | Type — accident · near_miss · environmental · occupational |
| `occurred_at` | datetime | yes | Occurred at |
| `severity` | enum | yes | Severity — low · medium · high · critical |
| `reported_by` | string | yes | Reported by |
| `description` | text | — | Description |
| `corrective_action` | text | — | Corrective action |
| `status` | enum | — | Status — reported · investigation · closed |

### Status workflow

Initial status: `reported`

- `reported` → `investigation`
- `investigation` → `closed` *(requiere approve)*

---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
