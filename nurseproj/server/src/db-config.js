const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', 'db']);
// Accepts the usual copy/paste forms (quotes, a leading "psql ") and picks the right TLS mode.
export function databaseConfig(env = process.env) {
  const raw = String(env.DATABASE_URL || env.POSTGRES_URL || '').trim()
    .replace(/^psql\s+/, '').replace(/^['"]+|['"]+$/g, '');
  if (!raw) return null;
  let url;
  try { url = new URL(raw); } catch { throw new Error('DATABASE_URL is not a valid PostgreSQL connection string'); }
  const sslmode = url.searchParams.get('sslmode');
  const local = LOCAL_HOSTS.has(url.hostname);
  for (const key of ['sslmode', 'channel_binding']) url.searchParams.delete(key);
  let ssl;
  if (env.PGSSL === 'no-verify') ssl = { rejectUnauthorized: false };
  else if (env.PGSSL === 'true' || (sslmode && sslmode !== 'disable') || (!local && env.PGSSL !== 'false' && sslmode !== 'disable')) ssl = { rejectUnauthorized: true };
  else ssl = false;
  return { connectionString: url.toString(), ssl };
}
