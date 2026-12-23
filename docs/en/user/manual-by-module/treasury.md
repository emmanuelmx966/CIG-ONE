# Treasury and Cash Management

> Module `treasury` — Finance · Route: `/en/modules/treasury`

Bank accounts, cash movements and payments/receipts applied to invoices.

## Permissions

`treasury:read` · `treasury:write` · `treasury:approve`

## Entities

### Bank accounts (`bank-accounts`)

- Table: `bank_accounts`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `bank_name` | string | yes | Bank |
| `account_number` | string | — | Account number |
| `currency_code` | fk | yes | Currency — → currencies |
| `current_balance` | NUMERIC(18,4) | — | Current balance |
| `is_active` | boolean | — | Active |



### Cash transactions (`cash-transactions`)

- Table: `cash_transactions`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `bank_account_id` | fk | — | Bank account — → bank-accounts |
| `transaction_type` | enum | yes | Type — income · expense · transfer_in · transfer_out |
| `amount` | NUMERIC(18,4) | yes | Amount |
| `currency_code` | fk | yes | Currency — → currencies |
| `transaction_date` | date | yes | Date |
| `reference` | string | — | Reference |
| `description` | string | — | Description |
| `partner_id` | fk | — | Third party — → business-partners |



### Payments (`payments`)

- Table: `payments`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `direction` | enum | yes | Direction — receipt · payment |
| `partner_id` | fk | yes | Third party — → business-partners |
| `amount` | NUMERIC(18,4) | yes | Amount |
| `currency_code` | fk | yes | Currency — → currencies |
| `payment_date` | date | yes | Date |
| `method` | enum | yes | Method — cash · wire · check · card |
| `ar_invoice_id` | fk | — | Receivable invoice — → ar-invoices |
| `ap_invoice_id` | fk | — | Payable invoice — → ap-invoices |
| `reference` | string | — | Reference |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
