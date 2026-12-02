# Security baseline

- Helmet security headers and API-wide rate limiting are enabled.
- Issue creation has a stricter per-route rate limit and schema validation.
- CORS origins are an explicit comma-separated allowlist in `WEB_ORIGIN`.
- Unexpected server errors return a generic message; detailed errors remain in server logs.
- `/health` is a liveness check. `/ready` remains unavailable until production dependencies are configured.
- PostgreSQL tenant tables have a default-deny RLS migration. The API must derive tenant context from a verified identity and set it transaction-locally.
- Never expose database credentials or service-role keys in browser bundles.
- Before launch, add authentication, authorization tests, cross-tenant isolation tests, backup/restore drills and dependency scanning.
