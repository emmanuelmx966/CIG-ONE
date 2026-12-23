# Subcontratación

> Módulo `subcontracting` — Manufactura · Ruta: `/es/modules/subcontracting`

Operaciones cedidas a terceros: qué, a quién, cuánto y cuándo vuelve, con precios y recepción.

## Permisos

`subcontracting:read` · `subcontracting:write` · `subcontracting:approve`

## Entidades

### Órdenes de subcontratación (`subcontract-orders`)

- Tabla: `subcontract_orders` · datos por planta

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `code` | string | sí | Código |
| `partner_id` | fk | sí | Subcontratista — → business-partners |
| `item_id` | fk | sí | Artículo — → items |
| `quantity` | NUMERIC(18,6) | sí | Cantidad |
| `unit_price` | NUMERIC(18,4) | — | Precio unitario |
| `received_qty` | NUMERIC(18,6) | — | Cantidad recibida |
| `due_date` | date | — | Fecha límite |
| `status` | enum | — | Estado — draft · sent · confirmed · received · cancelled |

### Flujo de estados

Estado inicial: `draft`

- `draft` → `sent`
- `sent` → `confirmed`
- `confirmed` → `received` *(requiere approve)*
- `draft` → `cancelled` *(requiere approve)*
- `sent` → `cancelled` *(requiere approve)*

---

Documentación generada desde el registro de módulos (`packages/core/src/modules`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.
