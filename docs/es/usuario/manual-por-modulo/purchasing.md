# Compras / Abastecimiento

> Módulo `purchasing` — Cadena de suministro · Ruta: `/es/modules/purchasing`

Órdenes de compra a proveedores con líneas, precios, recepción y aprobación.

## Permisos

`purchasing:read` · `purchasing:write` · `purchasing:approve`

## Entidades

### Órdenes de compra (`purchase-orders`)

- Tabla: `purchase_orders` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `partner_id` | fk | sí | Proveedor — → business-partners |
| `order_date` | date | sí | Fecha de orden |
| `expected_date` | date | — | Fecha esperada |
| `status` | enum | — | Estado — draft · approved · sent · partially_received · received · cancelled |
| `total_amount` | NUMERIC(18,4) | — | Total |
| `notes` | text | — | Notas |

### Flujo de estados

Estado inicial: `draft`

- `draft` → `approved` *(requiere approve)*
- `approved` → `sent`
- `sent` → `partially_received`
- `partially_received` → `received` *(requiere approve)*
- `sent` → `received` *(requiere approve)*
- `draft` → `cancelled` *(requiere approve)*


### Líneas de compra (`purchase-order-lines`)

- Tabla: `purchase_order_lines`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `purchase_order_id` | fk | sí | Orden de compra — → purchase-orders |
| `item_id` | fk | sí | Artículo — → items |
| `quantity` | NUMERIC(18,6) | sí | Cantidad |
| `unit_price` | NUMERIC(18,4) | sí | Precio unitario |
| `received_qty` | NUMERIC(18,6) | — | Cantidad recibida |
| `line_total` | NUMERIC(18,4) | — | Total de línea |
| `position` | integer | — | Posición |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
