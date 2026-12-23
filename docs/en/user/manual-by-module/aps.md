# Advanced Planning (APS)

> Module `aps` — Manufacturing · Route: `/en/modules/aps`

Constraint-based advanced planning scenarios to compare capacity strategies.

## Permissions

`aps:read` · `aps:write` · `aps:approve`

## Entities

### APS scenarios (`aps-scenarios`)

- Table: `aps_scenarios` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `constraint_strategy` | enum | yes | Constraint strategy — bottleneck · finite · infinite |
| `horizon_days` | integer | yes | Horizon (days) |
| `score` | NUMERIC(18,4) | — | Score |
| `status` | enum | — | Status — draft · evaluated · selected |
| `notes` | text | — | Notes |

### Status workflow

Initial status: `draft`

- `draft` → `evaluated`
- `evaluated` → `selected` *(requiere approve)*

---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
