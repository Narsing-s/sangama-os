# Sangama OS

Open-source, offline-first community coordination platform. Sangama helps communities turn local needs into accountable action through issue reporting, volunteer coordination, shared resources and transparent impact tracking.

## Foundation status
This repository now contains a responsive React dashboard, Vite PWA configuration, Fastify API starter, PostgreSQL tenant/issue migration, Docker database service, CI workflow and architecture/security/contribution guidance. It is an early foundation, not yet a production-ready service.

## Quick start
Requirements: Node.js 20+ and npm 10+. Run `npm install`, then `npm run dev`. Web: http://localhost:5173. API health: http://localhost:4000/health. Start local PostgreSQL with `docker compose up -d db`.

## Repository layout
- `apps/web`: React, TypeScript, Vite and PWA frontend.
- `apps/api`: Fastify API and health/validation endpoints.
- `packages`: shared UI, contracts, schemas, database, auth and config packages (to be expanded).
- `database`: PostgreSQL migrations, seeds and RLS policies (RLS must be completed before production).
- `infrastructure`: Docker, Cloudflare and monitoring deployment assets (to be expanded).
- `tests`: unit, integration, E2E and security suites (to be added with each feature).
- `docs`: architecture, API, deployment, security and user guides.

## Honest feature boundaries
Dashboard counts and example issues are illustrative demo data. The create-action form saves a local draft only. The API validates issue input but deliberately returns `NOT_CONFIGURED` until authentication, server-derived tenant context and database persistence are implemented. Do not interpret a local draft as a published issue.

## Engineering principles
Privacy by default, server-side authorization, tenant isolation, accessible UI, offline-safe drafts, explicit synchronization, portable infrastructure, automated tests and no mandatory paid APIs. Review `SECURITY.md` before deployment.

## License
AGPL-3.0-or-later. See `LICENSE`.