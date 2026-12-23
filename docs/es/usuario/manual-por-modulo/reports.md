# Generador de Informes

> Módulo `reports` — Plataforma · Ruta: `/es/modules/reports`

Informes en PDF/CSV/Excel en ambos idiomas (inventario, ventas, contable, nómina, calidad) con registro de ejecuciones.

## Permisos

`reports:read` · `reports:write`

## Entidades

### Ejecuciones de informe (`report-runs`)

- Tabla: `report_runs` · solo lectura

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `report_id` | string | sí | Informe |
| `format` | enum | sí | Formato — pdf · csv · xlsx |
| `locale` | enum | sí | Idioma — es · en |
| `row_count` | integer | — | Filas |
| `generated_at` | datetime | — | Generado el |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
