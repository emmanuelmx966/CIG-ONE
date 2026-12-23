# Contabilidad General (GL)

> Módulo `general-ledger` — Finanzas · Ruta: `/es/modules/general-ledger`

Plan de cuentas y asientos contables con partida doble: cada asiento debe cuadrar debe = haber.

## Permisos

`general-ledger:read` · `general-ledger:write` · `general-ledger:approve`

## Entidades

### Cuentas contables (`gl-accounts`)

- Tabla: `gl_accounts`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `account_type` | enum | sí | Tipo — asset · liability · equity · income · expense |
| `parent_id` | fk | — | Cuenta padre — → gl-accounts |
| `is_active` | boolean | — | Activo |



### Asientos contables (`gl-journal-entries`)

- Tabla: `gl_journal_entries`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `entry_date` | date | sí | Fecha |
| `reference` | string | — | Referencia |
| `description` | string | — | Descripción |
| `status` | enum | — | Estado — draft · posted · reversed |

### Flujo de estados

Estado inicial: `draft`

- `draft` → `posted` *(requiere approve)*
- `posted` → `reversed` *(requiere approve)*


### Líneas de asiento (`gl-journal-lines`)

- Tabla: `gl_journal_lines`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `journal_entry_id` | fk | sí | Asiento — → gl-journal-entries |
| `position` | integer | sí | Posición |
| `account_id` | fk | sí | Cuenta — → gl-accounts |
| `debit` | NUMERIC(18,4) | — | Debe |
| `credit` | NUMERIC(18,4) | — | Haber |
| `memo` | string | — | Concepto |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
