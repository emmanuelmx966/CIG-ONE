-- ============================================================================
-- 0002_mdm.sql — Master data: units of measure, item categories, items,
-- business partners, exchange rates, warehouses.
-- ============================================================================

CREATE TABLE uoms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code varchar(10) NOT NULL UNIQUE,
  name varchar(200) NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE item_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(20) NOT NULL,
  name varchar(200) NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);

CREATE TABLE items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  name varchar(200) NOT NULL,
  description text,
  category_id uuid REFERENCES item_categories(id) ON DELETE SET NULL,
  uom_code varchar(10) NOT NULL REFERENCES uoms(code),
  item_type varchar(10) NOT NULL DEFAULT 'raw'
    CHECK (item_type IN ('raw', 'finished', 'packaging', 'mro', 'supply')),
  standard_cost NUMERIC(18, 4) NOT NULL DEFAULT 0,
  list_price NUMERIC(18, 4) NOT NULL DEFAULT 0,
  weight_kg NUMERIC(10, 3),
  lot_tracking boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);
CREATE INDEX idx_items_company ON items(company_id);

CREATE TABLE business_partners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(30) NOT NULL,
  partner_type varchar(10) NOT NULL
    CHECK (partner_type IN ('customer', 'supplier', 'carrier')),
  name varchar(200) NOT NULL,
  tax_id varchar(50),
  email varchar(255),
  phone varchar(30),
  city varchar(100),
  country varchar(60),
  payment_term_days integer,
  credit_limit NUMERIC(18, 4) NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);
CREATE INDEX idx_partners_company ON business_partners(company_id);
CREATE INDEX idx_partners_type ON business_partners(partner_type);

CREATE TABLE exchange_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  currency_code varchar(3) NOT NULL REFERENCES currencies(code),
  rate NUMERIC(12, 6) NOT NULL CHECK (rate > 0),
  valid_from date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, currency_code, valid_from)
);

CREATE TABLE warehouses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(20) NOT NULL,
  name varchar(200) NOT NULL,
  address varchar(300),
  city varchar(100),
  is_active boolean NOT NULL DEFAULT true,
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
      'uoms', 'item_categories', 'items', 'business_partners', 'exchange_rates', 'warehouses'
    )
  LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%s_updated BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at()',
      t.table_name, t.table_name);
  END LOOP;
END $$;
