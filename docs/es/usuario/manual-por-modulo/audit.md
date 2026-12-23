# Auditoría y Trazabilidad

> Módulo `audit` — Plataforma · Ruta: `/es/modules/audit`

Registro inmutable de toda escritura del sistema: quién, qué, cuándo, desde qué aplicación y valor anterior/posterior.

## Permisos

`audit:read`

## Entidades

### Registro de auditoría (`audit-log`)

- Tabla: `audit_log` · solo lectura

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `occurred_at` | datetime | — | Fecha y hora |
| `user_id` | fk | — | Usuario — → users |
| `module_id` | string | — | Módulo |
| `action` | string | — | Acción |
| `entity` | string | — | Entidad |
| `entity_id` | string | — | Id de entidad |
| `app` | enum | — | Aplicación — web · admin |
| `ip` | string | — | IP |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
