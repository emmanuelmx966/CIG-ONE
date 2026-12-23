# Tesorería y Gestión de Efectivo

> Módulo `treasury` — Finanzas · Ruta: `/es/modules/treasury`

Cuentas bancarias, movimientos de efectivo y pagos/cobros aplicados a facturas.

## Permisos

`treasury:read` · `treasury:write` · `treasury:approve`

## Entidades

### Cuentas bancarias (`bank-accounts`)

- Tabla: `bank_accounts`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `bank_name` | string | sí | Banco |
| `account_number` | string | — | Número de cuenta |
| `currency_code` | fk | sí | Moneda — → currencies |
| `current_balance` | NUMERIC(18,4) | — | Saldo actual |
| `is_active` | boolean | — | Activo |



### Transacciones de efectivo (`cash-transactions`)

- Tabla: `cash_transactions`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `bank_account_id` | fk | — | Cuenta bancaria — → bank-accounts |
| `transaction_type` | enum | sí | Tipo — income · expense · transfer_in · transfer_out |
| `amount` | NUMERIC(18,4) | sí | Importe |
| `currency_code` | fk | sí | Moneda — → currencies |
| `transaction_date` | date | sí | Fecha |
| `reference` | string | — | Referencia |
| `description` | string | — | Descripción |
| `partner_id` | fk | — | Tercero — → business-partners |



### Pagos y cobros (`payments`)

- Tabla: `payments`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `direction` | enum | sí | Dirección — receipt · payment |
| `partner_id` | fk | sí | Tercero — → business-partners |
| `amount` | NUMERIC(18,4) | sí | Importe |
| `currency_code` | fk | sí | Moneda — → currencies |
| `payment_date` | date | sí | Fecha |
| `method` | enum | sí | Método — cash · wire · check · card |
| `ar_invoice_id` | fk | — | Factura por cobrar — → ar-invoices |
| `ap_invoice_id` | fk | — | Factura por pagar — → ap-invoices |
| `reference` | string | — | Referencia |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
