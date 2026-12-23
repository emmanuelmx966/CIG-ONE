# Cuentas por Pagar (AP)

> Módulo `accounts-payable` — Finanzas · Ruta: `/es/modules/accounts-payable`

Facturas de proveedores con líneas, impuestos, vencimientos y programación de pagos.

## Permisos

`accounts-payable:read` · `accounts-payable:write` · `accounts-payable:approve`

## Entidades

### Facturas por pagar (`ap-invoices`)

- Tabla: `ap_invoices`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `supplier_id` | fk | sí | Proveedor — → business-partners |
| `invoice_date` | date | sí | Fecha de factura |
| `due_date` | date | — | Vencimiento |
| `currency_code` | fk | sí | Moneda — → currencies |
| `subtotal` | NUMERIC(18,4) | — | Subtotal |
| `tax_total` | NUMERIC(18,4) | — | Impuestos |
| `total` | NUMERIC(18,4) | — | Total |
| `paid_amount` | NUMERIC(18,4) | — | Importe pagado |
| `status` | enum | — | Estado — draft · issued · partially_paid · paid · cancelled |
| `purchase_order_id` | fk | — | Orden de compra — → purchase-orders |

### Flujo de estados

Estado inicial: `draft`

- `draft` → `issued` *(requiere approve)*
- `issued` → `partially_paid`
- `issued` → `paid`
- `partially_paid` → `paid`
- `draft` → `cancelled` *(requiere approve)*


### Líneas de factura (pago) (`ap-invoice-lines`)

- Tabla: `ap_invoice_lines`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `invoice_id` | fk | sí | Factura — → ap-invoices |
| `item_id` | fk | — | Artículo — → items |
| `description` | string | sí | Descripción |
| `quantity` | NUMERIC(18,6) | sí | Cantidad |
| `unit_price` | NUMERIC(18,4) | sí | Precio unitario |
| `tax_pct` | NUMERIC(5,2) | — | % Impuesto |
| `line_total` | NUMERIC(18,4) | — | Total de línea |
| `position` | integer | — | Posición |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
