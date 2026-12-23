# Base de datos (PostgreSQL 19)

> PostgreSQL **19.0** es el único motor. Sin SQLite, MySQL ni MariaDB. La política NUMERIC es estricta y está verificada por pruebas.

## Migraciones

- Ubicación: `migrations/NNNN_nombre.sql` (orden léxico, transacción por archivo).
- Aplicación: `node scripts/db/migrate.mjs` (idempotente; registra nombre + SHA-256 en `_migrations`).
- Un archivo aplicado **no se edita**: el migrador detecta el cambio de checksum y falla. Correcciones = migración nueva (ejemplo real: `0011_fix_app_column.sql`).
- Reset total (solo desarrollo/test): `node scripts/db/reset.mjs --force`.

## Política NUMERIC (obligatoria)

| Uso | Declaración | Ejemplos |
| --- | --- | --- |
| Dinero / precios / importes | `NUMERIC(18, 4)` | `standard_cost`, `total_amount` |
| Cantidades | `NUMERIC(18, 6)` | `quantity`, `quantity_on_hand` |
| Porcentajes | `NUMERIC(5, 2)` | `tax_pct`, `discount_pct` |
| Tipos de cambio | `NUMERIC(12, 6)` | `rate` |
| Métricas específicas | p.ej. `NUMERIC(10, 3)` | `weight_kg` |

**Prohibido** `FLOAT`, `REAL`, `DOUBLE PRECISION` para datos de negocio (el guard `scripts/check-guard.sh` lo verifica en las migraciones).

En el código: el driver `pg` devuelve `NUMERIC` como cadena; la capa de entidades la valida con `fitsNumeric(p,s)` y la cuantiza con `decimal.js`. En JSON viaja como **cadena** (nunca `number`). Las pruebas de precisión lo verifican de extremo a extremo (`tests/integration/entities-crud.test.ts`).

## Seeders

`node scripts/db/seed.mjs` — todo `INSERT ... ON CONFLICT DO NOTHING`, re-ejecutable. Contenido: 1 empresa, **3 plantas** (caso base), monedas, unidades, categorías, almacenes por planta, plan de cuentas, 6 roles, 128 permisos derivados del registro de módulos y 301 asignaciones rol-permiso. **Nunca crea usuarios**: el primer administrador nace en el navegador.

## Convenciones de tablas

- PK `id uuid DEFAULT gen_random_uuid()`.
- Alcance: `plant_id` (datos operativos por planta) o `company_id` (maestros); `created_by` registra el autor.
- Auditoría temporal: `created_at`/`updated_at` (trigger `set_updated_at()`), enums como `varchar + CHECK`.
- Claves naturales `code` únicas por alcance (`UNIQUE(plant_id, code)`).
- Tablas de unión (`user_roles`, `user_plants`, `role_permissions`) llevan `id` surrogate para el API genérico.

## Catálogo de tablas

91 tablas en 17 migraciones. El inventario completo vive en `migrations/`; la correspondencia campo↔columna de las 83 entidades se verifica automáticamente en `tests/integration/schema-metadata.test.ts` (tipo, longitud, precisión NUMERIC, columnas de alcance y ausencia de coma flotante).
