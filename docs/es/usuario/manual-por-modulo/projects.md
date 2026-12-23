# Gestión de Proyectos

> Módulo `projects` — Plataforma · Ruta: `/es/modules/projects`

Proyectos con presupuesto, responsable y fechas, desglosados en tareas con avance porcentual.

## Permisos

`projects:read` · `projects:write` · `projects:approve`

## Entidades

### Proyectos (`projects`)

- Tabla: `projects`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `manager` | string | sí | Responsable |
| `starts` | date | sí | Inicio |
| `ends` | date | sí | Fin |
| `budget` | NUMERIC(18,4) | — | Presupuesto |
| `status` | enum | — | Estado — planned · active · on_hold · completed · cancelled |

### Flujo de estados

Estado inicial: `planned`

- `planned` → `active` *(requiere approve)*
- `active` → `on_hold`
- `on_hold` → `active`
- `active` → `completed` *(requiere approve)*
- `planned` → `cancelled` *(requiere approve)*


### Tareas de proyecto (`project-tasks`)

- Tabla: `project_tasks`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `project_id` | fk | sí | Proyecto — → projects |
| `code` | string | sí | Código |
| `title` | string | sí | Título |
| `assignee` | string | — | Asignado a |
| `starts` | date | — | Inicio |
| `due` | date | sí | Vence |
| `progress_pct` | NUMERIC(5,2) | — | % Avance |
| `status` | enum | — | Estado — todo · in_progress · done · blocked |
| `position` | integer | — | Posición |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
