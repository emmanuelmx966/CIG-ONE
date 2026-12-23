# Accounts Payable (AP)

> Module `accounts-payable` — Finance · Route: `/en/modules/accounts-payable`

Supplier invoices with lines, taxes, due dates and payment scheduling.

## Permissions

`accounts-payable:read` · `accounts-payable:write` · `accounts-payable:approve`

## Entities

### Payable invoices (`ap-invoices`)

- Table: `ap_invoices`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `supplier_id` | fk | yes | Supplier — → business-partners |
| `invoice_date` | date | yes | Invoice date |
| `due_date` | date | — | Due date |
| `currency_code` | fk | yes | Currency — → currencies |
| `subtotal` | NUMERIC(18,4) | — | Subtotal |
| `tax_total` | NUMERIC(18,4) | — | Tax |
| `total` | NUMERIC(18,4) | — | Total |
| `paid_amount` | NUMERIC(18,4) | — | Paid amount |
| `status` | enum | — | Status — draft · issued · partially_paid · paid · cancelled |
| `purchase_order_id` | fk | — | Purchase order — → purchase-orders |

### Status workflow

Initial status: `draft`

- `draft` → `issued` *(requiere approve)*
- `issued` → `partially_paid`
- `issued` → `paid`
- `partially_paid` → `paid`
- `draft` → `cancelled` *(requiere approve)*


### Payable invoice lines (`ap-invoice-lines`)

- Table: `ap_invoice_lines`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `invoice_id` | fk | yes | Invoice — → ap-invoices |
| `item_id` | fk | — | Item — → items |
| `description` | string | yes | Description |
| `quantity` | NUMERIC(18,6) | yes | Quantity |
| `unit_price` | NUMERIC(18,4) | yes | Unit price |
| `tax_pct` | NUMERIC(5,2) | — | Tax % |
| `line_total` | NUMERIC(18,4) | — | Line total |
| `position` | integer | — | Position |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
