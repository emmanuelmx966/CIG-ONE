# Training and Development

> Module `training` — Human resources · Route: `/en/modules/training`

Course catalog with duration and grades, and employee enrollments with progress.

## Permissions

`training:read` · `training:write` · `training:approve`

## Entities

### Courses (`training-courses`)

- Table: `training_courses`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `title` | string | yes | Title |
| `category` | string | — | Category |
| `hours` | NUMERIC(7,2) | — | Duration (hours) |
| `description` | text | — | Description |



### Enrollments (`training-enrollments`)

- Table: `training_enrollments`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `course_id` | fk | yes | Course — → training-courses |
| `employee_id` | fk | yes | Employee — → employees |
| `enrolled_at` | date | yes | Enrolled on |
| `completed_at` | date | — | Completed on |
| `score` | NUMERIC(5,2) | — | Score |
| `status` | enum | — | Status — enrolled · in_progress · completed · failed |

### Status workflow

Initial status: `enrolled`

- `enrolled` → `in_progress`
- `in_progress` → `completed` *(requiere approve)*
- `in_progress` → `failed` *(requiere approve)*

---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
