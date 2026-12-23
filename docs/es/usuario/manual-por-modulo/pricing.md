# Gestión de Precios y Promociones

> Módulo `pricing` — Ventas · Ruta: `/es/modules/pricing`

Listas de precios por moneda y vigencia, precios escalonados por cantidad y promociones.

## Permisos

`pricing:read` · `pricing:write` · `pricing:approve`

## Entidades

### Listas de precios (`price-lists`)

- Tabla: `price_lists`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `currency_code` | fk | sí | Moneda — → currencies |
| `valid_from` | date | — | Vigente desde |
| `valid_to` | date | — | Vigente hasta |
| `status` | enum | — | Estado — draft · active · archived |

### Flujo de estados

Estado inicial: `draft`

- `draft` → `active` *(requiere approve)*
- `active` → `archived` *(requiere approve)*


### Precios por artículo (`price-list-items`)

- Tabla: `price_list_items`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `price_list_id` | fk | sí | Lista de precios — → price-lists |
| `item_id` | fk | sí | Artículo — → items |
| `unit_price` | NUMERIC(18,4) | sí | Precio unitario |
| `min_qty` | NUMERIC(18,6) | — | Cantidad mínima |



### Promociones (`promotions`)

- Tabla: `promotions`

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `name` | string | sí | Nombre |
| `discount_pct` | NUMERIC(5,2) | sí | % Descuento |
| `starts` | date | sí | Inicio |
| `ends` | date | sí | Fin |
| `status` | enum | — | Estado — planned · active · finished |

### Flujo de estados

Estado inicial: `planned`

- `planned` → `active` *(requiere approve)*
- `active` → `finished` *(requiere approve)*

---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
