# Deployment Guide

## Architecture
- PostgreSQL 16 / Supabase-compatible PostgreSQL.
- Express API on Render or another Node host.
- React/Vite static frontend on Vercel or Nginx.
- GitHub for source control and CI.

## Render API
Use `render.yaml` as a starting point. Configure `DATABASE_URL`, `JWT_SECRET`, `FIELD_ENCRYPTION_KEY`, `BOOTSTRAP_SECRET`, and `CORS_ORIGIN` in Render's secret environment settings. Set `PGSSL=true` for hosted PostgreSQL with a valid trusted certificate chain. `healthCheckPath` is `/api/health`.

## Vercel frontend
Import the repository and retain the configured root/build/output paths in `vercel.json`, or adjust them to match the selected project root. Set `VITE_API_URL` to the public API origin (without a trailing slash). Set the exact frontend origin in the API's `CORS_ORIGIN`. Rebuild after changing Vite environment variables because they are embedded at build time.

## Supabase / PostgreSQL
Use a dedicated database/user with least privilege. Use the provider's SSL connection string and verify certificate behavior. Do not expose database credentials to the browser. Apply `database/schema.sql` through a trusted migration/admin connection.

## Docker Compose
Copy `.env.example` to `.env`, fill all placeholder values, then run `docker compose up --build`. The supplied Compose file initializes the schema only when the PostgreSQL data volume is first created. Existing volumes do not automatically re-run init scripts.

## Production checklist
- HTTPS at every public endpoint; secure DNS and certificate renewal.
- Unique secrets, secret rotation plan, least-privilege DB role, encrypted backups.
- Exact CORS origins; no wildcard origins.
- Persistent database storage and tested restore procedure.
- Monitoring, alerting, log retention, incident response, and patch schedule.
- Clinician-approved workflows, access policies, retention, and downtime procedures.
- Independent security assessment and privacy/legal review before real patient data.

No service credentials, production infrastructure, DNS, or deployment access are included in this ZIP. No deployment is claimed as completed.

## Email-backed account workflows (v1.4.0)
On Render, set `PUBLIC_APP_URL` to the Vercel frontend URL and configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM`. Without a working SMTP provider, staff registration verification and password recovery return a configuration error. Do not use a personal mailbox for production clinical systems; use an organization-managed sender.

## v1.4.0 database upgrade
For existing installations, back up PostgreSQL and apply `database/migrations/001_v1_4_account_workflows.sql`. The migration also adds the one-administration-per-scheduled-dose unique index; check and reconcile any pre-existing duplicate administration rows before applying it. Fresh installations can apply the complete `database/schema.sql`.
