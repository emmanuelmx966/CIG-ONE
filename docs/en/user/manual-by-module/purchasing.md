# Purchasing / Procurement

> Module `purchasing` — Supply chain · Route: `/en/modules/purchasing`

Supplier purchase orders with lines, prices, receipt and approval.

## Permissions

`purchasing:read` · `purchasing:write` · `purchasing:approve`

## Entities

### Purchase orders (`purchase-orders`)

- Table: `purchase_orders` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `partner_id` | fk | yes | Supplier — → business-partners |
| `order_date` | date | yes | Order date |
| `expected_date` | date | — | Expected date |
| `status` | enum | — | Status — draft · approved · sent · partially_received · received · cancelled |
| `total_amount` | NUMERIC(18,4) | — | Total |
| `notes` | text | — | Notes |

### Status workflow

Initial status: `draft`

- `draft` → `approved` *(requiere approve)*
- `approved` → `sent`
- `sent` → `partially_received`
- `partially_received` → `received` *(requiere approve)*
- `sent` → `received` *(requiere approve)*
- `draft` → `cancelled` *(requiere approve)*


### Purchase lines (`purchase-order-lines`)

- Table: `purchase_order_lines`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `purchase_order_id` | fk | yes | Purchase order — → purchase-orders |
| `item_id` | fk | yes | Item — → items |
| `quantity` | NUMERIC(18,6) | yes | Quantity |
| `unit_price` | NUMERIC(18,4) | yes | Unit price |
| `received_qty` | NUMERIC(18,6) | — | Received quantity |
| `line_total` | NUMERIC(18,4) | — | Line total |
| `position` | integer | — | Position |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
