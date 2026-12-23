# Reclutamiento y Selección

> Módulo `recruiting` — Recursos humanos · Ruta: `/es/modules/recruiting`

Vacantes por puesto y pipeline de candidatos desde aplicación hasta contratación.

## Permisos

`recruiting:read` · `recruiting:write` · `recruiting:approve`

## Entidades

### Vacantes (`vacancies`)

- Tabla: `vacancies`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `title` | string | sí | Puesto vacante |
| `position_id` | fk | — | Puesto — → positions |
| `openings` | integer | sí | Plazas |
| `opened_at` | date | sí | Abierta desde |
| `status` | enum | — | Estado — open · interviewing · closed |
| `description` | text | — | Descripción |

### Flujo de estados

Estado inicial: `open`

- `open` → `interviewing`
- `interviewing` → `closed` *(requiere approve)*
- `open` → `closed` *(requiere approve)*


### Candidatos (`candidates`)

- Tabla: `candidates`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `full_name` | string | sí | Nombre completo |
| `email` | email | — | Correo |
| `phone` | string | — | Teléfono |
| `vacancy_id` | fk | — | Vacante — → vacancies |
| `source` | string | — | Origen |
| `status` | enum | — | Estado — new · screening · interview · offer · hired · rejected |
| `applied_at` | date | sí | Fecha de aplicación |
| `notes` | text | — | Notas |

### Flujo de estados

Estado inicial: `new`

- `new` → `screening`
- `screening` → `interview`
- `interview` → `offer` *(requiere approve)*
- `offer` → `hired` *(requiere approve)*
- `screening` → `rejected`
- `interview` → `rejected`

---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
