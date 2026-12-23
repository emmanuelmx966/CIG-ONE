-- ============================================================================
-- 0014_junction_ids.sql — surrogate uuid ids on junction tables so every
-- entity exposed by the module registry satisfies the generic ORDER BY t.id
-- (caught by the 45-module list smoke test).
-- ============================================================================

ALTER TABLE user_roles ADD COLUMN id uuid NOT NULL DEFAULT gen_random_uuid();
CREATE UNIQUE INDEX idx_user_roles_id ON user_roles(id);

ALTER TABLE user_plants ADD COLUMN id uuid NOT NULL DEFAULT gen_random_uuid();
CREATE UNIQUE INDEX idx_user_plants_id ON user_plants(id);

ALTER TABLE role_permissions ADD COLUMN id uuid NOT NULL DEFAULT gen_random_uuid();
CREATE UNIQUE INDEX idx_role_permissions_id ON role_permissions(id);
