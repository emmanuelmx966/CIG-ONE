# Capacitación y Desarrollo

> Módulo `training` — Recursos humanos · Ruta: `/es/modules/training`

Catálogo de cursos con duración y calificaciones, e inscripciones de empleados con avance.

## Permisos

`training:read` · `training:write` · `training:approve`

## Entidades

### Cursos (`training-courses`)

- Tabla: `training_courses`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `title` | string | sí | Título |
| `category` | string | — | Categoría |
| `hours` | NUMERIC(7,2) | — | Duración (horas) |
| `description` | text | — | Descripción |



### Inscripciones (`training-enrollments`)

- Tabla: `training_enrollments`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `course_id` | fk | sí | Curso — → training-courses |
| `employee_id` | fk | sí | Empleado — → employees |
| `enrolled_at` | date | sí | Inscrito el |
| `completed_at` | date | — | Completado el |
| `score` | NUMERIC(5,2) | — | Calificación |
| `status` | enum | — | Estado — enrolled · in_progress · completed · failed |

### Flujo de estados

Estado inicial: `enrolled`

- `enrolled` → `in_progress`
- `in_progress` → `completed` *(requiere approve)*
- `in_progress` → `failed` *(requiere approve)*

---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
