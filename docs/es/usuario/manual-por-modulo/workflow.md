# Workflow y Automatización

> Módulo `workflow` — Plataforma · Ruta: `/es/modules/workflow`

Flujos de aprobación configurables por entidad con instancias rastreables paso a paso.

## Permisos

`workflow:read` · `workflow:write` · `workflow:approve`

## Entidades

### Definiciones de flujo (`workflow-definitions`)

- Tabla: `workflow_definitions`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `entity` | string | sí | Entidad |
| `status` | enum | — | Estado — draft · active · archived |

### Flujo de estados

Estado inicial: `draft`

- `draft` → `active` *(requiere approve)*
- `active` → `archived` *(requiere approve)*


### Instancias de flujo (`workflow-instances`)

- Tabla: `workflow_instances`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `workflow_definition_id` | fk | sí | Flujo — → workflow-definitions |
| `entity` | string | sí | Entidad |
| `entity_id` | string | sí | Id de entidad |
| `current_step` | string | — | Paso actual |
| `status` | enum | — | Estado — running · completed · cancelled · rejected |
| `started_at` | datetime | — | Iniciado el |
| `finished_at` | datetime | — | Terminado el |

### Flujo de estados

Estado inicial: `running`

- `running` → `completed`
- `running` → `cancelled`
- `running` → `rejected` *(requiere approve)*

---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
