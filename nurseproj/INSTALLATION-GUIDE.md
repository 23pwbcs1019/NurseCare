# Installation Guide

## Requirements
- Node.js 22.x (the package engines specify Node >=20 and <23).
- PostgreSQL 16 with `pgcrypto` extension permission, or Docker Engine + Compose.
- A modern browser. Use HTTPS outside local development.

## Configure
1. Copy `.env.example` to `.env` in the repository root.
2. Set a strong PostgreSQL password, a random JWT secret of at least 32 characters, a 32-byte hexadecimal field encryption key, and a random bootstrap secret of at least 32 characters.
3. Set `DATABASE_URL`, `PGSSL`, `PORT`, `NODE_ENV`, and comma-separated `CORS_ORIGIN` values. Keep secrets out of source control.
4. Set `VITE_API_URL` for the frontend build if the API is not available at the same origin/proxy path.

## Database
Create an empty database and apply `database/schema.sql` as a database administrator. See `DATABASE-MIGRATION-GUIDE.md`.

## Install and run
```sh
cd server && npm install && npm test && npm start
# In another terminal, from repository root:
cd client && npm install && npm run dev
```

The API listens on port 3000 by default; Vite uses its normal development port. For same-origin production hosting, configure the reverse proxy to forward `/api/` to the API service.

## First administrator
While the `users` table is empty, send `POST /api/auth/register` with JSON `{ "username": "admin", "password": "a-long-unique-password", "fullName": "System Administrator" }` and header `x-bootstrap-secret: <BOOTSTRAP_SECRET>`. This is a one-time bootstrap mechanism, not an invitation system. Store the returned token securely and remove/rotate the bootstrap secret after provisioning.

## Smoke test
With API and DB running: `cd server && npm run test:smoke`. This checks health/database schema and unauthenticated route protection only.
