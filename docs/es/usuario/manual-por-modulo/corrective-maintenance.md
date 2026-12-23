# Mantenimiento Correctivo

> Módulo `corrective-maintenance` — Mantenimiento · Ruta: `/es/modules/corrective-maintenance`

Órdenes de trabajo por falla con prioridad, asignación, tiempo de paro y costo.

## Permisos

`corrective-maintenance:read` · `corrective-maintenance:write` · `corrective-maintenance:approve`

## Entidades

### Órdenes de trabajo (`maintenance-work-orders`)

- Tabla: `maintenance_work_orders` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `work_type` | enum | sí | Tipo — corrective · preventive · improvement |
| `equipment` | string | sí | Equipo |
| `problem` | text | — | Falla reportada |
| `solution` | text | — | Solución aplicada |
| `requested_by` | string | — | Solicitado por |
| `assigned_to` | string | — | Asignado a |
| `priority` | enum | — | Prioridad — low · normal · high · urgent |
| `status` | enum | — | Estado — open · assigned · in_progress · done · cancelled |
| `downtime_minutes` | integer | — | Minutos de paro |
| `cost` | NUMERIC(18,4) | — | Costo |
| `opened_at` | datetime | — | Abierta el |
| `closed_at` | datetime | — | Cerrada el |

### Flujo de estados

Estado inicial: `open`

- `open` → `assigned`
- `assigned` → `in_progress`
- `in_progress` → `done` *(requiere approve)*
- `open` → `cancelled` *(requiere approve)*

---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
