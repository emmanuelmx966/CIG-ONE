# Production Engineering / PLM

> Module `plm` — Manufacturing · Route: `/en/modules/plm`

Engineering master data: bills of materials, routings and engineering change control.

## Permissions

`plm:read` · `plm:write` · `plm:approve`

## Entities

### Bills of materials (BOM) (`boms`)

- Table: `boms`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `item_id` | fk | yes | Finished item — → items |
| `version` | integer | yes | Version |
| `status` | enum | — | Status — draft · released · obsolete |
| `effective_from` | date | — | Effective from |
| `notes` | text | — | Notes |

### Status workflow

Initial status: `draft`

- `draft` → `released` *(requiere approve)*
- `released` → `obsolete` *(requiere approve)*


### BOM lines (`bom-lines`)

- Table: `bom_lines`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `bom_id` | fk | yes | BOM — → boms |
| `item_id` | fk | yes | Component — → items |
| `quantity` | NUMERIC(18,6) | yes | Quantity |
| `scrap_pct` | NUMERIC(5,2) | — | Scrap % |
| `position` | integer | — | Position |



### Routings (`routings`)

- Table: `routings`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `item_id` | fk | yes | Item — → items |
| `version` | integer | yes | Version |
| `status` | enum | — | Status — draft · released · obsolete |
| `notes` | text | — | Notes |

### Status workflow

Initial status: `draft`

- `draft` → `released` *(requiere approve)*
- `released` → `obsolete` *(requiere approve)*


### Routing operations (`routing-operations`)

- Table: `routing_operations`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `routing_id` | fk | yes | Routing — → routings |
| `position` | integer | yes | Position |
| `name` | string | yes | Operation |
| `work_center` | string | — | Work center |
| `setup_minutes` | NUMERIC(10,2) | — | Setup (min) |
| `run_minutes_per_unit` | NUMERIC(10,2) | — | Run (min/unit) |



### Engineering changes (`engineering-changes`)

- Table: `engineering_change_requests`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `title` | string | yes | Title |
| `description` | text | — | Description |
| `status` | enum | — | Status — draft · review · approved · implemented · rejected |
| `requested_by` | string | yes | Requested by |

### Status workflow

Initial status: `draft`

- `draft` → `review`
- `review` → `approved` *(requiere approve)*
- `review` → `rejected` *(requiere approve)*
- `approved` → `implemented`

---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
