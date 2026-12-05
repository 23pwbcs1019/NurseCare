# Run locally and deploy on Vercel (web app + API + Neon database)

## Run on your computer
1. Install Node.js 22.
2. Copy `.env.example` to `.env` in this folder. Set `DATABASE_URL` (the Neon connection string works) and the secrets.
3. `npm run setup` installs everything and creates the tables.
4. Terminal 1: `npm run dev:api`. Terminal 2: `npm run dev:web`. Open http://localhost:5173.
5. Optional fictional sample data (empty database only): `npm run db:demo`.

## Deploy on Vercel
1. Import the GitHub repository (or open your existing project).
2. Settings > Build and Deployment > **Root Directory = `nurseproj`**. Leave build and output settings un-overridden; `vercel.json` provides them.
3. Settings > Environment Variables (Production): `DATABASE_URL` (Neon pooled string), `JWT_SECRET`, `FIELD_ENCRYPTION_KEY`, `BOOTSTRAP_SECRET`, `NURSE_SIGNUP_KEY`, and optionally `SEED_DEMO=true`.
4. Delete any old `VITE_API_URL` variable (the API is now on the same domain).
5. Deploy (or Redeploy). The build creates/upgrades the database tables automatically.
6. Check `https://YOUR-SITE/api/health`: expect `"database":"connected","schema":"ready"`.
7. Open the site. The first visit asks you to create the administrator using `BOOTSTRAP_SECRET`.

## If the database does not connect
| What you see | Fix |
|---|---|
| `Server configuration incomplete: ...` | Add the named variable, then redeploy. |
| health `"code":"28P01"` | Wrong database password: copy the Neon string again. |
| health `"code":"ENOTFOUND"` | Wrong host name in `DATABASE_URL`. |
| `"schema":"missing"` | Redeploy, or run `npm run db:setup`. |

Never commit `.env`. Do not change `FIELD_ENCRYPTION_KEY` once patient data exists.
