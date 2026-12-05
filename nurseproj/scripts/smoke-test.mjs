const base = (process.env.API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const health = await fetch(`${base}/api/health`);
if (!health.ok) throw new Error(`Health endpoint returned ${health.status}`);
const status = await health.json();
if (status.status !== 'ok' || status.database !== 'connected') throw new Error('API or database health check failed');
const protectedRoute = await fetch(`${base}/api/me`);
if (protectedRoute.status !== 401) throw new Error(`Expected unauthenticated /api/me to return 401, got ${protectedRoute.status}`);
console.log('Smoke test passed: API health/database connectivity and unauthenticated route protection.');
