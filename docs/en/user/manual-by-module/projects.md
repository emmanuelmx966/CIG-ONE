# Project Management

> Module `projects` — Platform · Route: `/en/modules/projects`

Projects with budget, owner and dates, broken down into tasks with percent progress.

## Permissions

`projects:read` · `projects:write` · `projects:approve`

## Entities

### Projects (`projects`)

- Table: `projects`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `manager` | string | yes | Manager |
| `starts` | date | yes | Starts |
| `ends` | date | yes | Ends |
| `budget` | NUMERIC(18,4) | — | Budget |
| `status` | enum | — | Status — planned · active · on_hold · completed · cancelled |

### Status workflow

Initial status: `planned`

- `planned` → `active` *(requiere approve)*
- `active` → `on_hold`
- `on_hold` → `active`
- `active` → `completed` *(requiere approve)*
- `planned` → `cancelled` *(requiere approve)*


### Project tasks (`project-tasks`)

- Table: `project_tasks`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `project_id` | fk | yes | Project — → projects |
| `code` | string | yes | Code |
| `title` | string | yes | Title |
| `assignee` | string | — | Assignee |
| `starts` | date | — | Starts |
| `due` | date | yes | Due |
| `progress_pct` | NUMERIC(5,2) | — | Progress % |
| `status` | enum | — | Status — todo · in_progress · done · blocked |
| `position` | integer | — | Position |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
