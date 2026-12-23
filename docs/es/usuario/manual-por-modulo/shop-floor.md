# Control de Taller

> Módulo `shop-floor` — Manufactura · Ruta: `/es/modules/shop-floor`

Seguimiento de operaciones en taller: inicio/fin, tiempos reales y estado por centro de trabajo.

## Permisos

`shop-floor:read` · `shop-floor:write` · `shop-floor:approve`

## Entidades

### Operaciones de taller (`production-operations`)

- Tabla: `production_order_operations` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `production_order_id` | fk | sí | Orden de fabricación — → production-orders |
| `position` | integer | sí | Posición |
| `name` | string | sí | Operación |
| `work_center` | string | — | Centro de trabajo |
| `planned_minutes` | NUMERIC(10,2) | — | Minutos planificados |
| `actual_minutes` | NUMERIC(10,2) | — | Minutos reales |
| `status` | enum | — | Estado — pending · running · done · skipped |
| `operator` | string | — | Operador |

### Flujo de estados

Estado inicial: `pending`

- `pending` → `running`
- `pending` → `skipped` *(requiere approve)*
- `running` → `done`

---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
