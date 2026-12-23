-- ============================================================================
-- 0009_maintenance.sql — Preventive plans, work orders, fleet, MRO requests.
-- ============================================================================

CREATE TABLE maintenance_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  name varchar(200),
  equipment varchar(100) NOT NULL,
  frequency varchar(10) NOT NULL
    CHECK (frequency IN ('daily', 'weekly', 'monthly', 'quarterly', 'yearly')),
  last_done date,
  next_due date,
  estimated_hours NUMERIC(7, 2) NOT NULL DEFAULT 0,
  status varchar(7) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused')),
  instructions text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (plant_id, code)
);

CREATE TABLE maintenance_work_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  work_type varchar(11) NOT NULL DEFAULT 'corrective'
    CHECK (work_type IN ('corrective', 'preventive', 'improvement')),
  equipment varchar(100) NOT NULL,
  problem text,
  solution text,
  requested_by varchar(200),
  assigned_to varchar(200),
  priority varchar(7) NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  status varchar(11) NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'assigned', 'in_progress', 'done', 'cancelled')),
  downtime_minutes integer,
  cost NUMERIC(18, 4) NOT NULL DEFAULT 0,
  opened_at timestamptz NOT NULL DEFAULT now(),
  closed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (plant_id, code)
);
CREATE INDEX idx_mwo_plant_status ON maintenance_work_orders(plant_id, status);

CREATE TABLE fleet_vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  plate varchar(20) NOT NULL,
  model varchar(100) NOT NULL,
  vehicle_type varchar(9) NOT NULL CHECK (vehicle_type IN ('truck', 'van', 'car', 'forklift', 'other')),
  year integer CHECK (year IS NULL OR year BETWEEN 1980 AND 2100),
  mileage NUMERIC(12, 1) NOT NULL DEFAULT 0,
  last_service date,
  status varchar(12) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'maintenance', 'retired')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);

CREATE TABLE mro_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  item_id uuid NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
  quantity NUMERIC(18, 6) NOT NULL CHECK (quantity > 0),
  requester varchar(200) NOT NULL,
  needed_by date NOT NULL,
  status varchar(10) NOT NULL DEFAULT 'requested'
    CHECK (status IN ('requested', 'approved', 'fulfilled', 'rejected')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (plant_id, code)
);

DO $$
DECLARE t record;
BEGIN
  FOR t IN
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name IN (
      'maintenance_plans', 'maintenance_work_orders', 'fleet_vehicles', 'mro_requests'
    )
  LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%s_updated BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at()',
      t.table_name, t.table_name);
  END LOOP;
END $$;
