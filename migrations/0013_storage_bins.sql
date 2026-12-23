-- ============================================================================
-- 0013_storage_bins.sql — WMS storage bins (declared in module metadata but
-- missing from the schema; caught by the metadata ↔ schema consistency test).
-- ============================================================================

CREATE TABLE storage_bins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  warehouse_id uuid NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  name varchar(200),
  bin_type varchar(10) NOT NULL CHECK (bin_type IN ('pick', 'bulk', 'staging', 'quarantine')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (warehouse_id, code)
);
CREATE INDEX idx_storage_bins_warehouse ON storage_bins(warehouse_id);

CREATE TRIGGER trg_storage_bins_updated BEFORE UPDATE ON storage_bins
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
