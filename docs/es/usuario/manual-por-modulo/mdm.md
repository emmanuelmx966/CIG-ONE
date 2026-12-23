# Gestión de Datos Maestros (MDM)

> Módulo `mdm` — Plataforma · Ruta: `/es/modules/mdm`

Datos maestros compartidos: terceros, artículos, categorías, unidades, monedas y tipos de cambio.

## Permisos

`mdm:read` · `mdm:write` · `mdm:approve`

## Entidades

### Terceros (`business-partners`)

- Tabla: `business_partners`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `partner_type` | enum | sí | Tipo — customer · supplier · carrier |
| `name` | string | sí | Nombre |
| `tax_id` | string | — | Identificación fiscal |
| `email` | email | — | Correo |
| `phone` | string | — | Teléfono |
| `city` | string | — | Ciudad |
| `country` | string | — | País |
| `payment_term_days` | integer | — | Días de pago |
| `credit_limit` | NUMERIC(18,4) | — | Límite de crédito |
| `is_active` | boolean | — | Activo |



### Categorías de artículo (`item-categories`)

- Tabla: `item_categories`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `description` | text | — | Descripción |



### Artículos (`items`)

- Tabla: `items`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `description` | text | — | Descripción |
| `category_id` | fk | — | Categoría — → item-categories |
| `uom_code` | fk | sí | Unidad de medida — → uoms |
| `item_type` | enum | sí | Tipo — raw · finished · packaging · mro · supply |
| `standard_cost` | NUMERIC(18,4) | — | Costo estándar |
| `list_price` | NUMERIC(18,4) | — | Precio de lista |
| `weight_kg` | NUMERIC(10,3) | — | Peso (kg) |
| `lot_tracking` | boolean | — | Trazabilidad por lote |
| `is_active` | boolean | — | Activo |



### Unidades de medida (`uoms`)

- Tabla: `uoms`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `is_active` | boolean | — | Activo |



### Monedas (`currencies`)

- Tabla: `currencies`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código ISO |
| `name` | string | sí | Nombre |
| `symbol` | string | — | Símbolo |
| `is_active` | boolean | — | Activo |



### Tipos de cambio (`exchange-rates`)

- Tabla: `exchange_rates`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `currency_code` | fk | sí | Moneda — → currencies |
| `rate` | NUMERIC(12,6) | sí | Tipo de cambio |
| `valid_from` | date | sí | Vigente desde |


---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
