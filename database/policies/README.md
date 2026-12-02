# Row-level security

Migration `0002_tenant_rls.sql` enables and forces row-level security on the current tenant-owned tables. Policies are default-deny unless a transaction has a valid `app.tenant_id` setting.

Before applying this migration in production:

1. Authenticate the user and resolve tenant membership on the trusted server.
2. Set `app.tenant_id` transaction-locally for every database transaction.
3. Use a runtime database role that does not own the tables and does not have `BYPASSRLS`.
4. Never accept tenant IDs directly from browser input.
5. Add integration tests proving that a tenant cannot read or modify another tenant's rows.

The current API does not yet establish authenticated tenant context or connect to PostgreSQL. Therefore, the API readiness endpoint remains HTTP 503 and issue publishing remains disabled. The migration is a policy foundation, not a claim that end-to-end authorization is complete.
