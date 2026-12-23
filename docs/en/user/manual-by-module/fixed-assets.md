# Fixed Asset Management

> Module `fixed-assets` — Finance · Route: `/en/modules/fixed-assets`

Fixed assets with cost, method and useful life, and their periodic depreciation plan.

## Permissions

`fixed-assets:read` · `fixed-assets:write` · `fixed-assets:approve`

## Entities

### Fixed assets (`fixed-assets`)

- Table: `fixed_assets`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `category` | string | — | Category |
| `acquisition_date` | date | yes | Acquisition date |
| `acquisition_cost` | NUMERIC(18,4) | yes | Acquisition cost |
| `depreciation_method` | enum | — | Depreciation method — straight_line · declining |
| `useful_life_years` | integer | yes | Useful life (years) |
| `salvage_value` | NUMERIC(18,4) | — | Salvage value |
| `status` | enum | — | Status — active · disposed · fully_depreciated |

### Status workflow

Initial status: `active`

- `active` → `disposed` *(requiere approve)*
- `active` → `fully_depreciated` *(requiere approve)*


### Depreciations (`asset-depreciations`)

- Table: `fixed_asset_depreciations`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `asset_id` | fk | yes | Asset — → fixed-assets |
| `depreciation_date` | date | yes | Date |
| `amount` | NUMERIC(18,4) | yes | Amount |
| `journal_ref` | string | — | Journal reference |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
