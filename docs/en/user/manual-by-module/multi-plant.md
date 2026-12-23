# Multi-plant / Multi-company

> Module `multi-plant` — Platform · Route: `/en/modules/multi-plant`

Administration of the company plants (base case: 3) with per-plant data scoping and permissions.

## Permissions

`multi-plant:read` · `multi-plant:write` · `multi-plant:approve`

## Entities

### Plants (`plants`)

- Table: `plants`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `address` | string | — | Address |
| `city` | string | — | City |
| `timezone` | string | — | Timezone |
| `is_active` | boolean | — | Active |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
