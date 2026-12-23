# CRM

> Módulo `crm` — Ventas · Ruta: `/es/modules/crm`

Oportunidades comerciales con etapas de embudo y actividades de seguimiento por responsable.

## Permisos

`crm:read` · `crm:write` · `crm:approve`

## Entidades

### Oportunidades (`crm-opportunities`)

- Tabla: `crm_opportunities`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `customer_id` | fk | — | Cliente — → business-partners |
| `title` | string | sí | Título |
| `status` | enum | — | Etapa — new · qualified · proposal · negotiation · won · lost |
| `value` | NUMERIC(18,4) | — | Valor estimado |
| `expected_close` | date | — | Cierre estimado |
| `owner` | string | — | Responsable |
| `notes` | text | — | Notas |

### Flujo de estados

Estado inicial: `new`

- `new` → `qualified`
- `qualified` → `proposal`
- `proposal` → `negotiation`
- `negotiation` → `won` *(requiere approve)*
- `negotiation` → `lost`


### Actividades (`crm-activities`)

- Tabla: `crm_activities`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `opportunity_id` | fk | — | Oportunidad — → crm-opportunities |
| `activity_type` | enum | sí | Tipo — call · meeting · email · task · visit |
| `subject` | string | sí | Asunto |
| `due_date` | date | sí | Fecha |
| `done` | boolean | — | Realizada |
| `notes` | text | — | Notas |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
