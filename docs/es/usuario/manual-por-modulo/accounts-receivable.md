# Cuentas por Cobrar (AR)

> Módulo `accounts-receivable` — Finanzas · Ruta: `/es/modules/accounts-receivable`

Facturas a clientes con líneas, impuestos, vencimientos y seguimiento de cobros.

## Permisos

`accounts-receivable:read` · `accounts-receivable:write` · `accounts-receivable:approve`

## Entidades

### Facturas por cobrar (`ar-invoices`)

- Tabla: `ar_invoices`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `customer_id` | fk | sí | Cliente — → business-partners |
| `invoice_date` | date | sí | Fecha de factura |
| `due_date` | date | — | Vencimiento |
| `currency_code` | fk | sí | Moneda — → currencies |
| `subtotal` | NUMERIC(18,4) | — | Subtotal |
| `tax_total` | NUMERIC(18,4) | — | Impuestos |
| `total` | NUMERIC(18,4) | — | Total |
| `paid_amount` | NUMERIC(18,4) | — | Importe pagado |
| `status` | enum | — | Estado — draft · issued · partially_paid · paid · cancelled |
| `sales_order_id` | fk | — | Pedido de venta — → sales-orders |

### Flujo de estados

Estado inicial: `draft`

- `draft` → `issued` *(requiere approve)*
- `issued` → `partially_paid`
- `issued` → `paid`
- `partially_paid` → `paid`
- `draft` → `cancelled` *(requiere approve)*


### Líneas de factura (cobro) (`ar-invoice-lines`)

- Tabla: `ar_invoice_lines`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `invoice_id` | fk | sí | Factura — → ar-invoices |
| `item_id` | fk | — | Artículo — → items |
| `description` | string | sí | Descripción |
| `quantity` | NUMERIC(18,6) | sí | Cantidad |
| `unit_price` | NUMERIC(18,4) | sí | Precio unitario |
| `tax_pct` | NUMERIC(5,2) | — | % Impuesto |
| `line_total` | NUMERIC(18,4) | — | Total de línea |
| `position` | integer | — | Posición |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
