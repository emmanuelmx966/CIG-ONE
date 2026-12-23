-- ============================================================================
-- 0012_crm_stage_column.sql — rename crm_opportunities.stage to status so the
-- generic workflow engine (which operates on the status field) drives the CRM
-- opportunity funnel exactly like every other entity.
-- ============================================================================

ALTER TABLE crm_opportunities RENAME COLUMN stage TO status;
