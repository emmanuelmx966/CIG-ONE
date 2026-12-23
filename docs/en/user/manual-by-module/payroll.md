# Payroll

> Module `payroll` — Human resources · Route: `/en/modules/payroll`

Payroll runs per period with exact gross, deductions and net (NUMERIC) per employee.

## Permissions

`payroll:read` · `payroll:write` · `payroll:approve`

## Entities

### Payroll runs (`payroll-runs`)

- Table: `payroll_runs`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `period_start` | date | yes | Period start |
| `period_end` | date | yes | Period end |
| `run_date` | date | — | Run date |
| `total_gross` | NUMERIC(18,4) | — | Total gross |
| `total_deductions` | NUMERIC(18,4) | — | Total deductions |
| `total_net` | NUMERIC(18,4) | — | Total net |
| `status` | enum | — | Status — draft · calculated · approved · paid |

### Status workflow

Initial status: `draft`

- `draft` → `calculated`
- `calculated` → `approved` *(requiere approve)*
- `approved` → `paid` *(requiere approve)*


### Payroll lines (`payroll-lines`)

- Table: `payroll_lines`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `payroll_run_id` | fk | yes | Payroll run — → payroll-runs |
| `employee_id` | fk | yes | Employee — → employees |
| `gross` | NUMERIC(18,4) | yes | Gross |
| `deductions` | NUMERIC(18,4) | — | Deductions |
| `net` | NUMERIC(18,4) | yes | Net |
| `notes` | text | — | Notes |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
