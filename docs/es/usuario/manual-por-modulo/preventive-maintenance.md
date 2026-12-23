# Mantenimiento Preventivo (PM)

> Módulo `preventive-maintenance` — Mantenimiento · Ruta: `/es/modules/preventive-maintenance`

Planes periódicos por equipo con última/próxima ejecución e instrucciones de trabajo.

## Permisos

`preventive-maintenance:read` · `preventive-maintenance:write` · `preventive-maintenance:approve`

## Entidades

### Planes de mantenimiento (`maintenance-plans`)

- Tabla: `maintenance_plans` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `equipment` | string | sí | Equipo |
| `frequency` | enum | sí | Frecuencia — daily · weekly · monthly · quarterly · yearly |
| `last_done` | date | — | Última ejecución |
| `next_due` | date | — | Próxima |
| `estimated_hours` | NUMERIC(7,2) | — | Horas estimadas |
| `status` | enum | — | Estado — active · paused |
| `instructions` | text | — | Instrucciones |
| `notes` | text | — | Notas |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
