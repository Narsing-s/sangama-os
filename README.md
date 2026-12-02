# Sangama OS

Open-source community operating platform for accountable local action, volunteer coordination, shared resources and transparent impact tracking.

## Current foundation

- Responsive React + TypeScript web/PWA dashboard.
- Fastify API with schema validation, security headers, CORS allowlisting and rate limits.
- API liveness and readiness endpoints.
- PostgreSQL tenant and issue schema with default-deny row-level security migration.
- API smoke tests and workspace-wide CI validation.
- Vercel configuration for the web frontend from the repository root.

This is an actively evolving foundation, not yet a production-ready community service.

## Quick start

Requirements: Node.js 20+ and npm 10+.

```bash
npm install
npm run dev
```

Web: http://localhost:5173  
API liveness: http://localhost:4000/health  
API readiness: http://localhost:4000/ready

Start local PostgreSQL with `docker compose up -d db`.

Run validation:

```bash
npm run validate
```

## Repository layout

- `apps/web`: React, TypeScript, Vite and PWA frontend.
- `apps/api`: Fastify API and validation/security middleware.
- `packages`: workspace boundaries for shared UI, auth, database and config.
- `database`: PostgreSQL schema, migrations and tenant RLS policies.
- `docs`: architecture, deployment and security guidance.

## Honest feature boundaries

Dashboard counts and example actions remain illustrative demo data. The create-action form saves a local draft only. The API validates issue input but returns `SERVICE_NOT_CONFIGURED` until verified authentication, server-derived tenant context and database persistence are implemented. The readiness endpoint intentionally returns HTTP 503 until those dependencies exist. A local draft is not a published issue.

Community, volunteer and resource navigation currently explains the integration boundary; it does not create shared profiles, volunteer attendance, or resource reservations. Notifications and live maps are not enabled. The tenant RLS migration is a security baseline, not a complete identity system. Apply it only with a trusted server-side transaction context and a database runtime role without `BYPASSRLS`.

## Vercel

Connect this repository to Vercel and keep the project root set to the repository root. The checked-in `vercel.json` builds the `@sangama/web` workspace and publishes `apps/web/dist`. See [deployment guidance](docs/DEPLOYMENT.md).

The Fastify API is not yet deployed as Vercel Functions. Keep it as a separate Node service until the production data and authentication layers are ready.

## Engineering principles

Privacy by default, tenant isolation, accessible UI, explicit offline behavior, portable infrastructure, automated tests and no mandatory paid APIs. Review `SECURITY.md` and `docs/SECURITY_BASELINE.md` before deployment.

## License

AGPL-3.0-or-later. See `LICENSE`.
