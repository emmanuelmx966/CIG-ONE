# Quality Management (QM)

> Module `quality` — Quality and EHS · Route: `/en/modules/quality`

Incoming, in-process, final and audit inspections with result, sample and defects.

## Permissions

`quality:read` · `quality:write` · `quality:approve`

## Entities

### Inspections (`inspections`)

- Table: `inspections` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `inspection_type` | enum | yes | Type — incoming · in_process · final · audit |
| `item_id` | fk | — | Item — → items |
| `partner_id` | fk | — | Supplier — → business-partners |
| `performed_at` | datetime | yes | Performed at |
| `performed_by` | string | yes | Performed by |
| `result` | enum | yes | Result — pass · fail · conditional |
| `sample_size` | integer | — | Sample size |
| `defects_found` | integer | — | Defects found |
| `notes` | text | — | Notes |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
