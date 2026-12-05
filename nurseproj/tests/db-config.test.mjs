import test from 'node:test';
import assert from 'node:assert/strict';
import { databaseConfig } from '../server/src/db-config.js';

test('cloud databases use verified TLS, even when pasted as a psql command', () => {
  const c = databaseConfig({ DATABASE_URL: "psql 'postgresql://u:p@ep-x.aws.neon.tech/db?sslmode=require&channel_binding=require'" });
  assert.deepEqual(c.ssl, { rejectUnauthorized: true });
  assert.equal(c.connectionString, 'postgresql://u:p@ep-x.aws.neon.tech/db');
});
test('local and docker databases connect without TLS', () => {
  for (const host of ['localhost', '127.0.0.1', 'db']) assert.equal(databaseConfig({ DATABASE_URL: `postgres://u:p@${host}:5432/x`, PGSSL: 'false' }).ssl, false);
});
test('missing and malformed values are handled', () => {
  assert.equal(databaseConfig({}), null);
  assert.throws(() => databaseConfig({ DATABASE_URL: 'not a url' }), /valid PostgreSQL/);
});
