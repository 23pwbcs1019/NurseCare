# NurseCare Pro

NurseCare Pro is a React/Vite frontend, Express API, and PostgreSQL application for nursing documentation and ward workflows. It includes patient/admission records, nursing notes and addenda, SBAR handover, vital signs, medication administration records, tasks, shifts, discharge workflows, notifications, audit logging, and JWT authentication with optional authenticator-app MFA.

## Current release

Version: 1.4.1. This repository is a software project, **not a clinically validated medical device or a certified hospital information system**. Use synthetic data in development and testing. Do not enter real patient information until your organization has completed privacy, security, clinical, legal, and operational approvals.

## Quick start

1. Install Node.js 22 and PostgreSQL 16 (or Docker Compose).
2. Copy `.env.example` to `.env`; generate unique secrets as described in `ENVIRONMENT-VARIABLES.md`.
3. Apply `database/schema.sql` to a new PostgreSQL database.
4. Install dependencies in `server/` and `client/` with `npm install`.
5. Start the API with `cd server && npm start`.
6. Start the frontend with `cd client && npm run dev`.
7. Open the Vite URL and provision the first administrator using `POST /api/auth/register` with the `x-bootstrap-secret` header. The bootstrap route only works while the users table is empty.

Detailed procedures: `INSTALLATION-GUIDE.md`, `DATABASE-MIGRATION-GUIDE.md`, and `DEPLOYMENT-GUIDE.md`.

## Verification

Run static project checks with `cd server && npm test`. Run the API smoke test against an already-running API and database with `npm run test:smoke` (set `API_BASE_URL` if needed). These checks do not replace database integration, browser, clinical workflow, penetration, or deployment testing. See `TEST-REPORT.md` and `KNOWN-LIMITATIONS.md` for the actual verification boundary.

## Deployment

Deployment templates are supplied for Render (`render.yaml`), Vercel (`vercel.json`), and Docker Compose (`docker-compose.yml`). External services, database credentials, DNS, TLS, email/SMS providers, and production approvals must be supplied by the deploying organization. No deployment is claimed by this source package.
