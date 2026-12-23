# Gestión de Pedidos de Venta

> Módulo `sales-orders` — Ventas · Ruta: `/es/modules/sales-orders`

Pedidos de clientes por planta con líneas, descuentos, prioridad y flujo hasta facturación.

## Permisos

`sales-orders:read` · `sales-orders:write` · `sales-orders:approve`

## Entidades

### Pedidos de venta (`sales-orders`)

- Tabla: `sales_orders` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `customer_id` | fk | sí | Cliente — → business-partners |
| `order_date` | date | sí | Fecha de pedido |
| `expected_date` | date | — | Fecha esperada |
| `currency_code` | fk | sí | Moneda — → currencies |
| `total_amount` | NUMERIC(18,4) | — | Total |
| `status` | enum | — | Estado — draft · approved · confirmed · shipped · invoiced · cancelled |
| `priority` | enum | — | Prioridad — low · normal · high |
| `notes` | text | — | Notas |

### Flujo de estados

Estado inicial: `draft`

- `draft` → `approved` *(requiere approve)*
- `approved` → `confirmed`
- `confirmed` → `shipped`
- `shipped` → `invoiced`
- `draft` → `cancelled` *(requiere approve)*


### Líneas de pedido (`sales-order-lines`)

- Tabla: `sales_order_lines`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `order_id` | fk | sí | Pedido — → sales-orders |
| `item_id` | fk | sí | Artículo — → items |
| `quantity` | NUMERIC(18,6) | sí | Cantidad |
| `unit_price` | NUMERIC(18,4) | sí | Precio unitario |
| `discount_pct` | NUMERIC(5,2) | — | % Descuento |
| `line_total` | NUMERIC(18,4) | — | Total de línea |
| `position` | integer | — | Posición |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
