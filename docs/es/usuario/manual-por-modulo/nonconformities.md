# Gestión de No Conformidades

> Módulo `nonconformities` — Calidad y EHS · Ruta: `/es/modules/nonconformities`

No conformidades por severidad y origen con causa raíz, y acciones de contención/corrección/prevención.

## Permisos

`nonconformities:read` · `nonconformities:write` · `nonconformities:approve`

## Entidades

### No conformidades (`nonconformities`)

- Tabla: `nonconformities` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `title` | string | sí | Título |
| `description` | text | — | Descripción |
| `detected_at` | datetime | sí | Detectada el |
| `source` | enum | sí | Origen — internal · customer · supplier · audit |
| `severity` | enum | sí | Severidad — low · medium · high · critical |
| `item_id` | fk | — | Artículo — → items |
| `partner_id` | fk | — | Tercero — → business-partners |
| `status` | enum | — | Estado — open · analysis · action_plan · resolution · closed |
| `root_cause` | text | — | Causa raíz |

### Flujo de estados

Estado inicial: `open`

- `open` → `analysis`
- `analysis` → `action_plan`
- `action_plan` → `resolution`
- `resolution` → `closed` *(requiere approve)*


### Acciones (`nc-actions`)

- Tabla: `nc_actions`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `nonconformity_id` | fk | sí | No conformidad — → nonconformities |
| `action_type` | enum | sí | Tipo de acción — containment · corrective · preventive |
| `description` | text | — | Descripción |
| `responsible` | string | sí | Responsable |
| `due_date` | date | sí | Fecha límite |
| `status` | enum | — | Estado — pending · in_progress · done |

### Flujo de estados

Estado inicial: `pending`

- `pending` → `in_progress`
- `in_progress` → `done` *(requiere approve)*

---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
