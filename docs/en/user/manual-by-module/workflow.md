# Workflow and Automation

> Module `workflow` — Platform · Route: `/en/modules/workflow`

Configurable approval flows per entity with step-by-step traceable instances.

## Permissions

`workflow:read` · `workflow:write` · `workflow:approve`

## Entities

### Workflow definitions (`workflow-definitions`)

- Table: `workflow_definitions`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `entity` | string | yes | Entity |
| `status` | enum | — | Status — draft · active · archived |

### Status workflow

Initial status: `draft`

- `draft` → `active` *(requiere approve)*
- `active` → `archived` *(requiere approve)*


### Workflow instances (`workflow-instances`)

- Table: `workflow_instances`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `workflow_definition_id` | fk | yes | Workflow — → workflow-definitions |
| `entity` | string | yes | Entity |
| `entity_id` | string | yes | Entity id |
| `current_step` | string | — | Current step |
| `status` | enum | — | Status — running · completed · cancelled · rejected |
| `started_at` | datetime | — | Started at |
| `finished_at` | datetime | — | Finished at |

### Status workflow

Initial status: `running`

- `running` → `completed`
- `running` → `cancelled`
- `running` → `rejected` *(requiere approve)*

---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
