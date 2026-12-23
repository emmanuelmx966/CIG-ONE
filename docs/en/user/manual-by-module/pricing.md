# Pricing and Promotions

> Module `pricing` — Sales · Route: `/en/modules/pricing`

Price lists per currency and validity, tiered item prices and promotions.

## Permissions

`pricing:read` · `pricing:write` · `pricing:approve`

## Entities

### Price lists (`price-lists`)

- Table: `price_lists`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `currency_code` | fk | yes | Currency — → currencies |
| `valid_from` | date | — | Valid from |
| `valid_to` | date | — | Valid until |
| `status` | enum | — | Status — draft · active · archived |

### Status workflow

Initial status: `draft`

- `draft` → `active` *(requiere approve)*
- `active` → `archived` *(requiere approve)*


### Item prices (`price-list-items`)

- Table: `price_list_items`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `price_list_id` | fk | yes | Price list — → price-lists |
| `item_id` | fk | yes | Item — → items |
| `unit_price` | NUMERIC(18,4) | yes | Unit price |
| `min_qty` | NUMERIC(18,6) | — | Minimum quantity |



### Promotions (`promotions`)

- Table: `promotions`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `discount_pct` | NUMERIC(5,2) | yes | Discount % |
| `starts` | date | yes | Starts |
| `ends` | date | yes | Ends |
| `status` | enum | — | Status — planned · active · finished |

### Status workflow

Initial status: `planned`

- `planned` → `active` *(requiere approve)*
- `active` → `finished` *(requiere approve)*

---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
