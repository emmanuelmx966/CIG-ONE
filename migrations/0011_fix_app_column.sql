-- ============================================================================
-- 0011_fix_app_column.sql — widen sessions.app / audit_log.app to varchar(5)
-- so the marker 'admin' (5 chars) fits; 'web' already did.
-- ============================================================================

ALTER TABLE sessions ALTER COLUMN app TYPE varchar(5);
ALTER TABLE audit_log ALTER COLUMN app TYPE varchar(5);
