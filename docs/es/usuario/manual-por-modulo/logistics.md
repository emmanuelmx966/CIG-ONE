# Logística y Distribución

> Módulo `logistics` — Cadena de suministro · Ruta: `/es/modules/logistics`

Envíos a clientes con transportista, rastreo, fechas y costos de flete.

## Permisos

`logistics:read` · `logistics:write` · `logistics:approve`

## Entidades

### Envíos (`shipments`)

- Tabla: `shipments` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `partner_id` | fk | — | Transportista — → business-partners |
| `customer_id` | fk | sí | Cliente destino — → business-partners |
| `sales_order_id` | fk | — | Pedido de venta — → sales-orders |
| `ship_date` | date | — | Fecha de envío |
| `arrival_date` | date | — | Fecha de llegada |
| `tracking_no` | string | — | Número de rastreo |
| `freight_cost` | NUMERIC(18,4) | — | Costo de flete |
| `status` | enum | — | Estado — planned · loading · in_transit · delivered · cancelled |

### Flujo de estados

Estado inicial: `planned`

- `planned` → `loading`
- `loading` → `in_transit`
- `in_transit` → `delivered`
- `planned` → `cancelled` *(requiere approve)*

---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
