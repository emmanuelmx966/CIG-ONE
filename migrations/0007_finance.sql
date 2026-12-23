-- ============================================================================
-- 0007_finance.sql — General ledger, AR/AP invoices, cost centers, fixed
-- assets, treasury (bank accounts, cash transactions, payments).
-- ============================================================================

CREATE TABLE gl_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(20) NOT NULL,
  name varchar(200) NOT NULL,
  account_type varchar(10) NOT NULL CHECK (account_type IN ('asset', 'liability', 'equity', 'income', 'expense')),
  parent_id uuid REFERENCES gl_accounts(id) ON DELETE SET NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);

CREATE TABLE cost_centers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  name varchar(200) NOT NULL,
  responsible varchar(200),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);

CREATE TABLE gl_journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  entry_date date NOT NULL,
  reference varchar(60),
  description varchar(300),
  status varchar(8) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'posted', 'reversed')),
  posted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);
CREATE INDEX idx_gl_entries_company_date ON gl_journal_entries(company_id, entry_date DESC);

CREATE TABLE gl_journal_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_entry_id uuid NOT NULL REFERENCES gl_journal_entries(id) ON DELETE CASCADE,
  position integer NOT NULL,
  account_id uuid NOT NULL REFERENCES gl_accounts(id) ON DELETE RESTRICT,
  debit NUMERIC(18, 4) NOT NULL DEFAULT 0 CHECK (debit >= 0),
  credit NUMERIC(18, 4) NOT NULL DEFAULT 0 CHECK (credit >= 0),
  cost_center_id uuid REFERENCES cost_centers(id) ON DELETE SET NULL,
  memo varchar(200),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT gl_line_amount CHECK (debit > 0 OR credit > 0)
);
CREATE INDEX idx_gl_lines_entry ON gl_journal_lines(journal_entry_id);

CREATE TABLE ar_invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  customer_id uuid NOT NULL REFERENCES business_partners(id) ON DELETE RESTRICT,
  invoice_date date NOT NULL,
  due_date date,
  currency_code varchar(3) NOT NULL REFERENCES currencies(code),
  subtotal NUMERIC(18, 4) NOT NULL DEFAULT 0,
  tax_total NUMERIC(18, 4) NOT NULL DEFAULT 0,
  total NUMERIC(18, 4) NOT NULL DEFAULT 0,
  paid_amount NUMERIC(18, 4) NOT NULL DEFAULT 0,
  status varchar(14) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'issued', 'partially_paid', 'paid', 'cancelled')),
  sales_order_id uuid REFERENCES sales_orders(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);
CREATE INDEX idx_ar_invoices_status ON ar_invoices(status);

CREATE TABLE ar_invoice_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES ar_invoices(id) ON DELETE CASCADE,
  item_id uuid REFERENCES items(id) ON DELETE SET NULL,
  description varchar(200) NOT NULL,
  quantity NUMERIC(18, 6) NOT NULL DEFAULT 1,
  unit_price NUMERIC(18, 4) NOT NULL DEFAULT 0,
  tax_pct NUMERIC(5, 2) NOT NULL DEFAULT 0,
  line_total NUMERIC(18, 4) NOT NULL DEFAULT 0,
  position integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX idx_ar_lines_invoice ON ar_invoice_lines(invoice_id);

CREATE TABLE ap_invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  supplier_id uuid NOT NULL REFERENCES business_partners(id) ON DELETE RESTRICT,
  invoice_date date NOT NULL,
  due_date date,
  currency_code varchar(3) NOT NULL REFERENCES currencies(code),
  subtotal NUMERIC(18, 4) NOT NULL DEFAULT 0,
  tax_total NUMERIC(18, 4) NOT NULL DEFAULT 0,
  total NUMERIC(18, 4) NOT NULL DEFAULT 0,
  paid_amount NUMERIC(18, 4) NOT NULL DEFAULT 0,
  status varchar(14) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'issued', 'partially_paid', 'paid', 'cancelled')),
  purchase_order_id uuid REFERENCES purchase_orders(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);
CREATE INDEX idx_ap_invoices_status ON ap_invoices(status);

