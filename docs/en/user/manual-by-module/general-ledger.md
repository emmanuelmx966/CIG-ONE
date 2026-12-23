# General Ledger (GL)

> Module `general-ledger` — Finance · Route: `/en/modules/general-ledger`

Chart of accounts and double-entry journals: every entry must balance debit = credit.

## Permissions

`general-ledger:read` · `general-ledger:write` · `general-ledger:approve`

## Entities

### GL accounts (`gl-accounts`)

- Table: `gl_accounts`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `account_type` | enum | yes | Type — asset · liability · equity · income · expense |
| `parent_id` | fk | — | Parent account — → gl-accounts |
| `is_active` | boolean | — | Active |



### Journal entries (`gl-journal-entries`)

- Table: `gl_journal_entries`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `entry_date` | date | yes | Date |
| `reference` | string | — | Reference |
| `description` | string | — | Description |
| `status` | enum | — | Status — draft · posted · reversed |

### Status workflow

Initial status: `draft`

- `draft` → `posted` *(requiere approve)*
- `posted` → `reversed` *(requiere approve)*


### Journal lines (`gl-journal-lines`)

- Table: `gl_journal_lines`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `journal_entry_id` | fk | yes | Journal entry — → gl-journal-entries |
| `position` | integer | yes | Position |
| `account_id` | fk | yes | Account — → gl-accounts |
| `debit` | NUMERIC(18,4) | — | Debit |
| `credit` | NUMERIC(18,4) | — | Credit |
| `memo` | string | — | Memo |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
