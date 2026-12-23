-- ============================================================================
-- 0004_sales.sql — Sales orders, CRM, billing (deliveries, credit notes),
-- pricing (price lists, promotions).
-- ============================================================================

CREATE TABLE sales_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  customer_id uuid NOT NULL REFERENCES business_partners(id) ON DELETE RESTRICT,
  order_date date NOT NULL,
  expected_date date,
  currency_code varchar(3) NOT NULL REFERENCES currencies(code),
  total_amount NUMERIC(18, 4) NOT NULL DEFAULT 0,
  status varchar(10) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'approved', 'confirmed', 'shipped', 'invoiced', 'cancelled')),
  priority varchar(6) NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (plant_id, code)
);
CREATE INDEX idx_sales_orders_plant ON sales_orders(plant_id);
CREATE INDEX idx_sales_orders_status ON sales_orders(status);
CREATE INDEX idx_sales_orders_customer ON sales_orders(customer_id);

CREATE TABLE sales_order_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES sales_orders(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
  quantity NUMERIC(18, 6) NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(18, 4) NOT NULL,
  discount_pct NUMERIC(5, 2) NOT NULL DEFAULT 0 CHECK (discount_pct BETWEEN 0 AND 100),
  line_total NUMERIC(18, 4) NOT NULL DEFAULT 0,
  position integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX idx_sales_lines_order ON sales_order_lines(order_id);

CREATE TABLE crm_opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  customer_id uuid REFERENCES business_partners(id) ON DELETE SET NULL,
  title varchar(200) NOT NULL,
  stage varchar(12) NOT NULL DEFAULT 'new'
    CHECK (stage IN ('new', 'qualified', 'proposal', 'negotiation', 'won', 'lost')),
  value NUMERIC(18, 4) NOT NULL DEFAULT 0,
  expected_close date,
  owner varchar(200),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);

CREATE TABLE crm_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  opportunity_id uuid REFERENCES crm_opportunities(id) ON DELETE CASCADE,
  activity_type varchar(10) NOT NULL CHECK (activity_type IN ('call', 'meeting', 'email', 'task', 'visit')),
  subject varchar(200) NOT NULL,
  due_date date NOT NULL,
  done boolean NOT NULL DEFAULT false,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);

CREATE TABLE deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  sales_order_id uuid REFERENCES sales_orders(id) ON DELETE SET NULL,
  customer_id uuid NOT NULL REFERENCES business_partners(id) ON DELETE RESTRICT,
  delivery_date date NOT NULL,
  status varchar(10) NOT NULL DEFAULT 'planned'
    CHECK (status IN ('planned', 'in_transit', 'delivered', 'cancelled')),
  carrier_id uuid REFERENCES business_partners(id) ON DELETE SET NULL,
  tracking_no varchar(60),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (plant_id, code)
);

CREATE TABLE credit_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  customer_id uuid NOT NULL REFERENCES business_partners(id) ON DELETE RESTRICT,
  reason varchar(200) NOT NULL,
  amount NUMERIC(18, 4) NOT NULL CHECK (amount > 0),
  issue_date date NOT NULL,
  status varchar(8) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'issued', 'applied')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);

CREATE TABLE price_lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  name varchar(200),
  currency_code varchar(3) NOT NULL REFERENCES currencies(code),
  valid_from date,
  valid_to date,
  status varchar(8) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);

CREATE TABLE price_list_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  price_list_id uuid NOT NULL REFERENCES price_lists(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  unit_price NUMERIC(18, 4) NOT NULL,
  min_qty NUMERIC(18, 6) NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (price_list_id, item_id)
);

CREATE TABLE promotions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  name varchar(200),
  discount_pct NUMERIC(5, 2) NOT NULL CHECK (discount_pct BETWEEN 0 AND 100),
  starts date NOT NULL,
  ends date NOT NULL,
  status varchar(9) NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'active', 'finished')),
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
      'sales_orders', 'sales_order_lines', 'crm_opportunities', 'crm_activities',
      'deliveries', 'credit_notes', 'price_lists', 'price_list_items', 'promotions'
    )
  LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%s_updated BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at()',
      t.table_name, t.table_name);
  END LOOP;
END $$;
