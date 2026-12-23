# Gestión de Personal (HCM)

> Módulo `hcm` — Recursos humanos · Ruta: `/es/modules/hcm`

Estructura organizativa (departamentos, puestos) y empleados asignados a plantas con salario base.

## Permisos

`hcm:read` · `hcm:write` · `hcm:approve`

## Entidades

### Departamentos (`departments`)

- Tabla: `departments`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `parent_id` | fk | — | Departamento padre — → departments |



### Puestos (`positions`)

- Tabla: `positions`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `title` | string | sí | Puesto |
| `department_id` | fk | — | Departamento — → departments |
| `salary_grade` | string | — | Nivel salarial |



### Empleados (`employees`)

- Tabla: `employees`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `full_name` | string | sí | Nombre completo |
| `position_id` | fk | — | Puesto — → positions |
| `department_id` | fk | — | Departamento — → departments |
| `plant_id` | fk | — | Planta — → plants |
| `hire_date` | date | sí | Fecha de ingreso |
| `base_salary` | NUMERIC(18,4) | — | Salario base |
| `email` | email | — | Correo |
| `phone` | string | — | Teléfono |
| `status` | enum | — | Estado — active · on_leave · terminated |
| `termination_date` | date | — | Fecha de baja |

### Flujo de estados

Estado inicial: `active`

- `active` → `on_leave`
- `on_leave` → `active`
- `active` → `terminated` *(requiere approve)*
- `on_leave` → `terminated` *(requiere approve)*

---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
