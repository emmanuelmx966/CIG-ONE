# Regulatory Compliance

> Module `compliance` — Quality and EHS · Route: `/en/modules/compliance`

Requirements of standards (ISO 9001, ISO 14001, etc.) with compliance status and review calendar.

## Permissions

`compliance:read` · `compliance:write` · `compliance:approve`

## Entities

### Compliance requirements (`compliance-items`)

- Table: `compliance_items`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `standard` | string | yes | Standard |
| `name` | string | yes | Name |
| `status` | enum | yes | Status — compliant · gap · in_progress · not_applicable |
| `last_review` | date | — | Last review |
| `next_review` | date | — | Next review |
| `responsible` | string | — | Responsible |
| `description` | text | — | Description |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
