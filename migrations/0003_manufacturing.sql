-- ============================================================================
-- 0003_manufacturing.sql — PP/MRP, PLM (BOM, routings, ECR), production
-- orders, shop floor operations, APS, subcontracting.
-- ============================================================================

CREATE TABLE pp_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  name varchar(200),
  plan_date date NOT NULL,
  horizon_days integer NOT NULL CHECK (horizon_days BETWEEN 1 AND 365),
  status varchar(10) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'closed')),
  demand_total NUMERIC(18, 6) NOT NULL DEFAULT 0,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (plant_id, code)
);

CREATE TABLE mrp_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  action varchar(10) NOT NULL CHECK (action IN ('buy', 'make', 'transfer')),
  quantity NUMERIC(18, 6) NOT NULL CHECK (quantity > 0),
  due_date date NOT NULL,
  status varchar(10) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'firmed', 'dismissed')),
  source varchar(40),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX idx_mrp_plant ON mrp_suggestions(plant_id);
CREATE INDEX idx_mrp_item ON mrp_suggestions(item_id);

CREATE TABLE boms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  name varchar(200),
  item_id uuid NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
  version integer NOT NULL DEFAULT 1 CHECK (version >= 1),
  status varchar(10) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'released', 'obsolete')),
  effective_from date,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code, version)
);

CREATE TABLE bom_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bom_id uuid NOT NULL REFERENCES boms(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
  quantity NUMERIC(18, 6) NOT NULL CHECK (quantity > 0),
  scrap_pct NUMERIC(5, 2) NOT NULL DEFAULT 0 CHECK (scrap_pct BETWEEN 0 AND 100),
  position integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX idx_bom_lines_bom ON bom_lines(bom_id);

CREATE TABLE routings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  name varchar(200),
  item_id uuid NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
  version integer NOT NULL DEFAULT 1 CHECK (version >= 1),
  status varchar(10) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'released', 'obsolete')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code, version)
);

CREATE TABLE routing_operations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  routing_id uuid NOT NULL REFERENCES routings(id) ON DELETE CASCADE,
  position integer NOT NULL,
  name varchar(200) NOT NULL,
  work_center varchar(60),
  setup_minutes NUMERIC(10, 2) NOT NULL DEFAULT 0,
  run_minutes_per_unit NUMERIC(10, 2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX idx_routing_ops ON routing_operations(routing_id);

CREATE TABLE engineering_change_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  title varchar(200) NOT NULL,
  description text,
  status varchar(12) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'review', 'approved', 'implemented', 'rejected')),
  requested_by varchar(200) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);

CREATE TABLE production_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  item_id uuid NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
  bom_id uuid REFERENCES boms(id) ON DELETE SET NULL,
  quantity NUMERIC(18, 6) NOT NULL CHECK (quantity > 0),
  produced_qty NUMERIC(18, 6) NOT NULL DEFAULT 0,
  scrap_qty NUMERIC(18, 6) NOT NULL DEFAULT 0,
  status varchar(12) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'released', 'in_progress', 'completed', 'cancelled')),
  priority varchar(6) NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high')),
  due_date date,
  start_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (plant_id, code)
);
CREATE INDEX idx_prod_orders_plant ON production_orders(plant_id);
CREATE INDEX idx_prod_orders_status ON production_orders(status);

CREATE TABLE production_order_operations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  production_order_id uuid NOT NULL REFERENCES production_orders(id) ON DELETE CASCADE,
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  position integer NOT NULL,
  name varchar(200) NOT NULL,
  work_center varchar(60),
  planned_minutes NUMERIC(10, 2) NOT NULL DEFAULT 0,
  actual_minutes NUMERIC(10, 2) NOT NULL DEFAULT 0,
  status varchar(8) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'done', 'skipped')),
  operator varchar(200),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX idx_prod_ops_order ON production_order_operations(production_order_id);
CREATE INDEX idx_prod_ops_plant ON production_order_operations(plant_id);

CREATE TABLE aps_scenarios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  name varchar(200),
  constraint_strategy varchar(10) NOT NULL CHECK (constraint_strategy IN ('bottleneck', 'finite', 'infinite')),
  horizon_days integer NOT NULL CHECK (horizon_days BETWEEN 1 AND 365),
  score NUMERIC(18, 4) NOT NULL DEFAULT 0,
  status varchar(10) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'evaluated', 'selected')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (plant_id, code)
);

CREATE TABLE subcontract_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  partner_id uuid NOT NULL REFERENCES business_partners(id) ON DELETE RESTRICT,
  item_id uuid NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
  quantity NUMERIC(18, 6) NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(18, 4) NOT NULL DEFAULT 0,
  received_qty NUMERIC(18, 6) NOT NULL DEFAULT 0,
  due_date date,
  status varchar(10) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'sent', 'confirmed', 'received', 'cancelled')),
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
      'pp_plans', 'mrp_suggestions', 'boms', 'bom_lines', 'routings', 'routing_operations',
      'engineering_change_requests', 'production_orders', 'production_order_operations',
      'aps_scenarios', 'subcontract_orders'
    )
  LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%s_updated BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at()',
      t.table_name, t.table_name);
  END LOOP;
END $$;
