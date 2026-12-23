# Planificación Avanzada (APS)

> Módulo `aps` — Manufactura · Ruta: `/es/modules/aps`

Escenarios de planificación avanzada con restricciones de capacidad para comparar estrategias.

## Permisos

`aps:read` · `aps:write` · `aps:approve`

## Entidades

### Escenarios APS (`aps-scenarios`)

- Tabla: `aps_scenarios` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `constraint_strategy` | enum | sí | Estrategia de restricciones — bottleneck · finite · infinite |
| `horizon_days` | integer | sí | Horizonte (días) |
| `score` | NUMERIC(18,4) | — | Puntuación |
| `status` | enum | — | Estado — draft · evaluated · selected |
| `notes` | text | — | Notas |

### Flujo de estados

Estado inicial: `draft`

- `draft` → `evaluated`
- `evaluated` → `selected` *(requiere approve)*

---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
