# Security and Access Control (RBAC)

> Module `security` — Platform · Route: `/en/modules/security`

Read view of users and roles (full management happens in the admin panel) and role assignment.

## Permissions

`security:read` · `security:write`

## Entities

### Users (`users`)

- Table: `users` · read-only

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `email` | email | yes | Email |
| `full_name` | string | yes | Full name |
| `locale` | enum | — | Locale — es · en |
| `is_active` | boolean | — | Active |
| `must_change_password` | boolean | — | Must change password |
| `last_login_at` | datetime | — | Last login |



### Roles (`roles`)

- Table: `roles` · read-only

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name_es` | string | yes | Name (ES) |
| `name_en` | string | yes | Name (EN) |
| `is_system` | boolean | — | System |



### User roles (`user-roles`)

- Table: `user_roles`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `user_id` | fk | yes | User — → users |
| `role_id` | fk | yes | Role — → roles |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
