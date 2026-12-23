-- ============================================================================
-- 0005_supply.sql — Purchasing, inventory (balances, movements), logistics
-- shipments, demand forecasts and S&OP plans.
-- ============================================================================

CREATE TABLE purchase_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  partner_id uuid NOT NULL REFERENCES business_partners(id) ON DELETE RESTRICT,
  order_date date NOT NULL,
  expected_date date,
  status varchar(18) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'approved', 'sent', 'partially_received', 'received', 'cancelled')),
  total_amount NUMERIC(18, 4) NOT NULL DEFAULT 0,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (plant_id, code)
);
CREATE INDEX idx_po_plant ON purchase_orders(plant_id);
CREATE INDEX idx_po_status ON purchase_orders(status);
CREATE INDEX idx_po_partner ON purchase_orders(partner_id);

CREATE TABLE purchase_order_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_order_id uuid NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
  quantity NUMERIC(18, 6) NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(18, 4) NOT NULL,
  received_qty NUMERIC(18, 6) NOT NULL DEFAULT 0,
  line_total NUMERIC(18, 4) NOT NULL DEFAULT 0,
  position integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX idx_po_lines_order ON purchase_order_lines(purchase_order_id);

CREATE TABLE stock_balances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  warehouse_id uuid NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  quantity_on_hand NUMERIC(18, 6) NOT NULL DEFAULT 0,
  quantity_reserved NUMERIC(18, 6) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (plant_id, warehouse_id, item_id)
);
CREATE INDEX idx_stock_item ON stock_balances(item_id);

CREATE TABLE stock_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  movement_type varchar(13) NOT NULL
    CHECK (movement_type IN ('receipt', 'issue', 'transfer_in', 'transfer_out', 'adjustment')),
  item_id uuid NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
  warehouse_id uuid NOT NULL REFERENCES warehouses(id) ON DELETE RESTRICT,
  quantity NUMERIC(18, 6) NOT NULL,
  unit_cost NUMERIC(18, 4) NOT NULL DEFAULT 0,
  reference varchar(60),
  moved_at timestamptz NOT NULL DEFAULT now(),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX idx_movements_plant_time ON stock_movements(plant_id, moved_at DESC);
CREATE INDEX idx_movements_item ON stock_movements(item_id);

CREATE TABLE shipments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  partner_id uuid REFERENCES business_partners(id) ON DELETE SET NULL,
  customer_id uuid NOT NULL REFERENCES business_partners(id) ON DELETE RESTRICT,
  sales_order_id uuid REFERENCES sales_orders(id) ON DELETE SET NULL,
  ship_date date,
  arrival_date date,
  tracking_no varchar(60),
  freight_cost NUMERIC(18, 4) NOT NULL DEFAULT 0,
  status varchar(10) NOT NULL DEFAULT 'planned'
    CHECK (status IN ('planned', 'loading', 'in_transit', 'delivered', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (plant_id, code)
);
CREATE INDEX idx_shipments_plant ON shipments(plant_id);

CREATE TABLE demand_forecasts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  period_start date NOT NULL,
  period_type varchar(6) NOT NULL CHECK (period_type IN ('week', 'month')),
  forecast_qty NUMERIC(18, 6) NOT NULL DEFAULT 0,
  actual_qty NUMERIC(18, 6),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (plant_id, item_id, period_start, period_type)
);

CREATE TABLE sop_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  name varchar(200),
  horizon_months integer NOT NULL CHECK (horizon_months BETWEEN 1 AND 60),
  total_demand NUMERIC(18, 6) NOT NULL DEFAULT 0,
  total_supply NUMERIC(18, 6) NOT NULL DEFAULT 0,
  status varchar(10) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'consensus', 'approved')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);

DO $$
DECLARE t record;
BEGIN
  FOR t IN
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name IN (
      'purchase_orders', 'purchase_order_lines', 'stock_balances', 'stock_movements',
      'shipments', 'demand_forecasts', 'sop_plans'
    )
  LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%s_updated BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at()',
      t.table_name, t.table_name);
  END LOOP;
END $$;
