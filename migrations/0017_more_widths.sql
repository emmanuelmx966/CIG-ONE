-- ============================================================================
-- 0017_more_widths.sql — remaining varchar width alignment with the metadata
-- contract (bank name, partner codes, role names).
-- ============================================================================

ALTER TABLE bank_accounts ALTER COLUMN bank_name TYPE varchar(200);
ALTER TABLE business_partners ALTER COLUMN code TYPE varchar(40);
ALTER TABLE roles ALTER COLUMN name_es TYPE varchar(200);
ALTER TABLE roles ALTER COLUMN name_en TYPE varchar(200);
