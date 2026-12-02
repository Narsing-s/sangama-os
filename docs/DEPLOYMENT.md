# Deployment

## Vercel web deployment

Create a Vercel project connected to this repository. Keep the project root at the repository root (do not set it to `apps/web`), because the repository uses npm workspaces.

The checked-in `vercel.json` configures:
- Install: `npm install`
- Build: `npm run build --workspace @sangama/web`
- Output: `apps/web/dist`
- SPA fallback to `index.html`

No environment variables are required for the current static demo frontend. Preview deployments should be used to validate changes before production.

## API deployment

The Fastify API is a separate Node service and is not yet configured as Vercel Functions. Deploy it as a separate Node/Docker service when database connectivity, authentication, tenant context, and persistent storage are implemented. Do not point the frontend at an unconfigured API.

## Production blockers

- Authentication and authorization are not implemented.
- Database adapter and migrations have not been applied to a production database.
- The API readiness endpoint intentionally returns HTTP 503 until those dependencies exist.
- RLS migration 0002 is default-deny; apply it only with a trusted server-side transaction context and a runtime database role without `BYPASSRLS`.
- Demo dashboard metrics and sample actions are illustrative, not live community data.
