# Sales Order Management

> Module `sales-orders` — Sales · Route: `/en/modules/sales-orders`

Customer orders per plant with lines, discounts, priority and flow through invoicing.

## Permissions

`sales-orders:read` · `sales-orders:write` · `sales-orders:approve`

## Entities

### Sales orders (`sales-orders`)

- Table: `sales_orders` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `customer_id` | fk | yes | Customer — → business-partners |
| `order_date` | date | yes | Order date |
| `expected_date` | date | — | Expected date |
| `currency_code` | fk | yes | Currency — → currencies |
| `total_amount` | NUMERIC(18,4) | — | Total |
| `status` | enum | — | Status — draft · approved · confirmed · shipped · invoiced · cancelled |
| `priority` | enum | — | Priority — low · normal · high |
| `notes` | text | — | Notes |

### Status workflow

Initial status: `draft`

- `draft` → `approved` *(requiere approve)*
- `approved` → `confirmed`
- `confirmed` → `shipped`
- `shipped` → `invoiced`
- `draft` → `cancelled` *(requiere approve)*


### Order lines (`sales-order-lines`)

- Table: `sales_order_lines`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `order_id` | fk | yes | Order — → sales-orders |
| `item_id` | fk | yes | Item — → items |
| `quantity` | NUMERIC(18,6) | yes | Quantity |
| `unit_price` | NUMERIC(18,4) | yes | Unit price |
| `discount_pct` | NUMERIC(5,2) | — | Discount % |
| `line_total` | NUMERIC(18,4) | — | Line total |
| `position` | integer | — | Position |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
