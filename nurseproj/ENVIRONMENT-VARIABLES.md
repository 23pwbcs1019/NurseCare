# Environment Variables

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string; keep server-side only |
| `POSTGRES_DB` | Docker Compose | Database name |
| `POSTGRES_USER` | Docker Compose | Database user |
| `POSTGRES_PASSWORD` | Docker Compose | Database password |
| `JWT_SECRET` | Yes | JWT signing secret; production requires at least 32 characters |
| `FIELD_ENCRYPTION_KEY` | Yes | 32-byte AES-256 key encoded as exactly 64 hex characters |
| `BOOTSTRAP_SECRET` | Yes for initial setup | One-time administrator provisioning header secret; >=32 chars in production |
| `CORS_ORIGIN` | Production | Comma-separated exact frontend origins; no wildcard |
| `PGSSL` | Hosted DB typically true | Enables TLS with certificate verification (`rejectUnauthorized: true`) |
| `PORT` | No | API listen port; default 3000 |
| `NODE_ENV` | Production | Set to `production` in deployed environments |
| `VITE_API_URL` | When API is not same-origin | Frontend API origin, compiled into static assets; not a secret |
| `API_BASE_URL` | Smoke test only | Base URL for `scripts/smoke-test.mjs` |
| `BACKUP_ENCRYPTION_PASSPHRASE` | If backup encryption is configured | Keep on trusted backup host only; do not commit or share with backup storage |

Generate values with a cryptographically secure random generator. Example (Linux/macOS):
```sh
openssl rand -hex 32   # JWT secret (64 hex characters)
openssl rand -hex 32   # FIELD_ENCRYPTION_KEY (64 hex characters)
openssl rand -base64 48 # BOOTSTRAP_SECRET
```
Never use these example-generated values across environments. Store secrets in Render/Vercel/hosting secret managers. `VITE_*` values are public browser configuration and must never contain credentials.


### Account email workflows (v1.4.0)
Set these on the Render API service to enable registration verification and password recovery:
- `PUBLIC_APP_URL`: public Vercel frontend URL (for example `https://your-app.vercel.app`).
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`: hospital-approved SMTP sender configuration.
Registration email links expire after 30 minutes. Password reset links are single-use and expire after 30 minutes. Staff registration remains pending until an administrator approves it.
