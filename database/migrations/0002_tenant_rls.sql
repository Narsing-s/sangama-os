-- Default-deny tenant isolation for tenant-owned records.
-- The trusted API must set app.tenant_id inside each transaction after
-- authenticating the user and resolving their membership. Never accept it
-- directly from a browser request. Use a DB role without BYPASSRLS.
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenants FORCE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE issues FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenants_isolated_by_context ON tenants;
CREATE POLICY tenants_isolated_by_context ON tenants
  USING (id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

DROP POLICY IF EXISTS profiles_isolated_by_tenant ON profiles;
CREATE POLICY profiles_isolated_by_tenant ON profiles
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

DROP POLICY IF EXISTS issues_isolated_by_tenant ON issues;
CREATE POLICY issues_isolated_by_tenant ON issues
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
