# Gestión de Calidad (QM)

> Módulo `quality` — Calidad y EHS · Ruta: `/es/modules/quality`

Inspecciones de entrada, en proceso, finales y auditorías con resultado, muestra y defectos.

## Permisos

`quality:read` · `quality:write` · `quality:approve`

## Entidades

### Inspecciones (`inspections`)

- Tabla: `inspections` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `inspection_type` | enum | sí | Tipo — incoming · in_process · final · audit |
| `item_id` | fk | — | Artículo — → items |
| `partner_id` | fk | — | Proveedor — → business-partners |
| `performed_at` | datetime | sí | Fecha y hora |
| `performed_by` | string | sí | Realizada por |
| `result` | enum | sí | Resultado — pass · fail · conditional |
| `sample_size` | integer | — | Tamaño de muestra |
| `defects_found` | integer | — | Defectos encontrados |
| `notes` | text | — | Notas |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
