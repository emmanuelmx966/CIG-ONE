# Análisis de Datos y Predictivo

> Módulo `analytics` — Plataforma · Ruta: `/es/modules/analytics`

Pronósticos de demanda por artículo con media móvil y tendencia lineal sobre el histórico de ventas.

## Permisos

`analytics:read` · `analytics:write`

## Entidades

### Ejecuciones de pronóstico (`forecast-runs`)

- Tabla: `forecast_runs` · datos por planta · solo lectura

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `item_id` | fk | — | Artículo — → items |
| `method` | enum | sí | Método — moving_average · linear_trend |
| `horizon` | integer | sí | Horizonte (períodos) |
| `computed_at` | datetime | — | Calculado el |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
