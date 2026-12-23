# Accounts Receivable (AR)

> Module `accounts-receivable` — Finance · Route: `/en/modules/accounts-receivable`

Customer invoices with lines, taxes, due dates and collection tracking.

## Permissions

`accounts-receivable:read` · `accounts-receivable:write` · `accounts-receivable:approve`

## Entities

### Receivable invoices (`ar-invoices`)

- Table: `ar_invoices`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `customer_id` | fk | yes | Customer — → business-partners |
| `invoice_date` | date | yes | Invoice date |
| `due_date` | date | — | Due date |
| `currency_code` | fk | yes | Currency — → currencies |
| `subtotal` | NUMERIC(18,4) | — | Subtotal |
| `tax_total` | NUMERIC(18,4) | — | Tax |
| `total` | NUMERIC(18,4) | — | Total |
| `paid_amount` | NUMERIC(18,4) | — | Paid amount |
| `status` | enum | — | Status — draft · issued · partially_paid · paid · cancelled |
| `sales_order_id` | fk | — | Sales order — → sales-orders |

### Status workflow

Initial status: `draft`

- `draft` → `issued` *(requiere approve)*
- `issued` → `partially_paid`
- `issued` → `paid`
- `partially_paid` → `paid`
- `draft` → `cancelled` *(requiere approve)*


### Receivable invoice lines (`ar-invoice-lines`)

- Table: `ar_invoice_lines`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `invoice_id` | fk | yes | Invoice — → ar-invoices |
| `item_id` | fk | — | Item — → items |
| `description` | string | yes | Description |
| `quantity` | NUMERIC(18,6) | yes | Quantity |
| `unit_price` | NUMERIC(18,4) | yes | Unit price |
| `tax_pct` | NUMERIC(5,2) | — | Tax % |
| `line_total` | NUMERIC(18,4) | — | Line total |
| `position` | integer | — | Position |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
