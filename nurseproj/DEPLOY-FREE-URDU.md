# Free deployment guide (Roman Urdu) — Vercel + Render + Supabase / Neon

## 1. Database (Supabase recommended; Neon also works)
1. Supabase par project banayein.
2. SQL Editor mein `database/schema.sql` ka poora SQL run karein.
3. Project ke Connect panel se PostgreSQL Session Pooler connection string copy karein (ya Neon ka PostgreSQL connection string use karein). `DATABASE_URL` private rakhein; SSL enabled rehna chahiye.

## 2. Backend (Render)
1. ZIP extract karke tamam project files GitHub repository ke root mein upload karein.
2. Render mein **New > Blueprint** select karke repository connect karein. `render.yaml` use hoga.
3. Environment variables mein `DATABASE_URL` (Supabase Session Pooler ya Neon), `FIELD_ENCRYPTION_KEY` (64 hex chars), `CORS_ORIGIN` (exact Vercel URL), `JWT_SECRET` (32+ random bytes), aur `BOOTSTRAP_SECRET` (alag 32+ random bytes) set karein. Secrets GitHub mein kabhi commit na karein.
4. `PGSSL=true` rakhein. TLS certificate verification enabled hai.
5. Deploy ke baad `/api/health` check karein.

## 3. Frontend (Vercel)
1. Same GitHub repo import karein.
2. Framework preset Other; root repository root.
3. `VITE_API_URL` ko Render API URL set karein (trailing slash ke baghair).
4. Deploy karein.
5. Render `CORS_ORIGIN` mein Vercel ka exact production URL add karein; multiple origins comma-separated ho sakte hain.

## 4. First administrator
Render dashboard se `BOOTSTRAP_SECRET` copy karein. Apne computer ke terminal mein yeh command apni values ke saath run karein:

```bash
curl -X POST https://YOUR-API.onrender.com/api/auth/register \
  -H 'Content-Type: application/json' \
  -H 'x-bootstrap-secret: YOUR-BOOTSTRAP-SECRET' \
  -d '{"username":"admin","password":"REPLACE_WITH_LONG_UNIQUE_PASSWORD","fullName":"Hospital Admin"}'
```

Phir website par login karein, Security Settings se authenticator MFA enable karein. Admin dashboard mein pehle hospital, department aur ward create karein; phir Staff Administration se staff account banayein aur Hospital & Ward Setup se staff ko ward assign karein. Patient register karein, phir Admissions & Allergies tab mein admission create karein.

## 5. Important
- Render free service idle hone par sleep kar sakti hai; first request slow ho sakti hai.
- `database/schema.sql` upgrade se pehle DB backup lein.
- Demo ke liye synthetic data use karein. Real patient information tab tak enter na karein jab tak hospital clinical owner, security team aur privacy/legal reviewer written approval na dein.
- This is not a certified EHR. Independent penetration test, clinical validation, backup restore drill and formal sign-off remain required.
