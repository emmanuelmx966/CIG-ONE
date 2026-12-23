# Human Capital Management (HCM)

> Module `hcm` — Human resources · Route: `/en/modules/hcm`

Organizational structure (departments, positions) and employees assigned to plants with base salary.

## Permissions

`hcm:read` · `hcm:write` · `hcm:approve`

## Entities

### Departments (`departments`)

- Table: `departments`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `parent_id` | fk | — | Parent department — → departments |



### Positions (`positions`)

- Table: `positions`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `title` | string | yes | Title |
| `department_id` | fk | — | Department — → departments |
| `salary_grade` | string | — | Salary grade |



### Employees (`employees`)

- Table: `employees`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `full_name` | string | yes | Full name |
| `position_id` | fk | — | Position — → positions |
| `department_id` | fk | — | Department — → departments |
| `plant_id` | fk | — | Plant — → plants |
| `hire_date` | date | yes | Hire date |
| `base_salary` | NUMERIC(18,4) | — | Base salary |
| `email` | email | — | Email |
| `phone` | string | — | Phone |
| `status` | enum | — | Status — active · on_leave · terminated |
| `termination_date` | date | — | Termination date |

### Status workflow

Initial status: `active`

- `active` → `on_leave`
- `on_leave` → `active`
- `active` → `terminated` *(requiere approve)*
- `on_leave` → `terminated` *(requiere approve)*

---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
