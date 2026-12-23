-- ============================================================================
-- 0001_core.sql — CIG ONE core: companies, plants, users, sessions, RBAC,
-- audit log, settings and branding. PostgreSQL 19. All business decimals are
-- NUMERIC(p,s); FLOAT/REAL/DOUBLE PRECISION are forbidden for business data.
-- ============================================================================

CREATE TABLE currencies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code varchar(3) NOT NULL UNIQUE,
  name varchar(200) NOT NULL,
  symbol varchar(8),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code varchar(20) NOT NULL UNIQUE,
  name varchar(200) NOT NULL,
  tax_id varchar(50),
  base_currency varchar(3) NOT NULL REFERENCES currencies(code),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE plants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(20) NOT NULL,
  name varchar(200) NOT NULL,
  address varchar(300),
  city varchar(100),
  timezone varchar(50) NOT NULL DEFAULT 'UTC',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (company_id, code)
);

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email varchar(255) NOT NULL UNIQUE,
  full_name varchar(200) NOT NULL,
  password_hash text NOT NULL,
  locale varchar(2) NOT NULL DEFAULT 'es' CHECK (locale IN ('es', 'en')),
  is_active boolean NOT NULL DEFAULT true,
  must_change_password boolean NOT NULL DEFAULT false,
  failed_login_count integer NOT NULL DEFAULT 0,
  locked_until timestamptz,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash char(64) NOT NULL UNIQUE,
  app varchar(4) NOT NULL CHECK (app IN ('web', 'admin')),
  expires_at timestamptz NOT NULL,
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  ip varchar(45),
  user_agent varchar(300),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_sessions_user ON sessions(user_id);

CREATE TABLE login_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email varchar(255) NOT NULL,
  ip varchar(45),
  success boolean NOT NULL,
  attempted_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_login_attempts_email_time ON login_attempts(email, attempted_at);

CREATE TABLE roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code varchar(40) NOT NULL UNIQUE,
  name_es varchar(100) NOT NULL,
  name_en varchar(100) NOT NULL,
  is_system boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code varchar(80) NOT NULL UNIQUE,
  module_id varchar(60) NOT NULL,
  action varchar(10) NOT NULL CHECK (action IN ('read', 'write', 'approve')),
  name_es varchar(200) NOT NULL,
  name_en varchar(200) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE role_permissions (
  role_id uuid NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id uuid NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE user_roles (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id uuid NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, role_id)
);

CREATE TABLE user_plants (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, plant_id)
);

CREATE TABLE audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  occurred_at timestamptz NOT NULL DEFAULT now(),
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  plant_id uuid REFERENCES plants(id) ON DELETE SET NULL,
  module_id varchar(60) NOT NULL,
  action varchar(20) NOT NULL,
  entity varchar(60) NOT NULL,
  entity_id varchar(64),
  before_data jsonb,
  after_data jsonb,
  app varchar(4) NOT NULL DEFAULT 'web' CHECK (app IN ('web', 'admin')),
  ip varchar(45)
);
CREATE INDEX idx_audit_entity ON audit_log(entity, entity_id);
CREATE INDEX idx_audit_time ON audit_log(occurred_at DESC);
CREATE INDEX idx_audit_user ON audit_log(user_id);

CREATE TABLE settings (
  key varchar(80) PRIMARY KEY,
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE branding_settings (
  id varchar(20) PRIMARY KEY DEFAULT 'default',
  app_name varchar(100) NOT NULL DEFAULT 'CIG ONE',
  logo_mime varchar(60),
  logo_data bytea,
  favicon_mime varchar(60),
  favicon_data bytea,
  primary_color varchar(9) NOT NULL DEFAULT '#1d4ed8',
  secondary_color varchar(9) NOT NULL DEFAULT '#0ea5e9',
  accent_color varchar(9) NOT NULL DEFAULT '#f59e0b',
  background_color varchar(9) NOT NULL DEFAULT '#f8fafc',
  surface_color varchar(9) NOT NULL DEFAULT '#ffffff',
  foreground_color varchar(9) NOT NULL DEFAULT '#0f172a',
  theme_mode varchar(10) NOT NULL DEFAULT 'light' CHECK (theme_mode IN ('light', 'dark', 'system')),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT branding_hex CHECK (
    primary_color ~ '^#[0-9a-fA-F]{6}$' AND secondary_color ~ '^#[0-9a-fA-F]{6}$'
    AND accent_color ~ '^#[0-9a-fA-F]{6}$' AND background_color ~ '^#[0-9a-fA-F]{6}$'
    AND surface_color ~ '^#[0-9a-fA-F]{6}$' AND foreground_color ~ '^#[0-9a-fA-F]{6}$'
  )
);

-- updated_at maintenance -----------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE t record;
BEGIN
  FOR t IN
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name IN (
      'currencies', 'companies', 'plants', 'users', 'roles'
    )
  LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%s_updated BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at()',
      t.table_name, t.table_name);
  END LOOP;
END $$;
