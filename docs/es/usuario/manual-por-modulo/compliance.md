# Cumplimiento Normativo

> Módulo `compliance` — Calidad y EHS · Ruta: `/es/modules/compliance`

Requisitos de normas (ISO 9001, ISO 14001, etc.) con estado de cumplimiento y calendario de revisiones.

## Permisos

`compliance:read` · `compliance:write` · `compliance:approve`

## Entidades

### Requisitos normativos (`compliance-items`)

- Tabla: `compliance_items`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `standard` | string | sí | Norma |
| `name` | string | sí | Nombre |
| `status` | enum | sí | Estado — compliant · gap · in_progress · not_applicable |
| `last_review` | date | — | Última revisión |
| `next_review` | date | — | Próxima revisión |
| `responsible` | string | — | Responsable |
| `description` | text | — | Descripción |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
