# Control de Acceso y Asistencia

> Módulo `attendance` — Recursos humanos · Ruta: `/es/modules/attendance`

Registros diarios de entrada/salida por planta con minutos trabajados y estados de asistencia.

## Permisos

`attendance:read` · `attendance:write` · `attendance:approve`

## Entidades

### Registros de asistencia (`attendance-records`)

- Tabla: `attendance_records` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `employee_id` | fk | sí | Empleado — → employees |
| `record_date` | date | sí | Fecha |
| `check_in` | datetime | — | Entrada |
| `check_out` | datetime | — | Salida |
| `worked_minutes` | integer | — | Minutos trabajados |
| `status` | enum | sí | Estado — present · absent · late · remote · holiday |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
