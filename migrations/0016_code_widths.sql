-- ============================================================================
-- 0016_code_widths.sql — widen code columns to varchar(40) to match the
-- metadata contract (codeF() declares maxLength 40); caught by the
-- metadata ↔ schema consistency test.
-- ============================================================================

ALTER TABLE plants ALTER COLUMN code TYPE varchar(40);
ALTER TABLE warehouses ALTER COLUMN code TYPE varchar(40);
ALTER TABLE item_categories ALTER COLUMN code TYPE varchar(40);
