# Billing and Delivery

> Module `billing` — Sales · Route: `/en/modules/billing`

Customer deliveries linked to orders and credit notes for returns and adjustments.

## Permissions

`billing:read` · `billing:write` · `billing:approve`

## Entities

### Deliveries (`deliveries`)

- Table: `deliveries` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `sales_order_id` | fk | — | Sales order — → sales-orders |
| `customer_id` | fk | yes | Customer — → business-partners |
| `delivery_date` | date | yes | Delivery date |
| `status` | enum | — | Status — planned · in_transit · delivered · cancelled |
| `carrier_id` | fk | — | Carrier — → business-partners |
| `tracking_no` | string | — | Tracking |

### Status workflow

Initial status: `planned`

- `planned` → `in_transit`
- `in_transit` → `delivered`
- `planned` → `cancelled` *(requiere approve)*


### Credit notes (`credit-notes`)

- Table: `credit_notes`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `customer_id` | fk | yes | Customer — → business-partners |
| `reason` | string | yes | Reason |
| `amount` | NUMERIC(18,4) | yes | Amount |
| `issue_date` | date | yes | Issue date |
| `status` | enum | — | Status — draft · issued · applied |

### Status workflow

Initial status: `draft`

- `draft` → `issued` *(requiere approve)*
- `issued` → `applied`

---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
