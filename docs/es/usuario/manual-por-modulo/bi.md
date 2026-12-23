# Business Intelligence / Dashboards

> Módulo `bi` — Plataforma · Ruta: `/es/modules/bi`

Panel con indicadores por planta: ventas, inventario, producción, calidad y finanzas en tiempo real.

## Permisos

`bi:read`

## Entidades

### Widgets de panel (`dashboard-widgets`)

- Tabla: `dashboard_widgets` · solo lectura

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `widget_type` | string | sí | Tipo de widget |
| `title` | string | sí | Título |
| `position` | integer | sí | Posición |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
