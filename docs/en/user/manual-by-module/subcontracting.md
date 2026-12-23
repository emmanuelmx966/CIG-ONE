# Subcontracting

> Module `subcontracting` — Manufacturing · Route: `/en/modules/subcontracting`

Outsourced operations: what, to whom, how much and when it returns, with prices and receipt.

## Permissions

`subcontracting:read` · `subcontracting:write` · `subcontracting:approve`

## Entities

### Subcontract orders (`subcontract-orders`)

- Table: `subcontract_orders` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `partner_id` | fk | yes | Subcontractor — → business-partners |
| `item_id` | fk | yes | Item — → items |
| `quantity` | NUMERIC(18,6) | yes | Quantity |
| `unit_price` | NUMERIC(18,4) | — | Unit price |
| `received_qty` | NUMERIC(18,6) | — | Received quantity |
| `due_date` | date | — | Due date |
| `status` | enum | — | Status — draft · sent · confirmed · received · cancelled |

### Status workflow

Initial status: `draft`

- `draft` → `sent`
- `sent` → `confirmed`
- `confirmed` → `received` *(requiere approve)*
- `draft` → `cancelled` *(requiere approve)*
- `sent` → `cancelled` *(requiere approve)*

---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
