# CRM

> Module `crm` — Sales · Route: `/en/modules/crm`

Sales opportunities with funnel stages and follow-up activities per owner.

## Permissions

`crm:read` · `crm:write` · `crm:approve`

## Entities

### Opportunities (`crm-opportunities`)

- Table: `crm_opportunities`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `customer_id` | fk | — | Customer — → business-partners |
| `title` | string | yes | Title |
| `status` | enum | — | Stage — new · qualified · proposal · negotiation · won · lost |
| `value` | NUMERIC(18,4) | — | Estimated value |
| `expected_close` | date | — | Expected close |
| `owner` | string | — | Owner |
| `notes` | text | — | Notes |

### Status workflow

Initial status: `new`

- `new` → `qualified`
- `qualified` → `proposal`
- `proposal` → `negotiation`
- `negotiation` → `won` *(requiere approve)*
- `negotiation` → `lost`


### Activities (`crm-activities`)

- Table: `crm_activities`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `opportunity_id` | fk | — | Opportunity — → crm-opportunities |
| `activity_type` | enum | yes | Type — call · meeting · email · task · visit |
| `subject` | string | yes | Subject |
| `due_date` | date | yes | Due date |
| `done` | boolean | — | Done |
| `notes` | text | — | Notes |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
