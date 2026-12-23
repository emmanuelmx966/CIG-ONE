# Spare Parts Management (MRO)

> Module `mro` — Maintenance · Route: `/en/modules/mro`

Maintenance spare part requests per plant with approval and fulfillment.

## Permissions

`mro:read` · `mro:write` · `mro:approve`

## Entities

### Spare part requests (`mro-requests`)

- Table: `mro_requests` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `item_id` | fk | yes | Spare part — → items |
| `quantity` | NUMERIC(18,6) | yes | Quantity |
| `requester` | string | yes | Requester |
| `needed_by` | date | yes | Needed by |
| `status` | enum | — | Status — requested · approved · fulfilled · rejected |
| `notes` | text | — | Notes |

### Status workflow

Initial status: `requested`

- `requested` → `approved` *(requiere approve)*
- `requested` → `rejected` *(requiere approve)*
- `approved` → `fulfilled`

---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
