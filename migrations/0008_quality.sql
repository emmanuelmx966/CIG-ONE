-- ============================================================================
-- 0008_quality.sql — Inspections, nonconformities and actions, metrology
-- and calibrations, compliance, EHS incidents.
-- ============================================================================

CREATE TABLE inspections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  inspection_type varchar(10) NOT NULL
    CHECK (inspection_type IN ('incoming', 'in_process', 'final', 'audit')),
  item_id uuid REFERENCES items(id) ON DELETE SET NULL,
  partner_id uuid REFERENCES business_partners(id) ON DELETE SET NULL,
  performed_at timestamptz NOT NULL,
  performed_by varchar(200) NOT NULL,
  result varchar(11) NOT NULL CHECK (result IN ('pass', 'fail', 'conditional')),
  sample_size integer,
  defects_found integer,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (plant_id, code)
);
CREATE INDEX idx_inspections_plant_time ON inspections(plant_id, performed_at DESC);

CREATE TABLE nonconformities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  title varchar(200) NOT NULL,
  description text,
  detected_at timestamptz NOT NULL,
  source varchar(9) NOT NULL CHECK (source IN ('internal', 'customer', 'supplier', 'audit')),
  severity varchar(8) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  item_id uuid REFERENCES items(id) ON DELETE SET NULL,
  partner_id uuid REFERENCES business_partners(id) ON DELETE SET NULL,
  status varchar(12) NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'analysis', 'action_plan', 'resolution', 'closed')),
  closed_at timestamptz,
  root_cause text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (plant_id, code)
);
CREATE INDEX idx_nc_plant_status ON nonconformities(plant_id, status);

CREATE TABLE nc_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nonconformity_id uuid NOT NULL REFERENCES nonconformities(id) ON DELETE CASCADE,
  action_type varchar(11) NOT NULL CHECK (action_type IN ('containment', 'corrective', 'preventive')),
  description text,
  responsible varchar(200) NOT NULL,
  due_date date NOT NULL,
  completed_at timestamptz,
  status varchar(11) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'done')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX idx_nc_actions_nc ON nc_actions(nonconformity_id);

CREATE TABLE measurement_instruments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  name varchar(200) NOT NULL,
  instrument_type varchar(60),
  manufacturer varchar(100),
  serial_no varchar(60),
  range_min NUMERIC(18, 6),
  range_max NUMERIC(18, 6),
  unit varchar(20),
  calibration_due date,
  status varchar(15) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'out_of_service', 'retired')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (plant_id, code)
);

CREATE TABLE calibration_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instrument_id uuid NOT NULL REFERENCES measurement_instruments(id) ON DELETE CASCADE,
  calibration_date date NOT NULL,
  next_due date NOT NULL,
  performed_by varchar(200) NOT NULL,
  result varchar(9) NOT NULL CHECK (result IN ('pass', 'adjusted', 'fail')),
  certificate_no varchar(60),
  deviation NUMERIC(18, 6),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX idx_calibrations_instrument ON calibration_records(instrument_id);

CREATE TABLE compliance_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  standard varchar(20) NOT NULL,
  name varchar(200) NOT NULL,
  status varchar(15) NOT NULL DEFAULT 'gap'
    CHECK (status IN ('compliant', 'gap', 'in_progress', 'not_applicable')),
  last_review date,
  next_review date,
  responsible varchar(200),
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);

CREATE TABLE ehs_incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  incident_type varchar(13) NOT NULL
    CHECK (incident_type IN ('accident', 'near_miss', 'environmental', 'occupational')),
  occurred_at timestamptz NOT NULL,
  severity varchar(8) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  reported_by varchar(200) NOT NULL,
  description text,
  corrective_action text,
  status varchar(13) NOT NULL DEFAULT 'reported' CHECK (status IN ('reported', 'investigation', 'closed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (plant_id, code)
);
CREATE INDEX idx_ehs_plant_time ON ehs_incidents(plant_id, occurred_at DESC);

DO $$
DECLARE t record;
BEGIN
  FOR t IN
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name IN (
      'inspections', 'nonconformities', 'nc_actions', 'measurement_instruments',
      'calibration_records', 'compliance_items', 'ehs_incidents'
    )
  LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%s_updated BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at()',
      t.table_name, t.table_name);
  END LOOP;
END $$;
