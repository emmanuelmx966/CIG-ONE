# Salud, Seguridad y Medio Ambiente (EHS)

> Módulo `ehs` — Calidad y EHS · Ruta: `/es/modules/ehs`

Incidentes de seguridad y medio ambiente por planta: accidentes, casi-accidentes, con investigación y cierre.

## Permisos

`ehs:read` · `ehs:write` · `ehs:approve`

## Entidades

### Incidentes EHS (`ehs-incidents`)

- Tabla: `ehs_incidents` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `incident_type` | enum | sí | Tipo — accident · near_miss · environmental · occupational |
| `occurred_at` | datetime | sí | Ocurrió el |
| `severity` | enum | sí | Severidad — low · medium · high · critical |
| `reported_by` | string | sí | Reportado por |
| `description` | text | — | Descripción |
| `corrective_action` | text | — | Acción correctiva |
| `status` | enum | — | Estado — reported · investigation · closed |

### Flujo de estados

Estado inicial: `reported`

- `reported` → `investigation`
- `investigation` → `closed` *(requiere approve)*

---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
