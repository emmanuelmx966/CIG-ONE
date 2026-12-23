# Document Management

> Module `document-management` — Platform · Route: `/en/modules/document-management`

Document control per area and version with a draft → review → approved → obsolete cycle.

## Permissions

`document-management:read` · `document-management:write` · `document-management:approve`

## Entities

### Documents (`documents`)

- Table: `documents`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `title` | string | yes | Title |
| `doc_type` | enum | yes | Type — policy · procedure · work_instruction · form · record · manual |
| `area` | string | — | Area |
| `version` | string | — | Version |
| `file_name` | string | — | File |
| `status` | enum | — | Status — draft · review · approved · obsolete |
| `approved_at` | date | — | Approved on |

### Status workflow

Initial status: `draft`

- `draft` → `review`
- `review` → `approved` *(requiere approve)*
- `approved` → `obsolete` *(requiere approve)*

---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
