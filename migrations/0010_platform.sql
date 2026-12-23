-- ============================================================================
-- 0010_platform.sql — Projects, documents, workflows, report runs,
-- dashboard widgets, forecast runs.
-- ============================================================================

CREATE TABLE projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  name varchar(200) NOT NULL,
  manager varchar(200) NOT NULL,
  starts date NOT NULL,
  ends date NOT NULL,
  budget NUMERIC(18, 4) NOT NULL DEFAULT 0,
  status varchar(10) NOT NULL DEFAULT 'planned'
    CHECK (status IN ('planned', 'active', 'on_hold', 'completed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);

CREATE TABLE project_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  title varchar(200) NOT NULL,
  assignee varchar(200),
  starts date,
  due date NOT NULL,
  progress_pct NUMERIC(5, 2) NOT NULL DEFAULT 0 CHECK (progress_pct BETWEEN 0 AND 100),
  status varchar(11) NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done', 'blocked')),
  position integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (project_id, code)
);
CREATE INDEX idx_project_tasks_project ON project_tasks(project_id);

CREATE TABLE documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  title varchar(200) NOT NULL,
  doc_type varchar(16) NOT NULL
    CHECK (doc_type IN ('policy', 'procedure', 'work_instruction', 'form', 'record', 'manual')),
  area varchar(60),
  version varchar(20),
  file_name varchar(200),
  content bytea,
  status varchar(9) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'approved', 'obsolete')),
  approved_at date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);

CREATE TABLE workflow_definitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code varchar(40) NOT NULL,
  name varchar(200) NOT NULL,
  entity varchar(60) NOT NULL,
  definition jsonb NOT NULL DEFAULT '{}'::jsonb,
  status varchar(8) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, code)
);

CREATE TABLE workflow_instances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_definition_id uuid NOT NULL REFERENCES workflow_definitions(id) ON DELETE CASCADE,
  entity varchar(60) NOT NULL,
  entity_id varchar(64) NOT NULL,
  current_step varchar(60),
  status varchar(9) NOT NULL DEFAULT 'running'
    CHECK (status IN ('running', 'completed', 'cancelled', 'rejected')),
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX idx_wf_instances ON workflow_instances(entity, entity_id);

CREATE TABLE report_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  report_id varchar(60) NOT NULL,
  format varchar(4) NOT NULL CHECK (format IN ('pdf', 'csv', 'xlsx')),
  locale varchar(2) NOT NULL CHECK (locale IN ('es', 'en')),
  parameters jsonb,
  row_count integer,
  generated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_report_runs_time ON report_runs(generated_at DESC);

CREATE TABLE dashboard_widgets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  widget_type varchar(40) NOT NULL,
  title varchar(100) NOT NULL,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  position integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, position)
);

CREATE TABLE forecast_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plant_id uuid NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  item_id uuid REFERENCES items(id) ON DELETE CASCADE,
  method varchar(15) NOT NULL CHECK (method IN ('moving_average', 'linear_trend')),
  horizon integer NOT NULL CHECK (horizon BETWEEN 1 AND 52),
  result jsonb,
  computed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_forecast_runs_time ON forecast_runs(computed_at DESC);

DO $$
DECLARE t record;
BEGIN
  FOR t IN
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name IN (
      'projects', 'project_tasks', 'documents', 'workflow_definitions',
      'workflow_instances', 'dashboard_widgets'
    )
  LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%s_updated BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at()',
      t.table_name, t.table_name);
  END LOOP;
END $$;