CREATE TABLE ap_invoice_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES ap_invoices(id) ON DELETE CASCADE,
  item_id uuid REFERENCES items(id) ON DELETE SET NULL,
  description varchar(200) NOT NULL,
  quantity NUMERIC(18, 6) NOT NULL DEFAULT 1,
  unit_price NUMERIC(18, 4) NOT NULL DEFAULT 0,
  tax_pct NUMERIC(5, 2) NOT NULL DEFAULT 0,
  line_total NUMERIC(18, 4) NOT NULL DEFAULT 0,
  position integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX idx_ap_lines_invoice ON ap_invoice_lines(invoice_id);

CREATE TABLE cost_allocations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  from_cost_center_id uuid NOT NULL REFERENCES cost_centers(id) ON DELETE CASCADE,
  to_cost_center_id uuid NOT NULL REFERENCES cost_centers(id) ON DELETE CASCADE,
  allocation_pct NUMERIC(5, 2) NOT NULL CHECK (allocation_pct BETWEEN 0 AND 100),
  basis varchar(100),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);

CREATE TABLE fixed_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  name varchar(200) NOT NULL,
  category varchar(40),
  acquisition_date date NOT NULL,
  acquisition_cost NUMERIC(18, 4) NOT NULL,
  depreciation_method varchar(13) NOT NULL DEFAULT 'straight_line'
    CHECK (depreciation_method IN ('straight_line', 'declining')),
  useful_life_years integer NOT NULL CHECK (useful_life_years BETWEEN 1 AND 99),
  salvage_value NUMERIC(18, 4) NOT NULL DEFAULT 0,
  status varchar(18) NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'disposed', 'fully_depreciated')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);

CREATE TABLE fixed_asset_depreciations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id uuid NOT NULL REFERENCES fixed_assets(id) ON DELETE CASCADE,
  depreciation_date date NOT NULL,
  amount NUMERIC(18, 4) NOT NULL,
  journal_ref varchar(60),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (asset_id, depreciation_date)
);

CREATE TABLE bank_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  bank_name varchar(100) NOT NULL,
  account_number varchar(40),
  currency_code varchar(3) NOT NULL REFERENCES currencies(code),
  current_balance NUMERIC(18, 4) NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);

CREATE TABLE cash_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  bank_account_id uuid REFERENCES bank_accounts(id) ON DELETE SET NULL,
  transaction_type varchar(12) NOT NULL
    CHECK (transaction_type IN ('income', 'expense', 'transfer_in', 'transfer_out')),
  amount NUMERIC(18, 4) NOT NULL CHECK (amount >= 0),
  currency_code varchar(3) NOT NULL REFERENCES currencies(code),
  transaction_date date NOT NULL,
  reference varchar(60),
  description varchar(300),
  partner_id uuid REFERENCES business_partners(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX idx_cash_company_date ON cash_transactions(company_id, transaction_date DESC);

CREATE TABLE payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  direction varchar(8) NOT NULL CHECK (direction IN ('receipt', 'payment')),
  partner_id uuid NOT NULL REFERENCES business_partners(id) ON DELETE RESTRICT,
  amount NUMERIC(18, 4) NOT NULL CHECK (amount > 0),
  currency_code varchar(3) NOT NULL REFERENCES currencies(code),
  payment_date date NOT NULL,
  method varchar(6) NOT NULL CHECK (method IN ('cash', 'wire', 'check', 'card')),
  ar_invoice_id uuid REFERENCES ar_invoices(id) ON DELETE SET NULL,
  ap_invoice_id uuid REFERENCES ap_invoices(id) ON DELETE SET NULL,
  reference varchar(60),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX idx_payments_company_date ON payments(company_id, payment_date DESC);

DO $$
DECLARE t record;
BEGIN
  FOR t IN
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name IN (
      'gl_accounts', 'cost_centers', 'gl_journal_entries', 'gl_journal_lines',
      'ar_invoices', 'ar_invoice_lines', 'ap_invoices', 'ap_invoice_lines',
      'cost_allocations', 'fixed_assets', 'fixed_asset_depreciations',
      'bank_accounts', 'cash_transactions', 'payments'
    )
  LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%s_updated BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at()',
      t.table_name, t.table_name);
  END LOOP;
END $$;
