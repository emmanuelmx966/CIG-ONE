-- ============================================================================
-- 0015_audit_action_width.sql — audit_log.action must fit workflow transition
-- labels like 'transition:draft->approved' (caught by the audit trail test).
-- ============================================================================

ALTER TABLE audit_log ALTER COLUMN action TYPE varchar(60);
