# Nonconformity Management

> Module `nonconformities` — Quality and EHS · Route: `/en/modules/nonconformities`

Nonconformities by severity and source with root cause, and containment/corrective/preventive actions.

## Permissions

`nonconformities:read` · `nonconformities:write` · `nonconformities:approve`

## Entities

### Nonconformities (`nonconformities`)

- Table: `nonconformities` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `title` | string | yes | Title |
| `description` | text | — | Description |
| `detected_at` | datetime | yes | Detected at |
| `source` | enum | yes | Source — internal · customer · supplier · audit |
| `severity` | enum | yes | Severity — low · medium · high · critical |
| `item_id` | fk | — | Item — → items |
| `partner_id` | fk | — | Third party — → business-partners |
| `status` | enum | — | Status — open · analysis · action_plan · resolution · closed |
| `root_cause` | text | — | Root cause |

### Status workflow

Initial status: `open`

- `open` → `analysis`
- `analysis` → `action_plan`
- `action_plan` → `resolution`
- `resolution` → `closed` *(requiere approve)*


### Actions (`nc-actions`)

- Table: `nc_actions`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `nonconformity_id` | fk | yes | Nonconformity — → nonconformities |
| `action_type` | enum | yes | Action type — containment · corrective · preventive |
| `description` | text | — | Description |
| `responsible` | string | yes | Responsible |
| `due_date` | date | yes | Due date |
| `status` | enum | — | Status — pending · in_progress · done |

### Status workflow

Initial status: `pending`

- `pending` → `in_progress`
- `in_progress` → `done` *(requiere approve)*

---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
