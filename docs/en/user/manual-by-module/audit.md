# Audit and Traceability

> Module `audit` — Platform · Route: `/en/modules/audit`

Immutable log of every system write: who, what, when, from which application and before/after values.

## Permissions

`audit:read`

## Entities

### Audit log (`audit-log`)

- Table: `audit_log` · read-only

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `occurred_at` | datetime | — | Occurred at |
| `user_id` | fk | — | User — → users |
| `module_id` | string | — | Module |
| `action` | string | — | Action |
| `entity` | string | — | Entity |
| `entity_id` | string | — | Entity id |
| `app` | enum | — | Application — web · admin |
| `ip` | string | — | IP |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
