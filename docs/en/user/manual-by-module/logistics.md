# Logistics and Distribution

> Module `logistics` — Supply chain · Route: `/en/modules/logistics`

Customer shipments with carrier, tracking, dates and freight costs.

## Permissions

`logistics:read` · `logistics:write` · `logistics:approve`

## Entities

### Shipments (`shipments`)

- Table: `shipments` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `partner_id` | fk | — | Carrier — → business-partners |
| `customer_id` | fk | yes | Destination customer — → business-partners |
| `sales_order_id` | fk | — | Sales order — → sales-orders |
| `ship_date` | date | — | Ship date |
| `arrival_date` | date | — | Arrival date |
| `tracking_no` | string | — | Tracking number |
| `freight_cost` | NUMERIC(18,4) | — | Freight cost |
| `status` | enum | — | Status — planned · loading · in_transit · delivered · cancelled |

### Status workflow

Initial status: `planned`

- `planned` → `loading`
- `loading` → `in_transit`
- `in_transit` → `delivered`
- `planned` → `cancelled` *(requiere approve)*

---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
