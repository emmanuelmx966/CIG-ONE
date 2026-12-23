# Access and Attendance Control

> Module `attendance` — Human resources · Route: `/en/modules/attendance`

Daily check-in/check-out records per plant with worked minutes and attendance states.

## Permissions

`attendance:read` · `attendance:write` · `attendance:approve`

## Entities

### Attendance records (`attendance-records`)

- Table: `attendance_records` · per-plant data

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `employee_id` | fk | yes | Employee — → employees |
| `record_date` | date | yes | Date |
| `check_in` | datetime | — | Check-in |
| `check_out` | datetime | — | Check-out |
| `worked_minutes` | integer | — | Worked minutes |
| `status` | enum | yes | Status — present · absent · late · remote · holiday |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
