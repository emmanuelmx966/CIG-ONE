# Master Data Management (MDM)

> Module `mdm` — Platform · Route: `/en/modules/mdm`

Shared master data: business partners, items, categories, units, currencies and exchange rates.

## Permissions

`mdm:read` · `mdm:write` · `mdm:approve`

## Entities

### Business partners (`business-partners`)

- Table: `business_partners`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `partner_type` | enum | yes | Type — customer · supplier · carrier |
| `name` | string | yes | Name |
| `tax_id` | string | — | Tax id |
| `email` | email | — | Email |
| `phone` | string | — | Phone |
| `city` | string | — | City |
| `country` | string | — | Country |
| `payment_term_days` | integer | — | Payment term days |
| `credit_limit` | NUMERIC(18,4) | — | Credit limit |
| `is_active` | boolean | — | Active |



### Item categories (`item-categories`)

- Table: `item_categories`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `description` | text | — | Description |



### Items (`items`)

- Table: `items`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `description` | text | — | Description |
| `category_id` | fk | — | Category — → item-categories |
| `uom_code` | fk | yes | Unit of measure — → uoms |
| `item_type` | enum | yes | Type — raw · finished · packaging · mro · supply |
| `standard_cost` | NUMERIC(18,4) | — | Standard cost |
| `list_price` | NUMERIC(18,4) | — | List price |
| `weight_kg` | NUMERIC(10,3) | — | Weight (kg) |
| `lot_tracking` | boolean | — | Lot tracking |
| `is_active` | boolean | — | Active |



### Units of measure (`uoms`)

- Table: `uoms`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | Code |
| `name` | string | yes | Name |
| `is_active` | boolean | — | Active |



### Currencies (`currencies`)

- Table: `currencies`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `code` | string | yes | ISO code |
| `name` | string | yes | Name |
| `symbol` | string | — | Symbol |
| `is_active` | boolean | — | Active |



### Exchange rates (`exchange-rates`)

- Table: `exchange_rates`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `currency_code` | fk | yes | Currency — → currencies |
| `rate` | NUMERIC(12,6) | yes | Exchange rate |
| `valid_from` | date | yes | Valid from |


---

Documentation generated from the module registry (`packages/core/src/modules`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.
