# Nómina (Payroll)

> Módulo `payroll` — Recursos humanos · Ruta: `/es/modules/payroll`

Ejecuciones de nómina por período con bruto, deducciones y neto exactos (NUMERIC) por empleado.

## Permisos

`payroll:read` · `payroll:write` · `payroll:approve`

## Entidades

### Ejecuciones de nómina (`payroll-runs`)

- Tabla: `payroll_runs`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `period_start` | date | sí | Inicio de período |
| `period_end` | date | sí | Fin de período |
| `run_date` | date | — | Fecha de ejecución |
| `total_gross` | NUMERIC(18,4) | — | Total bruto |
| `total_deductions` | NUMERIC(18,4) | — | Total deducciones |
| `total_net` | NUMERIC(18,4) | — | Total neto |
| `status` | enum | — | Estado — draft · calculated · approved · paid |

### Flujo de estados

Estado inicial: `draft`

- `draft` → `calculated`
- `calculated` → `approved` *(requiere approve)*
- `approved` → `paid` *(requiere approve)*


### Líneas de nómina (`payroll-lines`)

- Tabla: `payroll_lines`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `payroll_run_id` | fk | sí | Nómina — → payroll-runs |
| `employee_id` | fk | sí | Empleado — → employees |
| `gross` | NUMERIC(18,4) | sí | Bruto |
| `deductions` | NUMERIC(18,4) | — | Deducciones |
| `net` | NUMERIC(18,4) | sí | Neto |
| `notes` | text | — | Notas |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
