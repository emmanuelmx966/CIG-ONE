# Recruiting and Selection

> Module `recruiting` — Human resources · Route: `/en/modules/recruiting`

Vacancies per position and candidate pipeline from application to hiring.

## Permissions

`recruiting:read` · `recruiting:write` · `recruiting:approve`

## Entities

### Vacancies (`vacancies`)

- Table: `vacancies`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `title` | string | yes | Vacant position |
| `position_id` | fk | — | Position — → positions |
| `openings` | integer | yes | Openings |
| `opened_at` | date | yes | Opened since |
| `status` | enum | — | Status — open · interviewing · closed |
| `description` | text | — | Description |

### Status workflow

Initial status: `open`

- `open` → `interviewing`
- `interviewing` → `closed` *(requiere approve)*
- `open` → `closed` *(requiere approve)*


### Candidates (`candidates`)

- Table: `candidates`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `full_name` | string | yes | Full name |
| `email` | email | — | Email |
| `phone` | string | — | Phone |
| `vacancy_id` | fk | — | Vacancy — → vacancies |
| `source` | string | — | Source |
| `status` | enum | — | Status — new · screening · interview · offer · hired · rejected |
| `applied_at` | date | yes | Applied on |
| `notes` | text | — | Notes |

### Status workflow

Initial status: `new`

- `new` → `screening`
- `screening` → `interview`
- `interview` → `offer` *(requiere approve)*
- `offer` → `hired` *(requiere approve)*
- `screening` → `rejected`
- `interview` → `rejected`

---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
