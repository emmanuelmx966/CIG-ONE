# Facturación y Entrega

> Módulo `billing` — Ventas · Ruta: `/es/modules/billing`

Entregas a clientes vinculadas a pedidos y notas de crédito para devoluciones y ajustes.

## Permisos

`billing:read` · `billing:write` · `billing:approve`

## Entidades

### Entregas (`deliveries`)

- Tabla: `deliveries` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `sales_order_id` | fk | — | Pedido de venta — → sales-orders |
| `customer_id` | fk | sí | Cliente — → business-partners |
| `delivery_date` | date | sí | Fecha de entrega |
| `status` | enum | — | Estado — planned · in_transit · delivered · cancelled |
| `carrier_id` | fk | — | Transportista — → business-partners |
| `tracking_no` | string | — | Rastreo |

### Flujo de estados

Estado inicial: `planned`

- `planned` → `in_transit`
- `in_transit` → `delivered`
- `planned` → `cancelled` *(requiere approve)*


### Notas de crédito (`credit-notes`)

- Tabla: `credit_notes`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `customer_id` | fk | sí | Cliente — → business-partners |
| `reason` | string | sí | Motivo |
| `amount` | NUMERIC(18,4) | sí | Importe |
| `issue_date` | date | sí | Fecha de emisión |
| `status` | enum | — | Estado — draft · issued · applied |

### Flujo de estados

Estado inicial: `draft`

- `draft` → `issued` *(requiere approve)*
- `issued` → `applied`

---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
